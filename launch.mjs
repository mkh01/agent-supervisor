import path from 'node:path'

export const interviewMode='Interviewmodus. Antworte kurz auf Deutsch. Stelle bei Bedarf genau eine Entscheidungsfrage pro Runde im normalen Chat. Schreibe 2 bis 4 konkrete Optionen auf eigenen Zeilen mit A) B) C) und kennzeichne eine Empfehlung mit kurzem Grund. Warte auf die Antwort. Nutze dafuer weder Browser noch AskUserQuestion. Bei Abschluss zuerst Ergebnis und offene Punkte in maximal drei Stichpunkten nennen. Keine unnoetige Rueckfrage.'
export const interviewPrompt=interviewMode+' Bei mehreren unabhängigen Entscheidungen stelle die Fragen nacheinander. Nur echte Alternativen zur selben Frage bekommen Auswahlbuchstaben. Trenne deine Empfehlung von der Frage. Nummeriere keine Empfehlungen als Antwortoptionen.'
export function launchArgs(body,sid,cli,wt,configured){
  const model=body.model||''
  if(!['','sonnet','opus','haiku','fable'].includes(model))throw Error('Modell nicht verfügbar')
  const args=['--session-id',sid]
  if(model)args.push('--model',model)
  if(body.interview===true)args.push('--append-system-prompt',interviewPrompt)
  if(!configured)args.push('--plugin-dir',path.resolve('mod'))
  if(wt&&body.tabs!==false)return [wt,['-w','AgentSupervisor','new-tab','-d',body.cwd,'--title','Claude · '+path.basename(body.cwd),cli,...args]]
  return [cli,args]
}
export function canExit(s,link){
  return !!(s?.online&&link?.controls===4&&!link.ask&&!Object.keys(link.turns||{}).length&&
    s.agents[0].state==='idle'&&!s.agents.some(a=>['busy','waiting'].includes(a.state))&&
    !link.agents.some(a=>['running','pending','waiting'].includes(a.status)))
}
export function interviewAnswers(ask,values){
  if(ask?.interview!==true||ask.name!=='AskUserQuestion'||!Array.isArray(values))return false
  const qs=JSON.parse(ask.input).questions
  return qs.length>0&&qs.length<=4&&qs.length===values.length&&values.every(x=>typeof x==='string'&&x.trim()&&x.length<=2000)
}
