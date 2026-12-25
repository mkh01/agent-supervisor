// Icons: Lucide, see LICENSE-Lucide.txt
const icons={"activity":"<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\"/>","settings-2":"<path d=\"M14 17H5\"/><path d=\"M19 7h-9\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><circle cx=\"7\" cy=\"7\" r=\"3\"/>","settings":"<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","flask-conical":"<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\"/><path d=\"M6.453 15h11.094\"/><path d=\"M8.5 2h7\"/>","radio":"<path d=\"M16.247 7.761a6 6 0 0 1 0 8.478\"/><path d=\"M19.075 4.933a10 10 0 0 1 0 14.134\"/><path d=\"M4.925 19.067a10 10 0 0 1 0-14.134\"/><path d=\"M7.753 16.239a6 6 0 0 1 0-8.478\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>","search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","list":"<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>","network":"<rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\"/><path d=\"M12 12V8\"/>","layers":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>","bot":"<path d=\"M12 8V4H8\"/><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\"/><path d=\"M2 14h2\"/><path d=\"M20 14h2\"/><path d=\"M15 13v2\"/><path d=\"M9 13v2\"/>","cpu":"<path d=\"M12 20v2\"/><path d=\"M12 2v2\"/><path d=\"M17 20v2\"/><path d=\"M17 2v2\"/><path d=\"M2 12h2\"/><path d=\"M2 17h2\"/><path d=\"M2 7h2\"/><path d=\"M20 12h2\"/><path d=\"M20 17h2\"/><path d=\"M20 7h2\"/><path d=\"M7 20v2\"/><path d=\"M7 2v2\"/><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\"/>","coins":"<path d=\"M13.744 17.736a6 6 0 1 1-7.48-7.48\"/><path d=\"M15 6h1v4\"/><path d=\"m6.134 14.768.866-.5 2 3.464\"/><circle cx=\"16\" cy=\"8\" r=\"6\"/>","gauge":"<path d=\"m12 14 4-4\"/><path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/>","timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\"/><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\"/><circle cx=\"12\" cy=\"14\" r=\"8\"/>","clock-3":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>","plug":"<path d=\"M12 22v-5\"/><path d=\"M15 8V2\"/><path d=\"M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z\"/><path d=\"M9 8V2\"/>","plug-zap":"<path d=\"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z\"/><path d=\"m2 22 3-3\"/><path d=\"M7.5 13.5 10 11\"/><path d=\"M10.5 16.5 13 14\"/><path d=\"m18 3-4 4h6l-4 4\"/>","folder":"<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/>","folder-open":"<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\"/>","terminal":"<path d=\"M12 19h8\"/><path d=\"m4 17 6-6-6-6\"/>","square-terminal":"<path d=\"m7 11 2-2-2-2\"/><path d=\"M11 13h4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/>","message-square":"<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","check-check":"<path d=\"M18 6 7 17l-5-5\"/><path d=\"m22 10-7.5 7.5L13 16\"/>","chevron-right":"<path d=\"m9 18 6-6-6-6\"/>","chevron-down":"<path d=\"m6 9 6 6 6-6\"/>","arrow-right":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","arrow-left":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","arrow-up-right":"<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>","circle-check":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16 9-5.5 5.5L8 12\"/>","copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","send":"<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\"/><path d=\"M20.7 3.3 9.34 14.66\"/>","square":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>","rotate-ccw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>","workflow":"<rect width=\"8\" height=\"8\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 11v4a2 2 0 0 0 2 2h4\"/><rect width=\"8\" height=\"8\" x=\"13\" y=\"13\" rx=\"2\"/>","git-fork":"<circle cx=\"12\" cy=\"18\" r=\"3\"/><circle cx=\"6\" cy=\"6\" r=\"3\"/><circle cx=\"18\" cy=\"6\" r=\"3\"/><path d=\"M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9\"/><path d=\"M12 12v3\"/>","zap":"<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\"/>","pause":"<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/>","circle-question-mark":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5\"/><path d=\"M12 17h.01\"/>","chart-no-axes-column":"<path d=\"M5 21v-6\"/><path d=\"M12 21V3\"/><path d=\"M19 21V9\"/>","database":"<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 5v14a9 3 0 0 0 18 0V5\"/><path d=\"M3 12a9 3 0 0 0 18 0\"/>","book-open":"<path d=\"M12 5v16\"/><path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\"/>","eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","shield-check":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>","pencil-line":"<path d=\"M13 21h8\"/><path d=\"m15 5 4 4\"/><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/>","blocks":"<path d=\"M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2\"/><rect x=\"14\" y=\"2\" width=\"8\" height=\"8\" rx=\"1\"/>","inbox":"<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11\"/>","monitor-dot":"<path d=\"M12 17v4\"/><path d=\"M22 12.307V15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8.693\"/><path d=\"M8 21h8\"/><circle cx=\"19\" cy=\"6\" r=\"3\"/>","command":"<path d=\"M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3\"/>","unplug":"<path d=\"m19 5 3-3\"/><path d=\"m2 22 3-3\"/><path d=\"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z\"/><path d=\"M7.5 13.5 10 11\"/><path d=\"M10.5 16.5 13 14\"/><path d=\"m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z\"/>","circle-stop":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\"/>","arrow-down-up":"<path d=\"m3 16 4 4 4-4\"/><path d=\"M7 20V4\"/><path d=\"m21 8-4-4-4 4\"/><path d=\"M17 4v16\"/>","panel-right-close":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 3v18\"/><path d=\"m8 9 3 3-3 3\"/>","bell-ring":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M22 8c0-2.3-.8-4.3-2-6\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/><path d=\"M4 2C2.8 3.7 2 5.7 2 8\"/>","hourglass":"<path d=\"M5 22h14\"/><path d=\"M5 2h14\"/><path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\"/><path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\"/>","circle-pause":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"10\" x2=\"10\" y1=\"15\" y2=\"9\"/><line x1=\"14\" x2=\"14\" y1=\"15\" y2=\"9\"/>","play":"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>","info":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","loader":"<path d=\"M12 2v4\"/><path d=\"m16.2 7.8 2.9-2.9\"/><path d=\"M18 12h4\"/><path d=\"m16.2 16.2 2.9 2.9\"/><path d=\"M12 18v4\"/><path d=\"m4.9 19.1 2.9-2.9\"/><path d=\"M2 12h4\"/><path d=\"m4.9 4.9 2.9 2.9\"/>","refresh-cw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","binary":"<rect x=\"14\" y=\"14\" width=\"4\" height=\"6\" rx=\"2\"/><rect x=\"6\" y=\"4\" width=\"4\" height=\"6\" rx=\"2\"/><path d=\"M6 20h4\"/><path d=\"M14 10h4\"/><path d=\"M6 14h2v6\"/><path d=\"M14 4h2v6\"/>"};
icons.warn="<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>";
const $=q=>document.querySelector(q)
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
const I=(k,w=17)=>'<svg width="'+w+'" height="'+w+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>'
const put=(q,v)=>{const el=$(q);if(el.last!==v){el.innerHTML=v;el.last=v}}
const btn=(act,icon,label='',css='',attrs='')=>`<button data-act="${act}" class="${css}" ${attrs}>${icon?I(icon):''}${label}</button>`
const square=(act,icon,title,sel=false)=>btn(act,icon,'','square '+(sel?'sel':''),'aria-label="'+title+'" title="'+title+'"')
const fmt=n=>n==null?'–':n>=1000000?(n/1e6).toFixed(2).replace('.',lang==='de'?',':'.')+' '+tr('Mio.'):n>=1000?(n/1000).toFixed(n>=100000?0:1).replace('.',lang==='de'?',':'.')+'k':String(n)
const num=n=>(n??0).toLocaleString(locale)
const time=n=>new Date(n).toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'})
const date=n=>new Date(n).toLocaleDateString(locale,{day:'2-digit',month:lang==='de'?'2-digit':'short'})+' '+time(n)
const age=ts=>{let m=Math.max(0,Math.floor((data.now-ts)/60000));return !ts?'–':m<1?'< 1 Min.':m<60?m+' '+tr('Min.'):Math.floor(m/60)+' '+tr('Std.')+' '+m%60+' '+tr('Min.')}
const label={busy:tr('Aktiv'),waiting:tr('Wartet'),idle:tr('Bereit'),stopped:tr('Gestoppt'),done:tr('Fertig'),shell:'Shell',unknown:tr('Unklar'),failed:tr('Fehler')}
const color=['mint','violet','sky','gold','pink','aqua']
const dot=s=>'<i class="dot '+s+'"></i>'
const status=a=>{
  const state=a.interview?'waiting':a.finished?'done':a.state
  return '<span class="pill '+state+'">'+dot(state)+stateLabel(a)+'</span>'
}
const model=a=>esc((a.model||tr('Modell unbekannt')).replace(/^claude-/,'').replace(/^(\w+)-(\d+)-(\d+).*$/,'$1 $2.$3').replace(/^./,x=>x.toUpperCase()))
const title=a=>a.id==='main'?tr('Hauptagent'):a.task||a.name
const total=(list,k)=>list.reduce((n,a)=>n+(a[k]||0),0)
function bot(i){
  const n=i%6
  const head=['M5 5h10v1h2v8h-2v1H5v-1H3V6h2Z','M3 4h2v2h10V4h2v10h-2v1H5v-1H3Z','M6 4h8v2h2v1h1v7H3V7h1V6h2Z','M4 5h12v2h2v6h-2v2H4v-2H2V7h2Z'][i%4]
  return `<span class="bot ${color[n]}"><svg viewBox="0 0 20 20" fill="currentColor" shape-rendering="crispEdges"><path d="${head}"/><path d="M6 16h8v3H6zM3 16h2v2H3zm12 0h2v2h-2zM1 8h1v4H1zm17 0h1v4h-1z"/>${i%2===0?'<path d="M9 2h2v4H9zM8 1h4v2H8z"/>':''}<path fill="#131822" d="M5 8h10v5H5z"/><path d="${i%3===1?'M6 10h3v1H6zm5 0h3v1h-3z':i%3===2?'M6 9h2v3H6zm5 1h3v1h-3z':'M6 9h2v3H6zm6 0h2v3h-2z'}"/><path fill="white" opacity=".45" d="M6 6h5v1H6z"/></svg></span>`
}
let data,session,focusId,flat=false,sim=false,filter='',launcher='',toaster,serial=0
;[session,focusId]=location.hash.slice(1).split('/')
let current,alerts,all
let starting,projects=[]
icons.advisor='<path d="M12 3 9 10 2 13l7 3 3 6 3-6 7-3-7-3Z M20 2v5 M17.5 4.5h5"/>'
icons.hide='<path d="M3 3l18 18M10 5.2C15.5 4 20 9 22 12a19 19 0 0 1-3 4M6 6.7a18 18 0 0 0-4 5.3c3 5 9 9 15 5M10 10a3 3 0 0 0 4 4"/>'
icons.more='<circle cx="4" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="20" cy="12" r="1.2"/>'
const prefKey='supervisor.view.v1'
function preferences(){
  try{const p=JSON.parse(localStorage.getItem(prefKey));if(Array.isArray(p?.hidden)&&Array.isArray(p?.ignored))return p}catch{}
  return {hidden:[],ignored:[]}
}
let prefs=preferences(),sandbox={hidden:[],ignored:[]},visible=[],selectedIdea
const view=()=>sim?sandbox:prefs
const hidden=s=>view().hidden.some(x=>x.type==='project'?x.key===s.cwd.toLowerCase():x.key===s.id)
const ideaKey=(s,i)=>s.id+'/'+s.ideaKey+'/'+i.id
const ideas=s=>(s.ideas||[]).filter(i=>!view().ignored.includes(ideaKey(s,i)))
function saveView(){
  if(!sim)try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{notify(tr('Einstellung bleibt nur bis zum Neuladen erhalten.'))}
  render()
}
window.addEventListener('storage',e=>{if(e.key===prefKey){prefs=preferences();if(data&&!sim)render()}})

