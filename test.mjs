import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {scan,detect,stats} from './monitor.mjs'
import {demo} from './demo.mjs'
import {canExit,interviewAnswers,launchArgs} from './launch.mjs'
import {jobId,pausedSessions} from './background.mjs'
import {activity} from './monitor.mjs'
import {parseInterview} from './interview.mjs'
import order from './public/order.js'

test('Bei 20 Subagenten stehen aktive zuerst, danach zuletzt abgeschlossene',()=>{
  const done=Array.from({length:18},(_,i)=>({id:'d'+i,parent:'main',state:'done',since:20-i,last:200+i}))
  const agents=[{id:'main',state:'idle'},...done,
    {id:'old',parent:'main',state:'busy',since:1,last:300},
    {id:'new',parent:'main',state:'waiting',since:2,last:100}]
  for(const flat of [false,true]){
    const rows=order.agentRows(agents,flat)
    assert.deepEqual(rows.map(x=>x.agent.id),['main','new','old',...done.slice().reverse().map(a=>a.id)])
    assert.equal(rows[1].depth,flat?0:1)
  }
  assert.equal(agents[1].id,'d0')
  Object.assign(agents.at(-1),{state:'done',last:310})
  assert.deepEqual(order.agentRows(agents).slice(0,4).map(x=>x.agent.id),['main','old','new','d17'])
})
test('Aktive Unterzweige bleiben zusammen, auch bei unvollständigen Elterndaten geht niemand verloren',()=>{
  const agents=[{id:'main'},{id:'a',parent:'main',state:'done',last:50},{id:'b',parent:'main',state:'done',last:10},
    {id:'child',parent:'b',state:'busy',since:1},{id:'orphan',parent:'absent'},{id:'loop',parent:'loop'}]
  assert.deepEqual(order.agentRows(agents).map(x=>[x.agent.id,x.depth]),[['main',0],['b',1],['child',2],['a',1],['orphan',0],['loop',0]])
  assert.equal(order.agentRows(agents,true)[1].agent.id,'child')
})

