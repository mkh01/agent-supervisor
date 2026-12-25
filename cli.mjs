#!/usr/bin/env node
// Start, stop and check the dashboard on Windows, macOS and Linux.
import fs from 'node:fs'
import path from 'node:path'
import {spawn,spawnSync,execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {createInterface} from 'node:readline/promises'
import {claudeCli,codexCli,projectFolders,port} from './paths.mjs'
import {hasTerminal} from './terminal.mjs'
import {applyUpdate,findUpdate,older,updateProblem,version} from './update.mjs'
import i18n from './public/i18n.js'

const root=fileURLToPath(new URL('.',import.meta.url))
const url='http://127.0.0.1:'+port
const runtime=name=>path.join(root,'runtime',name)
const read=name=>{try{return fs.readFileSync(runtime(name),'utf8').trim()}catch{return ''}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const windows=process.platform==='win32'
const tested='2.1.358'
// 'ours', 'other' or null when nothing listens.
async function probe(){
  try{return (await (await fetch(url,{signal:AbortSignal.timeout(2500)})).text()).includes('Agent Supervisor')?'ours':'other'}
  catch(e){return e.cause?.code==='ECONNREFUSED'?null:'other'}
}
const run=(file,args)=>{
  const r=spawnSync(file,args,{encoding:'utf8',timeout:20000,windowsHide:true})
  return r.status===0?r.stdout.trim():null
}
function openBrowser(){
  const [file,args]=windows?['explorer.exe',[url+'/']]:[process.platform==='darwin'?'open':'xdg-open',[url+'/']]
  const child=spawn(file,args,{detached:true,stdio:'ignore'})
  child.on('error',()=>{})
  child.unref()
}
const english=text=>i18n.translate(text,'en')
// Die neue Version startet als eigener Prozess, damit ihr eigener Code läuft.
const restart=()=>spawnSync(process.execPath,[path.join(root,'cli.mjs'),'start','--no-open','--no-update'],{cwd:root,stdio:['ignore','inherit','inherit'],windowsHide:true}).status??1
async function update(next){
  if(!next){
    const found=await findUpdate()
    if(!found){
      console.log('No newer release found. You have version '+version+'.')
      return 0
    }
    next=found.version
  }
  console.log('Updating to version '+next+' …')
  const result=await applyUpdate(next,{stop,start:restart})
  fs.mkdirSync(path.join(root,'runtime'),{recursive:true,mode:0o700})
  fs.writeFileSync(runtime('update.json'),JSON.stringify({version:next,...result}))
  if(result.error){
    console.error(english(result.error))
    return 1
  }
  console.log('Updated to version '+next+'. In sessions that are already open, enter /reload-plugins once.')
  return 0
}
async function offerUpdate(){
  const found=await findUpdate()
  if(!found)return
  console.log('Version '+found.version+' is available. You have '+version+'. What is new: '+found.url)
  const problem=updateProblem()
  if(problem)return console.log(english(problem))
  const prompt=createInterface({input:process.stdin,output:process.stdout})
  const answer=await prompt.question('Update now? [Y/n] ').catch(()=>'n')
  prompt.close()
  return /^(?:|y|yes|j|ja)$/i.test(answer.trim())?found.version:undefined
}
async function start(open,ask){
  if(older(process.versions.node,'22.18')){
    console.error('Node.js 22.18 or newer is required, found '+process.versions.node+'. Download: https://nodejs.org/')
    return 1
  }
  const next=ask&&await offerUpdate()
  if(next&&await update(next)===0){
    if(open)openBrowser()
    return 0
  }
  const state=await probe()
  if(state==='other'){
    console.error('Port '+port+' is used by another program. Close it and try again.')
    return 1
  }
  if(!state){
    fs.mkdirSync(path.join(root,'runtime'),{recursive:true,mode:0o700})
    const log=fs.openSync(runtime('server.log'),'w',0o600)
    let ended=false
    const child=spawn(process.execPath,[path.join(root,'server.mjs')],{cwd:root,detached:true,windowsHide:true,stdio:['ignore',log,log]})
    child.on('error',()=>ended=true)
    child.on('exit',()=>ended=true)
    child.unref()
    let ready=false
    for(let i=0;i<60&&!ready&&!ended;i++){await sleep(200);ready=await probe()==='ours'}
    if(!ready){
      console.error('The dashboard did not start. Details:\n'+(read('server.log').split('\n').slice(-15).join('\n')||'(no output)'))
      return 1
    }
  }
  console.log('Agent Supervisor is '+(state?'already running':'running')+': '+url+'/')
  if(!fs.existsSync(claudeCli()))console.log('Claude Code was not found. You can still try the simulation. For help, run: node cli.mjs doctor')
  if(open)openBrowser()
  return 0
}
async function stop(){
  if(await probe()!=='ours'){
    console.log('Agent Supervisor is not running.')
    return 0
  }
  const res=await fetch(url+'/shutdown',{method:'POST',headers:{'Content-Type':'application/json','X-Supervisor-Key':read('key')},body:'{}'}).catch(()=>null)
  // Servers from before version 0.3 do not know /shutdown. Check the process before ending it.
  if(!res?.ok&&windows)try{
    execFileSync('powershell.exe',['-NoProfile','-Command',"$id=[int]$env:AS_PID; $l=Get-NetTCPConnection -LocalPort $env:AS_PORT -LocalAddress 127.0.0.1 -State Listen; if($l.OwningProcess -eq $id){$p=Get-CimInstance Win32_Process -Filter ('ProcessId='+$id); if($p.Name -eq 'node.exe' -and $p.CommandLine.Trim() -match '\\sserver\\.mjs$'){Stop-Process -Id $id}}"],
      {env:{...process.env,AS_PID:read('pid'),AS_PORT:String(port)},windowsHide:true,stdio:'ignore'})
  }catch{}
  for(let i=0;i<25;i++){
    if(!await probe()){console.log('Agent Supervisor stopped. Claude sessions keep running.');return 0}
    await sleep(200)
  }
  console.error('Agent Supervisor could not be stopped. It may have been started from another folder.')
  return 1
}
async function doctor(){
  let failed=false
  const line=(ok,text,hint)=>{
    if(ok===false)failed=true
    console.log((ok?'[ok]      ':ok===false?'[missing] ':'[note]    ')+text+(ok||!hint?'':'\n          '+hint))
  }
  line(true,'Agent Supervisor '+version)
  line(!older(process.versions.node,'22.18'),'Node.js '+process.versions.node,'Install 22.18 or newer: https://nodejs.org/')
  const claude=claudeCli(),found=fs.existsSync(claude)
  const installed=found&&run(claude,['--version'])?.match(/\d+\.\d+\.\d+/)?.[0]
  line(!!installed,'Claude Code '+(installed||'')+(found?' ('+claude+')':''),found?'It was found but does not run. Try: claude --version':'Install it: https://code.claude.com/docs/en/setup or set AGENT_SUPERVISOR_CLAUDE to its full path.')
  if(installed){
    if(older(installed,tested))line(null,'This version is older than the tested version '+tested+'.','Run: claude update')
    let auth
    try{auth=JSON.parse(run(claude,['auth','status','--json']))}catch{}
    line(auth?.loggedIn?true:null,auth?.loggedIn?'Claude login':'Claude login could not be confirmed.','Run claude once and sign in.')
  }
  const folder=path.resolve(root,process.env.AGENT_SUPERVISOR_PROJECTS||'..')
  const count=projectFolders(folder).length
  line(count?true:null,count+' project folders in '+folder,'Set AGENT_SUPERVISOR_PROJECTS to the folder that contains your projects.')
  line(hasTerminal()||null,'Terminal for new sessions','No supported terminal was found. Start sessions with claude-supervised.sh instead.')
  line(fs.existsSync(codexCli())||null,'Codex CLI (optional)','Only needed for the Codex assistant.')
  const state=await probe()
  line(state!=='other','Port '+port+(state==='ours'?', dashboard is running':state?' is used by another program':' is free'),'Close the other program.')
  console.log(failed?'\nPlease fix the missing items above.':'\nReady.')
  return failed?1:0
}
async function claude(args){
  const key=read('key'),proof=read('proof'),file=claudeCli()
  if(!key||!proof||await probe()!=='ours'){
    console.error('Please start Agent Supervisor first.')
    return 1
  }
  if(!fs.existsSync(file)){
    console.error('Claude Code was not found. Run: node cli.mjs doctor')
    return 1
  }
  // Ctrl+C belongs to Claude, not to this launcher.
  process.on('SIGINT',()=>{})
  return new Promise(resolve=>{
    const child=spawn(file,['--plugin-dir',path.join(root,'mod'),...args],{stdio:'inherit',env:{...process.env,SUPERVISOR_KEY:key,SUPERVISOR_PROOF:proof}})
    child.on('error',e=>{console.error(e.message);resolve(1)})
    child.on('exit',code=>resolve(code??1))
  })
}
const [command='start',...args]=process.argv.slice(2)
const commands={start:()=>start(!args.includes('--no-open'),!args.includes('--no-update')&&!!process.stdin.isTTY&&!!process.stdout.isTTY),stop,update:()=>update(args[0]),doctor,claude:()=>claude(args)}
if(Object.hasOwn(commands,command))process.exitCode=await commands[command]()
else{
  console.log('Usage: node cli.mjs start [--no-open] [--no-update] | stop | update | doctor | claude [arguments]')
  process.exitCode=command==='help'||command==='--help'?0:1
}
