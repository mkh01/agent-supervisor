import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {applyUpdate,checksAllowed,findUpdate,older,updateProblem,version} from './update.mjs'
import {notesFor} from './.github/release.mjs'

test('Nur ein neuerer Release wird angeboten, Fehler bleiben still',async()=>{
  const answer=tag=>async()=>({ok:true,json:async()=>({tag_name:tag})})
  assert.equal((await findUpdate({current:'0.9.0',get:answer('v0.10.0')})).version,'0.10.0')
  for(const tag of ['v0.9.0','v0.8.9','v1.0.0-beta','v1.0.0;x',undefined])assert.equal(await findUpdate({current:'0.9.0',get:answer(tag)}),null)
  assert.equal(await findUpdate({get:async()=>{throw Error('offline')}}),null)
  assert.equal(await findUpdate({get:async()=>({ok:false})}),null)
  assert.equal(checksAllowed({AGENT_SUPERVISOR_UPDATE_CHECK:'off'}),false)
  assert.ok(checksAllowed({})&&older('0.9.9','0.10.0')&&!older('1.0.0','1.0.0'))
})
test('Jede Version hat einen Eintrag im Changelog',()=>{
  const log=fs.readFileSync('CHANGELOG.md','utf8')
  assert.ok(notesFor(log,version),'CHANGELOG.md: '+version)
  assert.equal(notesFor('# C\n\n## 1.1.0\n\n- neu\n\n## 1.0.0\n- alt\n','1.1.0'),'- neu')
  assert.equal(notesFor(log,'99.0.0'),undefined)
})
test('Update schützt eigene Änderungen und stellt bei Fehlern die alte Version her',async t=>{
  const base=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'supervisor update ü-')))
  t.after(()=>fs.rmSync(base,{recursive:true,force:true,maxRetries:5,retryDelay:200}))
  const source=path.join(base,'source')
  const git=(dir,...args)=>execFileSync('git',['-C',dir,'-c','user.name=Test','-c','user.email=test@example.com','-c','commit.gpgsign=false','-c','core.autocrlf=false',...args],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
  const write=(dir,name,text)=>fs.writeFileSync(path.join(dir,name),text)
  const release=(v,more={},node='>=22.18')=>{
    write(source,'package.json',JSON.stringify({version:v,engines:{node}}))
    for(const [name,text] of Object.entries(more))write(source,name,text)
    git(source,'add','.');git(source,'commit','-qm',v);git(source,'tag','v'+v)
  }
  fs.mkdirSync(source);git(source,'init','-q')
  release('1.0.0',{'app.txt':'eins'})
  const clones=['good','dirty','commits','file','broken','node'].map(name=>{git(base,'clone','-q',source,path.join(base,name));return path.join(base,name)})
  const [good,dirty,commits,file,broken,node]=clones
  release('1.1.0',{'app.txt':'zwei','neu.txt':'neu'})
  release('1.2.0',{},'>=99')
  const run=async(dir,next='1.1.0',starts=[0],stops=0)=>{
    const calls=[]
    const result=await applyUpdate(next,{dir,remote:source,stop:async()=>{calls.push('stop');return stops},start:async()=>{calls.push('start');return starts.shift()??0}})
    return {...result,calls:calls.join()}
  }
  const text=(dir,name='app.txt')=>fs.readFileSync(path.join(dir,name),'utf8')

  write(good,'notizen.txt','privat')
  assert.deepEqual(await run(good),{ok:true,calls:'stop,start'})
  assert.equal(text(good),'zwei');assert.equal(text(good,'notizen.txt'),'privat')
  assert.equal(git(good,'status','--porcelain','--untracked-files=no'),'')

  write(dirty,'app.txt','meins')
  const kept=await run(dirty)
  assert.match(kept.error,/eigene Änderungen/);assert.equal(kept.calls,'');assert.equal(text(dirty),'meins')

  write(commits,'app.txt','mein Commit');git(commits,'commit','-qam','mine')
  const own=await run(commits)
  assert.match(own.error,/eigene Commits/);assert.equal(own.calls,'');assert.equal(text(commits),'mein Commit')

  write(file,'neu.txt','meine Datei')
  const blocked=await run(file)
  assert.match(blocked.error,/im Weg/);assert.equal(blocked.calls,'stop,start')
  assert.equal(text(file,'neu.txt'),'meine Datei');assert.equal(text(file),'eins')

  const old=git(broken,'rev-parse','HEAD')
  const back=await run(broken,'1.1.0',[1,0])
  assert.match(back.error,/alte Version wurde wiederhergestellt/);assert.equal(back.calls,'stop,start,stop,start')
  assert.equal(git(broken,'rev-parse','HEAD'),old);assert.equal(text(broken),'eins')

  assert.match((await run(node,'1.2.0')).error,/neueres Node/)
  assert.match((await run(node,'9.9.9')).error,/nicht geladen/)
  assert.match((await run(node,'1.1.0',[],1)).error,/nicht gestoppt/)
  assert.equal(text(node),'eins')

  const zip=path.join(good,'kopie');fs.mkdirSync(zip)
  assert.match(updateProblem(zip),/nicht mit Git/)
  assert.match(updateProblem(base),/nicht mit Git/)
})
