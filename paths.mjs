import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const windows=process.platform==='win32'
const home=os.homedir()
// npm legt unter Windows nur .cmd-Dateien in PATH. Die .exe liegt daneben, auch bei nvm oder eigenem npm-Ordner.
const npm={claude:'node_modules/@anthropic-ai/claude-code/bin/claude.exe'}
// Unter Windows nur echte .exe-Dateien: execFile startet .cmd-Dateien nicht ohne Shell.
export function findCli(name,override,known,env=process.env,exists=fs.existsSync,suffix=windows?'.exe':''){
  if(override)return override
  const onPath=(env.PATH||env.Path||'').split(path.delimiter).map(d=>d.replace(/^"|"$/g,'')).filter(d=>path.isAbsolute(d))
    .flatMap(d=>[path.join(d,name+suffix),...(suffix&&npm[name]?[path.join(d,npm[name])]:[])])
  return [...known,...onPath].find(f=>exists(f))||known[0]
}
export const claudeCli=()=>findCli('claude',process.env.AGENT_SUPERVISOR_CLAUDE,windows?[
  path.join(process.env.APPDATA||'','npm/node_modules/@anthropic-ai/claude-code/bin/claude.exe'),
  path.join(home,'.local/bin/claude.exe')
]:[path.join(home,'.local/bin/claude'),path.join(home,'.claude/local/claude'),'/opt/homebrew/bin/claude','/usr/local/bin/claude'])
export const codexCli=()=>findCli('codex',process.env.AGENT_SUPERVISOR_CODEX,windows?[
  path.join(process.env.LOCALAPPDATA||'','Programs/OpenAI/Codex/bin/codex.exe')
]:['/opt/homebrew/bin/codex','/usr/local/bin/codex'])
// Hier findet der Mod die Verbindungsdaten. Pfade auch in mod/hooks/register.ts anpassen.
export const sharedDir=()=>process.env.LOCALAPPDATA?path.join(process.env.LOCALAPPDATA,'AgentSupervisor'):path.join(home,'.agent-supervisor')
// Nur für automatische Tests. Der Mod verwendet immer 47832.
export const port=Number(process.env.AGENT_SUPERVISOR_TEST_PORT)||47832
// Assistenten erhalten nur Variablen für Pfade, Anmeldung und Sprache, keine API-Schlüssel.
export const childEnv=(env=process.env)=>Object.fromEntries(Object.entries(env).filter(([k])=>
  /^(?:localappdata|appdata|userprofile|home|systemroot|windir|comspec|temp|tmp|tmpdir|path|pathext|programfiles|programdata|claude_config_dir|codex_home|homedrive|homepath|username|user|logname|shell|lang|lc_\w+|xdg_\w+|dbus_session_bus_address)$/i.test(k)))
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
