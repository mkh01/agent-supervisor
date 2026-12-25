import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {createHash} from 'node:crypto'
import {suggest} from './suggestions.mjs'
import {parseInterview} from './interview.mjs'
import {commandText,commandOutput} from './commands.mjs'

// Adapted from Pa8dy/Agent-Ops-Dashboard server.js (targetOf, readUsage,
// trailAlerts), David Byers, MIT. See LICENSE-Agent-Ops.txt.
const nk = v => String(v).replaceAll('\\','/').toLowerCase()
const isAgentTool = name => ['Task','Agent'].includes(name)
function targetOf(name, i) {
  i = i || {};
  if (i.command != null) return String(i.command).replace(/\s+/g, ' ').trim().slice(0, 120);
  if (i.file_path || i.notebook_path) return nk(i.file_path || i.notebook_path);
  if (i.pattern) return String(i.pattern).slice(0, 120);
  if (i.url || i.query) return String(i.url || i.query).slice(0, 120);
  return isAgentTool(name) ? String(i.subagent_type || '') + ':' + String(i.description || '').slice(0, 60) : '';
}
export const home = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(),'.claude')
export const read = file=>{try{return JSON.parse(fs.readFileSync(file,'utf8'))}catch{return null}}
const list = dir=>{try{return fs.readdirSync(dir)}catch{return []}}
const trackers = new Map()
// Preserve full tool paths locally for cross-session matching. Never serialize absolute paths.
const filePaths=new WeakMap(), histories=new WeakMap()
export const actionHistory=a=>histories.get(a)||a.trail||[]
export function projectPath(action,root){
  const file=filePaths.get(action)
  if(!file)return
  const rel=path.relative(root,path.resolve(root,file)).replaceAll('\\','/')
  if(!rel||rel.startsWith('../')||path.isAbsolute(rel)||/(^|\/)(?:\.env|\.git\/|\.claude\/|credentials|secrets?\.|.*\.(?:pem|key)$)/i.test(rel))return
  return rel
}
const reports = new Map()
const updates = new Map()
export function messagesFor(session,id){return updates.get(session+'/'+id)||[]}
export function reportFor(session,id){return reports.get(session+'/'+id)}
function description(block){
  const command=String(block.input?.command||'')
  const wait=command.match(/(?:^|[;\n&]\s*)\s*(?:sleep|Start-Sleep(?: -Seconds)?)\s+(\d+)\b/i)
  const tags=[]
  if(wait)tags.push('Pause '+wait[1]+' s angefordert')
  if(/\badb\b/.test(command))tags.push('Gerätetest')
  if(/\bffmpeg\b|\bffprobe\b/.test(command))tags.push('Medienanalyse')
  if(/\b(?:npm test|node --test|pytest)\b/.test(command))tags.push('Tests prüfen')
  if(/\bgit push\b/.test(command))tags.push('Git Push')
  else if(/\bgit (diff|status|log)\b/.test(command))tags.push('Git-Stand prüfen')
  if(/\b(?:logcat|grep|tail)\b/.test(command))tags.push('Ausgabe prüfen')
  return tags.slice(0,3).join(' · ')||({TaskStop:'Hintergrundaufgabe stoppen',SubagentHandback:'Ergebnis übergeben',Read:'Datei lesen',Agent:'Aufgabe delegieren'})[block.name]||''
}
export function stats(t){
  if(!t.actions?.length)return null
  let end=0,ms=0,errors=0,slow=0,pauses=0
  for(const a of t.actions){
    if(a.state==='error')errors++
    if(a.detail.startsWith('Pause '))pauses++
    if(!a.end)continue
    ms+=Math.max(0,a.end-Math.max(end,a.ts))
    end=Math.max(end,a.end)
    if(a.end-a.ts>=60000)slow++
  }
  return {ms,errors,slow,pauses,count:t.actions.length,budget:t.budget,start:t.start,
    longest:t.actions.filter(a=>a.end).sort((a,b)=>(b.end-b.ts)-(a.end-a.ts)).slice(0,6)}
}
const safe = s=>String(s||'').replace(/(?:sk-|ghp_|Bearer |eyJ)[\w.-]{10,}/gi,'•••').replace(/\s+/g,' ').slice(0,130)
function addMessage(t,message){
  t.messages.push(message)
  if(t.messages.length>60)t.messages.shift()
}
function chatText(raw){
  return raw.slice(0,48000).replace(/(?:sk-|ghp_|Bearer |eyJ)[\w.-]{10,}/gi,'•••').replace(/(password|token|key|passwort)\s*[:=]\s*\S+/gi,'$1=•••')+(raw.length>48000?'\n[… gekürzt]':'')
}
export function activity(t,state,main){
  const m=t.messages?.findLast(x=>!x.mine)
  const finished=main&&state==='idle'&&!!t.done&&!!m&&m.ts>=(t.turn||0)
  const question=t.actions?.at(-1)
  const waiting=state==='waiting'&&question?.name==='AskUserQuestion'&&!question.end
  const reported=!main&&state==='done'
  const interview=finished&&!m.question?parseInterview(m.text):null
  const choice=interview?.kind==='choice'
  const prompt=interview?.prompt||interview?.items[0].question
  return {finished,choice,interview,replyAt:Math.max(m?.ts||0,reported?t.last||0:0,waiting?question.ts:0),
    preview:safe(waiting?question.question:reported&&t.handback?t.handback:prompt||m?.text),waitingQuestion:waiting?question.question:undefined}
}
function record(t,r){
  const m=r.message, ts=Date.parse(r.timestamp)
  // Lokale Befehle wie /context starten keine Runde. Ihre Ausgabe gehört trotzdem in den Chat.
  const local=r.type==='system'&&r.subtype==='local_command'?r.content:r.type==='user'&&!r.isMeta&&/^\s*<local-command-/.test(m?.content)?m.content:null
  if(ts&&typeof local==='string'&&!r.isSidechain){
    const command=commandText(local),output=commandOutput(local)
    if(command)addMessage(t,{ts,text:chatText(command),mine:true})
    else if(output)addMessage(t,{ts,text:chatText(output),output:true})
    return
  }
  if(!m || !ts || !['assistant','user'].includes(r.type))return
  t.start ||= ts
  t.last = ts
  if(!t.budget&&r.type==='user'&&t.actions.length===0){
    const text=typeof m.content==='string'?m.content:m.content?.find?.(c=>c.type==='text')?.text
    const budget=text?.match(/(?:time budget|zeitbudget)\s*[:=]\s*(?:about |ca\. |etwa )?(\d{1,4})\s*(?:min\b|minuten|minutes)/i)
    if(budget)t.budget={minutes:+budget[1]}
  }
  if(r.type==='assistant' && m.model!=='<synthetic>'){
    t.model=m.model || t.model
    if(m.usage)t.msgs.set(m.id||r.uuid||t.msgs.size,m.usage)
    t.done=m.stop_reason==='end_turn'
  }
  const shown=t.messages.at(-1)
  if(r.type==='user'&&r.isMeta&&shown?.output&&!shown.full&&ts-shown.ts<3000&&typeof m.content==='string'&&/^\s*#/.test(m.content))Object.assign(shown,{text:chatText(m.content.trim()),full:true})
  if(r.type==='user'&&!r.isMeta&&!r.toolUseResult&&!r.isCompactSummary){
    const raw=typeof m.content==='string'?m.content:Array.isArray(m.content)&&!m.content.some(b=>b.type==='tool_result')?m.content.filter(b=>b.type==='text').map(b=>b.text).join(' '):''
    const text=commandText(raw)||raw.trim()
    if(text&&!text.startsWith('<')&&!text.startsWith('[')){
      t.turn=ts
      t.prompt=text.slice(0,3500)
      t.first ||= safe(chatText(text.split('\n')[0])).replace(/^[\s#*\-]+/,'').slice(0,64)
      if(!r.isSidechain){
        t.messages.push({ts,text:chatText(text),mine:true})
        if(t.messages.length>60)t.messages.shift()
      }
      t.done=false
    }
  }
  if(!Array.isArray(m.content))return
  for(const block of m.content){
    if(r.type==='assistant'&&block.type==='text'&&typeof block.text==='string'&&block.text.trim()&&m.model!=='<synthetic>'){
      const text=chatText(block.text.trim())
      if(t.messages.at(-1)?.text!==text||t.messages.at(-1)?.ts!==ts||t.messages.at(-1)?.mine)t.messages.push({ts,text})
      if(t.messages.length>60)t.messages.shift()
    }
    if(block.type==='tool_use'){
      const name=String(block.name)
      const target=targetOf(name,block.input)
      const key=createHash('sha256').update(name+':'+(block.input?.command || target || JSON.stringify(block.input))).digest('hex')
      if(t.actions.some(a=>a.id===block.id))continue
      const a={id:block.id,ts,name,key,state:'open',detail:description(block)}
      if(name==='AskUserQuestion'&&Array.isArray(block.input?.questions)){
        const questions=block.input.questions
        a.question=safe(questions[0]?.question)
        const text=questions.map(q=>q.question+(q.multiSelect?' (Mehrfachauswahl)':'')+'\n'+
          (q.options||[]).map((o,i)=>String.fromCharCode(65+i)+') '+o.label+(o.description?' – '+o.description:'')).join('\n')).join('\n\n')
        t.messages.push({ts,text:chatText(text),question:true})
        if(t.messages.length>60)t.messages.shift()
      }
      if(name==='SubagentHandback'&&typeof block.input?.message==='string'){
        t.handback=block.input.message.slice(0,24000).replace(/(?:sk-|ghp_|Bearer |eyJ)[\w.-]{10,}/gi,'•••')
      }
      t.actions.push(a)
      if(block.input?.file_path){
        filePaths.set(a,String(block.input.file_path))
        a.file=safe(path.basename(String(block.input.file_path)))
      }
      t.trail.push(a)
      if(t.trail.length>80)t.trail.shift()
      if(isAgentTool(name))t.spawns.set(block.id,true)
    }
    if(block.type==='tool_result'){
      const a=t.actions.findLast(x=>x.id===block.tool_use_id)
      if(a){
        a.state=block.is_error?'error':'ok'
        a.end=ts
        if(a.name==='AskUserQuestion'&&!block.is_error&&r.toolUseResult?.answers){
          const text=Object.entries(r.toolUseResult.answers).map(([q,v])=>q+'\n'+v).join('\n\n')
          if(text)t.messages.push({ts,mine:true,text:chatText(text)})
          if(t.messages.length>60)t.messages.shift()
        }
        if(a.name==='SubagentHandback'&&!block.is_error)t.done=true
      }
    }
  }
}
export function scan(file){
  let t=trackers.get(file)
  const st=fs.statSync(file,{throwIfNoEntry:false})
  if(!st?.isFile())return {trail:[],spawns:new Map()}
  if(!t||st.size<t.pos||st.ino!==t.ino){
    t={pos:0,ino:st.ino,msgs:new Map(),messages:[],trail:[],actions:[],spawns:new Map(),tokens:0,cache:0}
    trackers.set(file,t)
  }
  if(t.pos===st.size)return t
  const fd=fs.openSync(file,'r')
  try {
    let rem=Buffer.alloc(0), off=t.pos
    while(off<st.size){
      const buf=Buffer.allocUnsafe(Math.min(1024*1024,st.size-off))
      const n=fs.readSync(fd,buf,0,buf.length,off)
      if(!n)break
      off+=n
      const data=Buffer.concat([rem,buf.subarray(0,n)])
      const end=data.lastIndexOf(10)+1
      rem=data.subarray(end)
      for(const line of data.toString('utf8',0,end).split('\n')){
        if(!line.includes('"message"')&&!line.includes('"local_command"'))continue
        try{record(t,JSON.parse(line))}catch{}
      }
      t.pos=off-rem.length
    }
  }finally{fs.closeSync(fd)}
  t.tokens=t.cache=t.output=t.written=0
  for(const u of t.msgs.values()){
    t.output+=u.output_tokens||0
    t.tokens+=(u.input_tokens||0)+(u.output_tokens||0)+(u.cache_creation_input_tokens||0)
    t.cache+=u.cache_read_input_tokens||0
    t.written+=u.cache_creation_input_tokens||0
  }
  return t
}
export function detect(a,now=Date.now()){
  const out=[]
  const add=(level,title,reason,action)=>out.push({id:a.id,level,title,reason,action})
  if(a.ask?.interview||a.waitingQuestion)add(1,'Rückfrage',a.ask?.interview?'Claude wartet auf deine Auswahl.':a.waitingQuestion,a.ask?.interview?'Öffne den Chat und wähle eine Antwort.':'Öffne die Rückfrage in Claude über den Chat.')
  else if(a.state==='waiting')add(1,'Eingabe erforderlich',a.ask?'Eine Werkzeuganfrage wartet auf deine Entscheidung.':'Claude meldet eine offene Rückfrage oder Freigabe.',a.ask?'Prüfe die vollständige Anfrage.':'Öffne das zugehörige Terminal und prüfe die Rückfrage.')
  if(a.state!=='busy'&&a.state!=='waiting')return out
  const events=a.trail.filter(x=>now-x.ts<=300000)
  const last=events.at(-1)
  if(last){
    const same=events.filter(x=>x.key===last.key)
    const errors=same.filter(x=>x.state==='error').length
    const consecutive=events.filter(x=>x.state!=='open').slice(-3)
    if(errors>=3||consecutive.length===3&&consecutive.every(x=>x.state==='error')){
      add(2,'Fehlerschleife',errors>=3?last.name+' ist in 5 Min. '+errors+'× am selben Ziel fehlgeschlagen.':'Drei Aktionen in Folge sind fehlgeschlagen.','Stoppe die Wiederholungen. Prüfe den ersten Fehler und schlage einen anderen Lösungsweg vor.')
    }else if(same.length>=5)add(1,'Wiederholte Aktion',last.name+' hat in 5 Min. '+same.length+'× dasselbe Ziel angesprochen.','Prüfe, ob sich das Ergebnis ändert. Nutze das letzte Ergebnis, falls es gleich bleibt.')
  }
  if(a.state==='busy'&&!a.delegating&&a.last&&now-a.last>180000)add(1,'Möglicherweise blockiert','Seit '+Math.floor((now-a.last)/60000)+' Min. kein neuer Eintrag.','Prüfe im Terminal, ob der letzte Befehl auf Eingaben wartet.')
  if(a.state==='busy'&&a.since&&now-a.since>2700000)add(0,'Lange Laufzeit',Math.floor((now-a.since)/60000)+' Min. seit Start. '+(a.stats?.pauses?a.stats.pauses+' Aufrufe mit geplanter Pause.':''),'Beende den laufenden Schritt sicher. Melde kurz Ergebnis, Blocker und Restzeit. Prüfe vor weiterem Warten, ob der erwartete Vorgang läuft.')
  return out
}
export function discover(links){
  reports.clear()
  updates.clear()
  const dir=path.join(home,'sessions'), now=Date.now(), used=new Set(), sessions=[]
  function load(f){used.add(f);try{return scan(f)}catch{return {trail:[],spawns:new Map()}}}
  for(const file of list(dir).filter(x=>/^\d+\.json$/.test(x))){
    const s=read(path.join(dir,file))
    if(!s?.cwd||!s.pid||file!==s.pid+'.json'||!/^[\da-f-]{36}$/i.test(s.sessionId))continue
    try{process.kill(s.pid,0)}catch{continue}
    const id=s.sessionId
    const root=path.join(home,'projects',s.cwd.replace(/[^a-zA-Z0-9]/g,'-'),id)
    const link=links.get(id), online=link&&now-link.time<5500
    const remote=/^session_[a-zA-Z0-9]{12,60}$/.test(s.bridgeSessionId)?s.bridgeSessionId:undefined
    const main=load(root+'.jsonl')
    const agents=[],spawns=new Map(),children=path.join(root,'subagents')
    const ids=new Set(list(children).map(f=>/^agent-([\w-]+)\.jsonl$/.exec(f)?.[1]).filter(Boolean))
    if(online)for(const x of link.agents)if(/^[\w@.-]+$/.test(x.id)&&x.id!=='main')ids.add(x.id)
    for(const aid of ['main',...ids]){
      const isMain=aid==='main', p=path.join(children,'agent-'+aid)
      const t=isMain?main:load(p+'.jsonl'), meta=isMain?{}:read(p+'.meta.json')||{}
      for(const key of t.spawns.keys())spawns.set(key,aid)
      const live=online&&link.agents.find(x=>x.id===aid)
      const ask=online&&link.ask?.agent===aid?link.ask:null
      const active=online&&link.turns?.[aid]
      let state=isMain?({busy:'busy',waiting:'waiting',idle:'idle',shell:'shell'}[s.status]||'unknown'):
        t.done?'done':t.last&&now-t.last<120000?'busy':'unknown'
      if(live)state=({running:'busy',pending:'busy',waiting:'waiting',idle:'idle',completed:'done',failed:'failed',killed:'stopped'})[live.status]||state
      if(active)state='busy'
      if(ask||isMain&&s.status==='waiting')state='waiting'
      const report=!!(!isMain&&state==='done'&&t.handback)
      updates.set(id+'/'+aid,t.messages||[])
      if(report)reports.set(id+'/'+aid,t.handback)
      agents.push({id:aid,parent:isMain?null:live?.parentId||meta.parentAgentId||'main',spawn:meta.toolUseId,
        stats:stats(t),report,...activity(t,state,isMain),
        name:isMain?'Hauptagent':safe(live?.name||live?.type||meta.agentType||'Subagent'),task:safe(isMain?s.name:live?.description||meta.description),
        model:safe(t.model||meta.model),state,since:isMain?s.statusUpdatedAt:t.start,last:t.last||s.updatedAt,
        tokens:t.tokens,cache:t.cache,output:t.output,written:t.written,trail:t.trail.slice(-40),ask,turn:active||null})
      if(t.actions)histories.set(agents.at(-1),t.actions)
    }
    for(const a of agents)if(a.spawn&&spawns.has(a.spawn))a.parent=spawns.get(a.spawn)
    for(const a of agents)a.delegating=agents.some(b=>b.parent===a.id&&b.state==='busy'&&now-b.last<120000)
    const git=fs.existsSync(path.join(s.cwd,'.git'))
    const running=agents[0].state==='busy'&&!main.done&&main.turn
    const ideas=running&&online&&link.spawnCapable&&agents[0].turn?suggest(main.prompt,agents,main.turn):[]
    const background=s.kind==='bg'&&/^[0-9a-f]{8}$/.test(s.jobId)
    const derived=s.nameSource==='derived'||!s.name||background&&s.name===s.jobId
    const title=derived?main.first||'Neue Session · '+new Date(s.startedAt).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}):safe(s.name)
    sessions.push({id,pid:s.pid,project:path.basename(s.cwd),cwd:s.cwd,title,agents,online:!!online,...(background?{background,job:s.jobId}:{}),
      remote,git,ideas,ideaKey:main.turn,canSpawn:!!(online&&link.spawnCapable&&agents[0].turn),
      alerts:agents.flatMap(a=>detect(a,now)),started:s.startedAt})
  }
  for(const k of trackers.keys())if(!used.has(k))trackers.delete(k)
  return sessions
}
