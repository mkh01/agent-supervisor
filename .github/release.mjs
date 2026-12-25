// Runs on GitHub after the tests. Creates a release when package.json has a version without one.
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'

export function notesFor(changelog,version){
  const parts=changelog.replace(/\r/g,'').split(/^## /m).slice(1)
  const part=parts.find(p=>p.split('\n')[0].trim().split(' ')[0]===version)
  return part?.split('\n').slice(1).join('\n').trim()||undefined
}
if(process.argv[2]==='publish'){
  const {version}=JSON.parse(fs.readFileSync('package.json','utf8')),tag='v'+version
  const gh=(args,input)=>spawnSync('gh',args,{encoding:'utf8',input})
  const seen=gh(['api','repos/'+process.env.GITHUB_REPOSITORY+'/releases/tags/'+tag,'--silent'])
  if(seen.status===0)console.log(tag+' is already released.')
  else if(!/HTTP 404/.test(seen.stderr)){
    console.error(seen.stderr)
    process.exitCode=1
  }else{
    const notes=notesFor(fs.readFileSync('CHANGELOG.md','utf8'),version)
    if(!notes)throw Error('CHANGELOG.md has no entry for '+version)
    const made=gh(['release','create',tag,'--target',process.env.GITHUB_SHA,'--title',tag,'--latest','--notes-file','-'],notes+'\n\nUpdate: click **Update now** in the dashboard or run `npm run update`. From 0.5.0 or older, run `git pull` once.')
    console.log(made.stdout+made.stderr)
    process.exitCode=made.status??1
  }
}