test('Drei unabhängige Fragen im Abschlussbericht sind keine drei Antwortoptionen',()=>{
  const text='**Status:** Done.\n**What I need from you:** Three decisions.\n1. May I deploy the fix? I recommend yes.\n2. Should the menu stay open? I recommend yes.\n3. Should the app ask first? I recommend yes.\n\n**Next step:** Tests.'
  const t={messages:[{ts:42,text}],done:true}
  const a=activity(t,'idle',true)
  assert.equal(a.choice,false)
  assert.equal(a.interview.kind,'questions')
  assert.equal(a.interview.items.length,3)
  assert.equal(a.interview.items[0].question,'May I deploy the fix?')
  assert.equal(a.interview.items[0].note,'I recommend yes.')
  assert.equal(activity(t,'busy',true).interview,null)
  assert.equal(parseInterview('1. Darf ich anfangen?\n2. Soll das Menü bleiben?').kind,'questions')
})
test('Berichte, Aufzählungen, Beispiele und mehrere Auswahlblöcke lösen keine Schnellantwort aus',()=>{
  for(const text of [
    'Noch Fragen?\n\n**Befunde**\n1. Cache fehlt\n2. Tests fehlen',
    'Welche Tests wurden durchgeführt?\n1. Login\n2. Logout',
    'Was soll ich tun?\n1. Bauen\n2. Testen',
    'Optionen:\n1. Eintrag\n2. Hinweis',
    'Welche Variante?\nA) Normal\nC) Kompakt',
    'Welche Variante?\nA) Soll das Menü bleiben?\nB) Kompakt',
    'Weiter?\nA) Ja\nB) Nein\nFarbe?\nA) Rot\nB) Blau',
    '~~~\nWeiter?\nA) Ja\nB) Nein\n~~~',
    'A) Hinweis\nB) Weitere Anmerkung'
  ])assert.equal(parseInterview(text),null,text)
})
test('Eine Entscheidungsfrage mit echten Alternativen bleibt auswählbar',()=>{
  for(const text of [
    'Welche Navigation möchtest du?\nA) Seitenleiste (empfohlen)\nB) Oben',
    'Welche Option passt?\n1. Heute\n2. Später',
    'Bitte wähle eine Variante:\n**A)** Groß\n**B)** Klein',
    'Which do you prefer?\nOptions:\n1) Left\n2) Right'
  ])assert.equal(parseInterview(text)?.kind,'choice',text)
})
import closing from './public/close.js'
import inbox from './public/inbox.js'
test('Sammelansicht enthält ausschließlich passende Agententexte und Abschlussberichte',()=>{
  const s={id:'s',agents:[{id:'main',replyAt:90},{id:'a',last:120,replyAt:120}]}
  const entries=inbox.collectReplies(s,{main:60,a:65},a=>a.id==='a'?[{ts:10,text:'alt'},{ts:80,text:'Info'},{ts:100,mine:true,text:'Antwort'}]:[{ts:90,text:'Ergebnis'}],a=>a.id==='a'?'Bericht':null)
  assert.deepEqual(entries[1].replies.map(x=>x.text),['Info','Bericht'])
  assert.deepEqual(entries[0].replies.map(x=>x.text),['Ergebnis'])
  const read={'other/a':11,'s/main':105}
  inbox.markSnapshot(read,s.id,entries)
  assert.deepEqual(read,{'other/a':11,'s/main':105,'s/a':120})
  s.agents[1].replyAt=130
  assert.ok(read['s/a']<s.agents[1].replyAt)
})
test('Eingaben zuerst, dann Hauptagent und aktuelle Berichte',()=>{
  const entries=[{a:{id:'b'},at:120},{a:{id:'a'},at:100},{a:{id:'main'},at:80},{a:{id:'q',ask:{}},at:60}]
  assert.deepEqual(entries.sort(inbox.replyOrder).map(r=>r.a.id),['q','main','b','a'])
  const raw='BRANCH test\nWORKTREE C:/dev\n**FIXED**\n- 1234abcd medium, Fokus korrigiert'
  assert.equal(inbox.excerpt(raw),'FIXED · medium, Fokus korrigiert')
  assert.equal(inbox.excerpt(''), '')
  assert.ok(inbox.excerpt('A'.repeat(800)).length<=190)
})
test('Auch nach dem Lesen ist der letzte Beitrag verfügbar, ohne Doppelung',()=>{
  const rows=inbox.collectReplies({agents:[{id:'a',replyAt:7,last:7}]},{a:7},()=>[{ts:2,text:'A'},{ts:7,text:'B'}],()=>'B')
  assert.deepEqual(rows[0].replies,[{ts:7,text:'B'}])
})
const {closePlan,stopThenExit}=closing
test('Schließen bei Rückfrage ohne Antwort und ohne Freigabe',async()=>{
  const question={id:'Q',interview:true}
  const s={id:'s',pid:11,online:true,controls:4,cancelAsk:true,agents:[{id:'main',state:'waiting',ask:question}]}
  const calls=[]
  await stopThenExit(closePlan(s),async()=>s,async body=>{
    calls.push(body)
    if(body.kind==='cancelAsk'){s.agents=[{id:'main',state:'idle'}];s.canExit=true}
  },async()=>{},()=>{})
  assert.deepEqual(calls.map(x=>x.kind),['cancelAsk','exit'])
  assert.equal(calls[0].ask,'Q')
  assert.equal(calls[0].answers,undefined)
})
test('Schließen stoppt nur bestätigte Runden und wartet auf Leerlauf',async()=>{
  const s={id:'s',pid:11,online:true,controls:4,agents:[{id:'main',state:'busy',turn:'T1'},{id:'a',state:'busy',turn:'T2'}]}
  const calls=[]
  await stopThenExit(closePlan(s),async()=>s,async body=>{
    calls.push(body)
    if(body.kind==='stop')Object.assign(s.agents.find(a=>a.id===body.agent),{state:'idle',turn:null})
  },async()=>{s.canExit=true},()=>{})
  assert.deepEqual(calls.map(x=>[x.kind,x.agent]),[['stop','main'],['stop','a'],['exit','main']])
})
test('Alte Session, neue Runde, neue Frage oder anderer Prozess bleiben unberührt',async()=>{
  const s={id:'s',pid:11,online:true,controls:4,agents:[{id:'main',state:'waiting',turn:'T1'}]}
  const plan=closePlan(s)
  assert.equal(closePlan({...s,online:false,via:'relay'}).possible,false)
  assert.equal(closePlan({...s,controls:undefined}).possible,false)
  let calls=0
  for(const other of [{...s,pid:12},{...s,online:false},{...s,agents:[{id:'main',turn:'new'}]},{...s,agents:[{id:'main',turn:'T1',ask:{id:'Q'}}]}]){
    await assert.rejects(stopThenExit(plan,async()=>other,async()=>{calls++},async()=>{},()=>{}))
  }
  assert.equal(calls,0)
})

