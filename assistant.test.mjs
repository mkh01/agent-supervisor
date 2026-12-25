import test from 'node:test'
import assert from 'node:assert/strict'
import {Assistant,budget,clean,plans,context} from './assistant.mjs'
import {validateReview} from './codex.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const flush=()=>new Promise(resolve=>setImmediate(resolve))
const correction={decision:'correct',reason:'Beleg fehlt.',draft:'Bitte prüfe die Sortierung mit 20 Beispielen.'}
function scenario(analyze=async()=>correction){
  const now=Date.now()
  const main={id:'main',finished:true,state:'idle',last:now-12000,replyAt:now-12000}
  const s={id:'s',pid:42,cwd:'work',online:true,ideaKey:10,agents:[main],alerts:[]}
  const history=[]
  const a=new Assistant(analyze,()=>({Antwort:'Bericht',Team:[]}),()=>history)
  const link={turns:{},agents:[],time:now}
  const usage={taken:now,limits:['five_hour','seven_day'].map(kind=>({kind,percentUsed:30,resetsAt:new Date(now+7200000).toISOString()}))}
  const config={op:'start',mode:'auto',pid:42,focus:'Sortierung verbessern',consent:true,authorize:true,hours:1,max:3,cap:95}
  const start=(args={})=>a.request(s,{...config,...args},usage,now)
  const tick=()=>a.tick([s],new Map([['s',link]]),usage,now)
  return {a,main,s,link,history,usage,start,tick,now,get:()=>a.view(s.id),config}
}
test('Zweite Meinung und vorgemerkte Prüfung senden nie an Claude',async()=>{
  for(const mode of ['after','review']){
    const {main,start,tick,get,link}=scenario()
    main.state='busy';main.finished=false
    start({mode});tick();await flush()
    assert.equal(get().phase,mode==='after'?'waiting':'ended')
    main.state='idle';main.finished=true
    tick();await flush();tick()
    assert.equal(get().log.length,1)
    assert.equal(get().log[0].draft,correction.draft)
    assert.equal(link.command,undefined)
  }
})
test('Wartende Unteragenten ohne Rückfrage blockieren die Übergabe, die Vormerkung bleibt bestehen',async()=>{
  for(const mode of ['after','auto']){
    const x=scenario()
    x.s.agents.push({id:'worker',state:'waiting'})
    x.start({mode});x.tick();await flush()
    assert.equal(x.get().phase,'waiting')
    assert.ok(!x.link.command)
    x.s.agents[1].state='done'
    x.tick();await flush()
    assert.equal(x.get().log.length,1)
  }
})
test('Automatik prüft nach jeder Antwort, stoppt bei Wiederholung und dupliziert nichts',async()=>{
  const {start,tick,get,link,s,main,history}=scenario()
  start();tick();await flush();tick()
  assert.equal(link.command.agent,'main')
  assert.equal(link.command.idleOnly,true)
  const text=link.command.text
  assert.ok(text.includes(correction.draft))
  link.command.sent=true
  link.resolve()
  tick();tick();await flush()
  assert.equal(get().log.length,1)
  s.ideaKey++;main.replyAt++
  history.push({mine:true,text})
  tick();await flush();tick()
  assert.equal(get().count,1)
  assert.equal(get().phase,'ended')
  assert.match(get().note,/Doppelter/)
  assert.equal(link.command,null)
})
test('Automatik benötigt Zustimmung, sicheren Rahmen, Projekttrennung und frische Limits',()=>{
  const {a,s,start,usage,config,now}=scenario()
  for(const bad of [{pid:41},{focus:''},{authorize:false},{consent:false},{max:100},{hours:0},{cap:100}]){
    assert.throws(()=>start(bad))
  }
  assert.ok(budget({...usage,taken:now-1000000},95,now))
  assert.ok(budget({taken:now,limits:[usage.limits[0]]},95,now))
  usage.limits[1].percentUsed=95
  assert.throws(()=>start(),/Wochenlimit/)
  usage.limits[1].percentUsed=91
  start()
  assert.throws(()=>a.request({...s,id:'s2'},config,usage),/selben Projekt/)
  assert.throws(()=>start(),/bereits aktiv/)
})
test('Standwechsel, Rückfrage, fehlende Verbindung, Verbrauch und manuelles Stoppen sperren die Übergabe',async()=>{
  for(const change of [x=>x.s.ideaKey++,x=>x.main.replyAt++,x=>x.main.ask={},x=>x.main.interview={},
    x=>x.s.online=false,x=>x.usage.limits[0].percentUsed=98,x=>x.link.turns.main='T',
    x=>x.link.agents.push({status:'running'}),x=>x.s.alerts.push({level:2}),x=>x.a.jobs.get('s').until=x.now,
    x=>x.a.request(x.s,{op:'stop',run:x.get().run},x.usage)]){
    const x=scenario()
    x.start();x.tick();await flush()
    change(x);x.tick()
    assert.equal(x.get().phase,'ended')
    assert.ok(!x.link.command)
  }
})
test('Stoppen vor Mod-Puls und Abbruch während der Analyse bleiben wirksam',async()=>{
  const x=scenario()
  x.start();x.tick();await flush();x.tick()
  assert.ok(x.link.command)
  x.a.request(x.s,{op:'stop',run:x.get().run},x.usage)
  assert.equal(x.link.command,null)
  let resolve
  const y=scenario(()=>new Promise(r=>resolve=r))
  y.start();y.tick()
  y.a.request(y.s,{op:'stop',run:y.get().run},y.usage)
  resolve(correction);await flush();y.tick()
  assert.equal(y.get().log.length,0)
  assert.ok(!y.link.command)
})
test('Grenze von einem Auftrag, keine automatische Antwort auf Entscheidungen und kein Retry bei Fehlern',async()=>{
  for(const decision of ['next','done','ask','error']){
    const x=scenario(async()=>{if(decision==='error')throw Error('offline');return {...correction,decision}})
    x.start({max:1});x.tick();await flush();x.tick()
    if(decision==='next')x.link.resolve()
    x.tick()
    assert.equal(x.get().phase,'ended')
    assert.equal(x.get().count,decision==='next'?1:0)
    assert.ok(!x.link.command)
  }
})
test('Nur explizit gewählter Plan, begrenzter Auszug, kein Zugriff über Pfadwechsel',()=>{
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'advisor-test-'))
  const s={cwd,agents:[{}],alerts:[]}
  const file=path.join(cwd,'backlog.md')
  try{
    fs.writeFileSync(file,'token=abcdef\n'+'x'.repeat(8000))
    assert.deepEqual(plans(cwd),['backlog.md'])
    const link=cwd+'-link'
    fs.symlinkSync(cwd,link,'junction')
    try{
      assert.deepEqual(plans(link),['backlog.md'])
      assert.ok(context({...s,cwd:link},'backlog.md').Plan)
      fs.symlinkSync(cwd,path.join(cwd,'docs'),'junction')
      assert.deepEqual(plans(cwd),['backlog.md'])
    }finally{
      fs.rmSync(path.join(cwd,'docs'),{force:true,recursive:true})
      fs.unlinkSync(link)
    }
    assert.equal(context(s).Plan,'')
    assert.ok(context(s,'backlog.md').Plan.length<5050)
    assert.ok(!context(s,'backlog.md').Plan.includes('abcdef'))
    assert.throws(()=>context(s,'../backlog.md'))
    assert.ok(!clean('Bearer abcd1234',100).includes('abcd1234'))
  }finally{fs.unlinkSync(file);fs.rmdirSync(cwd)}
})
test('Ungültige Antworten werden nicht in Aufträge umgewandelt',()=>{
  assert.throws(()=>validateReview({...correction,decision:'approve'}))
  assert.throws(()=>validateReview({...correction,draft:''}))
  assert.equal(validateReview({...correction,decision:'done'}).draft,'')
})
