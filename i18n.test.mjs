import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import i18n from './public/i18n.js'
import {demo} from './demo.mjs'
import {interviewPrompt,withoutInterview} from './launch.mjs'
const {en,translate}=i18n
const files=fs.readdirSync('public').filter(f=>f.endsWith('.js')&&f!=='i18n.js')

test('Alle Oberflächentexte haben eine englische Fassung',()=>{
  let count=0
  for(const file of files)for(const [,text] of fs.readFileSync('public/'+file,'utf8').matchAll(/\btr\('((?:\\.|[^'\\])*)'\)/g)){
    count++
    assert.ok(Object.hasOwn(en,text),file+': '+text)
  }
  assert.ok(count>400)
})
test('Alle Servermeldungen haben eine englische Fassung',()=>{
  const missing=[]
  for(const file of ['server','assistant','team','claude','codex','launch','suggestions','update'].map(f=>f+'.mjs').concat('public/close.js','mod/hooks/register.ts')){
    const source=fs.readFileSync(file,'utf8')
    for(const regex of [/\b(?:Error|error|progress)\('([^'\n]+)'\)/g,/\bstop\((?:j,|job,)?'([^'\n]+)'\)/g,/\bnote='([^'\n]+)'/g,/\berror:'([^'\n]+)'/g,/\berror:back\?'([^'\n]+)'/g,/\breturn '([^'\n]* [^'\n]*\.)'/g,/\?'([^'\n]*[a-zäöü] [^'\n]*[.…])':/g])
      for(const [,text] of source.matchAll(regex))
        if(!['offline','unpaired'].includes(text)&&translate(text,'en')===text)missing.push(file+': '+text)
  }
  assert.deepEqual(missing,[])
})
test('Variable Teile, Rückfall und unveränderte deutsche Texte',()=>{
  assert.equal(translate('Bash ist in 5 Min. 4× am selben Ziel fehlgeschlagen.','en'),'Bash failed 4× on the same target within 5 min.')
  assert.equal(translate('Wochenlimit bei 96 %. Grenze von 95 % erreicht.','en'),'Weekly limit at 96 %. Your cap of 95 % was reached.')
  assert.equal(translate('Mein eigener Titel','en'),'Mein eigener Titel')
  assert.equal(translate('Fehlerschleife','de'),'Fehlerschleife')
  for(const [de,text] of Object.entries(en))assert.equal(de.split('{}').length,text.split('{}').length,de)
})
test('Simulation ist vollständig übersetzt',()=>{
  const left=[]
  const walk=(x,key)=>{
    if(typeof x==='string'&&/[äöüß]|\b(?:und|der|die|das|bitte|nicht)\b/i.test(translate(x,'en')))left.push(key+': '+x)
    else if(x&&typeof x==='object')for(const [k,v] of Object.entries(x))walk(v,k)
  }
  walk(demo({kind:'reset'}))
  walk(demo({kind:'message',session:'dashboard',agent:'main',text:'A'}))
  walk(demo({kind:'message',session:'demo',agent:'tests',text:'pause'}))
  walk(demo({kind:'deny',session:'demo',agent:'fix'}))
  demo({kind:'reset'})
  assert.deepEqual(left,[])
})
test('Interviewanweisung in beiden Sprachen und im Verlauf ausgeblendet',()=>{
  assert.match(interviewPrompt('en'),/in English/)
  assert.match(interviewPrompt(),/auf Deutsch/)
  for(const lang of ['de','en'])assert.equal(withoutInterview('Text\n\n'+interviewPrompt(lang)),'Text')
})
