// Macht aus Claudes Text gegliedertes, farbiges HTML. Alles wird zuerst maskiert, Links nur mit http(s).
const mdEsc=v=>String(v??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
const mdInline=/(`+)([^`]|[^`][^\n]*?[^`])\1(?!`)|\[([^[\]\n]{1,300})\]\(([^()\s]{1,2000}(?:\([^()\s]{0,200}\)[^()\s]{0,500})?)\)|\*\*([^\n]+?)\*\*(?!\*)|~~([^\n]+?)~~|(?<![\p{L}\p{N}*])\*([^\s*](?:[^*\n]*[^\s*])?)\*(?![\p{L}\p{N}*])|(https?:\/\/[^\s<>"'`)\]]*[^\s<>"'`)\].,;:!?])/gu
function inlineMarkdown(text){
  let out='',at=0
  for(const m of text.matchAll(mdInline)){
    out+=mdEsc(text.slice(at,m.index))
    at=m.index+m[0].length
    const [,,code,label,href,bold,gone,soft,url]=m
    if(code!==undefined)out+='<code>'+mdEsc(code)+'</code>'
    else if(label!==undefined)out+=/^https?:\/\//i.test(href)?mdLink(href,inlineMarkdown(label)):'<span class="file" title="'+mdEsc(href)+'">'+inlineMarkdown(label)+'</span>'
    else if(bold!==undefined)out+='<strong>'+inlineMarkdown(bold)+'</strong>'
    else if(gone!==undefined)out+='<s>'+inlineMarkdown(gone)+'</s>'
    else if(soft!==undefined)out+='<em>'+inlineMarkdown(soft)+'</em>'
    else out+=mdLink(url,mdEsc(url))
  }
  return out+mdEsc(text.slice(at))
}
const mdLink=(href,label)=>'<a href="'+mdEsc(href)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">'+label+'</a>'
// Farbe nur bei klaren Signalen am Anfang: Symbol oder beschriftetes Stichwort wie „Achtung:“.
const mdTones=[
  ['good',/^(?:✅|✔|✓|🟢)/u,/^(?:fertig|erledigt|erfolg\w*|bestanden|behoben|fehler behoben|geschafft|done|success\w*|passed|fixed|completed?)(?!\p{L})/iu],
  ['bad',/^(?:❌|✗|✘|🔴|⛔)/u,/^(?:fehler|fehlgeschlagen|blocker|blockiert|gefahr|error|failed|failure|blocked|danger)(?!\p{L})/iu],
  ['warn',/^(?:⚠|🟡|🟠)/u,/^(?:achtung|warnung|vorsicht|wichtig|einschränkung|nicht getestet|noch offen|offen|still open|warning|caution|important|not tested|untested|limitation|open)(?!\p{L})/iu],
  ['note',/^(?:💡|ℹ|👉)/u,/^(?:hinweis|tipp|empfehlung|nächster schritt|nächste schritte|note|tip|recommendation|recommended|next steps?)(?!\p{L})/iu]
]
function toneOf(text){
  const plain=text.trim().replace(/^\*\*/,'')
  const labelled=/^[^:*\n.?!]{2,45}(?::|\*\*)/.test(plain)
  const found=mdTones.find(([,icon,word])=>icon.test(plain)||labelled&&word.test(plain))
  return found?found[0]:/\?\**$/.test(text.trim())?'ask':''
}
const mdWords=new Set('async await break case catch class const continue def default delete do elif else end export extends finally fn for from func function if import in interface let match new null None nil of pass pub raise return self static struct switch then this throw true false True False try type undefined use var void while with yield echo cd npm git node sudo'.split(' '))
function codeMarkdown(code,lang){
  if(/^(?:diff|patch)$/.test(lang))return code.split('\n').map(l=>{
    const kind=/^(?:\+\+\+|---|@@)/.test(l)?'com':l[0]==='+'?'add':l[0]==='-'?'del':''
    return kind?'<span class="'+kind+'">'+mdEsc(l)+'</span>':mdEsc(l)
  }).join('\n')
  if(/^(?:text|txt|plain|log|output)$/.test(lang))return mdEsc(code)
  let out='',at=0
  for(const m of code.matchAll(/(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?<![:\w])\/\/[^\n]*|(?<=^|\s)#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(?<![\w.-])(\d+(?:\.\d+)?)(?![\w.])|(?<![\w$.-])([A-Za-z_]+)(?![\w-])/gm)){
    const kind=m[1]?'com':m[2]?'str':m[3]?'num':mdWords.has(m[4])?'key':''
    if(!kind)continue
    out+=mdEsc(code.slice(at,m.index))+'<span class="'+kind+'">'+mdEsc(m[0])+'</span>'
    at=m.index+m[0].length
  }
  return out+mdEsc(code.slice(at))
}
const mdItem=/^(\s*)([-*+•]|\d{1,3}[.)])\s+(.*)$/
const mdRow=line=>line.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(c=>c.trim().replaceAll('\\|','|'))
// „A) Option“ bekommt eine farbige Kennung.
const mdLine=line=>{
  const m=/^\s*(\*\*)?([A-F])\)\s*(.*)$/.exec(line)
  return m?'<b class="optionKey">'+m[2]+'</b> '+inlineMarkdown((m[1]||'')+m[3]):inlineMarkdown(line)
}
function renderMarkdown(text){
  const lines=String(text??'').replace(/\r\n?/g,'\n').split('\n'),out=[]
  const special=(l,next)=>!l.trim()||/^\s*(?:```|~~~)/.test(l)||/^\s{0,3}(?:#{1,6}\s|>)/.test(l)||mdItem.test(l)||/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(l)||table(l,next)
  const table=(l,next)=>l.includes('|')&&!!next&&next.includes('-')&&next.includes('|')&&/^[\s|:-]+$/.test(next)
  for(let i=0;i<lines.length;){
    const line=lines[i],fence=/^(\s*)(`{3,}|~{3,})\s*([\w+#.-]*)/.exec(line)
    if(!line.trim()){i++;continue}
    if(fence){
      const body=[]
      for(i++;i<lines.length&&!lines[i].trim().startsWith(fence[2]);i++)body.push(lines[i].startsWith(fence[1])?lines[i].slice(fence[1].length):lines[i])
      i++
      out.push('<pre>'+(fence[3]?'<small>'+mdEsc(fence[3])+'</small>':'')+'<code>'+codeMarkdown(body.join('\n'),fence[3].toLowerCase())+'</code></pre>')
      continue
    }
    const heading=/^\s{0,3}(#{1,6})\s+(.*?)\s*#*$/.exec(line)
    if(heading){out.push('<h5 class="h'+Math.min(heading[1].length,3)+'">'+inlineMarkdown(heading[2])+'</h5>');i++;continue}
    if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)){out.push('<hr>');i++;continue}
    if(table(line,lines[i+1])){
      const head=mdRow(line),rows=[]
      for(i+=2;i<lines.length&&lines[i].includes('|')&&lines[i].trim();i++)rows.push(mdRow(lines[i]))
      out.push('<div class="tableBox"><table><thead><tr>'+head.map(c=>'<th>'+inlineMarkdown(c)+'</th>').join('')+'</tr></thead><tbody>'+
        rows.map(r=>'<tr>'+head.map((_,n)=>'<td>'+inlineMarkdown(r[n]||'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>')
      continue
    }
    if(/^\s{0,3}>/.test(line)){
      const body=[]
      for(;i<lines.length&&/^\s{0,3}>/.test(lines[i]);i++)body.push(lines[i].replace(/^\s{0,3}>\s?/,''))
      out.push('<blockquote>'+body.map(mdLine).join('<br>')+'</blockquote>')
      continue
    }
    const item=mdItem.exec(line)
    if(item){
      const body=[item[3]],depth=Math.min(4,Math.floor(item[1].replace(/\t/g,'    ').length/2))
      for(i++;i<lines.length&&/^\s/.test(lines[i])&&!special(lines[i],lines[i+1]);i++)body.push(lines[i].trim())
      const task=/^\[([ xX])\]\s+/.exec(body[0])
      if(task)body[0]=body[0].slice(task[0].length)
      const tone=toneOf(body[0])
      out.push('<div class="item d'+depth+(tone&&tone!=='ask'?' '+tone:'')+'"><i>'+(task?(task[1]===' '?'☐':'☑'):/\d/.test(item[2])?mdEsc(item[2]):'•')+'</i><span>'+body.map(mdLine).join('<br>')+'</span></div>')
      continue
    }
    const body=[line]
    for(i++;i<lines.length&&!special(lines[i],lines[i+1]);i++)body.push(lines[i])
    const tone=toneOf(body.join('\n'))
    out.push('<p'+(tone?' class="'+tone+'"':'')+'>'+body.map(mdLine).join('<br>')+'</p>')
  }
  return out.join('')
}
const mdCache=new Map()
function markdown(text){
  let html=mdCache.get(text)
  if(html===undefined){
    html='<div class="md">'+renderMarkdown(text)+'</div>'
    if(mdCache.size>300)mdCache.clear()
    mdCache.set(text,html)
  }
  return html
}
if(typeof module!=='undefined')module.exports={markdown,toneOf}
