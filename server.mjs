import http from 'node:http'
import {Assistant} from './assistant.mjs'
import {Team} from './team.mjs'
import {privateRuns} from './claude.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {randomBytes,randomUUID} from 'node:crypto'
import {cleanCommands,commandOf,commandLine,demoCommands} from './commands.mjs'
import {discover,read,reportFor,messagesFor} from './monitor.mjs'
import {execFile,spawn} from 'node:child_process'
import {findUpdate,updateProblem,version} from './update.mjs'
import {demo} from './demo.mjs'
import inbox from './public/inbox.js'
import i18n from './public/i18n.js'
import {checkSpawn} from './suggestions.mjs'
import {claudeCli,projectFolders,hasMod,sharedDir,port} from './paths.mjs'
import {openTerminal} from './terminal.mjs'
import {claudeRun,startBackground,resumeBackground,pausedSessions} from './background.mjs'
import {launchArgs,terminalArgs,canExit,interviewAnswers,interviewPrompt,withoutInterview} from './launch.mjs'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const host='127.0.0.1:'+port,origin='http://'+host
function pairing(name){
  try{
    const saved=fs.readFileSync('runtime/'+name,'utf8')
    if(/^[a-f0-9]{64}$/.test(saved))return saved
  }catch{}
  return randomBytes(32).toString('hex')
}
const key=pairing('key'),proof=pairing('proof')
const links=new Map()
const assistant=new Assistant()
const team=new Team(assistant)
const sent=new Map()
const spawned=new Set()
const watched=new Map()
const interviewTabs=new Map()
const wtPath=path.join(process.env.LOCALAPPDATA||'','Microsoft/WindowsApps/wt.exe')
// Windows App Execution Aliases are reparse points. existsSync follows them and can report false.
const wt=fs.lstatSync(wtPath,{throwIfNoEntry:false})?wtPath:null
const launches=new Map()
const windows=process.platform==='win32'
let lastLaunch=0
async function launch(body,res){
  const cli=claudeCli()
  if(!projectFolders().includes(body.cwd)||!fs.existsSync(cli)||Date.now()-lastLaunch<1600)return reply(res,{error:'Start nicht verfügbar. Bitte Projekt prüfen oder kurz warten.'},409)
  lastLaunch=Date.now()
  const sid=randomUUID()
  const configured=hasMod(body.cwd)
  let trust
  if(body.view==='background'){
    const started=await startBackground(...launchArgs(body,sid,cli,wt,configured),body.cwd)
    if(started.error)return reply(res,{error:started.error},500)
    if(started.id){
      launches.set(started.id,{model:body.model||'',interview:body.interview===true})
      refresh()
      return reply(res,{id:started.id})
    }
    // Das Vertrauen in einen Ordner bestätigt nur der Nutzer, einmalig im Terminal.
    trust=true
  }
  const [file,args]=launchArgs({...body,view:trust?'tabs':body.view},sid,cli,wt,configured)
  launches.set(sid,{model:body.model||'',interview:body.interview===true})
  openWindow(body.cwd,cli,file,args,sid,res,{id:sid,trust})
}
function openWindow(cwd,cli,file,args,sid,res,result){
  const finish=err=>err?reply(res,{error:windows?'Start fehlgeschlagen. Prüfe Windows Terminal oder wähle ein einzelnes Fenster.':'Start fehlgeschlagen. Es konnte kein Terminal geöffnet werden. Nutze claude-supervised.sh im Projektordner.'},500):reply(res,result)
  if(!windows)return openTerminal(cwd,file,args,sid,finish)
  if(file===wt){
    const shell=path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe')
    return execFile(shell,['-NoProfile','-NonInteractive','-Command',"$ErrorActionPreference='Stop'; $items=ConvertFrom-Json $env:AS_WT_ARGS; & $env:AS_WT @items; exit $LASTEXITCODE"],{
      env:{...process.env,AS_WT:file,AS_WT_ARGS:JSON.stringify(args)},windowsHide:true,timeout:12000
    },finish)
  }
  const ps=path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe')
  execFile(ps,['-NoProfile','-NonInteractive','-Command',"$ErrorActionPreference='Stop'; Start-Process -FilePath $env:AS_CLI -WorkingDirectory $env:AS_PROJECT -ArgumentList $env:AS_ARGS"],{
    env:{...process.env,AS_CLI:cli,AS_PROJECT:cwd,AS_ARGS:args.map(a=>'"'+a+'"').join(' ')},windowsHide:true,timeout:10000
  },finish)
}
// Öffnet eine Session ohne Fenster im Terminal. Das Fenster darf jederzeit wieder zu.
function attach(body,res){
  const s=sessions.find(x=>x.id===body.session)
  if(!s?.background)return reply(res,{error:'Session beendet.'},404)
  links.get(s.id)?.finish?.('terminal')
  const cli=claudeCli()
  openWindow(s.cwd,cli,...terminalArgs(s.cwd,cli,['attach',s.job],wt),s.id,res,{ok:true})
}
// Neue Releases: Prüfung beim Start und zweimal täglich. Installiert wird nur auf Klick.
let release=null,updating=false
const updateFile='runtime/update.json'
// Der Updater schreibt sein Ergebnis erst nach dem Neustart, deshalb wird die Datei jedes Mal gelesen.
const updateError=()=>!updating&&read(updateFile)?.error||null
async function checkRelease(){release=await findUpdate()}
function startUpdate(res){
  const error=message=>reply(res,{error:message},409)
  if(!release||updating)return error('Gerade ist kein Update möglich.')
  if([...assistant.jobs.values()].some(j=>j.phase!=='ended')||team.view()?.active)return error('Bitte beende zuerst den aktiven Assistenten.')
  if([...links.values()].some(l=>l.ask))return error('Bitte beantworte zuerst die offenen Fragen und Freigaben.')
  const problem=updateProblem()
  if(problem)return error(problem)
  updating=true
  fs.rmSync(updateFile,{force:true})
  const log=fs.openSync('runtime/update.log','w',0o600)
  const child=spawn(process.execPath,['cli.mjs','update',release.version],{detached:true,windowsHide:true,stdio:['ignore',log,log]})
  fs.closeSync(log)
  // Läuft dieser Server am Ende noch, kam es nicht zum Neustart.
  const ended=()=>{
    updating=false
    if(!read(updateFile)?.error)fs.writeFileSync(updateFile,JSON.stringify({error:'Das Update ist fehlgeschlagen. Es wurde nichts geändert.'}))
  }
  child.on('error',ended)
  child.on('exit',ended)
  child.unref()
  reply(res,{ok:true})
}
async function paused(){
  const {code,out}=await claudeRun(claudeCli(),['agents','--json','--all'])
  return code===0?pausedSessions(out,projectFolders()):[]
}
async function resume(body,res){
  const s=(await paused()).find(x=>x.id===body.session)
  if(!s)return reply(res,{error:'Session nicht mehr verfügbar.'},404)
  const started=await resumeBackground(claudeCli(),s)
  refresh()
  reply(res,started,started.id?200:500)
}
let sessions=[],lastView=0
let {limits=[],taken=0}=read('runtime/limits.json')||{}
function refresh(){
  sessions=discover(links).filter(s=>!privateRuns.has(s.id))
  const now=Date.now()
  for(const s of sessions){
    s.ideas=s.ideas.filter(i=>!spawned.has(s.agents[0].turn+'/'+i.id))
    s.configured=hasMod(s.cwd)
    s.launch=launches.get(s.id)
    s.controls=s.online&&links.get(s.id)?.controls
    s.cancelAsk=!!(s.online&&links.get(s.id)?.cancelAsk)
    s.canExit=canExit(s,links.get(s.id))
    s.spawnSupport=!!(s.online&&links.get(s.id)?.spawnCapable)
    if(!s.online){
      const via=sessions.find(x=>x.online&&x.cwd===s.cwd&&links.get(x.id)?.peerSend)
      if(via)s.via=via.id
    }
  }
  assistant.tick(sessions,links,{limits,taken},now)
  team.tick(sessions,links,{limits,taken},now)
  for(const k of sent.keys())if(!sessions.some(s=>k.startsWith(s.id+'/')))sent.delete(k)
  for(const [id,l] of links){
    if(l.command?.kind==='exit'&&l.command.sent&&!sessions.some(s=>s.id===id))l.resolve()
    if(now-l.time>60000&&!l.ask)links.delete(id)
  }
}
function reply(res,data,status=200){
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'})
  res.end(JSON.stringify(data))
}
// Ohne offenes Dashboard geht eine Rückfrage an Claude, damit sie dort oder am Handy beantwortet werden kann.
const dashboardOpen=()=>Date.now()-Math.max(lastView,...[...interviewTabs.values()].map(t=>t.at))<75000
function bridge(body,res){
  const {session,agents,turns,ask,results}=body
  if(!/^[a-f0-9-]{36}$/i.test(session))return reply(res,{},400)
  const link=links.get(session)||{}
  links.set(session,link)
  if(ask){
    const s=sessions.find(x=>x.id===session)
    // Neue Mods fragen alle 20 Sekunden mit derselben Kennung nach, weil Claude längere Anfragen abbricht.
    if(link.ask?.id===ask.id&&link.hold)return link.hold(res)
    if(link.late?.id===ask.id)return reply(res,{proof,answer:link.late.answer})
    const open=!!s?.background&&body.repeat===true
    const inBackground=ask.interview&&[...interviewTabs.values()].some(t=>Date.now()-t.at<75000&&t.ids.has(session))
    if((!(open?dashboardOpen():inBackground)&&Date.now()-(watched.get(session)||0)>4500)||link.ask||ask.input.length>16000)return reply(res,{proof})
    if(!open)ask.expires=Date.now()+(ask.interview?180000:35000)
    link.ask=ask
    let pending,wait
    const finish=answer=>{
      if(link.ask!==ask)return
      clearTimeout(timer)
      clearTimeout(wait)
      link.ask=null
      link.finish=null
      link.hold=null
      const current=pending
      pending=null
      if(current)reply(current,{proof,answer})
      else link.late={id:ask.id,answer}
    }
    const hold=res=>{
      clearTimeout(wait)
      pending=res
      res.on('close',()=>{if(pending===res){pending=null;finish('terminal')}})
      if(body.repeat!==true)return
      wait=setTimeout(()=>{
        if(open&&!dashboardOpen())return finish('terminal')
        pending=null
        reply(res,{proof,answer:'wait'})
        wait=setTimeout(()=>finish('terminal'),5000)
      },20000)
    }
    link.finish=finish
    link.hold=hold
    const timer=open?null:setTimeout(()=>finish('terminal'),ask.expires-Date.now())
    return hold(res)
  }
  if(!Array.isArray(agents))return reply(res,{},400)
  Object.assign(link,{time:Date.now(),agents,turns,peerSend:body.peerSend===true,spawnCapable:body.spawnCapable===true,controls:body.controls,cancelAsk:body.cancelAsk===true})
  const commands=cleanCommands(body.commands)
  if(commands?.length)Object.assign(link,{commands,commandsAt:Date.now()})
  // Neue Skills und Plugins erscheinen spätestens nach einer Minute.
  const wantCommands=!(Date.now()-link.commandsAt<60000)
  if(body.limits?.length){
    const values=body.limits.filter(x=>['five_hour','seven_day'].includes(x.kind)&&Number.isFinite(x.percentUsed)).map(({kind,percentUsed,resetsAt})=>({kind,percentUsed,resetsAt}))
    if(values.length && (!taken||body.measured>taken)){
      limits=values
      taken=Date.now()
      fs.writeFileSync('runtime/limits.json',JSON.stringify({limits,taken}))
    }
  }
  for(const result of results||[])if(link.command?.id===result.id&&(link.command.kind!=='exit'||result.error))link.resolve(result.error,result.spawned)
  const c=link.command
  if(c&&!c.sent&&Date.now()-c.created<4500){
    if(c.owner){
      refresh()
      const engine=team.engine(session,c.owner)||assistant
      const current=sessions.find(x=>x.id===session),job=engine.jobs.get(session)
      if(link.command!==c||job?.id!==c.owner||!engine.canSend(current,link,job,{limits,taken},Date.now())){
        if(link.command===c)link.resolve('Stand geändert.')
        return reply(res,{proof})
      }
    }
    c.sent=true
    return reply(res,{proof,command:c})
  }
  reply(res,{proof,wantCommands})
}
function control(body,res){
  const {session,agent,kind,text,turn}=body
  const error=message=>reply(res,{error:message},409)
  const s=sessions.find(x=>x.id===session)
  const a=s?.agents.find(x=>x.id===agent)
  const relay=kind==='message'&&!!body.via
  if(relay&&(s?.online||s?.via!==body.via))return error('Verbindung geändert. Bitte Empfänger neu auswählen.')
  const link=links.get(relay?body.via:session)
  if(!a||!link||Date.now()-link.time>5500)return error('Mod nicht verbunden.')
  if(team.owns(session))team.stop('Manuelle Steuerung übernommen.')
  const job=assistant.jobs.get(session)
  if(job&&job.phase!=='ended'&&job.mode!=='review')assistant.stop(job,'Manuelle Steuerung übernommen.')
  if(body.closing&&(s.pid!==body.pid||!s.online||link.controls!==4||!['stop','exit','cancelAsk'].includes(kind)))return error('Verbindung geändert. Bitte Session erneut prüfen.')
  if(kind==='cancelAsk'){
    const ask=link.ask
    if(!body.closing||!link.cancelAsk||!ask||ask.id!==body.ask||ask.agent!==agent||link.command)return error('Anfrage hat sich geändert. Bitte erneut prüfen.')
    link.finish(ask.interview?'cancel':'deny')
    return reply(res,{ok:true})
  }
  if(kind==='answer'||kind==='terminal'){
    const ask=link.ask
    if(!ask?.interview||ask.id!==body.ask||ask.agent!==agent)return error('Diese Frage ist nicht mehr offen. Bitte im Terminal prüfen.')
    if(kind==='answer'&&!interviewAnswers(ask,body.answers))return error('Bitte jede Frage beantworten.')
    link.finish(kind==='answer'?body.answers:'terminal')
    return reply(res,{ok:true})
  }
  if(['allow','deny'].includes(kind)){
    if(link.ask?.interview)return error('Die Frage braucht eine Antwort.')
    if(!link.ask||link.ask.id!==body.ask||agent!==link.ask.agent)return error('Freigabe abgelaufen. Im Terminal prüfen.')
    link.finish(kind)
    return reply(res,{ok:true})
  }
  if(link.command)return error('Eine Aktion steht noch aus.')
  if(kind==='message'&&a.state==='done'&&body.resume!==true)return error('Agent inzwischen fertig. Bitte vor einer neuen Runde den Bericht prüfen.')
  if(kind==='spawn'){
    const reason=checkSpawn(s,link,body,spawned)
    if(reason)return error(reason)
  }else if(kind==='exit'){
    if(agent!=='main'||!canExit(s,link))return error('Schließen nur bei inaktiver Session mit aktuellem Mod möglich.')
    // /exit beendet eine Session ohne Fenster nicht. Das kann nur `claude stop`.
    if(s.background)return claudeRun(claudeCli(),['stop',s.job]).then(r=>{
      if(r.code)return error('Claude konnte die Session nicht beenden.')
      refresh()
      reply(res,{ok:true})
    })
  }else if(kind==='stop'){
    if(!turn||turn!==link.turns?.[agent]||body.closing&&link.ask?.id!==body.ask)return error('Runde oder Rückfrage hat sich geändert. Bitte erneut prüfen.')
  }else if(kind!=='message'||typeof text!=='string'||!text.trim()||text.length>2500)return error('Ungültige Nachricht.')
  const command=kind==='message'&&agent==='main'&&!relay?commandOf(text,link.commands):null
  if(command?.terminal)return error('Dieser Befehl geht nur im Terminal.')
  const message=relay&&agent!=='main'?(body.lang==='en'?'Please forward this message to subagent '+agent+' and confirm whether it was delivered. Do not start a replacement agent. Message:\n':'Bitte leite diese Nachricht an den Unteragenten '+agent+' weiter und bestätige, ob die Zustellung geklappt hat. Keinen Ersatzagenten starten. Nachricht:\n')+text:text
  const created=Date.now()
  link.command={session,agent,kind:relay?'peer':kind,text:message,turn,id:randomUUID(),created,resume:body.resume===true}
  if(command)Object.assign(link.command,{kind:'command',name:command.name,args:command.args})
  else if(kind==='message'&&body.interview===true&&agent==='main'&&!s.launch?.interview)link.command.text+='\n\n'+interviewPrompt(body.lang)
  if(kind==='spawn'){
    const task=body.manual===true?'manual/'+body.nonce:turn+'/'+body.idea
    spawned.add(task)
    Object.assign(link.command,{manual:body.manual===true,description:body.manual===true?body.description:i18n.translate(s.ideas.find(i=>i.id===body.idea).title,body.lang),task,mode:body.mode})
  }
  const timer=setTimeout(()=>link.resolve('Keine Bestätigung. Bitte in Claude prüfen.',null,true),kind==='spawn'?30000:8500)
  link.resolve=(msg,started,timeout=false)=>{
    clearTimeout(timer)
    if(kind==='spawn'&&msg&&(!timeout||!link.command.sent))spawned.delete(link.command.task)
    link.command=null
    if(msg)error(msg)
    else if(kind==='spawn'&&!started)error('Claude hat den Start nicht bestätigt.')
    else {
      if(kind==='message'){
        const k=session+'/'+agent
        const history=sent.get(k)||[]
        history.push({ts:created,text:command?commandLine(command):text,mine:true,relay:relay&&agent!=='main'})
        sent.set(k,history.slice(-15))
      }
      reply(res,{ok:true,started})
    }
  }
}
// Fertiger Befehl zum Kopieren, passend zu PowerShell oder sh.
const launcher=windows?"& '"+path.resolve('claude-supervised.cmd').replaceAll("'","''")+"'":"'"+path.resolve('claude-supervised.sh').replaceAll("'","'\\''")+"'"
const assets={'/':['index.html','text/html'],'/i18n.js':['i18n.js','text/javascript'],'/markdown.js':['markdown.js','text/javascript'],'/slash.js':['slash.js','text/javascript'],'/style.css':['style.css','text/css'],'/app.js':['app.js','text/javascript'],'/team.js':['team.js','text/javascript'],'/team.css':['team.css','text/css'],'/assistant.js':['assistant.js','text/javascript'],'/order.js':['order.js','text/javascript'],'/inbox.js':['inbox.js','text/javascript'],'/workspace.js':['workspace.js','text/javascript'],'/close.js':['close.js','text/javascript'],'/logo.svg':['logo.svg','image/svg+xml']}
const server=http.createServer(async(req,res)=>{
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  const url=req.url,h=req.headers
  if(h.host!==host||h.origin&&h.origin!==origin)return reply(res,{},403)
  try{
    if(req.method==='GET'&&Object.hasOwn(assets,url)){
      const [file,type]=assets[url]
      const data=fs.readFileSync('public/'+file)
      res.writeHead(200,{'Content-Type':type+'; charset=utf-8'})
      return res.end(data)
    }
    if(['/bridge','/shutdown'].includes(url)?h['x-supervisor-key']!==key:h['x-supervisor']!=='1'||(h['sec-fetch-site']&&h['sec-fetch-site']!=='same-origin'))return reply(res,{},403)
    if(req.method==='GET'&&url==='/state'){
      lastView=Date.now()
      for(const id of (h['x-visible-sessions']||'').split(','))if(id)watched.set(id,lastView)
      for(const [id,ts] of watched)if(lastView-ts>5000)watched.delete(id)
      return reply(res,{version,release,updating,updateError:updateError(),team:team.view(),sessions:sessions.map(s=>({...s,assistant:assistant.view(s.id)})),now:lastView,limits,taken,tabs:!!wt,claude:fs.existsSync(claudeCli()),projects:projectFolders(),platform:process.platform,launcher})
    }
    if(req.method==='GET'&&url==='/demo')return reply(res,demo())
    if(req.method!=='POST'||!h['content-type']?.startsWith('application/json'))return reply(res,{},405)
    let size=0,parts=[]
    for await(const part of req){size+=part.length;if(size>512000)return reply(res,{},413);parts.push(part)}
    const body=JSON.parse(Buffer.concat(parts))
    if(url==='/bridge')return bridge(body,res)
    if(url==='/shutdown'){
      res.on('finish',()=>process.exit())
      return reply(res,{ok:true})
    }
    if(h.origin!==origin)return reply(res,{},403)
    if(url==='/presence'){
      const now=Date.now()
      for(const [tab,t] of interviewTabs)if(now-t.at>=75000)interviewTabs.delete(tab)
      if(!/^[a-f0-9-]{36}$/.test(body.tab)||!Array.isArray(body.ids))return reply(res,{},400)
      if(body.ids.length)interviewTabs.set(body.tab,{at:now,ids:new Set(body.ids.slice(0,200))})
      else interviewTabs.delete(body.tab)
      return reply(res,{ok:true})
    }
    if(url==='/team'){
      try{return reply(res,await team.request(body,sessions,{limits,taken}))}
      catch(e){return reply(res,{error:e.message},409)}
    }
    if(url==='/assistant'){
      const s=sessions.find(x=>x.id===body.session)
      if(!s)return reply(res,{error:'Session beendet.'},404)
      try{
        if(body.op==='start'&&body.mode==='auto'&&team.overlaps(s))throw Error('Im Projekt läuft bereits die Claude-Begleitung.')
        const result=assistant.request(s,body,{limits,taken})
        if(body.op==='start')assistant.tick(sessions,links,{limits,taken})
        return reply(res,result)
      }catch(e){return reply(res,{error:e.message},409)}
    }
    if(url==='/update')return startUpdate(res)
    if(url==='/update-seen'){
      fs.rmSync(updateFile,{force:true})
      return reply(res,{ok:true})
    }
    if(url==='/launch')return await launch(body,res)
    if(url==='/attach')return attach(body,res)
    if(url==='/paused')return reply(res,{sessions:await paused()})
    if(url==='/resume')return await resume(body,res)
    if(url==='/inbox'){
      const s=sessions.find(x=>x.id===body.session)
      if(!s)return reply(res,{error:'Session beendet.'},404)
      const rows=inbox.collectReplies(s,body.after,a=>messagesFor(s.id,a.id),a=>reportFor(s.id,a.id))
      return reply(res,{rows})
    }
    if(url==='/commands'){
      if(body.demo===true)return reply(res,{commands:demoCommands,ready:true})
      const link=links.get(body.session)
      if(!sessions.some(s=>s.id===body.session))return reply(res,{error:'Session beendet.'},404)
      return reply(res,{commands:(link?.commands||[]).filter(c=>!c.terminal),ready:!!link?.commands})
    }
    if(url==='/messages'){
      const {session,agent}=body
      if(!sessions.some(s=>s.id===session&&s.agents.some(a=>a.id===agent)))return reply(res,{error:'Session beendet.'},404)
      const actual=messagesFor(session,agent).map(m=>m.mine?{...m,text:withoutInterview(m.text)}:m)
      const messages=[...actual,...(sent.get(session+'/'+agent)||[]).filter(m=>!actual.some(a=>a.mine&&a.text===m.text&&Math.abs(a.ts-m.ts)<120000))]
      const report=reportFor(session,agent)
      if(report)messages.push({ts:sessions.find(s=>s.id===session).agents.find(a=>a.id===agent).last,text:report,report:true})
      return reply(res,{messages:messages.sort((a,b)=>a.ts-b.ts)})
    }
    if(url==='/report'){
      const text=reportFor(body.session,body.agent)
      return text?reply(res,{text}):reply(res,{error:'Bericht nicht mehr verfügbar.'},404)
    }
    if(url==='/demo')return reply(res,demo(body))
    if(url==='/act')return control(body,res)
    reply(res,{},404)
  }catch{if(!res.headersSent)reply(res,{},400)}
})
server.on('error',e=>{console.error(e.message);process.exit(1)})
server.listen(port,'127.0.0.1',()=>{
  for(const dir of ['runtime',sharedDir()]){
    fs.mkdirSync(dir,{recursive:true,mode:0o700})
    for(const [name,value] of Object.entries({key,proof}))fs.writeFileSync(path.join(dir,name),value,{mode:0o600})
  }
  fs.writeFileSync('runtime/pid',String(process.pid))
  refresh()
  setInterval(refresh,1400)
  checkRelease()
  setInterval(checkRelease,12*3600000)
  console.log(origin)
})
