import fs from 'node:fs'
import path from 'node:path'
import {randomUUID} from 'node:crypto'
import {review} from './codex.mjs'
import {messagesFor,reportFor} from './monitor.mjs'

const folders=['','docs','docs/evolution','docs/plans','plans']
// Der Projektordner darf eine Verknüpfung sein. Verknüpfungen darin bleiben gesperrt.
const real=root=>{try{return fs.realpathSync(root)}catch{return root}}
export function plans(root){
  root=real(root)
  const files=[]
  for(const folder of folders){
    try{
      const dir=path.join(root,folder)
      if(fs.realpathSync(dir)!==dir)continue
      for(const file of fs.readdirSync(dir,{withFileTypes:true})){
        if(file.isFile()&&/\.md$/i.test(file.name)&&/backlog|todo|roadmap|plan|status|checklist|sweep|recherche/i.test(file.name))
          files.push(path.posix.join(folder,file.name))
      }
    }catch{}
  }
  return files.slice(0,60)
}
function planText(root,name){
  if(!name)return ''
  if(!plans(root).includes(name))throw Error('Plan nicht mehr verfügbar.')
  const file=path.join(real(root),name)
  if(fs.realpathSync(file)!==file||fs.statSync(file).size>2**20)throw Error('Plan zu groß oder nicht lokal lesbar.')
  return clean(fs.readFileSync(file,'utf8'),5000)
}
export function clean(value,n){
  const text=String(value||'').replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?(?:-----END [^-]*PRIVATE KEY-----|$)/gi,'•••')
    .replace(/\b(?:sk-|ghp_|github_pat_|eyJ|Bearer\s+)[\w./+=-]{8,}/gi,'•••')
    .replace(/((?:password|passwort|api[_-]?key|token|secret|authorization|cookie)["']?\s*[:=]\s*).*/gi,'$1•••')
    .replace(/[A-Z]:[\\/]Users[\\/][^\\/\r\n]+[\\/]/gi,'~/')
    .replace(/(?<![\w.:])\/(?:Users|home)\/[^\/\s]+\//g,'~/')
  return text.length<=n?text:text.slice(0,Math.floor(n*.6))+'\n[…]\n'+text.slice(-Math.floor(n*.4))
}
export function context(s,plan='',focus='',mode='review'){
  const history=messagesFor(s.id,'main')
  const last=history.findLast(m=>!m.mine)
  const team=s.agents.slice(1).sort((a,b)=>(b.last||0)-(a.last||0)).slice(0,8)
  return {Fokus:clean(focus,700)||'Prüfe den letzten Stand kritisch und formuliere bei Bedarf eine Antwort.',
    Automatik:mode==='auto',Session:clean(s.title,100),Status:s.agents[0].state,
    Auftrag:clean(history.findLast(m=>m.mine)?.text,1400),Antwort:clean(last?.text||s.agents[0].preview,4500),
    Team:team.map(a=>({Aufgabe:clean(a.task,120),Status:a.state,Auszug:clean(reportFor(s.id,a.id)||a.preview,380)})),
    Warnungen:s.alerts.slice(0,4).map(w=>clean(w.title,80)),
    Plan:planText(s.cwd,plan)}
}
// A subagent can wait on a build or another agent without a human question.
const waiting=s=>s.agents.some(a=>a.ask||a.waitingQuestion)||s.agents[0].state==='waiting'
const active=s=>s.agents.some(a=>a.turn||a.state==='busy'||a.state==='waiting')
const stamp=s=>JSON.stringify(s.agents.map(a=>[a.id,a.state,a.turn,a.last,a.replyAt,a.ask?.id]))
const normalize=t=>t.toLowerCase().replace(/[\s\p{P}]+/gu,'')
export function budget({limits,taken},cap,now){
  for(const [kind,label] of [['five_hour','5-Stunden'],['seven_day','Wochen']]){
    const q=limits?.find(x=>x.kind===kind)
    if(!taken||now-taken>15*60000||!Number.isFinite(q?.percentUsed)||!(Date.parse(q.resetsAt)>now))
      return 'Kein aktueller Stand für das '+label+'limit.'
    if(q.percentUsed>=cap)return label+'limit bei '+q.percentUsed+' %. Grenze von '+cap+' % erreicht.'
  }
}
function blocked(s,job,usage,now){
  if(!s.online)return 'Direkte Verbindung zu Claude fehlt.'
  if(waiting(s)||s.agents[0].interview)return 'Claude braucht deine Entscheidung.'
  if(s.alerts.some(w=>w.level>=2))return 'Fehlerschleife erkannt. Bitte selbst prüfen.'
  return budget(usage,job.cap,now)
}
function followUp(job,result){
  if(job.lang==='en')return 'Supervisor '+job.id.slice(0,8)+' · Task '+(job.count+1)+'\n'+
    'Work only within this scope: '+job.focus+'\n'+
    'Check this suggestion critically against the current project state and follow it only if it is still open, safe and within scope: '+JSON.stringify(result.draft)+'\n'+
    'Exactly one small, local, reversible step. No external actions, publishing, installation, Git write operations, deletions, secrets, permission changes or additional agents. Do not overwrite changes made by others. No approval is granted. If there are conflicts, uncertainty or risks, stop and ask. At the end, briefly report the result, evidence and open points.'
  return 'Supervisor '+job.id.slice(0,8)+' · Auftrag '+(job.count+1)+'\n'+
    'Arbeite nur in diesem Rahmen: '+job.focus+'\n'+
    'Prüfe diesen Vorschlag kritisch am aktuellen Projektstand und übernimm ihn nur, wenn er offen, sicher und innerhalb des Rahmens ist: '+JSON.stringify(result.draft)+'\n'+
    'Genau ein kleiner lokaler, reversibler Schritt. Keine externen Aktionen, Veröffentlichung, Installation, Git-Schreiboperationen, Löschungen, Geheimnisse, Berechtigungsänderungen oder weiteren Agenten. Keine fremden Änderungen überschreiben. Keine Freigabe erteilt. Bei Konflikten, Unklarheit oder Risiken anhalten und fragen. Zum Schluss Ergebnis, Nachweis und offene Punkte kurz melden.'
}
export class Assistant{
  constructor(analyze=review,source=context,history=messagesFor){
    this.jobs=new Map()
    this.analyze=analyze
    this.source=source
    this.history=history
  }
  view(id){
    const j=this.jobs.get(id)
    if(!j)return
    const {mode,phase,note,focus,plan,until,count,max,cap,log,id:run}=j
    return {mode,phase,note,focus,plan,until,count,max,cap,log,run}
  }
  stop(j,note){
    j.phase='ended'
    j.note=note
    j.abort.abort()
    if(j.link?.command?.owner===j.id&&!j.link.command.sent)j.link.resolve('Abgebrochen.')
  }
  request(s,body,usage,now=Date.now()){
    const old=this.jobs.get(s.id)
    if(body.op==='preview')return {context:this.source(s,body.plan),plans:plans(s.cwd)}
    if(body.op==='stop'){
      if(!old||old.id!==body.run)throw Error('Auftrag hat sich geändert.')
      this.stop(old,'Beendet. Bereits übergebene Aufgaben laufen in Claude weiter.')
      return this.view(s.id)
    }
    if(old&&old.phase!=='ended')throw Error('Assistent ist bereits aktiv.')
    const {mode,focus='',plan='',max,cap,hours}=body
    if(body.op!=='start'||!['review','after','auto'].includes(mode)||typeof focus!=='string'||focus.length>700||
      typeof plan!=='string'||(plan&&!plans(s.cwd).includes(plan))||body.pid!==s.pid||body.consent!==true)
      throw Error('Auswahl oder Session ungültig.')
    const auto=mode==='auto'
    const j={id:randomUUID(),pid:s.pid,cwd:s.cwd,mode,focus:focus.trim(),plan,count:0,log:[],phase:'waiting',note:'Warte auf den Abschluss der Runde.',
      abort:new AbortController(),turn:s.ideaKey,until:now+(auto?hours:8)*3600000,cap,max,lang:body.lang}
    if(auto){
      if(![1,2,4,8].includes(hours)||![1,3,5,8].includes(max)||![80,90,95,98].includes(cap)||j.focus.length<10||body.authorize!==true)
        throw Error('Bitte konkretes Ziel, Grenzen und automatische Übergabe bestätigen.')
      if([...this.jobs.values()].some(x=>x.mode==='auto'&&x.phase!=='ended'&&x.cwd.toLowerCase()===j.cwd.toLowerCase()))
        throw Error('Im selben Projekt arbeitet bereits eine Automatik.')
      const reason=blocked(s,j,usage,now)
      if(reason)throw Error(reason)
    }
    this.jobs.set(s.id,j)
    return this.view(s.id)
  }
  tick(sessions,links,usage,now=Date.now()){
    for(const [id,j] of this.jobs){
      const s=sessions.find(x=>x.id===id)
      if(!s||s.pid!==j.pid||s.cwd!==j.cwd){
        this.stop(j,'Session beendet.')
        this.jobs.delete(id)
        continue
      }
      if(j.phase==='ended')continue
      try{this.step(s,j,links.get(id),usage,now)}catch{this.stop(j,'Kontext konnte nicht gelesen werden.')}
    }
  }
  step(s,j,link,usage,now){
    const auto=j.mode==='auto',m=s.agents[0]
    if(now>=j.until)return this.stop(j,'Zeitfenster beendet.')
    if(j.phase==='sending'&&j.link?.command?.sent)return
    if(j.mode!=='review'&&s.ideaKey!==j.turn){
      const mine=this.history(s.id,'main').findLast(m=>m.mine)
      if(!j.pending||!mine||mine.text.trim().replaceAll('\r\n','\n')!==j.pending.replaceAll('\r\n','\n'))return this.stop(j,'Neuer Auftrag erkannt. Du hast übernommen.')
      j.turn=s.ideaKey
      j.pending=null
    }
    if(auto){
      const reason=blocked(s,j,usage,now)
      if(reason)return this.stop(j,reason)
    }
    if((j.phase==='thinking'||j.phase==='ready')&&j.mode!=='review'&&stamp(s)!==j.snapshot)return this.stop(j,'Stand während der Prüfung geändert. Bitte neu prüfen.')
    if(j.phase==='sending'||j.phase==='thinking')return
    if(j.mode!=='review'){
      if(j.sentAt&&(j.pending||m.replyAt<=j.lastReply)&&!active(s)&&now-j.sentAt>120000)return this.stop(j,'Keine neue Abschlussmeldung. Bitte in Claude prüfen.')
      if(waiting(s)&&!auto)return this.stop(j,'Claude wartet auf deine Eingabe.')
      if(active(s)||!m.finished||!m.replyAt||m.replyAt<=j.lastReply||j.pending)return
      if(now-(m.last||m.replyAt)<5000)return
    }
    if(j.phase==='ready'){
      if(!this.canSend(s,link,j,usage,now))return this.stop(j,'Session hat sich geändert. Es wurde nichts gesendet.')
      return this.send(s,link,j,now)
    }
    const input=this.source(s,j.plan,j.focus,j.mode)
    if(!input.Antwort&&!input.Team.length)return this.stop(j,'Noch kein Bericht für eine Prüfung vorhanden.')
    input.BisherigeAufträge=j.log.filter(r=>r.sent).map(r=>r.draft)
    j.snapshot=stamp(s)
    j.phase='thinking'
    j.note=(j.reviewer||'Codex')+' prüft den Bericht …'
    this.analyze(input,j.abort.signal,j.lang).then(result=>{
      if(j.phase!=='thinking')return
      const repeated=j.log.some(r=>normalize(r.draft)===normalize(result.draft))
      j.log.push({...result,at:Date.now(),sent:false,replyAt:m.replyAt})
      if(!auto||['ask','done'].includes(result.decision))return this.stop(j,result.decision==='ask'?'Deine Entscheidung ist gefragt.':result.decision==='done'?'Keine weitere Aufgabe empfohlen.':'Zweite Meinung liegt vor.')
      if(repeated)return this.stop(j,'Doppelter Auftrag erkannt.')
      j.phase='ready'
      j.note='Prüfe vor der Übergabe erneut den Status.'
    }).catch(e=>{if(j.phase==='thinking')this.stop(j,e.message)})
  }
  canSend(s,link,j,usage,now){
    return !!(s&&j&&['ready','sending'].includes(j.phase)&&j.mode==='auto'&&j.pid===s.pid&&s.cwd===j.cwd&&now<j.until&&j.count<j.max&&
      j.snapshot===stamp(s)&&s.agents[0].finished&&s.agents[0].state==='idle'&&!active(s)&&!blocked(s,j,usage,now)&&
      link?.turns&&now-link.time<5500&&!link.ask&&(!link.command||link.command.owner===j.id)&&!Object.keys(link.turns).length&&
      !link.agents.some(a=>['running','pending','waiting'].includes(a.status)))
  }
  send(s,link,j,now){
    const r=j.log.at(-1),text=followUp(j,r)
    j.phase='sending'
    j.note='Warte auf Bestätigung von Claude.'
    j.link=link
    link.command={kind:'message',owner:j.id,session:s.id,agent:'main',text,created:now,id:randomUUID(),idleOnly:true}
    const timer=setTimeout(()=>link.resolve('Keine sichere Zustellbestätigung. Bitte in Claude prüfen.'),8500)
    link.resolve=error=>{
      clearTimeout(timer)
      link.command=null
      j.link=null
      if(!error){r.sent=true;j.count++}
      if(j.phase==='ended')return
      if(error)return this.stop(j,'Übergabe unterbrochen. Bitte in Claude prüfen.')
      if(j.count>=j.max)return this.stop(j,'Auftragsgrenze erreicht. Letzten Auftrag an Claude übergeben.')
      j.pending=text
      j.lastReply=s.agents[0].replyAt
      j.sentAt=Date.now()
      j.phase='waiting'
      j.note='Auftrag übergeben. Warte auf den nächsten Abschluss.'
    }
  }
}
