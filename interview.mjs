// An ordered list in a report is not, on its own, a set of alternatives.
const questionLead=/^(?:shall|should|may|can|could|would|do you|which|what|soll(?:en|test|t)?|darf|dürfen|kann|können|möchtest|willst|welche\w*|was|wie)\b/i
const choose=/\b(?:wähl\w*|waehl\w*|entscheide\w*|bevorzug\w*|möchtest|moechtest|willst|soll(?:en)?|weiter|choose|pick|select|prefer|would you|do you want|should|shall|which|continue)\b/i
const request=/^(?:bitte |please )?(?:wähle|waehle|entscheide dich|choose|pick|select)\b/i
const heading=/^(?:antwortoptionen|auswahl|optionen|options|choices)\s*:$/i
const marker=/^(?:[-•]\s*)?\(?([A-Z]|\d+)[.):\-]\s+(.+)$/

export function parseInterview(text){
  if(!text)return null
  let fence=false
  const lines=text.split(/\r?\n/).map(raw=>{
    const line=raw.trim()
    if(/^(?:\x60{3}|~~~)/.test(line)){fence=!fence;return '#'}
    if(fence||line.startsWith('>'))return '#'
    return line.replace(/\*\*|__|\x60/g,'').replace(/^\s*#+\s*/,'').trim()
  }).filter(Boolean)
  const groups=[]
  for(let i=0;i<lines.length;){
    const start=i, items=[]
    while(i<lines.length){
      const match=marker.exec(lines[i])
      if(!match)break
      items.push({key:match[1],text:match[2]})
      i++
    }
    if(!items.length){i++;continue}
    const first=items[0].key
    if(!['A','1'].includes(first)||items.length<2||items.length>6||
       items.some((x,j)=>x.key!==String.fromCharCode(first.charCodeAt(0)+j)||x.text.length>480))continue
    if(items.every(x=>questionLead.test(x.text)&&x.text.includes('?'))){
      const questions=items.map(x=>{
        const split=x.text.indexOf('?')+1
        return {key:x.key,question:x.text.slice(0,split),note:x.text.slice(split).trim()}
      })
      groups.push({kind:'questions',items:questions})
      continue
    }
    if(items.some(x=>x.text.includes('?')||x.text.length>240))continue
    const lead=lines[start-1]||''
    const header=heading.test(lead)||request.test(lead)
    const prompt=header&&lines[start-2]?.endsWith('?')?lines[start-2]:lead
    const question=prompt.endsWith('?')&&prompt.split('?').length===2
    const explicit=header||choose.test(prompt)||/\b(?:option|variante|alternative|auswahl|choice|version|farbe|modell)\b/i.test(prompt)
    if(!request.test(lead)&&!(question&&(explicit||first==='A'&&/^welche\w*\b/i.test(prompt))))continue
    if(first==='1'&&!header&&!/\b(?:welche\w*|which|option|variante|alternative|choose|pick|select|bevorzug\w*|wähl\w*|möchtest|prefer)\b/i.test(prompt))continue
    if(/^(?:was wurde|was ist passiert|was habe|welche (?:fehler|tests|probleme|schritte|änderungen)|what (?:changed|happened|did)|which (?:tests|bugs|steps|changes))\b/i.test(prompt))continue
    groups.push({kind:'choice',prompt,items})
  }
  return groups.length===1?groups[0]:null
}
