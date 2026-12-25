import path from 'node:path'
import {backgroundArgs} from './background.mjs'

const interviewMode='Interviewmodus. Antworte kurz auf Deutsch. Stelle bei Bedarf genau eine Entscheidungsfrage pro Runde im normalen Chat. Schreibe 2 bis 4 konkrete Optionen auf eigenen Zeilen mit A) B) C) und kennzeichne eine Empfehlung mit kurzem Grund. Warte auf die Antwort. Nutze dafuer weder Browser noch AskUserQuestion. Bei Abschluss zuerst Ergebnis und offene Punkte in maximal drei Stichpunkten nennen. Keine unnoetige Rueckfrage.'
const german=interviewMode+' Bei mehreren unabhängigen Entscheidungen stelle die Fragen nacheinander. Nur echte Alternativen zur selben Frage bekommen Auswahlbuchstaben. Trenne deine Empfehlung von der Frage. Nummeriere keine Empfehlungen als Antwortoptionen.'
const english='Interview mode. Reply briefly in English. When needed, ask exactly one decision question per turn in the normal chat. Write 2 to 4 specific options on separate lines with A) B) C) and mark one recommendation with a short reason. Wait for the answer. Do not use the browser or AskUserQuestion for this. When finished, first give the result and open points in at most three bullet points. No unnecessary follow-up questions. If there are several independent decisions, ask them one after another. Only real alternatives to the same question get option letters. Keep your recommendation separate from the question. Do not number recommendations as answer options.'
export const interviewPrompt=lang=>lang==='en'?english:german
export const withoutInterview=text=>[german,english,interviewMode].reduce((t,p)=>t.replace('\n\n'+p,''),text)
export function launchArgs(body,sid,cli,wt,configured){
  const model=body.model||''
  if(!['','sonnet','opus','haiku','fable'].includes(model))throw Error('Modell nicht verfügbar')
  const args=[]
  if(model)args.push('--model',model)
  if(body.interview===true)args.push('--append-system-prompt',interviewPrompt(body.lang))
  if(!configured)args.push('--plugin-dir',path.resolve('mod'))
  if(body.view==='background')return [cli,backgroundArgs(args)]
  return terminalArgs(body.cwd,cli,['--session-id',sid,...args],body.view==='window'?null:wt)
}
export function terminalArgs(cwd,cli,args,wt){
  if(wt)return [wt,['-w','AgentSupervisor','new-tab','-d',cwd,'--title','Claude · '+path.basename(cwd),cli,...args]]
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
