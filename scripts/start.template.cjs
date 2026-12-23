#!/usr/bin/env node
// Lybrary Core 1.1.1 • MIT. Generated offline by scripts/pack.mjs.
// The payload contains only the stock runtime. No downloads or project code execution.
'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {spawnSync}=require('node:child_process')
const {gunzipSync}=require('node:zlib')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
const flags=process.argv.slice(2)
const json=flags.includes('--json')
const help='Lybrary Core 1.1.1 • Node 22+\n'+
 'From your project: node lybrary-start.cjs\n'+
 'Try a disposable example: node lybrary-start.cjs demo\n'+
 'Preview: node lybrary-start.cjs [init] [PROJECT | --project PATH] [--target codex|claude|gemini|manual] --dry-run\n'+
 'Add --upgrade for older installations. Replace --dry-run with --apply to write.\n'+
 'After setup: node ./lybrary checkpoint --decision "..." --next "..." --apply, then node ./lybrary resume.\n'+
 'Optional: --decision "..." --next "..." for an empty checkpoint. Use --json for agents.'
function main(){
 assert(parseInt(process.versions.node)>=22,'Lybrary requires Node.js 22 or newer.')
 if(flags.includes('--help')||flags.includes('-h'))return console.log(json?JSON.stringify({help}):help)
 if(flags.includes('--version')||flags.includes('-v'))return console.log(json?'{"version":"1.1.1"}':'1.1.1')
 if(flags[0]==='init'||flags[0]==='start')flags.shift()
 const demo=flags[0]==='demo'
 if(demo)assert(flags.length===1||flags.length===2&&flags[1]==='--json','Use demo [--json].')
 const payload=Buffer.from('__STOCK__','base64')
 assert(createHash('sha256').update(payload).digest('hex')==='__SHA__','Damaged launcher. Get a fresh copy.')
 const files=JSON.parse(gunzipSync(payload,{maxOutputLength:8388608}))
 const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-start-'))
 try{
  const root=path.join(scratch,'lybrary')
  for(const [file,data] of Object.entries(files)){
   assert(file.split('/').every(part=>/^[a-z0-9_][a-z0-9._-]*$/i.test(part)),'Unexpected payload path')
   const output=path.join(root,file)
   fs.mkdirSync(path.dirname(output),{recursive:true})
   fs.writeFileSync(output,Buffer.from(data,'base64'),{flag:'wx',mode:file==='lybrary'?0o755:0o644})
  }
  if(!demo){
   const r=spawnSync(process.execPath,[root,'start',...flags],{stdio:'inherit'})
   if(r.error)throw r.error
   process.exitCode=r.status??1
   return
  }
  const project=path.join(scratch,'example')
  fs.mkdirSync(project)
  function run(src,...args){
   const r=spawnSync(process.execPath,[src,...args,'--json'],{cwd:project,encoding:'utf8'})
   assert.equal(r.status,0,r.stderr)
   return JSON.parse(r.stdout)
  }
  const first=run(root,'start',project,'--target','manual','--decision','Use Markdown so the guide works offline.','--next','Propose two titles for the guide.','--apply')
  const second=run(path.join(project,'lybrary'),'resume')
  assert.equal(second.entries[0].body,first.first)
  const report={demo:true,version:first.version,processes:2,checkpoint:second.entries[0].body}
  console.log(json?JSON.stringify(report):'1  Saved a handoff in a temporary project.\n2  A fresh CLI process read it back.\n\n'+report.checkpoint+'\n\nYour project was untouched. Run the launcher without demo to get started.')
 }finally{fs.rmSync(scratch,{recursive:true,force:true,maxRetries:3})}
}
try{main()}catch(e){console.error(json?JSON.stringify({error:e.message}):e.message);process.exitCode=1}