function restoreDialog(){
  show(tr('Ausgeblendet'),view().hidden.map((x,i)=>btn('restore',x.type==='project'?'folder':'square-terminal','<span class="truncate" title="'+esc(x.key)+'">'+esc(x.label)+'</span><span class="grow"></span><span class="mint">'+tr('Einblenden')+'</span>','pick','data-i="'+i+'"')).join('')+
    '<p>'+btn('restoreAll','eye',tr('Alle einblenden'),'link')+'</p>')
}
function ideaList(s){
  const items=ideas(s)
  if(!items.length)return ''
  return '<section class="ideas"><div class="row violet">'+I('git-fork',16)+'<b>'+tr('Parallel möglich')+'</b><span class="grow"></span><small>'+tr('Lokaler Vorschlag')+'</small></div>'+items.map(i=>
    '<div class="idea">'+btn('preview',null,'<div class="grow"><b>'+esc(i.title)+'</b><small>'+esc(i.reason)+'</small></div>'+I('chevron-right',17),'preview','data-i="'+i.id+'"')+btn('ignore','x','','square','data-i="'+i.id+'" title="'+tr('Vorschlag ausblenden')+'" aria-label="'+tr('Vorschlag ausblenden')+'"')+'</div>').join('')+'</section>'
}
function preview(i){
  selectedIdea={idea:i.id,mode:i.mode,turn:current.agents[0].turn,session,agent:'main',kind:'spawn',sim}
  const isolated=i.mode==='worktree'
  const hint=isolated?tr('Der Agent arbeitet in einer eigenen Git-Arbeitskopie. Ungespeicherte oder noch nicht eingecheckte Änderungen des Hauptagenten fehlen dort. Übernahme später separat.'):tr('Der Agent darf Dateien lesen und durchsuchen. Er liefert seinen Entwurf oder Prüfbericht ohne Dateiänderungen.')
  show(sim?tr('Simulation · Teilaufgabe'):tr('Teilaufgabe prüfen'),`<div class="proposal"><small>${esc(current.project)} · ${esc(current.title)}</small><h3>${esc(i.title)}</h3><p>${esc(i.reason)}</p><label for="job">${tr('Auftrag an den Subagenten')}</label><textarea id="job" maxlength="2500">${esc(i.text)}</textarea>
    <div class="row violet">${I(isolated?'git-fork':'eye')}<b>${isolated?tr('Separate Git-Arbeitskopie'):tr('Nur lesen')}</b></div><p>${hint}</p>
    <p>${sim?tr('Simulierter Start ohne Tokenverbrauch.'):tr('Ein Start verbraucht Claude-Tokens. Der Hauptagent arbeitet weiter.')}</p>
    <div id="spawnStatus" role="status"></div>
    ${current.canSpawn?btn('spawn','play',sim?tr('Start simulieren'):tr('Subagent starten'),'primary wide'):'<p class="gold">'+tr('Direkter Start benötigt den aktuellen Mod und eine aktive Hauptrunde. Bei freier Eingabe im Terminal <code>/reload-plugins</code> verwenden.')+'</p>'}
  </div>`)
}
async function spawnAgent(b){
  const job=selectedIdea
  const text=$('#job').value.trim()
  if(!text)return $('#job').focus()
  if(job.sim!==sim||job.session!==session||hidden(current))return put('#spawnStatus',tr('Auswahl geändert. Bitte erneut prüfen.'))
  if(job.manual){
    job.description=$('#jobTitle').value.trim()||text.slice(0,56)
    job.mode=$('#mode').value
  }
  b.disabled=true
  $('#job').disabled=true
  put('#spawnStatus',tr('Warte auf Startbestätigung …'))
  try{
    const r=await api(job.sim?'/demo':'/act',{...job,text})
    if(!r.started)throw Error(tr('Kein Start bestätigt. Bitte Hierarchie prüfen.'))
    if(selectedIdea===job&&$('#job'))dialog.close()
    if(job.session===session&&job.sim===sim)focusId=r.started
    notify(job.sim?tr('Simulation · Subagent hinzugefügt'):tr('Claude hat den Subagenten gestartet.'))
    await refresh()
    const card=[...document.querySelectorAll('.agent')].find(x=>x.dataset.a===r.started)
    card?.scrollIntoView({block:'nearest'})
  }catch(e){
    if(selectedIdea===job&&$('#spawnStatus')){put('#spawnStatus',esc(e.message));$('#job').disabled=b.disabled=false}
    else notify(e.message)
  }
}
function notify(msg){clearTimeout(toaster);$('#toast').hidden=false;$('#toast').textContent=msg;toaster=setTimeout(()=>$('#toast').hidden=true,4200)}
async function api(url,body){
  const headers={'X-Supervisor':'1','Content-Type':'application/json'}
  if(url==='/state')headers['X-Visible-Sessions']=visible.map(s=>s.id).join(',')
  const res=await fetch(url,{headers,method:body?'POST':'GET',body:body?JSON.stringify({...body,lang}):undefined})
  const obj=await res.json()
  if(!res.ok)throw Error(tr(obj.error?.replace(/^Error: /,''))||tr('Verbindung fehlgeschlagen'))
  return obj
}
let appVersion,laterUpdate
// Ungesendete Entwürfe überstehen das Neuladen.
function reloadPage(){
  try{sessionStorage.setItem('supervisor.drafts',JSON.stringify([...drafts]))}catch{}
  location.reload()
}
function updateBanner(){
  const {release:r,updating,updateError}=data
  const row=(text,buttons)=>'<div class="row updateRow">'+I('rotate-ccw')+'<span class="grow">'+text+'</span>'+buttons+'</div>'
  if(updating)return row(tr('Update läuft. Die Seite lädt danach neu, Claude arbeitet weiter.'),'')
  if(updateError)return row(esc(tr(updateError)),btn('updateSeen','x',tr('Schließen'),'link'))
  if(!r||laterUpdate===r.version)return ''
  return row('<b>'+tr('Neue Version')+' '+esc(r.version)+'</b> · '+tr('installiert')+' '+esc(data.version)+' · <a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+tr('Was ist neu?')+'</a>',
    btn('updateLater',null,tr('Später'),'link')+btn('update',null,tr('Jetzt aktualisieren'),'primary'))
}
async function updateAction(act){
  if(act==='updateLater')laterUpdate=data.release?.version
  else if(act==='updateSeen')await api('/update-seen',{})
  else{
    data.updating=true
    render()
    await api('/update',{}).catch(e=>{data.updating=false;render();throw e})
  }
  if(act==='updateLater')return render()
  await refresh()
}
async function refresh(){
  const n=++serial
  try{
    const x=await api(sim?'/demo':'/state')
    if(n!==serial)return
    if(!sim&&x.version){
      // Nach einem Update braucht die Seite den neuen Code.
      if(appVersion&&appVersion!==x.version)return reloadPage()
      appVersion=x.version
    }
    data=localize(x)
    if(x.projects)projects=x.projects
    if(starting&&!sim&&x.sessions.some(s=>s.id===starting)){
      session=starting;focusId='main';starting=null
      notify(tr('Claude-Session erkannt'))
    }
    if(x.launcher)launcher=x.launcher
    render()
    if(autoChat&&current?.online&&current.id===autoChat&&!dialog.open&&!sim){autoChat=null;openChat(current,current.agents[0])}
    updateChat()
    updateInbox()
    advisorUpdate()
  }catch(e){console.error(e);put('#live',dot('failed')+' '+tr('Offline · letzter Stand'))}
}
function quota(kind){return data.limits.find(x=>x.kind===kind&&(!x.resetsAt||Date.parse(x.resetsAt)>data.now))}
function limits(){
  return [['five_hour',tr('5 Std.')],['seven_day',tr('7 Tage')]].map(([key,l])=>{
    const v=quota(key)?.percentUsed
    return `<div class="quota"><span>${l}</span><div class="track"><i style="width:${Math.min(100,v||0)}%" class="${v>89?'bgold':''}"></i></div><b>${v==null?'–':Math.round(v)+' %'}</b></div>`
  }).join('')
}
function summary(){
  const active=all.filter(a=>a.state==='busy').length, wait=all.filter(a=>a.state==='waiting').length
  const tokens=total(all,'tokens'),out=total(all,'output'),errors=alerts.filter(a=>a.level===2).length
  const card=(name,k,c,value,sub,action,extra='')=>`<button class="metric" data-act="${action}"><div class="row"><span class="tile ${c}">${I(k,18)}</span>${name}${I('chevron-right',14)}</div>${value?'<strong>'+value+'</strong>':''}${extra}<small>${sub}</small></button>`
  return card(tr('Agenten'),'bot','mint',active+' <em>'+tr('aktiv')+'</em>',all.length+' '+tr('gesamt')+' · '+wait+' '+tr('wartend'),'agents')+
    card(tr('Warnungen'),'bell','gold',String(alerts.length),errors?errors+' '+tr('kritisch'):alerts.length?tr('Prüfung empfohlen'):tr('Keine offenen Hinweise'),'alerts')+
    card('Tokens','coins','violet',tokens?fmt(tokens):'–',fmt(out)+' '+tr('Ausgabe · ohne Cache-Lesen'),'tokens')+
    card(tr('Abo-Verbrauch'),'gauge','sky','',sim?tr('Beispielwerte'):data.taken?tr('Stand')+' '+date(data.taken):tr('Mod verbinden'),'limits',limits())
}

