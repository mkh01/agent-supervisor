// Sessions ohne Fenster über `claude --bg`. Claude verwaltet sie selbst und vergibt die Kennung.
import path from 'node:path'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {home,read} from './monitor.mjs'

// Ohne diese Einstellung bearbeitet Claude in Git-Projekten eine eigene Arbeitskopie statt des Projektordners.
export const backgroundArgs=args=>['--bg','--settings',JSON.stringify({worktree:{bgIsolation:'none'}}),...args]
export const jobId=out=>/backgrounded\W+([0-9a-f]{8})\b/.exec(out)?.[1]
export function claudeRun(cli,args,cwd=process.cwd(),timeout=30000){
  return new Promise(resolve=>{
    const child=spawn(cli,args,{cwd,windowsHide:true,timeout,stdio:['ignore','pipe','pipe']})
    let out='',errors=''
    child.stdout.on('data',d=>out+=d)
    child.stderr.on('data',d=>errors+=d)
    child.on('error',e=>resolve({code:1,out,errors:e.message}))
    // Der Hintergrunddienst kann die Ausgabe offen halten. Deshalb zählt das Ende des Befehls.
    child.on('exit',code=>setTimeout(()=>resolve({code:code??1,out,errors}),50))
  })
}
export function sessionOf(job){
  const dir=path.join(home,'sessions')
  try{
    for(const f of fs.readdirSync(dir).filter(f=>/^\d+\.json$/.test(f))){
      const s=read(path.join(dir,f))
      if(s?.jobId===job)return s.sessionId
    }
  }catch{}
}
export async function startBackground(cli,args,cwd){
  const {code,out,errors}=await claudeRun(cli,args,cwd)
  if(/not trusted/i.test(out+errors))return {trust:true}
  const job=code===0&&jobId(out)
  return job?confirmed(job):{error:'Start im Hintergrund fehlgeschlagen. Aktualisiere Claude Code oder wähle ein Terminal.'}
}
// `--bg --resume` würde eine Kopie anlegen. `respawn` setzt dieselbe Session mit denselben Optionen fort.
export async function resumeBackground(cli,s){
  const {code}=await claudeRun(cli,['respawn',s.job],s.cwd)
  // Kurz nach dem Start nennt Claude noch eine vorläufige Kennung. Gültig bleibt die alte.
  const live=code===0&&await confirmed(s.job)
  return live?.id?{id:s.id}:{error:'Session konnte nicht fortgesetzt werden.'}
}
async function confirmed(job){
  for(let i=0;i<40;i++){
    const id=sessionOf(job)
    if(id)return {id}
    await new Promise(r=>setTimeout(r,200))
  }
  return {error:'Claude hat den Start nicht bestätigt.'}
}
// Beendete Prozesse, deren Unterhaltung Claude noch kennt.
export function pausedSessions(text,projects){
  const known=new Set(projects.map(p=>path.resolve(p).toLowerCase()))
  return JSON.parse(text).filter(s=>s.kind==='background'&&!s.pid&&/^[0-9a-f]{8}$/.test(s.id)&&/^[0-9a-f-]{36}$/i.test(s.sessionId)&&known.has(path.resolve(s.cwd).toLowerCase()))
    .sort((a,b)=>b.startedAt-a.startedAt).slice(0,30)
    .map(s=>({id:s.sessionId,job:s.id,cwd:s.cwd,name:String(s.name||s.id).slice(0,120),started:s.startedAt}))
}
