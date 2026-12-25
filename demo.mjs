import {detect} from './monitor.mjs'
import {parseInterview} from './interview.mjs'
import {suggest} from './suggestions.mjs'
let sim,dashboard,closed
export function reset(){
  const now=Date.now()
  closed=new Set()
  const agent=(id,name,task,model,state,tokens,actions)=>({
    id,name,task,model,state,tokens,output:Math.floor(tokens*.2),written:0,cache:tokens*2,since:now-120000,last:now,
    turn:state==='busy'?'test':null,parent:id==='main'?null:'main',
    trail:actions.map(([name,state],i)=>({name,state,ts:now-(actions.length-i)*12000,key:name}))
  })
  const agents=[
    agent('main','Hauptagent','Anmeldung reparieren','Opus 4.7','busy',16300,[['Agent','ok'],['Agent','ok'],['Agent','ok']]),
    agent('tests','Test Runner','Login-Tests ausführen','Sonnet 4.6','busy',28110,Array(4).fill(['Bash','error'])),
    agent('fix','Entwicklung','Validierung anpassen','Opus 4.7','waiting',14200,[['Read','ok'],['Edit','open']]),
    agent('review','Review','Fehlerursache eingrenzen','Haiku 4.5','done',6300,[['Grep','ok'],['Read','ok']])
  ]
  agents[1].trail.forEach(a=>a.file='npm test · login.test.ts · Modul fehlt')
  agents[2].ask={id:'demo-edit',agent:'fix',name:'Edit',input:JSON.stringify({file_path:'src/login.ts',old_string:'if (email)',new_string:'if (email.trim())'},null,2)}
  for(const [index,text] of [[1,'Die Login-Tests scheitern wiederholt am fehlenden Modul. Bitte zuerst die Abhängigkeiten prüfen.'],[3,'Die Fehlerursache ist eingegrenzt. Die Eingabeprüfung vor der Anmeldung lässt leere Zeichenketten durch.']]){
    const a=agents[index]
    a.replyAt=now-1000*index
    a.preview=text
    a.history=[{ts:a.replyAt,text}]
  }
  sim={id:'demo',project:'Beispielprojekt',cwd:'Simulation · keine Dateien',title:'Anmeldung reparieren',agents,online:true,started:now-120000,now}
  dashboard={id:'dashboard',project:'Web-App',cwd:'Demo Web-App',title:'Dashboard erstellen',online:true,git:true,canSpawn:true,started:now-150000,ideaKey:now-120000,
    agents:[agent('main','Hauptagent','Dashboard erstellen','Opus 4.7','busy',4500,[['Read','ok'],['Edit','ok']])],alerts:[]}
  const m=dashboard.agents[0]
  m.trail[0].file='Dashboard.test.tsx'
  m.trail[1].file='Dashboard.tsx'
  dashboard.ideas=suggest('Passe das Dashboard an',dashboard.agents,dashboard.ideaKey)
  m.history=[{ts:now-10000,mine:true,text:'Passe das Dashboard an. Frag mich nach der Navigation.'},{ts:now-6000,text:'## Stand\n**Fertig:** Die Übersicht lädt Daten aus `Dashboard.tsx`.\n\n- Die Karten passen sich der Breite an.\n- Der Test `Dashboard.test.tsx` läuft durch.\n\n**Noch offen:** Die Navigation fehlt.\n\n```ts\nconst cards = 4 // pro Zeile\n```'},{ts:now,text:'Welche Navigation möchtest du?\nA) Seitenleiste (empfohlen für viele Bereiche)\nB) Menü oben\nC) Kompaktes Menü'}]
  m.replyAt=now
  m.interview=parseInterview(m.history.at(-1).text)
  m.preview='Welche Navigation möchtest du?'
}
reset()
export function demo(action){
  if(action?.kind==='reset')reset()
  const project=action?.session==='dashboard'?dashboard:sim
  const a=project.agents.find(a=>a.id===action?.agent)
  if(action&&action.kind!=='reset')sim.now=Date.now()
  let started
  if(action?.kind==='exit'&&a)closed.add(project.id)
  if(action?.kind==='spawn'&&action.manual){
    started='manual-'+project.agents.length
    project.ideas=[]
    project.agents.push({id:started,parent:'main',task:action.description,name:'Simulation',state:'busy',model:'Opus 4.7',turn:'test',since:sim.now,last:sim.now,tokens:0,trail:[],outcome:'Simulierter Auftrag · '+action.text})
  }else if(project===dashboard&&action?.kind==='spawn'){
    const item=dashboard.ideas.find(x=>x.id===action.idea)
    if(item){
      started='demo-'+item.id
      dashboard.agents.push({id:started,parent:'main',task:item.title,name:'Simulation',state:'busy',model:'Opus 4.7',turn:'test',since:sim.now,last:sim.now,tokens:0,trail:[],outcome:'Simulierter Auftrag · '+action.text})
      dashboard.ideas=dashboard.ideas.filter(x=>x!==item)
    }
  }
  if(a){
    if(['stop','allow','deny','message'].includes(action.kind))a.last=sim.now
    if(action.kind==='stop'){a.state='stopped';a.turn=null;a.ask=null;if(a.id==='main')project.ideas=[]}
    if(action.kind==='message'){
      a.note=action.text
      const ts=sim.now=Date.now()
      ;(a.history??=[]).push({mine:true,text:action.text,ts})
      if(project===dashboard&&a.id==='main'){
        const followUp=a.interview?.kind==='choice'&&/^[ABC]$/.test(action.text)
        a.preview=followUp?'1. Soll die Navigation einklappbar sein? Ich empfehle das für schmale Fenster.\n2. Soll die Suche im Menü erscheinen?\n3. Darf das Dashboard die letzte Ansicht speichern?':'Simulierte Antwort erhalten · '+action.text
        a.history.push({ts:ts+1,text:a.preview})
        a.state='idle';a.turn=null;a.finished=true;a.replyAt=a.last=ts+1;a.interview=followUp?parseInterview(a.preview):null
        if(followUp)a.preview=a.interview.items[0].question
        project.ideas=[]
      }
      if(a.id==='tests'){
        a.state='idle';a.turn=null
        a.outcome='Die Testschleife wurde in der Simulation pausiert.'
      }
    }
    if(a.ask&&['allow','deny'].includes(action.kind)){
      a.ask=null;a.state=action.kind==='deny'?'stopped':'done'
      a.trail.at(-1).state=action.kind==='deny'?'error':'ok'
      a.outcome=action.kind==='deny'?'Änderung abgelehnt':'Änderung freigegeben'
    }
  }
  return {sessions:[{...sim,alerts:sim.agents.flatMap(a=>detect(a,sim.now))},dashboard].filter(s=>!closed.has(s.id)),started,now:sim.now,limits:[{kind:'five_hour',percentUsed:68},{kind:'seven_day',percentUsed:42}],demo:true}
}
