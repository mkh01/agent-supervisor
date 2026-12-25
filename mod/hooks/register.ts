import type { Register, EngineInterface } from 'claude-code'

const turns:Record<string,string>={}
let session='', key='', proof='', busy=false, measured=0, wanted=false
let results:{id:string, error?:string, spawned?:string}[]=[]
const types=new Map<string,string>()
const launched=new Set<string>()

async function delegate($:EngineInterface,c:{turn:string|null,session:string,mode:string,task:string,text:string,description:string,manual?:boolean}){
  const valid=()=>c.session===session&&(!!c.turn||c.manual===true)&&(turns.main??null)===c.turn
  if(!valid())throw Error('Der Hauptauftrag hat sich geändert.')
  if(launched.has(c.task))throw Error('Diese Teilaufgabe wurde bereits gestartet.')
  const build=c.mode==='worktree'
  if(!build&&c.mode!=='read')throw Error('Unbekannter Modus')
  let subagentType=types.get(c.mode)
  if(!subagentType){
    const registration=await $.agent.register({
      name:build?'isolated-builder':'parallel-review',
      description:'Nur für manuell bestätigte Teilaufgaben des lokalen Supervisors.',
      prompt:'Bearbeite nur die bestätigte Teilaufgabe. Keine weiteren Agenten starten. Melde dein Ergebnis, offene Punkte und relevante Dateipfade kurz an den Hauptagenten. Berichte in der Sprache des Auftrags. '+(build?
        'Ändere ausschließlich Dateien in deiner eigenen Git-Arbeitskopie. Keine Änderungen im Hauptverzeichnis, keine Commits, kein Merge. Nenne zum Schluss den Pfad deiner Arbeitskopie.':
        'Arbeite nur lesend. Liefere konkrete Befunde oder einen umsetzbaren Entwurf.'),
      tools:build?['Read','Glob','Grep','Edit','Write']:['Read','Glob','Grep'],
      ...(build?{isolation:'worktree' as const}:{}),background:true,maxTurns:20
    })
    subagentType=registration.agent
    types.set(c.mode,subagentType)
  }
  if(!valid())throw Error('Der Hauptauftrag hat sich geändert.')
  const result=await $.agent.spawn({subagentType,prompt:c.text,description:c.description})
  if(!result.agentId)throw Error(result.deny||'Claude hat den Start nicht bestätigt.')
  launched.add(c.task)
  return result.agentId
}

async function request($:EngineInterface, body:object){
  const res=await $.http.fetch('http://127.0.0.1:47832/bridge',{
    method:'POST',headers:{'Content-Type':'application/json','X-Supervisor-Key':key},
    body:JSON.stringify({session,...body})
  })
  if(!res.ok)throw Error('offline')
  const data=JSON.parse(res.text)
  if(data.proof!==proof)throw Error('unpaired')
  return data
}

// Claude bricht HTTP-Anfragen nach 30 Sekunden ab. Der Server antwortet vorher mit 'wait'.
async function decide($:EngineInterface,ask:object){
  for(;;){
    const {answer}=await request($,{ask,repeat:true})
    if(answer!=='wait')return answer
  }
}

async function pulse($:EngineInterface){
  if(busy||!key||!proof)return
  busy=true
  try{
    const agents=(await $.agent.list().catch(()=>[])).map(a=>({id:a.id,name:a.name,parentId:a.parentId,type:a.type,status:a.status,description:a.description}))
    const limits=(await $.session.usage().catch(()=>null))?.rateLimits
    // Gekürzt, damit auch sehr viele Skills in eine Anfrage passen.
    const commands=wanted?(await $.command.list().catch(()=>[])).slice(0,800).map(({name,description,source,plugin})=>({name,description:String(description||'').slice(0,300),source,plugin})):undefined
    const {command:c,wantCommands}=await request($,{agents,turns,limits,results,measured,commands,peerSend:true,spawnCapable:true,controls:4,cancelAsk:true})
    wanted=wantCommands===true
    results=[]
    if(!c)return
    let error,spawned
    try{
      if(c.kind==='spawn'){
        spawned=await delegate($,c)
      }else if(c.kind==='exit'){
        if(c.session!==session||Object.keys(turns).length||agents.some(a=>['running','pending','waiting'].includes(a.status)))throw Error('Session ist noch aktiv.')
        await $.command.run({command:'exit'})
      }else if(c.kind==='stop'){
        if(!c.turn||turns[c.agent]!==c.turn)throw Error('Runde nicht mehr aktiv')
        await $.turn.abort({turnId:c.turn})
      }else if(c.kind==='peer'&&/^[a-f0-9-]{36}$/i.test(c.session)&&c.session!==session){
        const r=await $.session.send({to:{sessionId:c.session},text:c.text})
        if(!r.isDelivered)error=String(r.reason)
      }else if(c.kind==='command'&&c.agent==='main'){
        // Claude führt den Befehl erst bei freier Eingabe aus. Nur frühe Ablehnungen lassen sich melden.
        await Promise.race([$.command.run({command:c.name,args:c.args}),$.clock.sleep(1500)])
      }else if(c.kind==='message'&&c.agent==='main'){
        if(c.idleOnly&&(c.session!==session||Object.keys(turns).length||agents.some(a=>['running','pending','waiting'].includes(a.status))))throw Error('Session ist noch aktiv.')
        const r=await $.prompt.submit({text:c.text,asUser:true})
        if('drop' in r&&r.drop!==undefined)error=String(r.drop)
      }else if(c.kind==='message'){
        const current=agents.find(a=>a.id===c.agent)
        if(current&&['completed','failed','killed'].includes(current.status)&&!c.resume)throw Error('Agent ist inzwischen beendet.')
        const r=await $.session.send({to:{agentId:c.agent},text:c.text})
        if(!r.isDelivered)error=String(r.reason)
      }else throw Error('Unbekannter Befehl')
    }catch(e){error=String(e)}
    results.push({id:c.id,error,spawned})
  }catch{}finally{busy=false}
}