function node(a,depth){
  const n=current.agents.indexOf(a),event=a.trail.at(-1),warn=current.alerts.find(x=>x.id===a.id)
  const detail=a.ask?tr('Freigabe'):a.delegating?tr('Team aktiv'):event?.name==='SubagentHandback'?tr('Ergebnis übergeben'):event?.name||''
  const selected=focusId===a.id
  return `<div class="branch ${depth?'child':''}" style="--depth:${Math.min(depth,4)}"><button data-act="agent" data-a="${a.id}" class="agent ${n===0?'leader':''} ${selected?'chosen':''} ${warn?'attention':''}">
    ${bot(n)}<div class="identity grow"><div class="row"><b class="truncate" title="${esc(title(a))}">${esc(title(a))}</b>${unread(current,a)?'<span class="newBadge">'+tr('Neu')+'</span>':''}${warn?'<span class="gold">'+I('warn',15)+'</span>':''}</div>
    <div class="meta row"><span>${model(a)}</span>${detail?' <i></i><span class="truncate">'+esc(detail)+'</span>':''}</div></div>
    <div class="end">${status(a)}<div class="meta">${fmt(a.tokens)} ${tr('Tok.')}</div></div>${I('chevron-right',15)}
    </button></div>`
}
function tree(){
  if(!current)return view().hidden.length?empty('hide',tr('Keine sichtbare Session'),tr('Über „Ausgeblendet“ links kannst du Sessions wieder einblenden.')):data.claude===false?empty('warn',tr('Claude Code wurde nicht gefunden'),tr('Installiere Claude Code und melde dich an. Die Simulation funktioniert auch ohne. Diagnose im Ordner der App: <code>node cli.mjs doctor</code>')):empty('radio',tr('Keine laufende Session'),tr('Starte Claude Code in deinem Terminal.'))
  const main=current.agents[0]
  return '<div class="sessionActions"><b class="truncate" title="'+esc(current.title)+'">'+esc(current.title)+'</b><div class="row">'+btn('mainChat','message-square','Chat','primary')+inboxButton(current)+advisorButton(current)+btn('custom','git-fork',tr('Subagent starten'))+btn('confirmExit','circle-stop','','square danger','data-s="'+current.id+'" aria-label="'+tr('Session schließen')+'" title="'+tr('Session schließen')+'"')+'</div></div>'+
    advisorStrip(current)+
    (!sim&&!current.online&&current.remote?'<div class="remoteHint"><small>'+tr('Nur Weiterleitung · Direkte Steuerung in Claude')+'</small>'+remoteLink(current,main.state==='waiting'?tr('In Claude beantworten'):tr('In Claude öffnen'))+'</div>':'')+
    (main.finished||main.ask?.interview||main.state==='waiting'&&!main.ask?btn('mainChat',main.finished&&!main.interview?'circle-check':'circle-question-mark','<span class="grow"><b>'+stateLabel(main)+'</b><small>'+esc(main.ask?.interview?JSON.parse(main.ask.input).questions[0].question:main.waitingQuestion||main.preview||tr('Im Chat lesen'))+'</small></span>'+I('chevron-right'),'resultCard '+(main.finished&&!main.interview?'mint':'gold')):'')+
    agentRows(current.agents,flat).map(({agent,depth})=>node(agent,depth)+(agent===main?ideaList(current):'')).join('')
}
const empty=(icon,title,sub)=>`<div class="empty">${I(icon,30)}<h3>${title}</h3><p>${sub}</p></div>`
function warning(w){
  if(w.limit)return `<article class="warning amber"><div class="row">${I('gauge')}<b>${tr('Abo fast ausgeschöpft')}</b></div><p>${w.limit==='five_hour'?tr('5 Stunden'):tr('7 Tage')} · ${Math.round(quota(w.limit).percentUsed)} ${tr('% verbraucht.')}</p><p>${tr('Verschiebe weitere parallele Aufträge bis zum nächsten Reset.')}</p>${btn('limits',null,tr('Messung prüfen'),'action')}</article>`
  const s=w.s,a=s.agents.find(a=>a.id===w.id)
  return `<article class="warning ${w.level===2?'red':'amber'}"><div class="row">${I(w.level===2?'warn':w.level?'bell-ring':'timer',17)}<b>${esc(w.title)}</b></div><small>${esc(s.project)} · ${esc(a.id==='main'?s.title:title(a))}</small><p>${esc(w.reason)}</p><p class="advice">${esc(w.action)}</p>
    ${btn('alert',null,a.ask?.interview?tr('Frage beantworten'):a.ask?tr('Freigabe prüfen'):a.state==='waiting'?tr('Eingabe ansehen'):tr('Agent ansehen'),'action','data-s="'+s.id+'" data-a="'+a.id+'"').replace('</button>',I('arrow-right',14)+'</button>')}</article>`
}
function duration(ms){
  const s=Math.max(0,Math.round(ms/1000))
  return s<60?s+' s':Math.floor(s/60)+' min '+s%60+' s'
}
function actionRow(e,done){
  const dur=e.end?duration(e.end-e.ts):e.state==='open'&&!done?tr('offen'):''
  return `<div class="event"><div class="row">${I('square-terminal',15)}<b class="truncate">${esc(e.name)}</b><small>${time(e.ts)}</small><span class="grow"></span><small>${dur}</small>${e.state==='ok'?'<span class="mint">'+I('check',15)+'</span>':e.state==='error'?'<span class="red">'+I('x',15)+'</span>':I('clock-3',14)}</div><small>${esc([trParts(e.detail),e.file].filter(Boolean).join(' · '))}</small></div>`
}
function timing(a,expanded=false){
  const x=a.stats
  if(!x)return ''
  const done=['done','stopped','failed','unknown'].includes(a.state)
  const end=done?a.last:data.now,ms=end-x.start
  const pct=Math.min(100,Math.round(100*x.ms/Math.max(ms,1)))
  const budget=x.budget?tr('Vorgabe · ca.')+' '+x.budget.minutes+' min':''
  const tip=x.pauses>=3?tr('Vor langen Pausen das Startsignal prüfen. Bei ausbleibendem Fortschritt einen Zwischenstand melden.'):''
  return `<section class="timing"><div class="row"><b>${duration(ms)}</b><span class="grow"></span><small>${time(x.start)} – ${done?time(end):tr('jetzt')}</small></div>
    ${budget?'<small>'+budget+'</small>':''}
    <div class="track"><i style="width:${pct}%"></i></div><div class="row"><small>${tr('In Werkzeugaufrufen')}</small><span class="grow"></span><b>${duration(x.ms)}</b></div>
    <p>${x.count} ${tr('Aktionen')} · ${x.errors} ${tr('Tool-Fehler<br>')}${x.slow} ${tr('Aufrufe ab 1 min')} · ${x.pauses} ${tr('mit Pause')}</p>
    ${expanded?'<small>'+tr('Zeit zwischen Aufruf und Ergebnis, Überschneidungen einmal gezählt. Enthält Wartezeiten. Ein erfolgreicher Werkzeugaufruf sagt nichts über das Testergebnis aus.')+'</small>':btn('time','timer',tr('Laufzeit aufschlüsseln'),'link')}
    </section>${tip?'<p class="tip"><b>'+tr('Empfehlung')+'</b><br>'+tip+'</p>':''}`
}
function inspector(a){
  const n=current.agents.indexOf(a),w=alerts.find(x=>x.s===current&&x.id===a.id)
  const can=current.online||current.via
  return `<div class="inspect"><div class="row">${bot(n)}<div class="grow"><h3>${esc(title(a))}</h3><small>${model(a)} · ${stateLabel(a)}</small></div></div>
    ${n===0?'<p>'+esc(current.title)+'</p>':''}
    <div class="facts"><div>Tokens <b>${fmt(a.tokens)}</b></div><div>${tr('Letztes Signal')} <b>${age(a.last)}</b></div></div>
    ${w?'<p class="gold">'+esc(w.title)+' · '+esc(w.action)+'</p>':''}
    ${a.ask?.interview?btn('message','circle-question-mark',tr('Frage beantworten'),'primary wide'):a.ask?btn('permission','shield-check',tr('Freigabe prüfen'),'primary wide'):''}
    ${a.note?'<p>'+tr('Deine Nachricht')+' · '+esc(a.note)+'</p>':''}${a.outcome?'<p class="mint">'+esc(a.outcome)+'</p>':''}
    ${a.report?btn('report','book-open',tr('Abschlussbericht lesen'),'primary wide'):''}
    <div class="buttons">${btn('message','message-square',can?tr('Nachrichten'):tr('Verlauf'),'wide '+(can?'primary':''))}${a.turn?btn('stop','square',tr('Stopp'),'danger'):''}</div>
    ${a.state==='done'?'<p class="hint">'+tr('Beendet · Eine Nachricht kann eine neue Runde starten.')+'</p>':''}
    ${current.online?'':'<p class="hint">'+(current.via?(n?tr('Über den Hauptagenten'):tr('Nachrichten an Hauptagent möglich')):tr('Lesemodus'))+' · '+btn('help',null,tr('Direkt verbinden'),'link')+'</p>'}
    ${timing(a)}
    <h4>${tr('Letzte Aktionen')}</h4>
    ${a.trail.slice(-12).reverse().map(e=>actionRow(e,a.state==='done')).join('')||'<small>'+tr('Noch keine Werkzeugaufrufe.')+'</small>'}
    </div>`
}
function render(){
  baseline(data.sessions)
  for(const s of data.sessions){
    s.original??=s.title
    s.title=view().names?.[s.id]||s.original
    if(!s.agents[0].model&&s.launch?.model)s.agents[0].model=s.launch.model
  }
  const sessions=visible=data.sessions.filter(s=>!hidden(s)).sort(order)
  const count=sessions.reduce((sum,s)=>sum+s.agents.filter(a=>unread(s,a)).length,0)
  document.title=(count?'('+count+') ':'')+'Agent Supervisor · Claude Code'
  all=sessions.flatMap(s=>s.agents)
  alerts=sessions.flatMap(s=>s.alerts.map(x=>({...x,s}))).sort((a,b)=>b.level-a.level)
  for(const limit of ['five_hour','seven_day'])if(quota(limit)?.percentUsed>=90)alerts.push({limit,level:1})
  current=sessions.find(s=>s.id===session)||sessions[0]
  if(current?.id!==session)focusId=null
  session=current?.id
  const a=current?.agents.find(x=>x.id===focusId)
  put('#live',sim?dot('waiting')+' Simulation':dot('busy')+' Live <span>·</span> '+time(data.now))
  teamStatus()
  put('#settings',I('settings-2',18))
  put('#simulate',I(sim?'radio':'flask-conical')+(sim?tr('Live-Ansicht'):'Simulation'))
  put('#banner',sim?'<div class="row">'+I('flask-conical')+' '+tr('Simulation · Alle Daten und Eingriffe sind simuliert.')+'<span class="grow"></span>'+btn('reset','rotate-ccw',tr('Zurücksetzen'),'link')+'</div>':updateBanner())
  put('#metrics',summary())
  put('#sh',tr('Projekte')+' <span class="count">'+new Set(sessions.map(s=>s.cwd.toLowerCase())).size+'</span><div class="grow"></div>'+square('search','search',tr('Suche')))
  put('#hiddenBar',view().hidden.length?btn('hidden','hide',tr('Ausgeblendet')+' · '+view().hidden.length,'wide'):'')
  put('#sessions',projectList(sessions))
  put('#connect',sim?btn('help','plug',tr('Session verbinden'),'wide'):btn('new','square-terminal',tr('Claude starten'),'wide')+btn('help','plug',tr('Verbinden'),'wide'))
  put('#mh',I('network',19)+'<span class="truncate">'+esc(current?.project||tr('Agenten'))+'</span><span class="count">'+(current?.agents.length===1?'1 Agent':(current?.agents.length||0)+' '+tr('Agenten'))+'</span><div class="grow"></div><div class="switch">'+square('tree','network',tr('Hierarchie'),!flat)+square('list','list',tr('Liste'),flat)+'</div>')
  put('#map',tree())
  put('#caption',current?I(current.online?'plug':current.via?'message-square':'eye',15)+(current.online?tr('Steuerung verbunden'):current.via?tr('Nachrichten über Hauptagent'):tr('Nur Beobachtung'))+'<span class="grow"></span>'+(sim?'Simulation':'PID '+current.pid):'')
  put('#rh',a?square('alerts','arrow-left',tr('Zu den Warnungen'))+tr('Agentendetails')+'<div class="grow"></div>'+square('alerts','x',tr('Schließen')):I('bell',18)+tr('Warnungen')+' <span class="count '+(alerts.length?'gold':'')+'">'+alerts.length+'</span>')
  put('#right',a?inspector(a):alerts.map(warning).join('')||empty('circle-check',tr('Alles ruhig'),tr('Keine offenen Warnungen in den laufenden Sessions.')))
}

