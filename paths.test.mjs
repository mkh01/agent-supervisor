import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {findCli,projectFolders,hasMod} from './paths.mjs'

test('CLI-Suche: Vorgabe, bekannter Pfad, PATH und Rückfall',()=>{
  const dir=path.resolve('bin'),env={PATH:['relativ',dir].join(path.delimiter)}
  const onPath=path.join(dir,'claude.exe')
  assert.equal(findCli('claude','X:/eigene.exe',['a'],env,()=>true),'X:/eigene.exe')
  assert.equal(findCli('claude','',['a','b'],env,f=>f==='b'),'b')
  assert.equal(findCli('claude','',['a'],env,f=>f===onPath,'.exe'),onPath)
  const viaNpm=path.join(dir,'node_modules/@anthropic-ai/claude-code/bin/claude.exe')
  assert.equal(findCli('claude','',['a'],env,f=>f===viaNpm,'.exe'),viaNpm)
  assert.equal(findCli('claude','',['a'],env,()=>false),'a')
})
test('Projektordner und fest installierter Mod',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'paths-test-'))
  try{
    for(const d of ['b','a/.claude','.versteckt'])fs.mkdirSync(path.join(root,d),{recursive:true})
    const [a,b]=projectFolders(root)
    assert.deepEqual([a,b],[path.join(root,'a'),path.join(root,'b')])
    assert.equal(projectFolders(root).length,2)
    assert.deepEqual(projectFolders(path.join(root,'fehlt')),[])
    const write=(file,value)=>fs.writeFileSync(path.join(a,'.claude',file),JSON.stringify({enabledPlugins:{'local-supervisor@supervisor-local':value}}))
    assert.equal(hasMod(a),false)
    write('settings.json',true)
    assert.equal(hasMod(a),true)
    write('settings.local.json',false)
    assert.equal(hasMod(a),false)
    assert.equal(hasMod(b),false)
  }finally{fs.rmSync(root,{recursive:true,force:true})}
})