export const register:Register=on=>{
  on('agent.offer',($,e,next)=>!e.agentId&&[...types.values()].includes(e.agent)?{isOffered:false}:next(e))
  on('session.start',async($,e,next)=>{
    const result=await next(e)
    if(e.isInteractive===false)return result
    session=await $.session.id()
    key=(await $.env.get('SUPERVISOR_KEY'))||''
    proof=(await $.env.get('SUPERVISOR_PROOF'))||''
    if(!key||!proof){
      try{
        const base=await $.env.get('LOCALAPPDATA')
        const home=await $.env.get('HOME')
        if(!base&&!home)return result
        const dir=base?base.replace(/\\/g,'/')+'/AgentSupervisor/':home+'/.agent-supervisor/'
        key=(await $.fs.read(dir+'key')).trim()
        proof=(await $.fs.read(dir+'proof')).trim()
      }catch{return result}
    }
    if(key&&proof){
      $.clock.every(1200,()=>void pulse($))
      void pulse($)
    }
    return result
  })
  on('session.measure',($,e,next)=>{
    if(e.rateLimits.length&&e.changed.includes('rateLimits'))measured=Date.now()
    return next(e)
  })
  on('turn.start',($,e,next)=>{
    turns[e.agentId??'main']=e.turnId
    return next(e)
  })
  on('turn.complete',($,e,next)=>{
    const id=e.agentId??'main'
    if(turns[id]===e.turnId)delete turns[id]
    return next(e)
  })
  on('classic.PreToolUse',async($,e,next)=>{
    const previous=await next(e)
    if(e.tool!=='AskUserQuestion'||!key||!proof||previous?.deny!==undefined||previous?.ask!==undefined||previous?.allow!==undefined||previous?.updatedInput)return previous
    try{
      const input=JSON.stringify({questions:e.questions})
      if(input.length>16000)return previous
      const ask={id:crypto.randomUUID(),agent:'main',name:'AskUserQuestion',input,interview:true}
      const answer=await decide($,ask)
      if(answer==='cancel')return {...previous,deny:'Die Frage wurde beim Schließen der Session abgebrochen. (The question was cancelled because the session is closing.)'}
      if(Array.isArray(answer)&&answer.length===e.questions.length&&answer.every(x=>typeof x==='string'&&x.trim()&&x.length<=2000)){
        const answers=Object.fromEntries(e.questions.map((q,i)=>[q.question,answer[i]]))
        return {...previous,allow:true as const,updatedInput:{questions:e.questions,answers}}
      }
    }catch{}
    return previous
  }).catch(($,e,next)=>next(e))
  on('classic.PermissionRequest',async($,e,next)=>{
    const original=await next(e)
    if(!key||!proof||original?.decision!==undefined||['AskUserQuestion','ExitPlanMode','EnterPlanMode'].includes(e.tool_name))return original
    const input=JSON.stringify(e.tool_input??{},null,2)
    if(input.length>16000)return original
    try{
      const ask={id:crypto.randomUUID(),agent:e.agent_id??'main',name:e.tool_name,input}
      const answer=await decide($,ask)
      if(answer==='allow')return {...original,decision:{behavior:'allow'}}
      if(answer==='deny')return {...original,decision:{behavior:'deny',message:'Im Agent Supervisor abgelehnt. (Denied in Agent Supervisor.)'}}
    }catch{}
    return original
  }).catch(($,e,next)=>next(e))
}
