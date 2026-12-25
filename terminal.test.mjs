import test from 'node:test'
import assert from 'node:assert/strict'
import {shellScript,terminalCommand} from './terminal.mjs'
import {findCli} from './paths.mjs'
import {clean} from './assistant.mjs'

test('Terminalwahl für macOS und Linux',()=>{
  const env={PATH:'/usr/bin:/opt/bin'}
  assert.deepEqual(terminalCommand('linux','/a b.sh',env,f=>f==='/opt/bin/konsole'),['konsole',['-e','/bin/sh','/a b.sh']])
  assert.deepEqual(terminalCommand('linux','/x.sh',env,f=>['/usr/bin/xterm','/usr/bin/gnome-terminal'].includes(f)),['gnome-terminal',['--','/bin/sh','/x.sh']])
  assert.equal(terminalCommand('linux','/x.sh',env,()=>false),null)
  const [file,args]=terminalCommand('darwin',"/it's.sh",env)
  assert.equal(file,'osascript')
  assert.equal(args.at(-1),"/bin/sh '/it'\\''s.sh'")
})
test('Startskript maskiert Sonderzeichen',()=>{
  const text=shellScript("/tmp/a'b $(x)",'/bin/claude',['--x','$HOME `id`'],'/bin')
  assert.ok(text.includes("cd '/tmp/a'\\''b $(x)' || exit 1"))
  assert.ok(text.includes("exec '/bin/claude' '--x' '$HOME `id`'"))
})
test('Suche ohne .exe und Benutzernamen auf Mac und Linux',()=>{
  assert.equal(findCli('claude','',['/a'],{PATH:process.cwd()},f=>/claude$/.test(f),'').endsWith('claude'),true)
  assert.equal(clean('/Users/anna/dev/x und /home/ben/y',200),'~/dev/x und ~/y')
  assert.equal(clean('https://example.com/home/ben/y',200),'https://example.com/home/ben/y')
})
