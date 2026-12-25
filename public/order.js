// Active rows keep their position across tool calls. Completed rows use the last event.
function agentRows(agents,flat=false){
  const active=a=>a.state==='busy'||a.state==='waiting'||!!a.ask
  const time=a=>active(a)?a.since||a.last||0:a.last||a.since||0
  const sorted=agents.slice().sort((a,b)=>
    Number(b.id==='main')-Number(a.id==='main')||
    Number(active(b))-Number(active(a))||time(b)-time(a))
  if(flat)return sorted.map(agent=>({agent,depth:0}))

  // Insert the path to each agent in priority order, so an active grandchild
  // brings its entire branch forward. Missing parents and cycles stay visible.
  const byId=new Map(agents.map(a=>[a.id,a]))
  const children=new Map(),placed=new Set()
  for(let a of sorted){
    while(a&&!placed.has(a.id)){
      placed.add(a.id)
      const parent=a.id==='main'?null:byId.get(a.parent)
      if(!children.has(parent))children.set(parent,[])
      children.get(parent).push(a)
      a=parent
    }
  }
  const rows=[]
  function visit(agent,depth){
    if(!placed.delete(agent.id))return
    rows.push({agent,depth})
    for(const child of children.get(agent)||[])visit(child,depth+1)
  }
  for(const a of children.get(null)||[])visit(a,0)
  for(const a of sorted)visit(a,0)
  return rows
}
if(typeof module!=='undefined')module.exports={agentRows}
