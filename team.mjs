import {randomUUID} from 'node:crypto'
import {Assistant,clean} from './assistant.mjs'
import {messagesFor,reportFor,projectPath,actionHistory} from './monitor.mjs'
import {consult} from './claude.mjs'
import {homedir} from 'node:os'
import path from 'node:path'

const letter=i=>'ABCD'[i]
const same=(a,b)=>a.cwd.toLowerCase()===b.cwd.toLowerCase()
const busy=j=>j&&j.phase!=='ended'
const normalize=s=>s.toLowerCase().replace(/[\p{P}\s]+/gu,' ').trim()
const question={
  check:'Prüfe den aktuellen Stand. Wer arbeitet woran, wo gibt es Doppelarbeit, Blockaden oder Widersprüche? Was sollte ich jetzt entscheiden?',
  ideas:'Welche konkreten, noch offenen Schritte lohnen sich in den nächsten 2–3 Stunden? Teile Arbeit sinnvoll auf. Schlage einen lesenden Subagenten nur bei klarem Nutzen vor.',
  chat:'Beantworte die Frage im Kontext der ausgewählten Sessions.',
  auto:'Prüfe das Ergebnis und die Ziele. Gib nur bei klarer Aufgabenabgrenzung einen Folgeauftrag für das ausgewählte Ziel zurück.'
}
function select(body,sessions){
  if(!Array.isArray(body.ids)||!body.ids.length||body.ids.length>4||new Set(body.ids).size!==body.ids.length)throw Error('Wähle eine bis vier Sessions.')
  return body.ids.map(id=>{
    const s=sessions.find(x=>x.id===id)
    if(!s)throw Error('Eine ausgewählte Session ist nicht mehr verfügbar.')
    return s
  })
}
function options(body,list){
  const {model,read}=body
  if(!['haiku','sonnet','opus'].includes(model)||typeof read!=='boolean'||body.consent!==true)throw Error('Bitte Modell und Zugriff prüfen.')
  const cwd=list[0].cwd
  if(read&&(!list.every(s=>same(s,list[0]))||[homedir(),path.parse(cwd).root].some(p=>cwd.toLowerCase()===p.toLowerCase())))
    throw Error('Projektlesen ist nur für einen gemeinsamen Projektordner möglich.')
  return {model,root:read?cwd:null,lang:body.lang}
}
function records(s,now,resolve){
  const changes=new Map(),reads=new Set(),tasks=new Set()
  for(const a of s.agents){
    if(a.id!=='main'&&a.task?.length>=12&&['busy','waiting'].includes(a.state))tasks.add(normalize(a.task))
    for(const action of actionHistory(a)){
      if(action.state!=='ok'||now-(action.end||action.ts)>7200000)continue
      const rel=resolve(action,s.cwd)?.toLowerCase()
      if(!rel)continue
      if(['Write','Edit','MultiEdit'].includes(action.name))changes.set(rel,Math.max(changes.get(rel)||0,action.end||action.ts))
      if(action.name==='Read')reads.add(rel)
    }
  }
  return {changes,reads,tasks}
}
export function compare(list,now=Date.now(),resolve=projectPath){
  const rows=list.map(s=>records(s,now,resolve))
  const pairs=[]
  for(let i=0;i<rows.length;i++)for(let k=i+1;k<rows.length;k++){
    const a=rows[i],b=rows[k],project=same(list[i],list[k])
    const edits=project?[...a.changes.keys()].filter(f=>b.changes.has(f)):[]
    const reads=project?[...a.reads].filter(f=>b.reads.has(f)&&!edits.includes(f)):[]
    const tasks=[...a.tasks].filter(t=>b.tasks.has(t))
    pairs.push({pair:letter(i)+' + '+letter(k),project,changes:edits.length,files:edits.slice(0,8).map(f=>clean(f,150)),
      reads:reads.length,tasks:tasks.slice(0,5).map(t=>clean(t,120))})
  }
  return pairs
}
export function snapshot(list,now=Date.now()){
  return list.map((s,i)=>{
    const history=messagesFor(s.id,'main')
    const files=records(s,now,projectPath)
    const team=s.agents.slice(1).sort((a,b)=>Number(['busy','waiting'].includes(b.state))-Number(['busy','waiting'].includes(a.state))||b.last-a.last)
    return {key:letter(i),project:clean(s.project,90),title:clean(s.title,140),state:s.agents[0].state,
      original:clean(history.find(m=>m.mine)?.text,500),latest:clean(history.findLast(m=>m.mine)?.text,1200),
      reports:history.filter(m=>!m.mine).slice(-3).map((m,n,arr)=>clean(m.text,n===arr.length-1?2300:450)),
      agents:team.length,team:team.slice(0,40).map((a,k)=>({
        task:clean(a.task||a.name,130),state:a.state,minutesAgo:Math.max(0,Math.floor((now-a.last)/60000)),
        tokens:a.tokens,report:k<10?clean(reportFor(s.id,a.id)||a.preview,270):undefined})),
      alerts:s.alerts.slice(0,6).map(w=>clean(w.title+' · '+w.reason,150)),
      recentTools:s.agents[0].trail?.slice(-8).map(e=>[clean(e.name,60),e.state,clean(e.detail,60)]),
      edited:[...files.changes].sort((a,b)=>b[1]-a[1]).slice(0,20).map(([f])=>clean(f,140))}
  })
}
const concerns=pairs=>pairs.some(p=>p.changes||p.tasks.length&&p.project)
const usageSummary=usage=>usage.limits?.map(({kind,percentUsed})=>({kind,percentUsed}))
function payload(list,mode,text,opts,usage){
  return {mode:question[mode],frage:clean(text,1600),projektLesen:!!opts.root,limits:usageSummary(usage),
    sessions:snapshot(list),vergleich:compare(list)}
}
export class Team{
  constructor(codex,analyze=consult){
    this.codex=codex
    this.analyze=analyze
    this.group=null
    this.history=new Map()
  }
  ongoing(){return this.group?.workers.some(w=>busy(w.job))}
  owns(id){return !!this.ongoing()&&this.group.ids.includes(id)}
  overlaps(s){return this.ongoing()&&this.group.list.some(t=>same(s,t))}
  view(){
    const g=this.group
    if(!g)return null
    return {id:g.id,ids:g.ids,until:g.until,model:g.opts.model,read:!!g.opts.root,active:this.ongoing(),
      workers:g.workers.map(w=>({id:w.id,title:w.title,...w.engine.view(w.id)}))}
  }
  stop(note){
    for(const w of this.group?.workers||[])if(busy(w.job))w.engine.stop(w.job,note)
  }
  engine(id,owner){
    return this.group?.workers.find(w=>w.id===id&&w.job.id===owner)?.engine
  }
  async request(body,sessions,usage){
    if(body.op==='stop'){
      if(!this.group||this.group.id!==body.run)throw Error('Begleitung hat sich geändert.')
      this.stop('Beendet. Bereits übergebene Aufgaben laufen weiter.')
      return this.view()
    }
    const list=select(body,sessions)
    const key=list.map(s=>s.id+'/'+s.pid).join(',')
    if(body.op==='inspect')return {pairs:compare(list),history:this.history.get(key)||[]}
    if(body.op==='clear'){
      if(this.pending?.key===key)throw Error('Bitte erst die laufende Prüfung beenden.')
      this.history.delete(key)
      return {}
    }
    if(body.op==='cancel'){
      if(this.pending?.key===key&&this.pending.id===body.request)this.pending.abort.abort()
      return {}
    }
    const opts=options(body,list)
    if(body.op==='start')return this.start(body,list,opts,usage)
    const {mode,text='',request}=body
    if(body.op!=='ask'||!['check','ideas','chat'].includes(mode)||typeof text!=='string'||text.length>1600||
       mode==='chat'&&!text.trim()||typeof request!=='string'||request.length!==36)throw Error('Bitte Frage oder Schnellaktion wählen.')
    if(this.pending)throw Error('Eine Prüfung läuft bereits.')
    const abort=new AbortController()
    this.pending={key,id:request,abort}
    try{
      const history=this.history.get(key)||[]
      const input=payload(list,mode,text,opts,usage)
      input.verlauf=history.slice(-5).map(r=>({frage:clean(r.text,480),antwort:clean(r.answer,900),ideen:r.actions.map(a=>a.target+' '+a.title)}))
      const result=await this.analyze(input,abort.signal,opts)
      if(abort.signal.aborted)throw Error('Prüfung abgebrochen.')
      const entry={...result,model:opts.model,text:text.trim()||question[mode],at:Date.now(),
        actions:result.actions.map(a=>{
          const s=list.find((_,i)=>letter(i)===a.target)
          if(!s)throw Error('Unbekannter Empfänger.')
          return {...a,id:s.id,pid:s.pid,turn:s.ideaKey}
        })}
      this.history.set(key,[...history,entry].slice(-16))
      if(this.history.size>10)this.history.delete(this.history.keys().next().value)
      return {history:this.history.get(key),pairs:input.vergleich}
    }finally{this.pending=null}
  }
  start(body,list,opts,usage){
    if(this.ongoing())throw Error('Bitte laufende Begleitung zuerst beenden.')
    if(list.some(s=>[...this.codex.jobs.values()].some(j=>j.mode==='auto'&&busy(j)&&same(j,s))))throw Error('Im Projekt läuft bereits die Codex-Automatik.')
    if(!Array.isArray(body.goals)||body.goals.length!==list.length||
      body.goals.some(t=>typeof t!=='string'||t.trim().length<10||t.length>700)||new Set(body.goals.map(normalize)).size!==list.length)
      throw Error('Beschreibe für jede Session einen eigenen, abgegrenzten Auftrag.')
    if(concerns(compare(list)))throw Error('Überschneidungen erkannt. Bitte erst prüfen oder einzeln begleiten.')
    const now=Date.now(),g={id:randomUUID(),ids:list.map(s=>s.id),list,opts,usage,workers:[],until:now+body.hours*3600000}
    for(const [i,s] of list.entries()){
      const analyze=async(input,signal)=>{
        const ctx=payload(g.list,'auto',body.goals[i],opts,g.usage)
        ctx.ziel=letter(i)
        ctx.aufteilung=g.workers.map((w,k)=>({key:letter(k),ziel:clean(w.job.focus,700),
          vergeben:w.job.log.filter(r=>r.sent).map(r=>clean(r.draft,320))}))
        const r=await this.analyze(ctx,signal,opts)
        const a=r.actions[0]
        if(r.actions.length!==1||a.target!==letter(i)||a.kind!=='main')return {decision:'ask',reason:r.answer,draft:''}
        if(g.workers.some(w=>w.job.log.some(row=>normalize(row.draft)===normalize(a.task))))return {decision:'ask',reason:'Doppelter Auftrag erkannt.',draft:''}
        return {decision:'next',reason:r.answer,draft:a.task}
      }
      const engine=new Assistant(analyze,()=>({Antwort:messagesFor(s.id,'main').findLast(m=>!m.mine)?.text||g.list[i].agents[0].preview,Team:g.list[i].agents.slice(1)}))
      engine.request(s,{...body,mode:'auto',pid:s.pid,focus:body.goals[i],plan:''},usage,now)
      const job=engine.jobs.get(s.id)
      job.reviewer='Claude'
      g.workers.push({engine,job,id:s.id,title:s.title})
    }
    this.group=g
    return this.view()
  }
  tick(sessions,links,usage,now=Date.now()){
    if(!this.ongoing())return
    const g=this.group
    const list=g.workers.map(w=>sessions.find(t=>w.id===t.id&&w.job.pid===t.pid&&w.job.cwd===t.cwd))
    if(list.some(s=>!s))return this.stop('Eine zugewiesene Session wurde beendet.')
    g.list=list;g.usage=usage
    if(concerns(compare(list,now)))return this.stop('Mögliche Doppelarbeit erkannt. Bitte prüfen.')
    for(const w of g.workers){
      if(!busy(w.job))continue
      // Only one new decision at a time. Existing Claude turns continue independently.
      if(w.job.phase==='waiting'&&now<w.job.until&&g.workers.some(x=>['thinking','ready','sending'].includes(x.job.phase)))continue
      w.engine.tick(list,links,usage,now)
      if(w.job.phase==='waiting'&&list.find(s=>s.id===w.id).agents[0].state==='shell')w.job.note='Claude ist im Shell-Modus. Warte auf eine abgeschlossene Antwort.'
      else if(w.job.phase==='waiting'&&w.job.note.startsWith('Claude ist im Shell'))w.job.note='Warte auf den Abschluss der Runde.'
    }
  }
}
