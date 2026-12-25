import {createHash} from 'node:crypto'

// Only the current turn can justify a suggestion. Don't forward prompts or shell commands.
export function suggest(prompt,agents,turn){
  const main=agents[0]
  if(!turn||!prompt||main?.state!=='busy'||main.ask||
    /(?:kein\w*|ohne|no|don't use|do not use)\s+(?:\w+\s+)?(?:sub[- ]?agents?|unteragent|agenten)|do not delegate|nicht delegieren/i.test(prompt))return []
  if(agents.slice(1).some(a=>a.ask||['busy','waiting'].includes(a.state)||a.since>=turn||a.last>=turn))return []
  const events=main.trail.filter(e=>e.ts>=turn)
  if(events.some(e=>e.name==='Agent'||e.name==='Task'))return []
  const edits=events.filter(e=>['Write','Edit','MultiEdit'].includes(e.name)&&e.state==='ok'&&
    /^[\p{L}\d_.-]{1,70}\.(?:[cm]?[jt]sx?|py|go|rs|java|kt|swift|cs|rb|php|vue|svelte|dart)$/iu.test(e.file))
  if(!edits.length)return []
  const proposal=(kind,files,title,reason,text)=>{
    const id=kind+'-'+createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0,16)
    return [{id,title,reason,mode:'read',text:text+' Nur lesen. Keine Tests starten und keine Dateien ändern. Nenne konkrete Fundstellen und kennzeichne Unsicherheiten.'}]
  }

  const runs=events.filter(e=>e.detail?.includes('Tests prüfen'))
  const last=runs.at(-1),previous=runs.at(-2)
  if(last?.state==='error'&&previous?.state==='error'&&last.key&&last.key===previous.key){
    const files=[...new Set(edits.filter(e=>e.ts<last.ts).map(e=>e.file))]
    if(files.length&&files.length<=3&&!edits.some(e=>e.ts>last.ts)){
      const names=files.join(', ')
      return proposal('failure',files,'Testfehler bei '+files[0]+' untersuchen',
        'Zwei Aufrufe desselben Testbefehls sind fehlgeschlagen. Vor dem letzten Lauf geändert: '+names+'.',
        'Prüfe, welche Tests von Änderungen an '+names+' betroffen sein können. Vergleiche Erwartungen mit dem aktuellen Code. Melde einen konkreten Widerspruch oder was zur Diagnose noch fehlt.')
    }
  }
  if(runs.length)return []
  const tests=events.filter(e=>e.name==='Read'&&e.state==='ok'&&e.file)
  for(const {file} of edits.reverse()){
    const stem=file.slice(0,file.lastIndexOf('.')).toLowerCase()
    const pair=tests.find(e=>{
      const name=e.file.toLowerCase()
      return [stem+'.test',stem+'.spec',stem+'_test','test_'+stem,stem+'test',stem+'tests'].includes(name.slice(0,name.lastIndexOf('.')))&&
        /^[\p{L}\d_.-]{1,80}\.[a-z]{1,5}$/iu.test(e.file)
    })
    if(pair&&!edits.some(e=>e.file===pair.file)){
      return proposal('pair',[file,pair.file],pair.file+' abgleichen',
        file+' wurde geändert. '+pair.file+' wurde in dieser Runde gelesen, aber noch nicht angepasst.',
        'Vergleiche '+pair.file+' mit dem aktuellen Verhalten von '+file+'. Welche Erwartungen passen nicht mehr? Nenne höchstens zwei fehlende Testfälle mit Eingabe und erwartetem Ergebnis. Wenn alles passt, melde das kurz.')
    }
  }
  return []
}
export function checkSpawn(s,link,body,seen){
  if(!s?.online||!link?.spawnCapable||body.agent!=='main')return 'Direkte Verbindung mit aktuellem Mod erforderlich.'
  if(body.manual===true){
    if(!body.turn&&link.controls!==4)return 'Für den Start im Leerlauf bitte den Mod neu laden.'
    if(link.ask||!['busy','idle'].includes(s.agents[0].state)||body.turn!==(link.turns?.main??null)||body.turn!==s.agents[0].turn)return 'Session hat sich geändert oder wartet auf Eingabe.'
    if(typeof body.description!=='string'||!body.description.trim()||body.description.length>80||typeof body.text!=='string'||!body.text.trim()||body.text.length>2500)return 'Bitte Name und Auftrag prüfen.'
    if(body.mode!=='read'&&!(s.git&&body.mode==='worktree'))return 'Unzulässiger Arbeitsmodus.'
    if(!/^[a-f0-9-]{36}$/i.test(body.nonce)||seen.has('manual/'+body.nonce))return 'Start bereits angefordert.'
    return null
  }
  if(!body.turn||body.turn!==link.turns?.main||body.turn!==s.agents[0].turn||s.agents[0].state!=='busy'||link.ask)return 'Der Hauptauftrag ist nicht mehr aktiv oder wartet auf eine Freigabe.'
  const item=s.ideas?.find(i=>i.id===body.idea)
  if(!item||seen.has(body.turn+'/'+body.idea))return 'Dieser Vorschlag ist nicht mehr verfügbar.'
  if(body.mode!=='read'&&!(body.mode==='worktree'&&s.git&&item.mode==='worktree'))return 'Unzulässiger Arbeitsmodus.'
  if(typeof body.text!=='string'||!body.text.trim()||body.text.length>2500)return 'Bitte einen gültigen Auftrag eingeben.'
  return null
}
