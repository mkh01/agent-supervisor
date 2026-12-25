// Sidebar and chat controls. Only local preferences and read timestamps persist.
const readKey='supervisor.read.v1'
const sidKey=(s,a)=>s.id+'/'+a.id
function readTimes(){
  try{return JSON.parse(localStorage.getItem(readKey))||{}}catch{return {}}
}
let readAt=readTimes(),demoRead={},autoChat=null
const fullChat=()=>prefs.compactChat!==true
function seen(){return sim?demoRead:readAt}
function unread(s,a){return !!a.replyAt&&a.replyAt>(seen()[sidKey(s,a)]||0)}
function storeSeen(){
  if(!sim)try{localStorage.setItem(readKey,JSON.stringify(readAt))}catch{}
}
function baseline(sessions){
  if(sim||readAt._since)return
  readAt._since=Date.now()
  for(const s of sessions)for(const a of s.agents)readAt[sidKey(s,a)]=a.replyAt||0
  storeSeen()
}
function markRead(s,a){
  if(!unread(s,a))return
  seen()[sidKey(s,a)]=a.replyAt
  storeSeen()
  render()
}
window.addEventListener('storage',e=>{
  if(e.key===readKey){readAt=readTimes();if(data&&!sim)render()}
})
const lastTime=s=>Math.max(s.started||0,...s.agents.map(a=>a.last||0))
const rank=s=>s.agents.some(a=>a.state==='waiting')?0:s.agents.some(a=>unread(s,a))?1:s.agents.some(a=>a.state==='busy')?2:3
const order=(s,t)=>rank(s)-rank(t)||lastTime(t)-lastTime(s)
function stateLabel(a){
  if(a.ask?.interview||a.waitingQuestion||a.choice)return tr('Rückfrage')
  if(a.ask)return tr('Freigabe')
  if(a.interview?.kind==='questions')return a.interview.items.length+' '+tr('Fragen')
  if(a.finished)return tr('Antwort fertig')
  return a.delegating&&a.state==='busy'?tr('Delegiert'):label[a.state]
}
function latest(s){
  const pending=s.agents.find(a=>a.ask||a.state==='waiting'||a.interview)
  if(pending)return pending
  const byTime=(a,b)=>(b.replyAt||0)-(a.replyAt||0)
  return s.agents.filter(a=>unread(s,a)).sort(byTime)[0]||s.agents.slice().sort((a,b)=>(b.last||0)-(a.last||0))[0]
}
function sessionRow(s){
  const a=latest(s),n=s.agents.filter(x=>unread(s,x)).length
  const child=a.id!=='main',text=child?title(a):a.preview||trParts(a.trail.at(-1)?.detail)||''
  const state=a.interview?'waiting':a.finished||a.state==='done'?'done':a.state
  const preview=child&&a.state==='done'?tr('Fertig')+' · '+text:text
  const name=esc(s.title)
  const badge=n?btn('inbox',null,n+' '+tr('neu'),'newBadge inboxBadge','data-s="'+s.id+'" title="'+tr('Neue Antworten anzeigen')+'" aria-label="'+n+' '+tr('neu · Antworten')+' · '+name+'"'):''
  return '<div class="sessionBox"><button class="session '+(s.id===session?'selected':'')+'" data-act="session" data-s="'+s.id+'" title="'+name+' · '+esc(s.cwd)+'">'+
    '<div class="row">'+dot(state)+'<b class="truncate">'+name+'</b></div>'+
    '<div class="meta row"><b class="'+state+'">'+esc(stateLabel(a))+'</b>'+(s.agents[0].state==='busy'&&a!==s.agents[0]?' · '+tr('Hauptagent aktiv'):'')+'<span class="grow"></span>'+(s.alerts.length?'<span class="gold">'+I('warn',14)+'</span>':'')+(ideas(s).length?I('git-fork',14):'')+time(a.last||s.started)+'</div>'+
    (s.assistant?'<small class="truncate excerpt violet">'+tr('Assistent')+' · '+esc(s.assistant.note)+'</small>':'')+
    (preview?'<small class="truncate excerpt">'+esc(preview)+'</small>':'')+'</button>'+badge+
    btn('hide','more','','square hideSession','data-s="'+s.id+'" title="'+tr('Session verwalten')+'" aria-label="'+tr('Session verwalten')+' · '+name+'"')+
    btn('quickChat','message-square','','square directChat '+(n?'mint':''),'data-s="'+s.id+'" data-a="'+a.id+'" title="'+tr('Chat öffnen')+'" aria-label="'+tr('Chat öffnen')+' · '+name+'"')+'</div>'
}
function projectList(sessions){
  const groups=new Map()
  for(const s of sessions){
    if(!(s.title+' '+s.cwd).toLowerCase().includes(filter.toLowerCase()))continue
    const key=s.cwd.toLowerCase()
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(s)
  }
  return [...groups].sort(([x],[y])=>x.localeCompare(y)).map(([key,list])=>{
    const s=list[0],fold=!filter&&view().folded?.includes(key)
    const n=list.reduce((sum,s)=>sum+s.agents.filter(a=>unread(s,a)).length,0)
    const attrs='data-s="'+s.id+'"'
    return '<div class="folderRow row">'+btn('fold',fold?'chevron-right':'chevron-down',I(fold?'folder':'folder-open',16)+'<b class="truncate">'+esc(s.project)+'</b><span class="count">'+list.length+'</span>'+(fold&&n?'<small class="mint">'+n+' '+tr('neu')+'</small>':''),'grow',attrs+' title="'+esc(s.cwd)+'" aria-expanded="'+!fold+'"')+
      btn('folderMenu','more','','square',attrs+' aria-label="'+tr('Projekt verwalten')+' · '+esc(s.project)+'"')+'</div>'+
      (fold?'':list.map(sessionRow).join(''))
  }).join('')||'<p class="hint">'+tr('Keine sichtbaren Sessions')+'</p>'
}
let approvedClose
function remoteLink(s,label=tr('In Claude öffnen')){
  if(!/^session_[a-zA-Z0-9]{12,60}$/.test(s?.remote))return ''
  return '<a class="remoteLink" href="https://claude.ai/code/'+s.remote+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">'+I('arrow-up-right')+esc(label)+'</a>'
}
const attachButton=(s,cls,label=tr('Im Terminal öffnen'))=>!sim&&s.background?btn('attach','square-terminal',label,cls,'data-s="'+s.id+'"'):''
function openQuestion(s){
  const a=s.agents.find(a=>a.ask||a.waitingQuestion||a.state==='waiting')
  if(!a)return ''
  return btn('quickChat','circle-question-mark',a.ask?.interview?tr('Frage beantworten'):a.ask?tr('Freigabe prüfen'):tr('Offene Eingabe ansehen'),'pick gold','data-s="'+s.id+'" data-a="'+a.id+'"')
}
function sessionMenu(s){
  const attrs='data-s="'+s.id+'"'
  show(tr('Session verwalten'),'<h3>'+esc(s.title)+'</h3><p class="hint">'+esc(s.cwd)+'</p>'+
    openQuestion(s)+attachButton(s,'pick')+btn('rename','pencil-line',tr('Umbenennen'),'pick',attrs)+btn('hideOne','hide',tr('Session ausblenden'),'pick',attrs)+
    btn('hideProject','folder',tr('Projekt ausblenden'),'pick',attrs)+
    '<p class="hint">'+tr('Ausblenden entfernt auch Hinweise aus deiner Ansicht. Claude arbeitet weiter.')+'</p>'+
    btn('confirmExit','circle-stop',tr('Session schließen'),'pick danger',attrs)+
    (!sim&&!s.canExit&&s.controls!==4?'<small>'+tr('Diese Session wird über Claude gesteuert.')+'</small>':''))
}
function confirmClose(s){
  const plan=closePlan(s)
  approvedClose=plan
  const heading='<h3>'+esc(s.title)+'</h3><p class="hint">'+esc(s.project)+(sim?' · Simulation':' · PID '+s.pid)+'</p>'
  const attrs='data-s="'+s.id+'"'
  if(!plan.possible&&!sim){
    const why=!s.online?tr('Diese ältere Session hat keine direkte Verbindung zum Supervisor. Nachrichten über eine andere Session können weder Auswahlfragen beantworten noch Claude schließen.'):!plan.direct?tr('Die geladene Mod-Version kann diese Session noch nicht schließen.'):tr('Claude meldet eine offene Eingabe oder Arbeit ohne steuerbare Runde.')
    return show(tr('Session schließen'),heading+'<p>'+why+'</p>'+openQuestion(s)+
      '<div class="handoff"><b>'+tr('In Claude fortsetzen')+'</b><p>'+tr('1. Offene Eingabe beantworten oder die laufende Runde mit Stopp abbrechen.')+'</p><p>'+tr('2. Bei freier Eingabe <code>/exit</code> senden, um die Session zu schließen.')+'</p>'+
      remoteLink(s,tr('Diese Session in Claude öffnen'))+
      '<small>'+tr('Alternativ im zugehörigen Terminal Esc drücken und bei freier Eingabe <code>/exit</code> eingeben.')+'</small></div>'+
      '<p>'+tr('Zum Weiterarbeiten mit direkter Steuerung bei freier Eingabe <code>/reload-plugins</code> verwenden.')+'</p>'+
      (plan.turns.length?btn('stopOnly','square',tr('Aktuelle Runde stoppen'),'pick danger',attrs+' data-a="'+plan.turns[0].agent+'"'):'')+
      btn('hideOne','hide',tr('Nur ausblenden'),'pick',attrs))
  }
  const active=plan.active.length>0
  show((sim?'Simulation · ':'')+(active?tr('Stoppen und schließen?'):tr('Session schließen?')),heading+
    (active?'<p>'+tr('Die folgenden Agenten werden gestoppt. Eine offene Frage wird ohne Antwort abgebrochen, eine offene Freigabe abgelehnt.')+'</p>'+
      plan.active.map(a=>'<p class="row">'+I('bot')+esc(title(a))+'<span class="grow"></span>'+status(a)+'</p>').join(''):'')+
    '<p>'+tr('Der bisherige Verlauf und bereits geschriebene Dateien bleiben erhalten. Ungesendete Eingaben gehen verloren. Externe Prozesse können weiterlaufen.')+'</p>'+
    '<div id="closeProgress" role="status"></div><div class="buttons">'+btn('close',null,tr('Abbrechen'))+
    btn('exit','circle-stop',active?tr('Stoppen und schließen'):tr('Session jetzt schließen'),'wide danger',attrs)+'</div>')
}
async function runClose(b){
  const plan=approvedClose,box=$('#closeProgress')
  if(!box||!plan||plan.session!==b.dataset.s)return
  const progress=text=>{if(box.isConnected)box.textContent=tr(text)}
  dialog.querySelectorAll('button').forEach(x=>x.disabled=true)
  const prevent=e=>e.preventDefault()
  dialog.addEventListener('cancel',prevent)
  try{
    if(sim)await api('/demo',{kind:'exit',session:plan.session,agent:'main'})
    else await stopThenExit(plan,async()=>(await api('/state')).sessions.find(s=>s.id===plan.session),payload=>api('/act',payload),()=>new Promise(r=>setTimeout(r,600)),progress)
    dialog.close()
    notify((sim?'Simulation · ':'')+tr('Session geschlossen'))
    await refresh()
  }catch(e){
    progress(e.message)
    if(box.isConnected){
      dialog.querySelectorAll('button').forEach(x=>x.disabled=false)
      b.disabled=true
      const item=visible.find(s=>s.id===plan.session)
      if(item)box.insertAdjacentHTML('beforeend',remoteLink(item))
    }
  }finally{dialog.removeEventListener('cancel',prevent)}
}
function launcherForm(cwd){
  const preferred=cwd||current?.cwd
  const paths=projects.slice().sort((x,y)=>Number(y===preferred)-Number(x===preferred))
  const options=paths.map(p=>'<option value="'+esc(p)+'">'+esc(p.split(/[\\/]/).at(-1))+'</option>').join('')
  show(tr('Claude starten'),'<div class="form"><label>'+tr('Projektordner')+'<select id="folder">'+options+'</select></label>'+
    '<label>'+tr('Sessionname')+' <small>optional</small><input id="alias" maxlength="80" placeholder="'+tr('z. B. Anmeldung · Tests')+'"></label>'+
    '<label>'+tr('Modell')+'<select id="model"><option value="">'+tr('Claude-Standard')+'</option><option value="opus">Opus</option><option value="sonnet">Sonnet</option><option value="haiku">Haiku</option><option value="fable">Fable</option></select></label>'+
    '<label class="row"><input type="checkbox" id="interview" '+(prefs.interview?'checked':'')+'> '+tr('Interviewmodus')+'</label><small>'+tr('Kurzes Ergebnis, eine Entscheidungsfrage pro Runde und Optionen mit Empfehlung im Chat.')+'</small>'+
    '<label>'+tr('Anzeige')+'<select id="view">'+[['background',tr('Ohne Fenster, nur im Dashboard')],...(data.tabs?[['tabs',tr('Im Terminal, als Tab')]]:[]),['window',tr('Im Terminal, eigenes Fenster')]]
      .map(([v,label])=>'<option value="'+v+'"'+(prefs.view===v?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
    '<small>'+tr('Bei einem neuen Projekt öffnet sich einmal ein Terminal, damit du dem Ordner vertrauen kannst. Verfügbare Modelle hängen vom Abo ab.')+'</small>'+
    (data.claude===false?'<p class="gold">'+tr('Claude Code wurde nicht gefunden')+'. <code>node cli.mjs doctor</code></p>':paths.length?'':'<p class="gold">'+tr('Keine Projektordner gefunden. Lege den Ordner mit AGENT_SUPERVISOR_PROJECTS fest und starte die App neu.')+'</p>')+
    btn('launch','play',tr('Session öffnen'),'primary wide',paths.length&&data.claude!==false?'':'disabled')+
    (data.claude!==false?btn('paused','square-terminal',tr('Pausierte Sessions'),'wide'):'')+'</div>')
}
async function pausedList(){
  show(tr('Pausierte Sessions'),'<p id="paused" role="status">'+tr('Wird geladen …')+'</p>')
  const box=$('#paused')
  const {sessions}=await api('/paused',{})
  if(box!==$('#paused'))return
  box.outerHTML=(sessions.length?sessions.map(s=>btn('resume','play','<span class="grow"><b>'+esc(prefs.names?.[s.id]||s.name)+'</b><small>'+esc(s.cwd.split(/[\\/]/).at(-1))+' · '+new Date(s.started).toLocaleDateString(lang==='en'?'en-GB':'de-DE')+'</small></span>','pick','data-s="'+s.id+'"')).join(''):'<p>'+tr('Keine pausierten Sessions')+'</p>')+
    '<p class="hint">'+tr('Claude pausiert Sessions ohne Fenster nach etwa einer Stunde ohne Arbeit und beim Neustart des Computers. Der Verlauf bleibt erhalten.')+'</p>'
}
async function resumeSession(b){
  dialog.querySelectorAll('button').forEach(x=>x.disabled=true)
  try{
    const {id}=await api('/resume',{session:b.dataset.s})
    autoChat=starting=id
    prefs.hidden=prefs.hidden.filter(x=>x.key!==id)
    dialog.close()
    saveView()
    notify(tr('Session wird fortgesetzt.'))
    await refresh()
  }catch(e){
    dialog.querySelectorAll('button').forEach(x=>x.disabled=false)
    notify(esc(e.message))
  }
}
async function attachSession(id){
  await api('/attach',{session:id})
  notify(tr('Terminal geöffnet. Du kannst das Fenster jederzeit schließen, Claude läuft weiter.'))
}
async function launchSession(b){
  const cwd=$('#folder').value,alias=$('#alias').value.trim(),interview=$('#interview').checked,model=$('#model').value,view=$('#view').value
  b.disabled=true
  prefs.view=view
  const {id,trust}=await api('/launch',{cwd,model,interview,view})
  starting=id
  autoChat=id
  prefs.interview=interview
  if(alias)(prefs.names??={})[id]=alias
  prefs.hidden=prefs.hidden.filter(x=>x.type!=='project'||x.key!==cwd.toLowerCase())
  prefs.folded=(prefs.folded||[]).filter(x=>x!==cwd.toLowerCase())
  filter=$('#search input').value=''
  dialog.close()
  saveView()
  notify(trust?tr('Bestätige einmal im Terminal, dass du dem Ordner vertraust. Weitere Sessions starten dort ohne Fenster.'):view==='background'?tr('Claude startet ohne Fenster.'):tr('Claude startet. Bei neuen Projekten bitte das Terminal prüfen.'))
  setTimeout(()=>{if(starting===id){autoChat=starting=null;notify(tr('Bitte die neue Session im Terminal prüfen.'))}},25000)
}
function customAgent(){
  const m=current.agents[0]
  selectedIdea={manual:true,nonce:crypto.randomUUID(),session,turn:m.turn||null,agent:'main',kind:'spawn',sim}
  const possible=sim||current.spawnSupport&&(m.turn||current.controls===4)
  const waiting=current.agents.some(a=>a.ask)||m.state==='waiting'
  show((sim?'Simulation · ':'')+tr('Subagent starten'),'<div class="form proposal"><small>'+esc(current.project)+' · '+esc(current.title)+'</small>'+
    '<label>Name<input id="jobTitle" maxlength="80" placeholder="'+tr('z. B. Navigation')+'"></label>'+
    '<label>'+tr('Auftrag')+'<textarea id="job" maxlength="2500" placeholder="'+tr('Was soll der Subagent selbstständig erledigen?')+'"></textarea></label>'+
    '<label>'+tr('Zugriff')+'<select id="mode"><option value="read">'+tr('Nur lesen und berichten')+'</option>'+(current.git?'<option value="worktree">'+tr('Dateien in eigener Git-Arbeitskopie bearbeiten')+'</option>':'')+'</select></label>'+
    '<small>'+tr('Gib dem Agenten den nötigen Kontext im Auftrag mit. Änderungen in einer Arbeitskopie werden separat übernommen.')+(sim?'':' '+tr('Der Start verbraucht Claude-Tokens.'))+'</small><div id="spawnStatus" role="status"></div>'+
    (waiting?'<p class="gold">'+tr('Bitte zuerst die offene Rückfrage oder Freigabe klären.')+'</p>':possible?btn('spawn','play',sim?tr('Start simulieren'):tr('Subagent starten'),'primary wide'):'<p class="gold">'+tr('Für den direkten Start bei freier Eingabe /reload-plugins im Terminal ausführen oder eine neue Session mit „Claude starten“ öffnen.')+'</p>')+'</div>')
}

function openChat(s,a){
  if(!a)return
  session=s.id
  focusId=a.id
  render()
  target={session,agent:a.id,turn:a.turn,ask:a.ask?.id}
  chat(a)
}
function interviewControls(a,last){
  const info=a.interview
  if(!info||last?.ts!==a.replyAt||last.mine||last.question||a.ask||a.waitingQuestion||!$('.chat textarea'))return ''
  if(info.kind==='choice'){
    return '<div class="decisionPrompt">'+esc(info.prompt)+'</div>'+info.items.map(({key,text})=>
      btn('option',null,'<b>'+key+'</b><span>'+esc(text)+'</span>','answerChoice','data-key="'+key+'"')).join('')
  }
  const fields=info.items.map(({key,question,note})=>'<div class="singleQuestion"><label for="answer-'+key+'">'+
    '<b>'+key+'.</b> '+esc(question)+'</label>'+(note?'<small>Claude · '+esc(note)+'</small>':'')+
    '<input id="answer-'+key+'" type="text" maxlength="700" placeholder="'+tr('Deine Antwort oder offen lassen')+'"></div>').join('')
  return '<details class="separateQuestions" data-ts="'+a.replyAt+'"><summary>'+info.items.length+' '+tr('Fragen einzeln beantworten')+'</summary>'+
    fields+'<div class="row"><small class="grow">'+tr('Leere Felder bleiben offen.')+'</small>'+btn('composeAnswers','pencil-line',tr('In Entwurf übernehmen'))+'</div></details>'
}
function composeAnswers(){
  const form=$('.separateQuestions'),field=$('.chat textarea')
  const a=visible.find(s=>s.id===target.session)?.agents.find(x=>x.id===target.agent)
  if(!form||!field||a?.interview?.kind!=='questions'||a.replyAt!==Number(form.dataset.ts))return put('#delivery',tr('Die Antwort hat sich geändert. Bitte erneut prüfen.'))
  const answers=a.interview.items.flatMap(({key,question})=>{
    const value=$('#answer-'+key).value.trim()
    return value?[key+'. '+question+'\n'+value]:[]
  })
  if(!answers.length)return form.querySelector('input').focus()
  if(answers.length<a.interview.items.length)answers.push(tr('Die übrigen Fragen bleiben offen.'))
  const draft=answers.join('\n\n')
  const previous=form.previousDraft||''
  const before=previous&&field.value.endsWith(previous)?field.value.slice(0,-previous.length):field.value
  const next=[before.trimEnd(),draft].filter(Boolean).join('\n\n')
  if(next.length>field.maxLength)return put('#delivery',tr('Der Entwurf ist zu lang. Bitte kürze deine Antworten.'))
  form.previousDraft=draft
  field.value=next
  field.oninput()
  form.open=false
  put('#delivery',tr('Entwurf übernommen. Bitte vor dem Senden prüfen.'))
  field.focus()
}
function questions(a,s){
  const box=$('#question')
  if(!box)return
  const ask=a.ask
  if(!ask?.interview){
    if(ask)return put('#question',btn('permission','shield-check',tr('Freigabe prüfen'),'wide'))
    if(a.waitingQuestion||a.state==='waiting')return put('#question','<div class="handoff"><b class="gold">'+esc(a.waitingQuestion||tr('Claude wartet auf deine Eingabe.'))+'</b><p>'+tr('Die Eingabe ist schon in Claude geöffnet. Eine normale Nachricht beantwortet sie nicht.')+'</p>'+(attachButton(s,'wide',tr('Im Terminal beantworten'))+remoteLink(s,tr('In Claude beantworten'))||'<small>'+tr('Bitte im Terminal dieser Session antworten.')+'</small>')+'</div>')
    return put('#question','')
  }
  if(box.dataset.resolved===ask.id||box.dataset.ask===ask.id&&box.children.length)return
  const list=JSON.parse(ask.input).questions
  box.dataset.ask=ask.id
  const fields=list.map((q,i)=>'<fieldset><legend>'+esc(q.question)+'</legend>'+
    q.options.map((o,j)=>'<label class="choiceRow"><input type="'+(q.multiSelect?'checkbox':'radio')+'" name="q'+i+'" value="'+esc(o.label)+'"><b>'+String.fromCharCode(65+j)+'</b><span>'+esc(o.label)+'<small>'+esc(o.description)+'</small>'+(o.preview?'<pre>'+esc(o.preview)+'</pre>':'')+'</span></label>').join('')+
    '<input aria-label="'+tr('Eigene Antwort')+' '+(i+1)+'" type="text" maxlength="1800" placeholder="'+tr('Oder eigene Antwort …')+'"></fieldset>').join('')
  put('#question','<div class="inlineQuestion"><small>'+tr('Claude fragt')+(ask.expires?' · '+tr('bis')+' '+time(ask.expires)+' '+tr('Uhr, danach im Terminal'):'')+'</small>'+fields+btn('answer','send',tr('Auswahl senden'),'primary wide')+(s.background?attachButton(s,'link',tr('Im Terminal beantworten')):!sim?btn('terminal','terminal',tr('Im Terminal beantworten'),'link'):'')+'</div>')
}
async function answerQuestion(b){
  const box=$('#question'),ask=box.dataset.ask
  const answers=[...box.querySelectorAll('fieldset')].map(f=>f.querySelector('input[type=text]').value.trim()||[...f.querySelectorAll(':checked')].map(el=>el.value).join(', '))
  if(b.dataset.act==='answer'&&answers.some(x=>!x))return put('#delivery',tr('Bitte für jede Frage eine Option wählen oder eine Antwort schreiben.'))
  b.disabled=true
  try{
    await api(sim?'/demo':'/act',{kind:b.dataset.act,session:target.session,agent:target.agent,ask,answers})
    if(box===$('#question')){
      box.dataset.resolved=ask
      put('#question','<small>'+(b.dataset.act==='answer'?tr('Antwort übergeben.'):tr('Im Terminal fortsetzen.'))+'</small>')
      put('#delivery','')
    }
    await refresh()
  }catch(e){if(box===$('#question')){put('#delivery',esc(e.message));b.disabled=false}}
}
function updateChat(){
  if(!dialog.open||!$('#history'))return
  const s=data.sessions.find(x=>x.id===target.session),a=s?.agents.find(x=>x.id===target.agent)
  if(!a||hidden(s)){
    put('#delivery',tr('Session nicht mehr verbunden.'))
    if($('[data-act="do-message"]'))$('[data-act="do-message"]').disabled=true
    return
  }
  put('#chatStatus',status(a))
  questions(a,s)
  const waiting=!!a.ask||a.state==='waiting'||!!a.waitingQuestion
  $('.chat').classList.toggle('hasRequest',waiting)
  const submit=$('[data-act="do-message"]')
  if(submit&&!target.sending)submit.disabled=waiting
  loadHistory()
}
async function workspaceAction(b){
  const {act,s,a}=b.dataset,item=visible.find(x=>x.id===s)
  const v=view()
  if(act==='hide')return sessionMenu(item)
  if(act==='folderMenu')return show(tr('Projekt verwalten'),'<h3>'+esc(item.project)+'</h3><p class="hint">'+esc(item.cwd)+'</p>'+
    (!sim&&projects.includes(item.cwd)?btn('projectStart','play',tr('Neue Session'),'pick','data-s="'+s+'"'):'')+
    btn('fold','folder',v.folded?.includes(item.cwd.toLowerCase())?tr('Projekt öffnen'):tr('Projekt zuklappen'),'pick','data-s="'+s+'"')+
    btn('hideProject','hide',tr('Projekt ausblenden'),'pick','data-s="'+s+'"')+'<p class="hint">'+tr('Zuklappen hält Warnungen sichtbar. Ausblenden entfernt auch Hinweise. Alle Sessions laufen weiter.')+'</p>')
  if(act==='fold'){
    const key=item.cwd.toLowerCase(),set=new Set(v.folded||[])
    if(set.has(key))set.delete(key);else set.add(key)
    v.folded=[...set]
    filter=$('#search input').value=''
    dialog.close()
    return saveView()
  }
  if(act==='rename')return show(tr('Session umbenennen'),'<div class="form"><label>'+tr('Name im Supervisor')+'<input id="rename" maxlength="80" value="'+esc(item.title)+'"></label><small>'+tr('Leer lassen, um zum ursprünglichen Namen zurückzukehren.')+'</small>'+btn('saveName','check',tr('Speichern'),'primary','data-s="'+s+'"')+'</div>')
  if(act==='saveName'){
    const name=$('#rename').value.trim()
    v.names??={}
    if(name)v.names[s]=name;else delete v.names[s]
    dialog.close()
    return saveView()
  }
  if(act==='confirmExit')return confirmClose(item)
  if(act==='exit')return runClose(b)
  if(act==='stopOnly'){
    session=s;focusId=a;render()
    return handle({dataset:{act:'stop'}})
  }
  if(act==='new'||act==='projectStart')return launcherForm(item?.cwd)
  if(act==='launch')return launchSession(b)
  if(act==='paused')return pausedList()
  if(act==='resume')return resumeSession(b)
  if(act==='attach')return attachSession(s)
  if(act==='custom')return customAgent()
  if(act==='quickChat')return openChat(item,item.agents.find(x=>x.id===a))
  if(act==='mainChat')return openChat(current,current.agents[0])
  if(act==='expand'){
    prefs.compactChat=fullChat()
    saveView()
    dialog.classList.toggle('maxChat',fullChat())
    b.innerHTML=I(fullChat()?'shrink':'expand')+(fullChat()?tr('Kompakt'):tr('Vollbild'))
    return
  }
  if(act==='option'){
    const field=$('.chat textarea')
    if(field.value.trim()&&!/^[A-F1-6]$/.test(field.value.trim())){put('#delivery',tr('Dein Entwurf bleibt erhalten. Leere ihn für eine Schnellauswahl.'));return}
    field.value=b.dataset.key
    field.oninput()
    field.focus()
    return
  }
  if(act==='answer'||act==='terminal')return answerQuestion(b)
}
