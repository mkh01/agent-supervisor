// Simulates a new user: fresh copy, empty home folder, start, session, launch and stop.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import http from 'node:http'
import {spawn} from 'node:child_process'
import {once} from 'node:events'

const windows=process.platform==='win32'
const freePort=async()=>{
  const s=http.createServer().listen(0,'127.0.0.1')
  await once(s,'listening')
  const {port}=s.address()
  s.close();await once(s,'close')
  return port
}
test('Neuer Nutzer: Start, Diagnose, Session und Stopp',{timeout:60000},async t=>{
  const base=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'neuer nutzer ü-')))
  const dir=name=>{const d=path.join(base,name);fs.mkdirSync(d,{recursive:true});return d}
  const home=dir('home'),bin=dir('bin'),projects=dir('projects'),demo=dir("projects/it's demo")
  const app=path.join(dir('app'),'agent-supervisor')
  fs.cpSync('.',app,{recursive:true,filter:f=>!['.git','runtime','node_modules'].includes(path.basename(f))})
  const port=await freePort(),url='http://127.0.0.1:'+port
  const env={...process.env,HOME:home,USERPROFILE:home,APPDATA:path.join(home,'roaming'),AGENT_SUPERVISOR_TEST_PORT:String(port),AGENT_SUPERVISOR_PROJECTS:projects,AGENT_SUPERVISOR_UPDATE_CHECK:'off'}
  for(const k of ['LOCALAPPDATA','CLAUDE_CONFIG_DIR','SUPERVISOR_KEY','SUPERVISOR_PROOF','AGENT_SUPERVISOR_CODEX'])delete env[k]
  if(windows)env.LOCALAPPDATA=path.join(home,'local')
  env.AGENT_SUPERVISOR_CLAUDE=path.join(base,'missing')
  const record=path.join(base,'claude.txt')
  const cli=(args,more={})=>new Promise(resolve=>{
    const child=spawn(process.execPath,[path.join(app,'cli.mjs'),...args],{cwd:demo,env:{...env,...more}})
    let out=''
    child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>out+=d)
    child.on('close',code=>resolve({code,out}))
  })
  const api=(route,body)=>fetch(url+route,{method:body?'POST':'GET',headers:{'X-Supervisor':'1','Content-Type':'application/json',Origin:url},body:body&&JSON.stringify(body)})
  t.after(async()=>{await cli(['stop']);fs.rmSync(base,{recursive:true,force:true,maxRetries:5,retryDelay:200})})

  // Without Claude Code the diagnosis names the problem, and the dashboard still starts.
  const before=await cli(['doctor'])
  assert.equal(before.code,1)
  assert.match(before.out,/\[missing\] Claude Code/)
  const first=await cli(['start','--no-open'])
  assert.equal(first.code,0,first.out)
  assert.match(first.out,/Claude Code was not found/)
  assert.equal((await (await api('/state')).json()).claude,false)
  assert.match((await cli(['start','--no-open'])).out,/already running/)
  assert.ok((await (await api('/demo')).json()).sessions.length)
  const shared=windows?path.join(env.LOCALAPPDATA,'AgentSupervisor'):path.join(home,'.agent-supervisor')
  assert.match(fs.readFileSync(path.join(shared,'key'),'utf8'),/^[a-f0-9]{64}$/)
  if(!windows)assert.equal(fs.statSync(path.join(shared,'key')).mode&0o777,0o600)

  // Other websites and programs without the key cannot stop the dashboard.
  assert.equal((await fetch(url+'/shutdown',{method:'POST',headers:{'Content-Type':'application/json','X-Supervisor':'1'},body:'{}'})).status,403)

  // A running Claude session appears with its history.
  const id='12345678-1234-1234-1234-123456789012'
  const store=path.join(home,'.claude','projects',demo.replace(/[^a-zA-Z0-9]/g,'-'))
  fs.mkdirSync(store,{recursive:true});fs.mkdirSync(path.join(home,'.claude','sessions'))
  fs.writeFileSync(path.join(store,id+'.jsonl'),JSON.stringify({type:'user',timestamp:new Date().toISOString(),message:{role:'user',content:'Hello world'}})+'\n')
  fs.writeFileSync(path.join(home,'.claude','sessions',process.pid+'.json'),JSON.stringify({pid:process.pid,sessionId:id,cwd:demo,status:'idle',startedAt:Date.now(),updatedAt:Date.now()}))
  let state
  for(let i=0;i<25&&!state?.sessions.length;i++){await new Promise(r=>setTimeout(r,200));state=await (await api('/state')).json()}
  assert.equal(state.sessions[0]?.title,'Hello world')
  assert.deepEqual(state.projects,[demo])

  if(!windows){
    // Stand-ins for Claude Code and the terminal check the full launch path.
    const script=(name,text)=>{const f=path.join(bin,name);fs.writeFileSync(f,'#!/bin/sh\n'+text+'\n',{mode:0o755});return f}
    const claude=script('claude','case "$1" in --version) echo "2.1.358 (Claude Code)";; --bg) echo "Workspace not trusted." >&2; exit 1;; auth) echo \'{"loggedIn":true}\';; *) { pwd -P; printf "%s\\n" "key:${#SUPERVISOR_KEY}" "$@"; } > "'+record+'";; esac')
    script(process.platform==='darwin'?'osascript':'gnome-terminal','for last; do :; done\ncase "$last" in "/bin/sh "*) eval "$last";; *) /bin/sh "$last";; esac')
    const more={AGENT_SUPERVISOR_CLAUDE:claude,PATH:bin+':'+process.env.PATH}
    assert.equal((await cli(['stop'])).code,0)
    const start=spawn(path.join(app,'start.sh'),['--no-open'],{env:{...env,...more}})
    assert.equal((await once(start,'close'))[0],0)
    const good=await cli(['doctor'],more)
    assert.equal(good.code,0,good.out)
    const res=await api('/launch',{cwd:demo,interview:true,lang:'en'})
    assert.equal(res.status,200)
    let lines=''
    for(let i=0;i<25&&!lines;i++){await new Promise(r=>setTimeout(r,100));try{lines=fs.readFileSync(record,'utf8')}catch{}}
    assert.ok(lines.startsWith(demo+'\nkey:0\n--session-id\n'),lines)
    assert.match(lines,/Interview mode\./)
    assert.ok(lines.includes('--plugin-dir\n'+path.join(app,'mod')))
    assert.ok(!fs.readdirSync(path.join(app,'runtime')).some(f=>f.startsWith('launch-')))
    // Untrusted folders open a terminal once instead of a windowless session.
    await new Promise(r=>setTimeout(r,1700))
    assert.equal((await (await api('/launch',{cwd:demo,view:'background'})).json()).trust,true)
    await new Promise(r=>setTimeout(r,500))
    assert.equal((await cli(['claude','--resume'],more)).code,0)
    assert.equal(fs.readFileSync(record,'utf8'),[demo,'key:64','--plugin-dir',path.join(app,'mod'),'--resume',''].join('\n'))
  }
  const end=await cli(['stop'])
  assert.equal(end.code,0,end.out)
  assert.match(end.out,/stopped/)
  await assert.rejects(fetch(url))

  // A port used by another program gives a clear message.
  const other=http.createServer((q,r)=>r.end('something else')).listen(port,'127.0.0.1')
  await once(other,'listening')
  const busy=await cli(['start','--no-open'])
  other.closeAllConnections();other.close()
  assert.equal(busy.code,1)
  assert.match(busy.out,/used by another program/)
})
