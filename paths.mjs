import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

// Nur echte .exe-Dateien: execFile startet .cmd-Dateien nicht ohne Shell.
export function findCli(name,override,known,env=process.env,exists=fs.existsSync){
  if(override)return override
  const onPath=(env.PATH||env.Path||'').split(path.delimiter).map(d=>d.replace(/^"|"$/g,'')).filter(d=>path.isAbsolute(d)).map(d=>path.join(d,name+'.exe'))
  return [...known,...onPath].find(f=>exists(f))||known[0]
}
export const claudeCli=()=>findCli('claude',process.env.AGENT_SUPERVISOR_CLAUDE,[
  path.join(process.env.APPDATA||'','npm/node_modules/@anthropic-ai/claude-code/bin/claude.exe'),
  path.join(os.homedir(),'.local/bin/claude.exe')
])
export const codexCli=()=>findCli('codex',process.env.AGENT_SUPERVISOR_CODEX,[
  path.join(process.env.LOCALAPPDATA||'','Programs/OpenAI/Codex/bin/codex.exe')
])
export function projectFolders(root=process.env.AGENT_SUPERVISOR_PROJECTS||'..'){
  let entries=[]
  try{entries=fs.readdirSync(root,{withFileTypes:true})}catch{}
  return entries.filter(d=>d.isDirectory()&&!d.name.startsWith('.')&&!/[;%]/.test(d.name))
    .map(d=>path.resolve(root,d.name)).sort((a,b)=>a.localeCompare(b))
}
// Ist der Mod im Projekt fest installiert, darf er nicht zusätzlich per --plugin-dir geladen werden.
export function hasMod(cwd){
  for(const file of ['settings.local.json','settings.json'])try{
    const value=JSON.parse(fs.readFileSync(path.join(cwd,'.claude',file),'utf8')).enabledPlugins?.['local-supervisor@supervisor-local']
    if(typeof value==='boolean')return value
  }catch{}
  return false
}