test('Leerlauf, fertige Antwort, Rückfrage und erneuter Start',()=>{
  const t={messages:[]}
  assert.equal(activity(t,'idle',true).finished,false)
  t.messages.push({ts:40,text:'Guide fertig'})
  t.done=true
  assert.equal(activity(t,'idle',true).finished,true)
  assert.equal(activity(t,'busy',true).finished,false)
  t.messages.push({ts:42,text:'Weiter?\nA) Starten\nB) Warten'})
  assert.equal(activity(t,'idle',true).choice,true)
  t.turn=50
  assert.equal(activity(t,'idle',true).finished,false)
  t.actions=[{ts:55,name:'AskUserQuestion',question:'Wann?'}]
  assert.equal(activity(t,'waiting',true).waitingQuestion,'Wann?')
  assert.equal(activity(t,'waiting',true).replyAt,55)
  assert.equal(activity({...t,last:64},'done',false).replyAt,64)
})
test('Echte Interviewfragen und Antworten aus dem Verlauf',()=>{
  const file='interview-'+process.pid+'.jsonl'
  const q={question:'Welche Farbe?',options:[{label:'Blau',description:'Ruhig'},{label:'Rot'}]}
  const line=(type,content,other={})=>JSON.stringify({type,timestamp:new Date().toISOString(),message:{content},...other})+'\n'
  try{
    fs.writeFileSync(file,line('user','Kurzer Guide')+line('assistant',[{type:'tool_use',name:'AskUserQuestion',id:'Q',input:{questions:[q]}}]),{flag:'wx'})
    const t=scan(file)
    assert.equal(t.first,'Kurzer Guide')
    assert.match(t.messages[1].text,/A\) Blau/)
    fs.appendFileSync(file,line('user',[{type:'tool_result',tool_use_id:'Q'}],{toolUseResult:{answers:{'Welche Farbe?':'Blau'}}}))
    assert.equal(scan(file).messages.at(-1).mine,true)
    assert.equal(activity(t,'waiting',true).waitingQuestion,undefined)
  }finally{if(fs.existsSync(file))fs.unlinkSync(file)}
})
test('Manuelle Aufgabe im Leerlauf, Schutz vor Doppelstart und Änderungen',()=>{
  const s={online:true,git:false,agents:[{turn:null,state:'idle'}]}
  const link={spawnCapable:true,turns:{},controls:4,agents:[]}
  const job={manual:true,agent:'main',turn:null,mode:'read',description:'Test',text:'Prüfe Menü',nonce:'ad813fac-7702-4c74-8102-85605a422667'}
  assert.equal(checkSpawn(s,link,job,new Set()),null)
  assert.ok(checkSpawn(s,link,job,new Set(['manual/'+job.nonce])))
  assert.ok(checkSpawn(s,link,{...job,mode:'worktree'},new Set()))
  assert.ok(checkSpawn(s,{...link,turns:{main:'new'}},job,new Set()))
  assert.equal(canExit(s,link),true)
  assert.equal(canExit(s,{...link,ask:{}}),false)
  assert.equal(canExit(s,{...link,turns:{test:'T'}}),false)
  assert.equal(canExit(s,{...link,agents:[{status:'running'}]}),false)
  assert.equal(canExit({...s,agents:[...s.agents,{state:'waiting'}]},link),false)
})
test('Gemeinsames Terminal, Modellwahl und optionaler Interviewmodus',()=>{
  const body={cwd:'C:/ein Projekt',model:'haiku',interview:true}
  const [file,args]=launchArgs(body,'id','cli','wt',true)
  assert.equal(file,'wt')
  assert.deepEqual(args.slice(0,5),['-w','AgentSupervisor','new-tab','-d',body.cwd])
  assert.equal(args[args.indexOf('--model')+1],'haiku')
  assert.match(args.at(-1),/Interviewmodus/)
  assert.throws(()=>launchArgs({...body,model:'--help'},'id','cli','wt',true))
  assert.deepEqual(launchArgs({view:'window'},'id','cli','wt',true),['cli',['--session-id','id']])
})
test('Session ohne Fenster: Startbefehl, Kennung und pausierte Sessions',()=>{
  const [file,args]=launchArgs({view:'background',model:'opus'},'id','cli','wt',false)
  assert.equal(file,'cli')
  assert.equal(args[0],'--bg')
  assert.equal(JSON.parse(args[args.indexOf('--settings')+1]).worktree.bgIsolation,'none')
  assert.ok(args.includes('--plugin-dir')&&!args.includes('--session-id'))
  assert.equal(jobId('Starting background service…\nbackgrounded · 224001e5 (idle)\n'),'224001e5')
  assert.equal(jobId('Workspace not trusted.'),undefined)
  const s={kind:'background',cwd:process.cwd(),sessionId:'12345678-1234-1234-1234-123456789012',id:'12345678',name:'Demo',startedAt:1}
  const list=pausedSessions(JSON.stringify([s,{...s,pid:5},{...s,kind:'interactive'},{...s,cwd:process.cwd()+'-fremd'}]),[process.cwd()])
  assert.deepEqual(list,[{id:s.sessionId,job:s.id,cwd:s.cwd,name:'Demo',started:1}])
})
test('Interview-Antworten nur bei passender Frage und expliziter Auswahl',async()=>{
  const events={}
  register((name,handler)=>{events[name]=handler;return {catch(){}}})
  let answer
  const $={session:{id:async()=>'interview',usage:async()=>({})},env:{get:async()=> 'pass'},clock:{every:()=>{}},
    agent:{list:async()=>[]},http:{fetch:async()=>({ok:true,text:JSON.stringify({proof:'pass',answer})})}}
  await events['session.start']($,{},()=>({}))
  const questions=[{question:'Farbe?'},{question:'Größe?'}]
  const ask={name:'AskUserQuestion',interview:true,input:JSON.stringify({questions})}
  const query=(previous={})=>events['classic.PreToolUse']($,{tool:'AskUserQuestion',questions},()=>previous)
  answer='terminal'
  assert.deepEqual(await query(),{})
  answer='cancel'
  assert.match((await query()).deny,/abgebrochen/)
  answer=['Blau']
  assert.equal(interviewAnswers(ask,answer),false)
  assert.deepEqual(await query(),{})
  answer=['Blau','M']
  assert.equal(interviewAnswers(ask,answer),true)
  assert.equal(interviewAnswers({...ask,name:'Edit'},answer),false)
  assert.deepEqual(await query({deny:'abgelehnt'}),{deny:'abgelehnt'})
  assert.deepEqual(await query(),{allow:true,updatedInput:{questions,answers:{'Farbe?':'Blau','Größe?':'M'}}})
  assert.deepEqual(await events['classic.PreToolUse']($,{tool:'Edit'},()=>({})),{})
})
import {register} from './mod/hooks/register.ts'
import {suggest,checkSpawn} from './suggestions.mjs'

