// Prüft auf neue Releases und aktualisiert einen Git-Klon. Eigene Änderungen werden nie überschrieben.
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('.',import.meta.url))
const info=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'))
export const version=info.version
export const repository=info.repository.url.replace(/^git\+/,'')
const slug=repository.replace(/^https:\/\/github\.com\/|\.git$/g,'')
export const older=(a,b)=>{
  const x=a.split('.').map(Number),y=b.split('.').map(Number)
  const i=y.findIndex((n,k)=>n!==(x[k]||0))
  return i>=0&&(x[i]||0)<y[i]
}
export const checksAllowed=(env=process.env)=>!/^(?:0|off|false|no)$/i.test(env.AGENT_SUPERVISOR_UPDATE_CHECK||'')
// Sendet keine eigenen Daten. Ohne Internet oder bei Fehlern gibt es einfach kein Angebot.
export async function findUpdate({get=fetch,current=version}={}){
  if(!checksAllowed())return null
  try{
    const res=await get('https://api.github.com/repos/'+slug+'/releases/latest',{headers:{Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(3000)})
    if(!res.ok)return null
    const next=/^v(\d+\.\d+\.\d+)$/.exec((await res.json()).tag_name)?.[1]
    return next&&older(current,next)?{version:next,url:'https://github.com/'+slug+'/releases/tag/v'+next}:null
  }catch{return null}
}
function git(dir,...args){
  const r=spawnSync('git',['-C',dir,...args],{encoding:'utf8',timeout:90000,windowsHide:true,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}})
  return r.status===0?r.stdout.trim():null
}
const real=p=>{try{return fs.realpathSync.native(p)}catch{return path.resolve(p)}}
// Nennt den Grund, warum ein Update hier nicht sicher möglich ist.
export function updateProblem(dir=root){
  const top=git(dir,'rev-parse','--show-toplevel')
  if(!top||real(top)!==real(dir))return 'Dieser Ordner wurde nicht mit Git installiert. Lade die neue Version bitte von GitHub.'
  const changes=git(dir,'status','--porcelain','--untracked-files=no')
  if(changes===null||changes)return 'Im Ordner der App gibt es eigene Änderungen. Zum Schutz wurde nichts aktualisiert.'
}
// Ablauf: laden und prüfen, erst dann stoppen, vorspulen und starten. Startet die neue Version nicht, kommt die alte zurück.
export async function applyUpdate(next,{dir=root,remote=repository,node=process.versions.node,stop,start}){
  const problem=updateProblem(dir)
  if(problem)return {error:problem}
  const before=git(dir,'rev-parse','HEAD')
  if(!/^\d+\.\d+\.\d+$/.test(next)||git(dir,'fetch','--no-tags',remote,'refs/tags/v'+next)===null)return {error:'Die neue Version konnte nicht geladen werden. Prüfe die Internetverbindung.'}
  const target=git(dir,'rev-parse','FETCH_HEAD^{commit}')
  let wanted
  try{wanted=JSON.parse(git(dir,'show',target+':package.json'))}catch{}
  if(!target||wanted?.version!==next)return {error:'Die neue Version ist unvollständig. Es wurde nichts geändert.'}
  const need=/(\d+(?:\.\d+)*)/.exec(wanted.engines?.node||'')?.[1]
  if(need&&older(node,need))return {error:'Die neue Version braucht ein neueres Node.js. Es wurde nichts geändert.'}
  if(git(dir,'merge-base','--is-ancestor',before,target)===null)return {error:'Im Ordner der App gibt es eigene Commits. Zum Schutz wurde nichts aktualisiert.'}
  if(await stop())return {error:'Die App konnte nicht gestoppt werden. Es wurde nichts geändert.'}
  if(git(dir,'merge','--ff-only',target)===null){
    await start()
    return {error:'Eine eigene Datei steht dem Update im Weg. Es wurde nichts geändert.'}
  }
  if(!await start())return {ok:true}
  await stop()
  const back=git(dir,'reset','--keep',before)!==null
  await start()
  return {error:back?'Die neue Version ist nicht gestartet. Die alte Version wurde wiederhergestellt.':'Die neue Version ist nicht gestartet. Bitte melde das Problem auf GitHub.'}
}
