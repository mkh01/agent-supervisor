// Local controls for the optional second opinion. No model calls on open or refresh.
const advisorModes={
  review:[tr('Jetzt prüfen'),tr('Aktuellen Stand bewerten')],
  after:[tr('Nach Abschluss'),tr('Einmal auf die Antwort warten')],
  auto:[tr('Weiterarbeiten'),tr('Folgeaufträge erteilen')]
}
const verdicts={correct:tr('Korrektur empfohlen'),next:tr('Nächster Schritt'),ask:tr('Du entscheidest'),done:tr('Ziel erreicht oder kein offener Schritt')}
function advisorButton(s){
  if(sim)return ''
  return btn('advisor','advisor',tr('Assistent'),'advisorButton','data-s="'+s.id+'"')
}
function advisorStrip(s){
  const j=s.assistant
  if(!j||sim)return ''
  return btn('advisor','advisor','<div class="grow truncate"><b>'+advisorModes[j.mode][0]+' · '+esc(j.note)+'</b>'+
    (j.log.length?'<small class="truncate">'+esc(j.log.at(-1).reason)+'</small>':'')+'</div>'+I('chevron-right'),'advisorStrip','data-s="'+s.id+'"')
}
function advisorUpdate(){
  const box=$('#advisorResult')
  if(!box||!dialog.open)return
  const item=data.sessions.find(s=>s.id===box.dataset.s)
  const j=item?.assistant
  if(!j)return put('#advisorResult',tr('Kein aktiver Auftrag mehr.'))
  const ongoing=j.phase!=='ended'
  const head=`<div class="row"><b class="violet grow">${advisorModes[j.mode][0]}</b>
    ${ongoing?btn('advisorStop','square',tr('Beenden'),'danger','data-run="'+j.run+'"'):btn('advisorNew','rotate-ccw',tr('Neu prüfen'))}</div>
    <h3 role="status">${esc(j.note)}</h3>
    ${j.mode==='auto'?`<small>${j.count} ${tr('von')} ${j.max} ${tr('übergeben · bis')} ${date(j.until)} · ${tr('Grenze')} ${j.cap} %</small>`:''}
    ${j.focus?'<p>'+esc(j.focus)+'</p>':''}${j.plan?'<small>'+esc(j.plan)+'</small>':''}
    ${ongoing?'<p>'+tr('Du kannst dieses Fenster schließen. Beenden verhindert weitere Aufträge. Schon übergebene Aufgaben laufen weiter.')+'</p>':''}`
  put('#advisorResult',head+j.log.map((r,i)=>`<article>
    <div class="row"><b class="grow">${verdicts[r.decision]}</b><small>${time(r.at)}</small></div>
    <p>${esc(r.reason)}</p>
    ${!r.sent&&item.agents[0].replyAt!==r.replyAt?'<p class="gold">'+tr('Seit dieser Prüfung gibt es einen neuen Stand im Chat.')+'</p>':''}
    ${r.draft?`<div class="advisorText">${esc(r.draft)}</div>
      ${r.sent?'<small class="mint">'+tr('An Claude übergeben')+'</small>':!ongoing&&i===j.log.length-1?
        btn('advisorDraft','pencil-line',tr('Als Entwurf im Chat öffnen'),'primary wide','data-run="'+j.run+'"'):''}`:''}
    </article>`).reverse().join(''))
}
function advisorDialog(s,setup=false){
  const j=s.assistant
  const intro=`<div class="advisor" data-s="${s.id}"><small class="truncate">${esc(s.title)} · ${tr('Hauptagent')}</small>`
  const title=I('advisor',20)+' '+tr('Assistent')+' <span class="count">Codex · ChatGPT</span>'
  if(j&&!setup){
    show(title,intro+'<div id="advisorResult" data-s="'+s.id+'"></div><div id="advisorError" role="alert"></div></div>')
    return advisorUpdate()
  }
  show(title,intro+`
    <div class="advisorModes">${Object.entries(advisorModes).map(([v,[label,hint]])=>`<button data-act="advisorMode" data-mode="${v}" aria-pressed="false"><b>${label}</b><small>${hint}</small></button>`).join('')}</div>
    <label for="advisorFocus">${tr('Worauf soll Codex achten?')}</label>
    <textarea id="advisorFocus" maxlength="700" placeholder="${tr('Prüfe, ob die Ergebnisse belegt sind. Was sollte ich Claude antworten?')}">${esc(j?.focus||'')}</textarea>
    <div id="planSelect" hidden><label for="advisorPlan">${tr('Projektplan mitgeben · optional')}</label><select id="advisorPlan"><option value="">${tr('Kein Plan')}</option></select></div>
    <div id="autoOptions" hidden>
      <div class="advisorGrid">${[['hours',tr('Laufzeit'),[1,2,4,8],2,' '+tr('Std.')],['max',tr('Aufträge'),[1,3,5,8],3,''],['cap',tr('Claude-Grenze'),[80,90,95,98],95,' %']].map(([key,label,values,selected,suffix])=>`<label>${label}<select id="advisor-${key}">${values.map(v=>`<option value="${v}" ${selected===v?'selected':''}>${v}${suffix}</option>`).join('')}</select></label>`).join('')}</div>
      <small>${tr('Aktuell · 5 Std.')} ${quota('five_hour')?.percentUsed??'–'} ${tr('% · Woche')} ${quota('seven_day')?.percentUsed??'–'} %</small>
      <p>${tr('Nur bei Leerlauf. Bei Rückfragen, fehlenden Limitdaten oder Erreichen einer Grenze folgen keine neuen Aufträge. Laufende Arbeit kann die Grenze überschreiten. PC und Supervisor müssen laufen.')}</p>
      <label class="authorize"><input type="checkbox" id="authorize">${tr('Claude darf Folgeaufträge automatisch erhalten und lokal Änderungen vornehmen. Es gelten seine bestehenden Rechte. Andere Sessions im selben Ordner können dieselben Dateien ändern.')}</label>
    </div>
    <details><summary>${tr('Welche Daten erhält OpenAI?')}</summary>
      <small>${tr('Vorschau des aktuellen Stands. Bei jeder Prüfung werden die Auszüge aktualisiert. Hinzu kommen dein Fokus und bisherige Folgeaufträge dieser Automatik. Vertrauliches vorab prüfen.')}</small>
      <pre id="advisorPreview">${tr('Lade lokale Vorschau …')}</pre>
    </details>
    <p id="advisorInfo"></p><div id="advisorError" role="alert"></div>
    <button class="primary wide" data-act="advisorStart" disabled></button></div>`)
  $('#advisorPlan').onchange=()=>advisorPreview(s)
  advisorMode('review')
  advisorPreview(s,true)
}
function advisorMode(mode){
  for(const el of document.querySelectorAll('.advisorModes button'))el.setAttribute('aria-pressed',el.dataset.mode===mode)
  const auto=mode==='auto'
  $('.advisor').dataset.mode=mode
  $('#autoOptions').hidden=!auto
  $('#authorize').checked=false
  $('#advisorFocus').placeholder=auto?tr('Ziel und Grenzen, z. B. offene Sortierfehler in der Seitenleiste lokal beheben und testen. Keine anderen Bereiche ändern.'):tr('Prüfe, ob die Ergebnisse belegt sind. Was sollte ich Claude antworten?')
  put('#advisorInfo',(auto?tr('Pro Runde gehen Berichtsauszüge und ggf. der Plan an OpenAI. Die Automatik nutzt Codex- und Claude-Kontingent.'):tr('Berichtsauszüge und ggf. der Plan gehen')+' '+(mode==='review'?tr('jetzt'):tr('nach Abschluss'))+' '+tr('einmal an OpenAI. Nutzt dein Codex-Kontingent. Du entscheidest, was an Claude geht.')))
  put('[data-act="advisorStart"]',I(auto?'play':'advisor')+({review:tr('Mit Codex prüfen'),after:tr('Prüfung vormerken'),auto:tr('Automatik starten')})[mode])
  put('#advisorError','')
}
async function advisorPreview(s,initial=false){
  const box=$('#advisorPreview'),plan=$('#advisorPlan').value
  const start=$('[data-act="advisorStart"]')
  start.disabled=true
  try{
    const preview=await api('/assistant',{op:'preview',session:s.id,plan})
    if(box!==$('#advisorPreview')||$('#advisorPlan').value!==plan)return
    if(initial&&preview.plans.length){
      $('#planSelect').hidden=false
      for(const path of preview.plans)$('#advisorPlan').add(new Option(path,path))
    }
    const {Automatik,Fokus,...excerpt}=preview.context
    box.textContent=JSON.stringify(excerpt,null,2)
    start.disabled=false
  }catch(e){if(box===$('#advisorPreview'))put('#advisorError',esc(e.message))}
}
async function advisorAction(b){
  if(sim)return
  const {act,mode,run}=b.dataset
  const id=b.dataset.s||$('.advisor')?.dataset.s
  const s=visible.find(x=>x.id===id)
  if(!s)return notify(tr('Session nicht mehr sichtbar.'))
  if(act==='advisor'||act==='advisorNew')return advisorDialog(s,act==='advisorNew')
  if(act==='advisorMode')return advisorMode(mode)
  if(act==='advisorDraft'){
    const j=s.assistant,key=s.id+'/main'
    if(!j||j.run!==run||j.phase!=='ended')return
    const text=[drafts.get(key),j.log.at(-1).draft].filter(Boolean).join('\n\n')
    if(text.length>2500||(!s.online&&!s.via))return put('#advisorError',tr('Chat nicht verfügbar oder Entwurf zu lang. Bitte den Vorschlag oben kopieren.'))
    drafts.set(key,text)
    return openChat(s,s.agents[0])
  }
  const stop=act==='advisorStop'
  const payload=stop?{op:'stop',run}:{op:'start',mode:$('.advisor').dataset.mode,consent:true,pid:s.pid,
    focus:$('#advisorFocus').value,plan:$('#advisorPlan').value,authorize:$('#authorize').checked,
    hours:+$('#advisor-hours').value,cap:+$('#advisor-cap').value,max:+$('#advisor-max').value}
  const el=$('.advisor')
  b.disabled=true
  try{
    await api('/assistant',{session:id,...payload})
    await refresh()
    const updated=visible.find(x=>x.id===id)
    if(updated&&el===$('.advisor')&&dialog.open)advisorDialog(updated)
  }catch(e){
    b.disabled=false
    if(el===$('.advisor'))put('#advisorError',esc(e.message))
  }
}
