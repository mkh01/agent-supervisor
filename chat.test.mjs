import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import md from './public/markdown.js'
import {scan} from './monitor.mjs'
import {cleanCommands,commandOf,commandLine} from './commands.mjs'
const html=text=>md.markdown(text)

test('Antworten werden gegliedert und eingefärbt',()=>{
  assert.match(html('# Titel\nText mit **fett** und `code`'),/<h5 class="h1">Titel<\/h5><p>Text mit <strong>fett<\/strong> und <code>code<\/code><\/p>/)
  assert.match(html('- eins\n  - zwei\n1. drei'),/class="item d0"><i>•<.*class="item d1">.*<i>1\.</)
  assert.match(html('| A | B |\n|---|---|\n| 1 | 2 |'),/<th>A<\/th>.*<td>2<\/td>/)
  assert.match(html('```diff\n+neu\n-alt\n```'),/class="add">\+neu<.*\n.*class="del">-alt</)
  assert.match(html('```js\nconst a = 1 // x\n```'),/class="key">const<.*class="num">1<.*class="com">\/\/ x</)
  assert.match(html('```\noffen'),/<pre><code>offen<\/code><\/pre>/)
  assert.match(html('A) Ja\nB) Nein'),/optionKey">A<\/b> Ja<br>/)
  assert.match(html('[Seite](https://a.de/x_(y))'),/href="https:\/\/a\.de\/x_\(y\)"[^>]*>Seite<\/a><\/p>/)
  assert.match(html('2 * 3 * 4 und my_file_name'),/2 \* 3 \* 4 und my_file_name/)
})
test('Farbige Hinweise nur bei klaren Signalen',()=>{
  for(const [text,tone] of [['**Fertig:** alles','good'],['✅ läuft','good'],['Fehler behoben: ja','good'],['**Fehler:** Datei fehlt','bad'],['Achtung: langsam','warn'],
    ['Empfehlung: A','note'],['Soll ich weitermachen?','ask'],['Fehler sind selten in diesem Teil.',''],['Offene Punkte gibt es keine',''],['Normaler Text','']])assert.equal(md.toneOf(text),tone,text)
})
test('Fremder Text kann kein HTML und keine gefährlichen Links einschleusen',()=>{
  const bad=['<img src=x onerror=alert(1)>','**<script>x</script>**','`<b>`','[x](javascript:alert(1))','[x](https://a.de/"onclick="x)','```"><script>\n<script>\n```','| <i> | b |\n|---|---|\n| <u> | 1 |','> <svg onload=x>','# <h1>','https://a.de/"><script>']
  for(const text of bad){
    const out=html(text)
    for(const [tag] of out.matchAll(/<[^>]*>/g))assert.match(tag,/^<\/?(?:div|p|h5|strong|em|s|code|pre|small|span|b|i|br|hr|a|table|thead|tbody|tr|th|td|blockquote)(?: (?:class|title|href|target|rel|referrerpolicy)="[^"<>]*")*>$/,text+' → '+tag)
    assert.doesNotMatch(out,/href="(?!https?:)/)
  }
})
test('Lange und ungewöhnliche Texte bleiben schnell',()=>{
  const start=Date.now()
  for(const text of ['`'.repeat(48000),'*a '.repeat(16000),'**'.repeat(24000),'['.repeat(48000),'[a]('.repeat(12000),'https://'.repeat(6000),'| '.repeat(24000),'- '.repeat(24000),'"'.repeat(48000),'```js\n'+'"a'.repeat(24000)])html(text)
  assert.ok(Date.now()-start<4000,String(Date.now()-start))
})
test('Befehle werden geprüft, erkannt und eingebaute Terminalbefehle markiert',()=>{
  const list=cleanCommands([{name:'superpowers:brainstorming',source:'plugin',plugin:'superpowers',description:'a\n b'},{name:'config',source:'builtin'},{name:'context',source:'builtin'},{name:'<x>',source:'user'},{name:'context',source:'user'},null])
  assert.deepEqual(list.map(c=>[c.name,!!c.terminal]),[['superpowers:brainstorming',false],['config',true],['context',false]])
  assert.equal(list[0].description,'a b')
  assert.equal(cleanCommands('x'),undefined)
  const found=commandOf('/superpowers:brainstorming  Neue Idee\nmit Zeile',list)
  assert.equal(found.args,'Neue Idee\nmit Zeile')
  assert.equal(commandLine(found),'/superpowers:brainstorming Neue Idee\nmit Zeile')
  for(const text of ['/home/user ansehen','/unbekannt','context','a /context'])assert.equal(commandOf(text,list),null)
})
test('Befehle und ihre Ausgabe erscheinen im Verlauf',()=>{
  const file=path.join(os.tmpdir(),'supervisor-chat-'+process.pid+'.jsonl')
  const at=s=>new Date(1700000000000+s*1000).toISOString()
  const row=(s,o)=>JSON.stringify({timestamp:at(s),...o})
  fs.writeFileSync(file,[
    row(0,{type:'user',message:{content:'<command-message>review</command-message>\n<command-name>/review</command-name>\n<command-args>kurz</command-args>'}}),
    row(1,{type:'user',isMeta:true,message:{content:[{type:'text',text:'Geheimer Skilltext'}]}}),
    row(2,{type:'assistant',message:{id:'a',model:'claude-haiku-5-5',content:[{type:'text',text:'OK'}]}}),
    row(3,{type:'system',subtype:'local_command',content:'<command-name>/context</command-name>\n<command-args></command-args>'}),
    row(3,{type:'system',subtype:'local_command',content:'<local-command-stdout>\u001b[1mBild\u001b[22m</local-command-stdout>'}),
    row(3,{type:'user',isMeta:true,message:{content:'## Context Usage\n| a | b |'}})
  ].join('\n')+'\n')
  try{
    const t=scan(file)
    assert.deepEqual(t.messages.map(m=>[!!m.mine,m.text]),[[true,'/review kurz'],[false,'OK'],[true,'/context'],[false,'## Context Usage\n| a | b |']])
    assert.equal(t.first,'/review kurz')
  }finally{fs.rmSync(file)}
})