const dialog=$('#modal')
let target
function show(name,content){
  if(dialog.open)dialog.close()
  dialog.classList.remove('maxChat')
  dialog.scrollTop=0
  dialog.innerHTML='<div class="heading">'+name+'<div class="grow"></div>'+square('close','x',tr('Schließen'))+'</div><div class="body">'+content+'</div>'
  if(!dialog.open)dialog.showModal()
}
function help(){
  show(tr('Session verbinden'),`<h4>${tr('Claude starten')}</h4>
  <p>${tr('Wähle einen Projektordner, ein Modell und bei Bedarf den Interviewmodus. Neue Sessions laufen ohne Fenster. Bei Bedarf öffnest du sie über „Session verwalten“ im Terminal.')}</p>
  <p>${tr('Bei älteren Sessions den Mod bei freier Eingabe mit <code>/reload-plugins</code> aktualisieren. Schon offene Fragen dort abschließen, wo Claude sie gestellt hat. Neue Auswahlfragen erscheinen bei geöffneter Live-Ansicht für bis zu drei Minuten im Chat.')}</p>
  <h4>${tr('Weitere Ordner')}</h4><p>${tr('Für eine steuerbare Session außerhalb des Entwicklungsordners diesen Befehl im Terminal im Projektordner ausführen (unter Windows in PowerShell).')}</p>
  <div class="code"><code id="cmd">${esc(launcher)}</code>${square('copy','copy',tr('Befehl kopieren'))}</div>
  <p>${tr('Der Starter lädt den lokalen Mod für diese Session. Nachrichten und Subagenten können regulären Claude-Verbrauch auslösen.')}</p>
  <h4>${tr('Lokale Erkennung')}</h4><p>${tr('Die Ansicht prüft laufende Prozesse und Claude-Protokolle. Bei Subagenten ohne Mod bedeutet „Aktiv“ ein Signal innerhalb von zwei Minuten. „Unklar“ bedeutet, dass ein Abschlusssignal fehlt.')}</p>
  <p>${tr('Warnungen erscheinen bei drei Fehlern oder fünf gleichen Aktionen in fünf Minuten, drei Minuten ohne Signal, 45 Minuten Laufzeit und offenen Eingaben. Freigaben wechseln bei Sessions im Terminal nach 35 Sekunden dorthin zurück. Ohne Fenster bleiben sie im Dashboard, solange es geöffnet ist.')}</p>
  <small>${tr('Lokaler Monitor · 127.0.0.1 · Die optionalen Assistenten nutzen nach dem Start Anthropic oder OpenAI.')}</small>`)
}
function metricDialog(act){
  if(act==='limits')return show(tr('Abo-Verbrauch'),limits()+'<p>'+(sim?tr('Simulierte Werte.'):data.taken?tr('Zuletzt vom Mod gemeldet am')+' '+date(data.taken)+' '+tr('Uhr. Die Werte gelten für das gesamte Konto und werden bei neuen Messungen aktualisiert.'):tr('Noch keine Messung. Der Mod übermittelt verfügbare Daten nach einer Modellantwort.'))+'</p>'+data.limits.filter(x=>x.resetsAt&&quota(x.kind)).map(x=>'<p>'+(x.kind==='five_hour'?tr('5 Stunden'):tr('7 Tage'))+' · Reset '+date(x.resetsAt)+'</p>').join('')+btn('help','plug',tr('Session verbinden')))
  if(act==='agents')return show(tr('Sichtbare Agenten'),visible.map(s=>'<h4>'+esc(s.title)+'</h4>'+agentRows(s.agents,true).map(({agent:a})=>`<button class="pick" data-act="alert" data-s="${s.id}" data-a="${a.id}"><span class="truncate">${esc(title(a))}</span><span class="grow"></span>${status(a)}</button>`).join('')).join('')||tr('Keine sichtbare Session.'))
  show(tr('Tokenverbrauch'),`<p>${tr('Seit Beginn der sichtbaren Sessions, inklusive ihrer Unteragenten. Cache-Lesezugriffe werden separat gezählt. Protokollwerte können unvollständig sein.')}</p>
  ${[[tr('Eingabe'),total(all,'tokens')-total(all,'output')-total(all,'written')],[tr('Cache-Schreiben'),total(all,'written')],[tr('Ausgabe'),total(all,'output')],[tr('Summe'),total(all,'tokens')],[tr('Cache-Lesen separat'),total(all,'cache')]].map(([k,v])=>'<p class="row">'+k+'<span class="grow"></span><b>'+num(v)+'</b></p>').join('')}
  <h4>${tr('Höchster Verbrauch')}</h4>${visible.flatMap(s=>s.agents.map(a=>({a,s}))).sort((x,y)=>y.a.tokens-x.a.tokens).slice(0,6).map(({a,s})=>`<button class="pick" data-act="alert" data-s="${s.id}" data-a="${a.id}"><span class="truncate">${esc(a.id==='main'?s.title:title(a))}</span><span class="grow"></span>${fmt(a.tokens)}</button>`).join('')}`)
}
const drafts=new Map((()=>{
  try{
    const saved=JSON.parse(sessionStorage.getItem('supervisor.drafts'))||[]
    sessionStorage.removeItem('supervisor.drafts')
    return saved
  }catch{return []}
})())
const ownText=text=>esc(text).replace(/^\/[\w:.-]+(?=\s|$)/,'<b class="command">$&</b>')
async function loadHistory(){
  const box=$('#history')
  if(!box||box.loading)return
  const s=data.sessions.find(x=>x.id===target.session),a=s?.agents.find(x=>x.id===target.agent)
  if(!a)return
  box.loading=true
  try{
    const messages=sim?(a.history||[]):(await api('/messages',{session:s.id,agent:a.id})).messages
    if(box!==$('#history'))return
    const html=messages.map(m=>`<section class="bubble ${m.mine?'mine':''}"><small>${m.mine?(m.relay?tr('Du · an Hauptagent übergeben'):tr('Du')):m.report?tr('Abschlussbericht'):m.question?tr('Rückfrage'):m.output?tr('Ausgabe des Befehls'):'Claude'} · ${date(m.ts)}</small>${m.mine?'<div class="plain">'+ownText(m.text)+'</div>':markdown(m.question?m.text.replaceAll('(Mehrfachauswahl)',tr('(Mehrfachauswahl)')):m.text)}</section>`).join('')||'<p class="hint">'+tr('Noch keine Textbeiträge für diesen Agenten.')+'</p>'
    const bottom=!box.last||box.scrollHeight-box.scrollTop-box.clientHeight<45
    put('#history',html)
    const last=messages.at(-1)
    put('#options',interviewControls(a,last))
    if(bottom)box.scrollTop=box.scrollHeight
    const read=()=>{if(!document.hidden&&document.hasFocus()&&box===$('#history')&&box.scrollHeight-box.scrollTop-box.clientHeight<45)markRead(s,a)}
    box.onscroll=read
    read()
  }catch(e){if(box===$('#history'))put('#delivery',esc(e.message))}
  finally{box.loading=false}
}
function chat(ag){
  const finished=['done','failed','stopped'].includes(ag.state)
  const indirect=!!current.via&&ag.id!=='main'
  const enabled=!!(current.online||current.via)
  target.via=current.via
  target.resume=finished
  const commands=ag.id==='main'&&(sim||!!current.online)
  closeSlash()
  const draftKey=session+'/'+ag.id
  const route=sim?'Simulation':current.online?tr('Direkt an')+' '+title(ag):indirect?tr('Über den Hauptagenten'):enabled?tr('An den Hauptagenten'):tr('Nur Lesen')
  const hint=sim?tr('Simulierter Chat ohne Tokenverbrauch.'):!enabled?tr('Für Direktnachrichten die Session verbinden.'):indirect?tr('Der Hauptagent erhält deine Bitte zur Weiterleitung. Die Zustellung an den Unteragenten ist damit noch offen.'):tr('Strg + Enter sendet · Nachrichten können Claude-Tokens verbrauchen.')
  const suggested=current.alerts.find(x=>x.id===ag.id)?.action||
    (finished?tr('Bitte anhand der vorhandenen Ergebnisse antworten. Welche Nachweise fehlen?'):tr('Bitte beim nächsten sicheren Schritt kurz Ergebnis, Blocker und Restzeit melden. Laufende Arbeit nicht abbrechen.'))
  const full=btn('expand',fullChat()?'shrink':'expand',fullChat()?tr('Kompakt'):tr('Vollbild'),'link')
  const closeControl=btn('confirmExit','circle-stop','','square danger','data-s="'+session+'" title="'+tr('Session schließen')+'" aria-label="'+tr('Session schließen')+'"')
  show((sim?'Simulation · ':'')+'Chat '+full+closeControl,`<div class="chat"><div class="row">${bot(current.agents.indexOf(ag))}<div class="grow"><h3>${esc(title(ag))}</h3><small>${esc(current.title)} · ${model(ag)}</small></div><div id="chatStatus">${status(ag)}</div></div>
    ${!current.online&&current.remote?'<div class="chatRemote">'+remoteLink(current)+'</div>':''}
    <div id="history" aria-label="${tr('Gespräch')}">${tr('Verlauf wird geladen …')}</div>
    <div id="question"></div><div id="options"></div>
    <div class="row chatTools"><b class="${indirect?'gold':'mint'} truncate">${esc(route)}</b><span class="grow"></span>
    ${enabled&&ag.id==='main'&&!sim?'<label class="row interviewToggle"><input type="checkbox" id="chatInterview" '+(current.launch?.interview?'checked disabled':view().interviews?.[session]?'checked':'')+'>'+tr('Interviewmodus')+'</label>':''}
    ${ag.id==='main'?advisorButton(current):''}
    ${commands?btn('slash','terminal',tr('Befehle und Skills'),'link','aria-controls="slash"'):''}
    ${enabled?btn('suggest','pencil-line',tr('Vorschlag'),'link'):''}</div>
    ${finished?'<p class="gold">'+tr('Dieser Agent hat bereits abgeschlossen. Eine neue Nachricht kann ihn erneut starten.')+'</p>':''}
    <div id="slash" role="listbox" aria-label="${tr('Befehle und Skills')}" hidden></div>
    ${enabled?'<textarea maxlength="2500" aria-label="'+tr('Nachricht')+'" placeholder="'+(commands?tr('Nachricht schreiben … oder / für Befehle und Skills'):tr('Nachricht schreiben …'))+'"></textarea>':''}
    <small class="chatHint">${hint}</small><div id="delivery" role="status"></div>
    ${enabled?btn('do-message','send',indirect?tr('Hauptagent bitten'):tr('Senden'),'primary wide'):btn('help','plug',tr('Session verbinden'),'wide')}</div>`)
  if(fullChat())dialog.classList.add('maxChat')
  if($('#chatInterview'))$('#chatInterview').onchange=e=>{(view().interviews??={})[target.session]=e.target.checked;saveView()}
  if(enabled){
    const input=$('.chat textarea')
    input.value=drafts.get(draftKey)??(sim&&ag.id==='tests'?suggested:'')
    input.onkeydown=e=>{if(commands&&slashKey(e))return;if((e.ctrlKey||e.metaKey)&&e.key==='Enter')$('[data-act="do-message"]').click()}
    input.oninput=()=>{drafts.set(draftKey,input.value);if(commands)slashInput(input)}
    $('[data-act="suggest"]').onclick=()=>{
      if(!input.value.includes(suggested))input.value=(input.value.trim()+' '+suggested).trim().slice(0,2500)
      input.oninput()
      input.focus()
    }
    input.focus()
  }
  updateChat()
}
async function send(kind,button){
  const payload={...target,kind}
  if(kind==='message'){
    payload.text=$('.chat textarea').value.trim()
    closeSlash()
    payload.interview=!!$('#chatInterview')?.checked
    if(!payload.text)return $('textarea').focus()
    put('#delivery',tr('Warte auf Bestätigung …'))
  }
  const requestTarget=target
  requestTarget.sending=true
  const composer=$('.chat textarea')
  if(composer)composer.disabled=true
  dialog.querySelectorAll('button').forEach(b=>b.disabled=true)
  try{
    await api(sim?'/demo':'/act',payload)
    if(kind==='message'){
      drafts.delete(payload.session+'/'+payload.agent)
      if(!sim||payload.agent!=='tests'){
        if(sim)await refresh()
        if(dialog.open&&requestTarget===target&&$('#history')){
          composer.value=''
          put('#delivery',sim?tr('Simulation · Nachricht übergeben.'):payload.via&&payload.agent!=='main'?tr('Bitte an den Hauptagenten übergeben.'):tr('An Claude übergeben.'))
          await loadHistory()
          if($('#history'))$('#history').scrollTop=$('#history').scrollHeight
        }
        return
      }
    }
    dialog.close()
    notify((sim?'Simulation · ':'')+({message:tr('Nachricht übergeben'),stop:tr('Stopp angefordert'),allow:tr('Freigabe übermittelt'),deny:tr('Ablehnung übermittelt')}[kind]))
    await refresh()
  }catch(e){
    if(kind==='message'&&requestTarget===target&&$('#delivery'))put('#delivery',esc(e.message))
    else throw e
  }finally{
    requestTarget.sending=false
    if(requestTarget===target){
      if(composer){composer.disabled=false;composer.focus()}
      dialog.querySelectorAll('button').forEach(b=>b.disabled=false)
      updateChat()
    }
  }
}
async function handle(b){
  const {act,s,a}=b.dataset
  if(act?.startsWith('team'))return teamAction(b)
  if(act?.startsWith('advisor'))return advisorAction(b)
  if(act==='composeAnswers')return composeAnswers()
  if(['inbox','inboxFilter','readAll','readOne','replyChat','backInbox'].includes(act))return inboxAction(b)
  if(['stopOnly','hide','folderMenu','fold','rename','saveName','confirmExit','exit','projectStart','new','launch','paused','resume','attach','custom','quickChat','mainChat','expand','option','answer','terminal'].includes(act))return workspaceAction(b)
  if(['update','updateLater','updateSeen'].includes(act))return updateAction(act)
  if(act==='slash')return toggleSlash()
  if(act==='slashPick')return pickSlash(+b.dataset.i)
  if(act==='hidden')return restoreDialog()
  if(['restore','restoreAll','hideOne','hideProject'].includes(act)){
    const v=view()
    if(act==='restoreAll')v.hidden=[]
    else if(act==='restore')v.hidden.splice(+b.dataset.i,1)
    else{
      const item=data.sessions.find(x=>x.id===s)
      if(!item||hidden(item))return dialog.close()
      const project=act==='hideProject'
      if(data.sessions.some(x=>(project?x.cwd===item.cwd:x.id===item.id)&&(x.assistant&&x.assistant.phase!=='ended'||data.team?.active&&data.team.ids.includes(x.id)))){
        dialog.close()
        return notify(tr('Vor dem Ausblenden bitte den aktiven Assistenten beenden.'))
      }
      v.hidden.push({type:project?'project':'session',key:project?item.cwd.toLowerCase():s,label:project?tr('Projekt')+' · '+item.project:item.title})
    }
    dialog.close()
    filter=$('#search input').value=''
    saveView()
    if(!sim)await refresh()
    return
  }
  if(act==='preview'||act==='ignore'){
    const idea=ideas(current).find(i=>i.id===b.dataset.i)
    if(!idea)return
    if(act==='preview')return preview(idea)
    view().ignored=[...view().ignored.slice(-100),ideaKey(current,idea)]
    return saveView()
  }
  if(act==='spawn')return spawnAgent(b)
  if(act==='close')return dialog.close()
  if(act==='suggest')return

  if(act==='help')return help()
  if(act==='time'||act==='report'){
    const agent=current.agents.find(x=>x.id===focusId)
    if(act==='report'){
      const {text}=await api('/report',{session,agent:agent.id})
      return show(tr('Abschlussbericht'),'<h3>'+esc(title(agent))+'</h3><p>'+tr('Originaltext des Agenten')+' · '+time(agent.last)+'</p>'+markdown(text))
    }
    return show(tr('Laufzeit')+' · '+esc(title(agent)),timing(agent,true)+'<h4>'+tr('Längste abgeschlossene Aufrufe')+'</h4>'+agent.stats.longest.map(e=>actionRow(e,true)).join('')+'<h4>'+tr('Verlauf · letzte')+' '+agent.trail.length+' '+tr('Aktionen')+'</h4>'+agent.trail.slice().reverse().map(e=>actionRow(e,agent.state==='done')).join(''))
  }
  if(act==='lang'){
    // The reload keeps unsent chat drafts.
    try{localStorage.setItem(langKey,lang==='en'?'de':'en')}catch{}
    return reloadPage()
  }
  if(act==='copy'){await navigator.clipboard.writeText($('#cmd').textContent);b.innerHTML=I('check');return}
  if(act==='search'){$('#search').hidden=!$('#search').hidden;filter=$('#search input').value='';$('#search input').focus()}
  if(['agents','tokens','limits'].includes(act))return metricDialog(act)
  if(act==='sim'||act==='reset'){
    if(act==='sim')sim=!sim
    if(sim){demoRead={};sandbox={hidden:[],ignored:[]};await api('/demo',{kind:'reset'})}
    session=focusId=null;filter=$('#search input').value='';$('#search').hidden=true
    return refresh()
  }
  if(act==='session'){session=s;focusId='main'}
  if(act==='tree'||act==='list')flat=act==='list'
  if(act==='alerts')focusId=null
  if(act==='alert'||act==='agent'){
    dialog.close();if(s)session=s
    focusId=a
    const item=visible.find(x=>x.id===s),ag=item?.agents.find(x=>x.id===a)
    if(ag?.ask?.interview||ag?.state==='waiting'&&!ag.ask)return openChat(item,ag)
  }
  if(['stop','permission','message'].includes(act)){
    const ag=current.agents.find(x=>x.id===(act==='permission'&&dialog.open&&$('#history')?target.agent:focusId))
    if(!ag||act==='permission'&&!ag.ask)return notify(tr('Anfrage nicht mehr offen.'))
    target={session,agent:ag.id,turn:ag.turn,ask:ag.ask?.id,copy:!current.online,resume:ag.state==='done'}
    const who='<p>'+esc(current.title)+' · '+esc(title(ag))+'</p>'
    const prefix=sim?'Simulation · ':''
    if(act==='stop')return show(prefix+tr('Runde stoppen?'),who+'<p>'+tr('Bricht die aktuelle Runde ab. Bereits ausgeführte Änderungen bleiben erhalten.')+'</p><div class="buttons">'+btn('close',null,tr('Abbrechen'))+btn('do-stop','square',tr('Runde stoppen'),'danger')+'</div>')
    if(act==='permission')return show(prefix+tr('Freigabe')+' · '+esc(ag.ask.name),who+'<pre>'+esc(ag.ask.input)+'</pre><div class="buttons">'+btn('do-deny','x',tr('Ablehnen'),'danger')+btn('do-allow','check',tr('Einmal erlauben'),'primary')+'</div>')
    return chat(ag)
  }
  if(act.startsWith('do-'))return send(act.slice(3),b)
  render()
  if(['alerts','alert','agent'].includes(act)){$('#right').scrollTop=0;$('.right').scrollIntoView({block:'nearest'})}
  if(act==='session'){$('#map').scrollTop=0;$('.middle').scrollIntoView({block:'nearest'})}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b)handle(b).catch(e=>{dialog.close();notify(e.message)})})
$('#search input').oninput=e=>{filter=e.target.value;render()}
refresh()
setInterval(()=>{if(!document.hidden&&!sim)refresh()},1800)
// Keep native interviews reachable while the app tab is in the background.
// Regular permission prompts continue to require a visible dashboard.
const tabId=crypto.randomUUID()
function presence(background){
  const ids=background&&!sim?visible.map(s=>s.id):[]
  fetch('/presence',{method:'POST',headers:{'X-Supervisor':'1','Content-Type':'application/json'},body:JSON.stringify({tab:tabId,ids}),keepalive:true}).catch(()=>{})
}
setInterval(()=>{if(document.hidden&&!sim)presence(true)},25000)
window.addEventListener('pagehide',()=>presence(false))
window.addEventListener('storage',e=>{if(document.hidden&&e.key===prefKey)presence(true)})
document.addEventListener('visibilitychange',()=>{presence(document.hidden);if(!document.hidden)refresh()})
