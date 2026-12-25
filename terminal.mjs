import fs from 'node:fs'
import path from 'node:path'
import {execFile,spawn} from 'node:child_process'

const quote=s=>"'"+String(s).replaceAll("'","'\\''")+"'"
const linux=[['gnome-terminal','--'],['x-terminal-emulator','-e'],['ptyxis','--'],['konsole','-e'],['xfce4-terminal','-x'],['kitty'],['alacritty','-e'],['foot'],['xterm','-e']]

// Das Skript umgeht die Längengrenze für eingetippte Befehle und reicht PATH an neue Fenster weiter.
export const shellScript=(cwd,cli,args,PATH)=>['#!/bin/sh','rm -f -- "$0"','cd '+quote(cwd)+' || exit 1',
  'export PATH='+quote(PATH),'exec '+[cli,...args].map(quote).join(' '),''].join('\n')
export function terminalCommand(platform,file,env=process.env,exists=fs.existsSync){
  if(platform==='darwin')return ['osascript',['-e','on run argv','-e','tell application "Terminal"','-e','activate','-e','do script (item 1 of argv)','-e','end tell','-e','end run','/bin/sh '+quote(file)]]
  const dirs=(env.PATH||'').split(':').filter(Boolean)
  const found=linux.find(([name])=>dirs.some(d=>exists(d+'/'+name)))
  return found?[found[0],[...found.slice(1),'/bin/sh',file]]:null
}
// Nur macOS und Linux. Windows startet über Windows Terminal in server.mjs.
export function openTerminal(cwd,cli,args,sid,done){
  const file=path.resolve('runtime','launch-'+sid+'.sh')
  const command=terminalCommand(process.platform,file)
  if(!command)return done(Error('terminal'))
  let answered=false
  const finish=error=>{
    if(answered)return
    answered=true
    if(error)fs.rmSync(file,{force:true})
    done(error)
  }
  try{fs.writeFileSync(file,shellScript(cwd,cli,args,process.env.PATH||''),{mode:0o700})}catch(e){return finish(e)}
  if(process.platform==='darwin')return execFile(...command,{timeout:30000},finish)
  const child=spawn(...command,{detached:true,stdio:'ignore'})
  child.on('error',finish)
  child.on('exit',code=>finish(code?Error('terminal'):null))
  setTimeout(()=>finish(null),1200)
  child.unref()
}
export const hasTerminal=()=>process.platform==='win32'||!!terminalCommand(process.platform,'')