const testRead={ts:101,name:'Read',state:'ok',file:'Menu.test.tsx'}
const edit={ts:102,name:'Edit',state:'ok',file:'Menu.tsx'}
const evidence=(trail=[testRead,edit],others=[],prompt='Baue das Menü',turn=100)=>
  suggest(prompt,[{id:'main',state:'busy',trail},...others],turn)
test('Keine pauschalen Vorschläge, keine alten Daten oder doppelten Aufträge',()=>{
  assert.deepEqual(evidence([],[],'Baue ein Dashboard mit Login API und Tests'),[])
  assert.deepEqual(evidence([edit]),[])
  assert.deepEqual(evidence([testRead,{...edit,file:'Map.tsx'}]),[])
  assert.deepEqual(evidence([testRead,edit,{...edit,file:testRead.file}]),[])
  assert.deepEqual(evidence(undefined,[],undefined,102),[])
  assert.deepEqual(evidence(undefined,[],'Bitte ohne weitere Subagenten'),[])
  assert.deepEqual(evidence(undefined,[{state:'busy'}]),[])
  assert.deepEqual(evidence(undefined,[{state:'done',since:103}]),[])
  const [idea]=evidence(undefined,[{state:'done',last:90}])
  assert.equal(idea.mode,'read')
  assert.match(idea.reason,/Menu\.tsx.*Menu\.test\.tsx/)
  assert.match(idea.text,/Menu\.test\.tsx/)
  assert.ok(!idea.text.includes('Baue das Menü'))
})
test('Wiederholte Testfehler beziehen sich nur auf denselben Befehl und aktuelle Änderungen',()=>{
  const run={name:'Bash',state:'error',key:'one',detail:'Tests prüfen',ts:104}
  assert.deepEqual(evidence([edit,run]),[])
  assert.deepEqual(evidence([edit,run,{...run,key:'two'}]),[])
  assert.deepEqual(evidence([edit,run,run,{...run,state:'ok'}]),[])
  assert.deepEqual(evidence([edit,run,run,{...edit,ts:105}]),[])
  const [idea]=evidence([edit,run,run])
  assert.match(idea.reason,/Zwei Aufrufe.*Menu\.tsx/)
  assert.notEqual(idea.id,evidence([testRead,edit])[0].id)
})
test('Nur bestätigter aktueller Auftrag, kein zweiter Start pro Teilaufgabe',()=>{
  const s={online:true,git:true,ideas:evidence(),agents:[{turn:'T',state:'busy'}]}
  const link={spawnCapable:true,turns:{main:'T'}}
  const body={agent:'main',idea:s.ideas[0].id,turn:'T',text:'Navigation',mode:'read'}
  assert.equal(checkSpawn(s,link,body,new Set()),null)
  assert.ok(checkSpawn(s,link,body,new Set(['T/'+body.idea])))
  assert.ok(checkSpawn(s,link,{...body,turn:'alt'},new Set()))
  assert.ok(checkSpawn(s,link,{...body,mode:'worktree'},new Set()))
  assert.ok(checkSpawn(s,link,{...body,idea:'expired'},new Set()))
  assert.ok(checkSpawn(s,{...link,ask:{}},body,new Set()))
})
test('Dashboard-Demo fügt nur auf Bestätigung einen Unteragenten hinzu',()=>{
  const s=demo({kind:'reset'}).sessions[1]
  assert.equal(s.agents.length,1)
  const d=demo({kind:'spawn',session:'dashboard',idea:s.ideas[0].id,text:'Test prüfen'})
  assert.equal(d.sessions[1].agents[1].parent,'main')
  assert.equal(d.sessions[1].agents[1].id,d.started)
  assert.equal(d.sessions[1].ideas.length,0)
  assert.equal(d.sessions[0].agents.length,4)
})

