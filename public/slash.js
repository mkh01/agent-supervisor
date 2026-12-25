// Befehle und Skills im Chat: "/" tippen oder den Knopf nutzen.
let slash={session:null,list:[],items:[],index:0,rest:''}
const slashSource={user:tr('Eigene'),builtin:'Claude',mcp:'MCP'}
function findCommands(list,query){
  const q=query.toLowerCase(),group={user:0,plugin:1,builtin:2,mcp:3}
  const rank=c=>{
    const name=c.name.toLowerCase()
    return name.startsWith(q)?0:name.split(/[:_-]/).some(x=>x.startsWith(q))?1:name.includes(q)?2:c.description.toLowerCase().includes(q)?3:9
  }
  return list.map(c=>({c,r:q?rank(c):0})).filter(x=>x.r<9)
    .sort((a,b)=>a.r-b.r||group[a.c.source]-group[b.c.source]||a.c.name.localeCompare(b.c.name)).map(x=>x.c)
}
// Die Liste verkleinert den Verlauf. Wer unten liest, bleibt unten.
function keepBottom(change){
  const box=$('#history'),bottom=box&&box.scrollHeight-box.scrollTop-box.clientHeight<45
  change()
  if(bottom)box.scrollTop=box.scrollHeight
}
const slashQuery=value=>/^\/(\S*)$/.exec(value)?.[1]
function closeSlash(){
  slash.open=false
  if($('#slash'))keepBottom(()=>{put('#slash','');$('#slash').hidden=true})
  $('.chat textarea')?.removeAttribute('aria-activedescendant')
}
async function openSlash(){
  const id=target.session
  slash.open=true
  if(slash.session!==id||!slash.ready||Date.now()-slash.at>30000){
    if(slash.session!==id)Object.assign(slash,{session:id,list:[],ready:false})
    drawSlash()
    try{
      const {commands,ready}=await api('/commands',{session:id,demo:sim})
      if(slash.session!==id)return
      Object.assign(slash,{list:commands,ready,at:Date.now(),missing:!ready})
    }catch(e){return put('#slash','<p class="hint">'+esc(e.message)+'</p>')}
  }
  if(slash.open&&target.session===id)drawSlash()
}
function drawSlash(keep=false){
  const box=$('#slash'),field=$('.chat textarea')
  if(!box||!field)return
  const query=slashQuery(field.value)??''
  slash.items=findCommands(slash.list,query)
  if(!keep)slash.index=0
  keepBottom(()=>{box.hidden=false;put('#slash',slash.items.length?slash.items.map((c,i)=>
    '<button type="button" role="option" tabindex="-1" id="slash-'+i+'" data-act="slashPick" data-i="'+i+'" aria-selected="'+(i===slash.index)+'" title="'+esc(c.description)+'">'+
    '<b>/'+esc(c.name)+'</b><span class="truncate">'+esc(c.description)+'</span><small class="'+c.source+'">'+esc(slashSource[c.source]||c.plugin||'Plugin')+'</small></button>').join(''):
    '<p class="hint">'+(slash.ready?tr('Kein passender Befehl. Manche Befehle gehen nur im Terminal.'):slash.missing?tr('Diese Session meldet noch keine Befehle. Gib bei älteren Sessions einmal /reload-plugins im Terminal ein.'):tr('Wird geladen …'))+'</p>')})
  if(slash.items.length){
    field.setAttribute('aria-activedescendant','slash-'+slash.index)
    $('#slash-'+slash.index).scrollIntoView({block:'nearest'})
  }
}
function pickSlash(i){
  const c=slash.items[i],field=$('.chat textarea')
  if(!c||!field)return
  field.value=('/'+c.name+' '+slash.rest).slice(0,field.maxLength)
  slash.rest=''
  closeSlash()
  field.oninput()
  put('#delivery',tr('Ergänze bei Bedarf deinen Auftrag und sende dann.'))
  field.focus()
}
function toggleSlash(){
  const field=$('.chat textarea')
  if(slash.open)closeSlash()
  else{
    const known=/^\/\S*\s*/.exec(field.value)?.[0]||''
    slash.rest=field.value.slice(known.length)
    openSlash()
  }
  field.focus()
}
function slashInput(field){
  if(slashQuery(field.value)!==undefined){slash.rest='';openSlash()}
  else if(slash.open)closeSlash()
}
// Gibt true zurück, wenn die Taste zur Auswahlliste gehört.
function slashKey(e){
  if(!slash.open||e.ctrlKey||e.metaKey)return false
  if(e.key==='Escape')closeSlash()
  else if(['ArrowDown','ArrowUp'].includes(e.key)&&slash.items.length){
    slash.index=(slash.index+(e.key==='ArrowDown'?1:-1)+slash.items.length)%slash.items.length
    drawSlash(true)
  }else if(['Enter','Tab'].includes(e.key)&&!e.shiftKey&&slash.items.length)pickSlash(slash.index)
  else return false
  e.preventDefault()
  return true
}
