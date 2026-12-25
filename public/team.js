let teamIds=[],teamHistory=[],teamRequest,teamVersion=0,teamModel='haiku',teamRead=false
const teamKeys='ABCD'
const teamItems=()=>teamIds.map(id=>visible.find(x=>x.id===id)).filter(Boolean)
const teamTitles={haiku:'Haiku',sonnet:'Sonnet',opus:'Opus'}
function teamStatus(){
  const g=data.team
  $('#teamOpen').hidden=sim
  if(sim)return
  put('#teamOpen',I('advisor')+tr('Claude-Assistent')+(g?.active?'<span class="dot busy"></span>':''))
  if(!dialog.open||!$('#teamDesk'))return
  const running=!!g?.active
  const selected=teamItems()
  const complete=selected.length===teamIds.length&&teamIds.length>0
  const common=complete&&selected.every(s=>s.cwd.toLowerCase()===selected[0].cwd.toLowerCase())
  $('#teamRead').disabled=!common||!!teamRequest
  if(!common)$('#teamRead').checked=teamRead=false
  $('#teamModel').disabled=!!teamRequest
  put('#teamChoice',visible.map(s=>{
    const i=teamIds.indexOf(s.id)
    const active=s.agents.filter(a=>a.state==='busy').length
    return `<label class="teamSession ${i>=0?'picked':''}"><input type="checkbox" value="${s.id}" ${i>=0?'checked':''} ${running||teamRequest?'disabled':''}>
      <span class="grow"><b>${i>=0?teamKeys[i]+' · ':''}${esc(s.title)}</b><small>${esc(s.project)} · ${active} ${tr('aktiv')} · ${s.agents.length} ${tr('gesamt')}</small></span></label>`
  }).join('')||'<small>'+tr('Keine sichtbare Session.')+'</small>')
  put('#teamBudget',limits())
  put('#teamCount',teamIds.length+' '+tr('ausgewählt'))
  put('#teamAccess',common?tr('Claude darf im gemeinsamen Projekt nachlesen.'):tr('Projektzugriff nur bei gemeinsamem Ordner.'))
  if(!complete&&teamIds.length)put('#teamError',tr('Eine Session fehlt. Bitte Auswahl ändern.'))
  for(const el of document.querySelectorAll('#teamDesk [data-act^="teamAsk"],#teamSchedule,#teamStart'))
    el.disabled=!complete||!!teamRequest||el.id==='teamStart'&&running
  $('#teamSchedule').hidden=running
  $('#teamCancel').hidden=!teamRequest
  $('#teamClear').disabled=!!teamRequest
  if(running)$('#teamSetup').hidden=true
  put('#teamActive',g?`<details ${running?'open':''}><summary>${running?tr('Begleitung läuft'):tr('Letzte Begleitung')} · ${teamTitles[g.model]} · ${tr('bis')} ${date(g.until)}</summary>
    ${g.workers.map((w,i)=>`<div><b>${teamKeys[i]} · ${esc(w.title)}</b><br>${w.count}/${w.max} ${tr('Aufträgen')} · ${esc(w.note)}
    ${w.log.map(r=>`<p>${time(r.at)} · ${r.sent?tr('Übergeben'):tr('Prüfung')} · ${esc(r.reason)} ${esc(r.draft)}</p>`).join('')}</div>`).join('')}
    ${running?btn('teamStop','square',tr('Begleitung beenden'),'danger','data-id="'+g.id+'"'):''}</details>`:'')
}
function teamOpen(){
  if(sim)return
  teamIds=data.team?.active?data.team.ids.slice():teamIds.filter(id=>visible.some(s=>s.id===id))
  if(!teamIds.length&&current)teamIds=[current.id]
  show(I('advisor',19)+' '+tr('Claude-Assistent')+' <span class="count" id="teamCount"></span>',`<div id="teamDesk">
    <aside><div class="row"><b>Sessions</b><span class="grow"></span><small>${tr('bis zu 4')}</small></div>
      <div id="teamChoice"></div>
      <label for="teamModel">${tr('Modell')}</label><select id="teamModel">${Object.entries(teamTitles).map(([m,t])=>'<option value="'+m+'" '+(m===teamModel?'selected':'')+'>'+t+'</option>').join('')}</select>
      <label class="teamRead"><input id="teamRead" type="checkbox" ${teamRead?'checked':''}>${tr('Projekt lesen')}</label>
      <small id="teamAccess"></small><div id="teamBudget"></div>
      <small>${tr('Jede Anfrage nutzt dein Claude-Abo. Nur ausgewählte Session-Auszüge, deine Frage und der letzte Chatverlauf gehen an Claude. Projektlesen erlaubt zusätzliche Dateizugriffe.')}</small>
    </aside>
    <section>
      <div id="teamActive"></div>
      <div id="teamThread" role="log" aria-live="polite"></div>
      <div id="teamSetup" hidden></div>
      <div id="teamError" role="alert"></div>
      <div class="row teamTools">
        ${btn('teamAskCheck','circle-check',tr('Prüfen'))}${btn('teamAskIdeas','git-fork',tr('Vorschläge'))}
        <button data-act="teamSetup" id="teamSchedule">${I('play')}${tr('Begleiten')}</button>
        <span class="grow"></span><button data-act="teamClear" id="teamClear" class="link">${tr('Chat leeren')}</button>
      </div>
      <div class="teamCompose"><textarea id="teamText" maxlength="1600" aria-label="${tr('Frage an Claude')}" placeholder="${tr('Was machen beide doppelt? Welchen Auftrag kann ich abgeben?')}"></textarea>
        <button data-act="teamCancel" id="teamCancel" hidden>${tr('Abbrechen')}</button><button data-act="teamAskChat" class="primary">${I('send')}${tr('Frage stellen')}</button></div>
      <small>${tr('Strg + Enter · Prüfen und Vorschläge nutzen deine Eingabe als Fokus. Entwürfe sendest du selbst.')}</small>
    </section>
  </div>`)
  $('#teamModel').onchange=e=>teamModel=e.target.value
  $('#teamRead').onchange=e=>teamRead=e.target.checked
  $('#teamChoice').onchange=e=>{
    const id=e.target.value
    if(e.target.checked&&teamIds.length>=4){e.target.checked=false;return put('#teamError',tr('Bitte höchstens vier Sessions auswählen.'))}
    teamIds=teamIds.filter(x=>x!==id&&visible.some(s=>s.id===x))
    if(e.target.checked)teamIds.push(id)
    $('#teamSetup').hidden=true
    $('#teamText').value=''
    teamStatus()
    teamInspect()
  }
  $('#teamText').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')$('[data-act="teamAskChat"]').click()}
  teamStatus()
  teamInspect()
}
let teamPairs=[]
function teamDraw(){
  const box=$('#teamThread')
  if(!box||!dialog.open)return
  const local=teamPairs.map(p=>`<small>${p.pair} · ${p.project?p.changes+' '+tr('gemeinsame Änderungsziele')+' · '+p.reads+' '+tr('gemeinsam gelesene Dateien'):tr('Getrennte Projekte')} · ${p.tasks.length} ${tr('gleiche aktive Aufgabentitel')}</small>
    ${p.files.length?'<div class="gold">'+esc(p.files.join(' · '))+'</div>':''}${p.tasks.length?'<div class="gold">'+esc(p.tasks.join(' · '))+'</div>':''}`).join('')
  box.innerHTML=`<div class="teamLocal"><b>${tr('Lokaler Vergleich')}</b> <small>· ${tr('ohne Tokens')} · ${time(Date.now())}</small>
    ${local||'<small>'+tr('Wähle eine zweite Session zum Vergleichen.')+'</small>'}
    <small>${tr('Letzte 2 Std. · protokollierte Dateiwerkzeuge. Shell-Befehle können weitere Dateien betreffen.')}</small></div>`+
    (!teamHistory.length&&!teamRequest?'<div class="teamIntro"><h3>'+tr('Wobei brauchst du eine zweite Meinung?')+'</h3><p>'+tr('Prüfe, ob sich Aufgaben überschneiden, oder lass dir für die nächsten zwei bis drei Stunden konkrete Schritte vorschlagen.')+'</p></div>':'')+
    teamHistory.map((r,n)=>`<div class="teamMine">${esc(tr(r.text))}</div><article><small>Claude ${teamTitles[r.model]} · ${time(r.at)} · ${fmt(r.tokens)} ${tr('Tok. ohne Cache-Lesen')}</small>
      <div class="teamAnswer">${markdown(r.answer)}</div>
      ${r.actions.map((a,i)=>`<div class="teamAction"><b>${a.target} · ${esc(a.title)}</b><p>${esc(a.task)}</p>
      ${btn('teamDraft',a.kind==='sub'?'git-fork':'pencil-line',a.kind==='sub'?tr('Subagent vorbereiten'):tr('Im Chat vorbereiten'),'','data-n="'+n+'" data-i="'+i+'"')}</div>`).join('')}</article>`).join('')+
    (teamRequest?'<div class="teamMine">'+esc(teamRequest.label)+'</div><p class="violet">'+tr('Claude prüft die ausgewählten Sessions …')+'</p>':'')
  box.scrollTop=box.scrollHeight
}
async function teamInspect(){
  const version=++teamVersion
  teamHistory=[];teamPairs=[]
  put('#teamError','')
  teamDraw()
  if(!teamIds.length)return
  try{
    const r=await api('/team',{op:'inspect',ids:teamIds})
    if(version!==teamVersion)return
    teamHistory=r.history;teamPairs=r.pairs
    teamDraw()
  }catch(e){if(version===teamVersion)put('#teamError',esc(e.message))}
}
function teamSetup(){
  const box=$('#teamSetup')
  if(!box.hidden){box.hidden=true;return}
  box.hidden=false
  box.innerHTML=`<h3>${tr('Hauptagenten weiterarbeiten lassen')}</h3>
    <small>${tr('Gib jeder Session einen eigenen Bereich. Claude prüft nach Abschluss aller Agenten der jeweiligen Session. Nur bei klarer Abgrenzung geht ein neuer Auftrag an den Hauptagenten.')}</small>
    ${teamItems().map((s,i)=>`<label>${teamKeys[i]} · ${esc(s.title)}<textarea maxlength="700" placeholder="${tr('Ziel, erlaubte Dateien und Grenzen')}" class="teamGoal"></textarea></label>`).join('')}
    <div class="advisorGrid"><label>${tr('Dauer')}<select id="teamHours"><option value="1">${tr('1 Std.')}</option><option selected value="2">${tr('2 Std.')}</option><option value="4">${tr('4 Std.')}</option><option value="8">${tr('8 Std.')}</option></select></label>
    <label>${tr('Je Session')}<select id="teamMax"><option value="1">${tr('1 Auftrag')}</option><option value="3">${tr('3 Aufträge')}</option><option value="5">${tr('5 Aufträge')}</option><option value="8">${tr('8 Aufträge')}</option></select></label>
    <label>${tr('Grenze')}<select id="teamCap">${[80,90,95,98].map(n=>'<option value="'+n+'" '+(n===95?'selected':'')+'>'+n+' %</option>').join('')}</select></label></div>
    <small>${tr('5 Std. und Woche · Laufende Aufgaben können Grenzen überschreiten. PC und Supervisor müssen laufen. Die Begleitung endet bei erkannten Konflikten. Keine automatischen Freigaben.')}</small>
    <label class="authorize"><input type="checkbox" id="teamAuthorize">${tr('Claude darf automatisch prüfen, Folgeaufträge übergeben und in den bestehenden Sessions mit deren Rechten lokal arbeiten. Das verbraucht Claude-Kontingent.')}</label>
    <button class="primary wide" id="teamStart" data-act="teamStart">${tr('Begleitung starten')}</button>`
}
async function teamAction(b){
  if(sim)return
  const {act}=b.dataset
  if(act==='teamOpen')return teamOpen()
  const desk=$('#teamDesk')
  if(!desk)return
  const ids=teamIds.slice(),opts={ids,model:teamModel,read:teamRead,consent:true}
  put('#teamError','')
  try{
    if(act==='teamSetup')return teamSetup()
    if(act==='teamStop'||act==='teamStart'){
      b.disabled=true
      const request=act==='teamStop'?{op:'stop',run:b.dataset.id}:
        {...opts,op:'start',hours:+$('#teamHours').value,max:+$('#teamMax').value,cap:+$('#teamCap').value,
          authorize:$('#teamAuthorize').checked,goals:[...desk.querySelectorAll('.teamGoal')].map(e=>e.value.trim())}
      await api('/team',request);await refresh()
      return
    }
    if(act==='teamCancel'&&teamRequest)return await api('/team',{op:'cancel',ids,request:teamRequest.id})
    if(act==='teamClear'){
      await api('/team',{op:'clear',ids})
      if(desk===$('#teamDesk'))await teamInspect()
      return
    }
    if(act==='teamDraft'){
      const a=teamHistory[b.dataset.n].actions[b.dataset.i]
      const s=teamItems().find(x=>x.id===a.id&&x.pid===a.pid)
      if(!s||s.ideaKey!==a.turn)throw Error(tr('Auftrag geändert. Bitte neu prüfen.'))
      if(a.kind==='sub'){
        session=s.id;focusId='main';render()
        customAgent()
        $('#jobTitle').value=a.title.slice(0,80)
        $('#job').value=a.task
      }else{
        const key=s.id+'/main'
        const text=[drafts.get(key),a.task].filter(Boolean).join('\n\n')
        if(text.length>2500||(!s.online&&!s.via))throw Error(tr('Chat nicht verfügbar oder Entwurf zu lang.'))
        drafts.set(key,text)
        openChat(s,s.agents[0])
      }
      return
    }
    const mode={teamAskCheck:'check',teamAskIdeas:'ideas',teamAskChat:'chat'}[act]
    if(!mode||teamRequest)return
    const text=$('#teamText').value.trim()
    if(!text&&mode==='chat')return $('#teamText').focus()
    const request=crypto.randomUUID()
    teamRequest={id:request,label:text||b.textContent}
    teamVersion++
    teamStatus();teamDraw()
    try{
      const answer=await api('/team',{...opts,op:'ask',mode,text,request})
      teamHistory=answer.history
      teamPairs=answer.pairs
      if(desk===$('#teamDesk')&&$('#teamText').value.trim()===text)$('#teamText').value=''
    }finally{
      teamRequest=null
      if($('#teamDesk')&&dialog.open){teamStatus();teamDraw()}
    }
  }catch(e){
    if($('#teamError')&&dialog.open)put('#teamError',esc(e.message))
    else notify(e.message)
  }finally{if(b.isConnected&&['teamStop','teamStart'].includes(act))b.disabled=false}
}