test('Parallele Aufrufe zählen einmal, laufende Aufrufe haben kein erfundenes Ende',()=>{
  const x=stats({actions:[{ts:1000,end:91000,detail:'Pause 60 s angefordert'},{ts:3000,end:94000,state:'error',detail:''},{ts:95000,detail:''}]})
  assert.equal(x.ms,93000)
  assert.equal(x.slow,2)
  assert.equal(x.errors,1)
  assert.equal(x.pauses,1)
  assert.equal(x.longest.length,2)
})
test('Simulation, Wiederholung, Korrektur und Freigabe',()=>{
  const state=action=>demo(action).sessions[0]
  assert.deepEqual(state({kind:'reset'}).alerts.map(w=>w.title),['Fehlerschleife','Eingabe erforderlich'])
  assert.equal(state({kind:'message',agent:'tests',text:'pause'}).alerts.length,1)
  assert.equal(state({kind:'deny',agent:'fix'}).alerts.length,0)
  state({kind:'reset'})
  assert.equal(state({kind:'stop',agent:'tests'}).agents[1].state,'stopped')
  assert.equal(state({kind:'allow',agent:'fix'}).agents[2].state,'done')
})
test('Zeitgrenzen und aktive Delegation',()=>{
  const now=Date.now(),a={state:'busy',last:now-200000,since:now-2800000,trail:[]}
  assert.equal(detect(a,now).length,2)
  a.delegating=true
  assert.deepEqual(detect(a,now).map(w=>w.title),['Lange Laufzeit'])
  a.trail=Array(5).fill({key:'test',name:'Read',state:'ok',ts:now})
  assert.equal(detect(a,now)[0].title,'Wiederholte Aktion')
  assert.equal(detect({...a,state:'done'},now).length,0)
})
test('JSONL, Teilschreibvorgang, Deduplizierung und echte Zuordnung von Fehlern',()=>{
  const file='test-'+process.pid+'.jsonl'
  const line=(type,message)=>JSON.stringify({type,timestamp:new Date().toISOString(),message})+'\n'
  const call=i=>line('assistant',{id:'m'+i,model:'claude-test',usage:{input_tokens:100,cache_read_input_tokens:400,output_tokens:10},content:[{type:'tool_use',id:i,name:'Bash',input:{command:'npm test'}}]})
  const result=i=>line('user',{content:[{type:'tool_result',tool_use_id:i,is_error:true}]})
  try{
    fs.writeFileSync(file,call(1)+call(1)+result(1)+call(2).slice(0,32),{flag:'wx'})
    assert.equal(scan(file).tokens,110)
    fs.appendFileSync(file,call(2).slice(32)+result(2)+call(3)+result(3))
    const t=scan(file)
    assert.equal(t.cache,1200)
    assert.equal(t.tokens,330)
    assert.equal(detect({...t,state:'busy'})[0].title,'Fehlerschleife')
  }finally{if(fs.existsSync(file))fs.unlinkSync(file)}
})
test('Mod mit nachgebildeter Claude-Schnittstelle, Freigabe, Rückfall, Agentennachricht und Stopp',async()=>{
  const events={},calls=[]
  register((name,handler)=>{events[name]=handler;return {catch(){}}})
  let answer='deny',command,tick
  const $={session:{id:async()=>'test',usage:async()=>({}),send:async m=>{calls.push(m);return {isDelivered:true}}},
    env:{get:async()=> 'pass'},clock:{every:(n,cb)=>tick=cb},turn:{abort:async t=>calls.push(t)},
    agent:{list:async()=>[]},http:{fetch:async()=>({ok:true,text:JSON.stringify({proof:'pass',command,answer})})}}
  const run=(name,args={},prev={})=>events[name]($,args,()=>prev)
  const flush=()=>new Promise(r=>setImmediate(r))
  await run('session.start')
  await flush()
  const ask=()=>run('classic.PermissionRequest',{tool_name:'Edit',tool_input:{path:'demo'}})
  assert.equal((await ask()).decision.behavior,'deny')
  answer='allow'
  assert.equal((await ask()).decision.behavior,'allow')
  const asked=[],fetch=$.http.fetch
  $.http.fetch=async(url,o)=>{asked.push(JSON.parse(o.body).ask.id);return {ok:true,text:JSON.stringify({proof:'pass',answer:asked.length<3?'wait':'deny'})}}
  assert.equal((await ask()).decision.behavior,'deny')
  assert.equal(new Set(asked).size,1)
  assert.equal(asked.length,3)
  $.http.fetch=fetch
  assert.deepEqual(await run('classic.PermissionRequest',{tool_name:'AskUserQuestion'}),{})
  await run('turn.start',{agentId:'sub1',turnId:'one'})
  $.prompt={submit:async p=>{calls.push(p);return {}}}
  command={id:0,kind:'message',session:'test',agent:'main',text:'Folgeauftrag',idleOnly:true}
  tick();await flush()
  assert.equal(calls.length,0)
  command={id:1,kind:'message',agent:'sub1',text:'pause'}
  tick();await flush()
  command={id:2,kind:'stop',agent:'sub1',turn:'wrong'}
  tick();await flush()
  command={...command,id:3,turn:'one'}
  tick();await flush()
  const peer='12345678-1234-1234-1234-123456789012'
  command={id:4,kind:'peer',session:peer,text:'Stand?'}
  tick();await flush()
  assert.deepEqual(calls,[{to:{agentId:'sub1'},text:'pause'},{turnId:'one'},{to:{sessionId:peer},text:'Stand?'}])
  const jobs=[]
  $.agent.register=async spec=>{jobs.push(spec);return {agent:'local-supervisor:'+spec.name}}
  $.agent.spawn=async args=>{jobs.push(args);return {agentId:'worker'}}
  await run('turn.start',{turnId:'T'})
  command={id:5,kind:'spawn',turn:'T',session:'test',task:'T/menu',mode:'worktree',description:'Navigation',text:'Menü'}
  tick();await flush()
  assert.equal(jobs[0].isolation,'worktree')
  assert.deepEqual(jobs[1],{subagentType:'local-supervisor:isolated-builder',description:'Navigation',prompt:'Menü'})
  tick();await flush()
  assert.equal(jobs.length,2)
  command={...command,id:6,task:'T/review',mode:'read'}
  tick();await flush()
  assert.deepEqual(jobs[2].tools,['Read','Glob','Grep'])
  await run('turn.complete',{turnId:'T'})
  command={...command,id:7,task:'T/late'}
  tick();await flush()
  assert.equal(jobs.length,4)
  command={...command,id:8,manual:true,turn:null,task:'manual/test'}
  tick();await flush()
  assert.equal(jobs.at(-1).prompt,'Menü')
  assert.equal(jobs.length,5)
  const sent=[],ran=[]
  $.command={list:async()=>Array.from({length:2000},(_,i)=>({name:'skill'+i,description:'x'.repeat(5000),source:'user'})),run:async c=>{ran.push(c);if(c.command==='fehlt')throw Error('unknown')}}
  $.clock.sleep=async()=>{}
  command=undefined
  $.http.fetch=async(url,o)=>{sent.push(o.body);return {ok:true,text:JSON.stringify({proof:'pass',command,wantCommands:true})}}
  tick();await flush()
  command={id:9,kind:'command',agent:'main',name:'skill1',args:'Text'}
  tick();await flush()
  command={...command,id:10,name:'fehlt'}
  tick();await flush()
  command=undefined
  tick();await flush()
  assert.equal(JSON.parse(sent[0]).commands,undefined)
  assert.equal(JSON.parse(sent[1]).commands.length,800)
  assert.ok(Buffer.byteLength(sent[1])<512000)
  assert.deepEqual(ran,[{command:'skill1',args:'Text'},{command:'fehlt',args:'Text'}])
  assert.match(JSON.parse(sent.at(-1)).results[0].error,/unknown/)
  $.http.fetch=async()=>{throw Error('offline')}
  assert.deepEqual(await ask(),{})
})
