// Befehle und Skills, die Claude per Schrägstrich anbietet.
// Eingebaute Befehle mit eigenem Terminalfenster oder Sessionwechsel bleiben dem Terminal vorbehalten.
const builtin=new Set(('compact context init code-review simplify security-review verify debug run batch loop schedule '+
  'deep-research design slides whiteboard dataviz claude-api plugin-authoring run-skill-generator workflow-authoring '+
  'ship steward doctor insights recap reload-skills').split(' '))
export function cleanCommands(list){
  if(!Array.isArray(list))return
  const seen=new Set()
  return list.slice(0,1500).flatMap(c=>{
    const name=c?.name
    if(typeof name!=='string'||!/^[^\s/<>]{1,120}$/.test(name)||seen.has(name))return []
    seen.add(name)
    const source=['builtin','plugin','user','mcp'].includes(c.source)?c.source:'user'
    return [{name,source,description:String(c.description||'').replace(/\s+/g,' ').trim().slice(0,400),
      ...(typeof c.plugin==='string'&&c.plugin?{plugin:c.plugin.slice(0,80)}:{}),
      ...(source==='builtin'&&!builtin.has(name)?{terminal:true}:{})}]
  })
}
export function commandOf(text,commands){
  const m=/^\/([^\s/]+)(?:\s+([\s\S]*))?$/.exec(String(text).trim())
  const info=m&&commands?.find(c=>c.name===m[1])
  return info?{...info,args:(m[2]||'').trim()}:null
}
export const commandLine=c=>'/'+c.name+(c.args?' '+c.args:'')
export const demoCommands=[
  {name:'superpowers:brainstorming',source:'plugin',plugin:'superpowers',description:'Explore an idea before building it.'},
  {name:'superpowers:systematic-debugging',source:'plugin',plugin:'superpowers',description:'Find the cause before fixing a bug.'},
  {name:'release-notes-draft',source:'user',description:'Draft release notes from recent commits.'},
  {name:'code-review',source:'builtin',description:'Review the current changes for bugs.'},
  {name:'compact',source:'builtin',description:'Free up context by summarizing the conversation.'}
]
// Claude speichert einen Befehl als Block aus <command-name> und <command-args>.
export function commandText(raw){
  const name=/<command-name>\s*(\/[^<\s]+)\s*<\/command-name>/.exec(raw)?.[1]
  if(!name||!/^\s*<command-/.test(raw))return
  const args=/<command-args>([\s\S]*?)<\/command-args>/.exec(raw)?.[1].trim()
  return args?name+' '+args:name
}
export function commandOutput(raw){
  const m=/^\s*<local-command-(?:stdout|stderr)>([\s\S]*?)<\/local-command-(?:stdout|stderr)>/.exec(raw)
  return m?.[1].replace(/\u001b\[[0-9;?]*[A-Za-z]/g,'').trim()||undefined
}
