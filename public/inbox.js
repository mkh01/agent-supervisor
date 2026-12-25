// Read one snapshot for the whole session. Never mark later replies as seen.
function collectReplies(s,after,history,report){
  return s.agents.map(a=>{
    const from=Number(after?.[a.id])||0
    const thread=history(a).filter(m=>!m.mine&&m.text)
    const result=report(a)
    if(result&&thread.at(-1)?.text!==result)thread.push({ts:a.last,text:result,report:true})
    const replies=thread.filter(m=>m.ts>from)
    if(!replies.length&&thread.length)replies.push(thread.at(-1))
    return {id:a.id,at:a.replyAt||0,replies}
  })
}
function excerpt(raw){
  const clean=raw.split(/\r?\n/).map(x=>x.trim().replace(/[*`]/g,'').replace(/^(?:#+\s*|[-•]\s+|\d+[.)]\s+)/,'').replace(/^[a-f0-9]{7,40}\b[,\s:]+/i,'')).filter(Boolean)
  const useful=clean.filter(x=>!/^(?:branch\b|worktree\b|report file:|base [a-f0-9]|all files under|\(?also at [A-Z]:[\\/]|[A-Z]:[\\/])/i.test(x))
  const focus=useful.findIndex(x=>/^(?:status|ergebnis|result|summary|fazit|f[äa]llig|entscheidung|blocked|blockiert|fixed|behoben)\b/i.test(x))
  const lines=useful.length?useful:clean
  const i=focus<0?0:focus
  if(/^fixed\b/i.test(lines[i]||'')){
    const example=lines.slice(i+1).find(x=>/^(?:p[0-3]\b|high\b|medium\b|low\b)/i.test(x))
    if(example)lines.splice(i,lines.length-i,'FIXED',example)
  }
  let text=lines[i]||''
  if(text.length<68&&lines[i+1])text+=(/[:.!?]$/.test(text)?' ':' · ')+lines[i+1]
  return text.length>190?text.slice(0,187).replace(/\s+\S*$/,'')+'…':text
}
const pendingReply=a=>!!(a.ask||a.waitingQuestion||a.interview||a.state==='waiting')
function replyOrder(x,y){
  return Number(pendingReply(y.a))-Number(pendingReply(x.a))||Number(y.a.id==='main')-Number(x.a.id==='main')||y.at-x.at
}
function markSnapshot(store,id,rows){
  for(const row of rows){
    const key=id+'/'+row.id
    if(row.at>(store[key]||0))store[key]=row.at
  }
}
if(typeof module!=='undefined')module.exports={collectReplies,excerpt,replyOrder,markSnapshot}

let inbox
function inboxButton(s){
  const count=s.agents.filter(a=>unread(s,a)).length
  return btn('inbox','inbox',tr('Antworten')+(count?' <span class="newBadge">'+count+' '+tr('neu')+'</span>':''),'openInbox','data-s="'+s.id+'"')
}
function inboxRows(){
  const {rows,filter}=inbox
  return rows.filter(r=>filter==='all'||filter==='new'&&r.fresh||filter==='pending'&&pendingReply(r.a))
}
function replyPreview(row){
  const a=row.a
  if(a.ask?.interview)return JSON.parse(a.ask.input).questions.map(q=>q.question).join(' ')
  if(a.ask)return a.ask.name+' · '+tr('Freigabe erforderlich')
  if(a.interview?.kind==='questions')return a.interview.items.map(q=>q.question).join(' ')
  if(a.interview?.kind==='choice')return a.interview.prompt
  return a.waitingQuestion||excerpt(row.replies.at(-1)?.text||a.preview||'')||tr('Kein Textbericht verfügbar.')
}
function replyRow(r){
  const {a,replies}=r
  const attrs='data-a="'+esc(a.id)+'"'
  const fresh=r.at>(seen()[inbox.id+'/'+a.id]||0)
  const openAction=a.ask&&!a.ask.interview?tr('Prüfen'):pendingReply(a)?tr('Antwort geben'):'Chat'
  const blocks=replies.slice().reverse().map(m=>'<section><small>'+(m.report?tr('Abschlussbericht'):m.question?tr('Rückfrage'):tr('Antwort'))+' · '+date(m.ts)+'</small><div>'+esc(m.text)+'</div></section>')
  const body=(blocks[0]||'')+(blocks.length>1?'<details data-agent="older/'+esc(a.id)+'"><summary>'+I('chevron-right',16)+'<span>'+tr('Frühere Beiträge')+' · '+(blocks.length-1)+'</span></summary>'+blocks.slice(1).join('')+'</details>':'')
  return '<article class="replyCard '+(fresh?'fresh':'')+'">'+
    '<div class="replyTop">'+status(a)+'<b class="truncate grow" title="'+esc(title(a))+'">'+esc(title(a))+'</b><small>'+date(r.at||a.last||data.now)+'</small>'+
      (fresh?btn('readOne','check','','square sky',attrs+' title="'+tr('Als gelesen markieren')+'" aria-label="'+tr('Als gelesen markieren')+' · '+esc(title(a))+'"'):'')+
      btn('replyChat','message-square',openAction,'replyChat',attrs)+'</div>'+
    (body?'<details data-agent="'+esc(a.id)+'"><summary>'+I('chevron-right',16)+'<span>'+esc(replyPreview(r))+'</span></summary><div class="replyText">'+body+'</div></details>':'<div class="shortReply">'+esc(replyPreview(r))+'</div>')+'</article>'
}
function drawInbox(){
  const {rows,filter,id}=inbox
  for(const row of rows)row.fresh=row.at>(seen()[id+'/'+row.id]||0)
  if(filter==='new'&&!rows.some(r=>r.fresh))inbox.filter='all'
  const list=inboxRows()
  const fresh=r=>r.at>(seen()[id+'/'+r.id]||0)
  const unreadCount=rows.filter(fresh).length
  const pending=rows.filter(r=>pendingReply(r.a)).length
  const tab=(key,name,count)=>btn('inboxFilter',null,name+' '+count,inbox.filter===key?'sel':'','data-filter="'+key+'" aria-pressed="'+(inbox.filter===key)+'"')
  const box=$('#replyList'),top=box.scrollTop
  const expanded=new Set([...box.querySelectorAll('details[open]')].map(e=>e.dataset.agent))
  put('#replyTabs',tab('new',tr('Neu'),unreadCount)+tab('all',tr('Alle'),rows.length)+(pending?tab('pending',tr('Eingabe'),pending):''))
  const n=list.filter(fresh).length
  put('#replyMark',n?btn('readAll','check-check',n===unreadCount?tr('Alle als gelesen markieren'):tr('Auswahl als gelesen markieren'),'link'):'<small class="mint">'+I('check-check',16)+' '+tr('Gelesen')+'</small>')
  put('#replyList',list.map(replyRow).join('')||'<p class="hint">'+tr('Keine neuen Antworten.')+'</p>')
  for(const el of box.querySelectorAll('details'))el.open=expanded.has(el.dataset.agent)
  box.scrollTop=top
}
function showInbox(){
  show((sim?'Simulation · ':'')+tr('Antworten'), '<div class="inboxView"><div class="replyHead"><strong class="truncate">'+esc(inbox.title)+'</strong><div id="replyUpdate"></div></div>'+
    '<div class="replyTools"><div id="replyTabs" class="switch"></div><div id="replyMark"></div></div>'+
    '<div id="replyList"></div><small>'+tr('Pro Agent eine Vorschau. Aufklappen zeigt die neuesten Beiträge zuerst. Lesen bestätigt keine Freigaben.')+'</small></div>')
  drawInbox()
  $('#replyList').scrollTop=inbox.top||0
  updateInbox()
}
function updateInbox(){
  if(!dialog.open||!$('#replyList')||!inbox)return
  const s=visible.find(x=>x.id===inbox.id)
  if(!s){dialog.close();notify(tr('Session ist nicht mehr sichtbar.'));return}
  const changed=s.agents.some(a=>{
    const old=inbox.rows.find(r=>r.id===a.id)
    return (a.replyAt||0)>(old?.at||0)||a.ask?.id!==old?.a.ask?.id||a.state==='waiting'&&old?.a.state!=='waiting'
  })||inbox.rows.some(r=>pendingReply(r.a)&&!pendingReply(s.agents.find(a=>a.id===r.id)||{}))
  put('#replyUpdate',changed?btn('inbox','refresh-cw',tr('Aktualisieren'),'link','data-s="'+inbox.id+'"'):'')
}
async function loadInbox(s){
  if(!s)return notify(tr('Session nicht mehr verfügbar.'))
  session=s.id
  focusId=null
  render()
  const after=Object.fromEntries(s.agents.map(a=>[a.id,seen()[sidKey(s,a)]||0]))
  show(tr('Antworten'),'<div id="replyLoading">'+tr('Antworten werden geladen …')+'</div>')
  const loading=$('#replyLoading')
  try{
    const rows=sim?collectReplies(s,after,a=>a.history||[],()=>null):(await api('/inbox',{session:s.id,after})).rows
    if(!dialog.open||loading!==$('#replyLoading'))return
    const results=rows.map(r=>({...r,a:s.agents.find(a=>a.id===r.id),fresh:r.at>after[r.id]}))
      .filter(r=>r.a&&(r.at||r.replies.length||pendingReply(r.a))).sort(replyOrder)
    inbox={id:s.id,title:s.title,rows:results,filter:results.some(r=>r.fresh)?'new':'all',top:0}
    showInbox()
  }catch(e){if(loading.isConnected)loading.textContent=e.message}
}
function inboxAction(b){
  const {act,s,a,filter}=b.dataset
  if(act==='inbox')return loadInbox(visible.find(x=>x.id===s))
  if(act==='backInbox')return showInbox()
  if(act==='replyChat'){
    const item=visible.find(x=>x.id===inbox.id)
    const agent=item?.agents.find(x=>x.id===a)
    if(!agent)return notify(tr('Agent nicht mehr verfügbar.'))
    inbox.top=$('#replyList').scrollTop
    openChat(item,agent)
    $('#modal .heading').insertAdjacentHTML('afterbegin',square('backInbox','arrow-left',tr('Zurück zu den Antworten')))
    return
  }
  if(act==='inboxFilter'){
    inbox.filter=filter
    $('#replyList').scrollTop=0
  }else{
    const rows=inboxRows().filter(r=>act==='readAll'||r.id===a)
    markSnapshot(seen(),inbox.id,rows)
    storeSeen()
    render()
  }
  drawInbox()
}
