// Each confirmation covers only the specific turns and question on the screen.
function closePlan(s){
  const active=s.agents.filter(a=>a.turn||a.ask||['busy','waiting'].includes(a.state))
  const ask=active.find(a=>a.ask)?.ask
  const turns=active.filter(a=>a.turn).map(a=>({agent:a.id,turn:a.turn}))
  const direct=s.online&&s.controls===4
  const blocked=active.filter(a=>!a.turn&&!(a.ask&&s.cancelAsk))
  const possible=direct&&(s.canExit||active.length>0&&blocked.length===0)
  return {session:s.id,pid:s.pid,turns,ask:ask?.id,question:ask?.interview,possible,active,blocked,direct}
}
async function stopThenExit(plan,read,act,pause,progress){
  if(!plan.possible)throw Error('Keine direkte Steuerung verfügbar.')
  const base={closing:true,pid:plan.pid,session:plan.session}
  const stopped=new Set()
  let cancelled=false
  for(let i=0;i<20+plan.turns.length;i++){
    const s=await read()
    if(!s||s.id!==plan.session||s.pid!==plan.pid||s.controls!==4||!s.online)throw Error('Die Verbindung hat sich geändert. Bitte prüfe die Session.')
    const now=closePlan(s)
    if((now.ask&&now.ask!==plan.ask)||now.turns.some(x=>!plan.turns.some(y=>x.turn===y.turn&&x.agent===y.agent)))throw Error('Neue Runde oder Rückfrage erkannt. Die Session bleibt offen.')
    if(s.canExit&&!now.active.length){
      progress('Claude wird geschlossen …')
      await act({...base,kind:'exit',agent:'main'})
      return
    }
    const turn=now.turns.find(t=>!stopped.has(t.turn))
    if(turn){
      progress('Stoppe Runde '+(stopped.size+1)+' von '+plan.turns.length+' …')
      await act({...base,...turn,kind:'stop',ask:now.ask})
      stopped.add(turn.turn)
    }else if(now.ask&&!cancelled&&s.cancelAsk){
      const a=s.agents.find(a=>a.ask?.id===now.ask)
      progress('Offene Anfrage wird abgebrochen …')
      await act({...base,kind:'cancelAsk',ask:now.ask,agent:a.id})
      cancelled=true
    }else{
      progress('Warte auf Claude …')
      await pause()
    }
  }
  throw Error('Claude hat den Stopp noch nicht bestätigt. Bitte die offene Eingabe in Claude prüfen.')
}
if(typeof module!=='undefined')module.exports={closePlan,stopThenExit}
