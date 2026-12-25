import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Team,compare} from './team.mjs'
import {Assistant} from './assistant.mjs'
import {decode} from './claude.mjs'

const flush=()=>new Promise(resolve=>setImmediate(resolve))
const now=Date.now()
const usage={taken:now,limits:['five_hour','seven_day'].map(kind=>({kind,percentUsed:30,resetsAt:new Date(now+7200000).toISOString()}))}
const act=target=>({kind:'main',target,title:'Test',task:'Prüfe nur den Bereich '+target})
function setup(fake){
  const list=['red','blue','other'].map((id,n)=>({id,pid:n+10,title:id,online:true,cwd:'work',ideaKey:100,
    agents:[{id:'main',state:'idle',finished:true,replyAt:now-6000,last:now-6000,preview:'done',trail:[]}],alerts:[]}))
  const links=new Map(list.map(s=>[s.id,{turns:{},agents:[],time:now}]))
  const inputs=[]
  const codex=new Assistant()
  const team=new Team(codex,async (input,signal,opts)=>{
    inputs.push(input)
    if(fake)return fake(input,signal,opts)
    return {answer:'Test',actions:[act(input.ziel||(input.sessions.length===1?'A':'B'))],tokens:34}
  })
  const req={op:'ask',ids:['red','blue'],mode:'check',consent:true,read:true,model:'haiku',request:randomUUID()}
  const ask=(changes={})=>team.request({...req,...changes},list,usage)
  const start=(changes={})=>ask({op:'start',goals:['Frontend Navigation','Backend Datentypen'],cap:95,hours:2,max:1,authorize:true,...changes})
  const tick=()=>team.tick(list,links,usage,now)
  return {list,team,links,codex,ask,start,tick,inputs}
}
test('Zwei ausgewählte Sessions, Entwurf an B, keine Übergabe. Verlauf je Auswahl isoliert.',async()=>{
  const {ask,inputs,links}=setup()
  const r=await ask()
  assert.equal(r.history[0].actions[0].id,'blue')
  assert.deepEqual(inputs[0].sessions.map(x=>x.title),['red','blue'])
  assert.ok(!links.get('blue').command)
  await ask({mode:'chat',text:'Warum?'})
  assert.equal(inputs[1].verlauf.length,1)
  await ask({ids:['red']})
  assert.equal(inputs[2].verlauf.length,0)
  await ask({op:'clear'})
  assert.deepEqual((await ask({op:'inspect'})).history,[])
})
test('Eingaben, Projektauswahl und Modellantworten werden geprüft',async()=>{
  const {ask,list,start}=setup()
  await assert.rejects(ask({ids:['red','red']}))
  await assert.rejects(ask({ids:['absent']}))
  await assert.rejects(ask({consent:false}))
  await assert.rejects(start({authorize:false}))
  await assert.rejects(start({goals:['Menü bearbeiten','Menü bearbeiten']}))
  list[1].cwd='another'
  await assert.rejects(ask(),/gemeinsamen/)
  await ask({read:false})
  const out={structured_output:{answer:'ok',actions:[act('B')]},usage:{input_tokens:10,output_tokens:12,cache_read_input_tokens:100}}
  assert.equal(decode(out,['A','B']).tokens,22)
  assert.throws(()=>decode(out,['A']))
})
test('Schnittmenge berücksichtigt Pfad, Projekt, Zeit und erfolgreiche Schreibzugriffe',()=>{
  const {list}=setup()
  function event(name,file,state='ok',ts=now){return {name,file,state,ts}}
  list[0].agents[0].trail=[event('Read','guide'),event('Edit','lib/test'),event('Write','a/app'),event('Edit','fail','error'),event('Edit','old','ok',now-7200001)]
  list[1].agents[0].trail=[event('Read','guide'),event('Write','LIB/test'),event('Edit','b/app'),event('Edit','fail'),event('Edit','old')]
  const pairs=()=>compare(list,now,e=>e.file)[0]
  assert.deepEqual(pairs().files,['lib/test'])
  assert.equal(pairs().reads,1)
  list[1].cwd='different'
  assert.equal(pairs().changes,0)
})
test('Zwei Hauptagenten im selben Projekt erhalten getrennte, nacheinander geprüfte Aufträge',async()=>{
  const {start,tick,links,inputs,team}=setup()
  await start()
  tick();await flush()
  assert.equal(inputs.length,1)
  assert.equal(inputs[0].ziel,'A')
  tick()
  const a=links.get('red'),b=links.get('blue')
  assert.ok(a.command.idleOnly)
  assert.ok(!b.command)
  assert.ok(a.command.text.includes('Frontend Navigation'))
  a.resolve()
  tick();await flush();tick()
  assert.equal(inputs[1].ziel,'B')
  assert.deepEqual(inputs[1].aufteilung[0].vergeben,[act('A').task])
  assert.ok(b.command.text.includes('Backend Datentypen'))
  b.resolve()
  assert.equal(team.view().active,false)
  assert.deepEqual(team.view().workers.map(w=>w.count),[1,1])
})
test('Aktive Session blockiert nur ihre eigene Übergabe, Stopp verwirft wartende Befehle',async()=>{
  const {start,tick,links,team,list,inputs,ask}=setup()
  list[0].agents[0].state='busy'
  const run=await start()
  tick();await flush();tick()
  assert.equal(inputs[0].ziel,'B')
  assert.ok(links.get('blue').command)
  await ask({op:'stop',run:run.id})
  assert.equal(team.view().active,false)
  assert.ok(!links.get('blue').command)
})
test('Automatik blockiert unpassende Adressaten, laufende Codex-Aufträge und Doppelarbeit',async()=>{
  const {team,tick,start,links,list,codex}=setup(async()=>({answer:'Test',actions:[act('C')]}))
  codex.jobs.set('z',{mode:'auto',phase:'waiting',cwd:'work'})
  await assert.rejects(start(),/Codex/)
  codex.jobs.clear()
  for(const s of list)s.agents.push({id:'worker',task:'Menü für mobile Ansicht prüfen',state:'busy'})
  await assert.rejects(start(),/Überschneidungen/)
  for(const s of list)s.agents.pop()
  await start()
  tick();await flush();tick();await flush()
  assert.equal(team.view().active,false)
  assert.ok([...links.values()].every(l=>!l.command))
})
test('Kein Auftrag nach Austausch oder Verlust einer Session',async()=>{
  const {team,tick,start,links,list}=setup()
  await start()
  tick();await flush()
  list[1].pid++
  tick()
  assert.equal(team.view().active,false)
  assert.ok([...links.values()].every(l=>!l.command))
})
