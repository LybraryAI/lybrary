import {excluded,settings} from './settings.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {context,rank} from './discovery.mjs'

const hash=s=>createHash('sha256').update(s).digest('hex')
const cost=s=>Math.ceil(Buffer.byteLength(s)/4)
const roles=['approved','draft','retired']
const validKey=k=>typeof k==='string'&&/^[a-z0-9][a-z0-9-]{0,62}$/.test(k)
export function safe(base,file,optional=false){
 let p=base
 for(const part of file.split('/')){
  assert(/^[a-z0-9_][a-z0-9_.-]*$/i.test(part)&&!part.endsWith('.'),'Invalid path')
  p=path.join(p,part)
  const s=fs.lstatSync(p,{throwIfNoEntry:false})
  if(!s&&optional&&p===path.join(base,file))return p
  assert(s&&!s.isSymbolicLink()&&(s.isDirectory()||s.isFile()&&s.nlink===1),'Unsafe or missing path '+file)
 }
 return p
}
function read(p){
 assert(fs.statSync(p).isFile()&&fs.statSync(p).size<=1048576,'Expected a regular file up to 1 MiB')
 return fs.readFileSync(p,'utf8')
}
export function source(project,file){
 assert(typeof file==='string'&&!excluded(project,file)&&/^docs\/.+\.md$/i.test(file),'Use project docs/*.md')
 return read(safe(project,file))
}
export function inventory(project,folder='docs'){
 const result=[]
 for(const ent of fs.readdirSync(safe(project,folder),{withFileTypes:true})){
  if(!/^[a-z0-9_][a-z0-9_.-]*$/i.test(ent.name)||ent.isSymbolicLink())continue
  const file=folder+'/'+ent.name
  if(excluded(project,file))continue
  if(ent.isDirectory())result.push(...inventory(project,file))
  else if(ent.isFile()&&/\.md$/i.test(file))result.push(file)
 }
 return result.sort()
}
export function loadMap(p){
 if(!fs.existsSync(p))return []
 const items=JSON.parse(read(p))
 assert(Array.isArray(items)&&items.every(r=>validKey(r.key)&&roles.includes(r.role)&&typeof r.file==='string'&&/^[a-f0-9]{64}$/.test(r.sha256)),'Invalid source map')
 return items
}
function buildMap(project,p,args,dry){
 if(!args.length)return {candidates:inventory(project),hint:'Review files, then run map KEY:approved:docs/file.md ... to replace the source map.'}
 const seen=new Set()
 const items=args.map(arg=>{
  const [key,role,file,...tail]=arg.split(':')
  assert(!tail.length&&validKey(key)&&roles.includes(role)&&file&&!seen.has(file.toLowerCase()),'Expected unique KEY:approved|draft|retired:docs/file.md')
  seen.add(file.toLowerCase())
  return {key,role,file,sha256:hash(source(project,file))}
 })
 const encoded=JSON.stringify(items,null,2)+'\n'
 assert(Buffer.byteLength(encoded)<=1048576,'Source map too large')
 if(!dry){
  const tmp=p+'.'+process.pid+'.tmp'
  fs.writeFileSync(tmp,encoded,{flag:'wx'})
  fs.renameSync(tmp,p)
 }
 return {preview:dry,replaces:'sources.json',items}
}
function inspect(project,items){
 return items.map(r=>{
  try{
   const body=source(project,r.file)
   return {...r,body,state:hash(body)===r.sha256?'verified':'changed'}
  }catch{return {...r,state:'unavailable'}}
 })
}
function resolve(rows){
 const decisions=[]
 for(const key of new Set(rows.map(r=>r.key))){
  const group=rows.filter(r=>r.key===key)
  const approved=group.filter(r=>r.role==='approved')
  const status=!approved.length?'unapproved':approved.length>1?'conflict':approved[0].state
  decisions.push({key,status,sources:group.map(({file,role,state})=>({file,role,state}))})
 }
 return decisions
}
function checkpoint(root){
 const s=read(safe(root,'memory/handoff.md'))
 const body=s.split('<!-- lybrary:begin -->')[1].split('<!-- lybrary:end -->')[0].trim()
 return body==='Status: empty'?'':body
}
export function briefing(root,installed,cmd,args,limit,dry,track){
 const project=path.dirname(path.resolve(root))
 const p=safe(root,'sources.json',true)
 if(cmd==='map')return buildMap(project,p,args,dry)
 if(cmd==='stats'){
  assert(!args.length,'stats takes no arguments')
  const log=safe(root,'retrieval.jsonl',true)
  const records=fs.existsSync(log)?read(log).trim().split('\n').filter(Boolean).map(s=>JSON.parse(s)):[]
  return {calls:records.length,bytes:records.reduce((a,r)=>a+r.bytes,0),records}
 }
 const items=cmd==='resume'?[]:loadMap(p)
 if(cmd==='resolve'||cmd==='verify'){
  const selected=args.length?items.filter(r=>args.includes(r.key)):items
  assert(args.every(k=>selected.some(r=>r.key===k)),'Unknown source key')
  const rows=inspect(project,selected)
  return cmd==='resolve'?resolve(rows):rows.map(({file,key,state})=>({file,key,state}))
 }
 assert(Number.isSafeInteger(limit)&&limit>0,'Use a positive integer budget')
 assert(cmd!=='resume'||!args.length,'resume takes no arguments')
 const query=args.join(' ')
 const prefix=path.basename(path.resolve(root))+'/'
 const memory=settings(project).memory?checkpoint(root):''
 const candidates=memory?[{file:prefix+'memory/handoff.md',body:memory,kind:'checkpoint'}]:[]
 const warnings=[]
 if(cmd!=='resume'){
  const rows=inspect(project,items)
  const groups=resolve(rows)
  const priority=rank(groups.map(g=>({id:'source/'+g.key,description:rows.find(r=>r.key===g.key&&r.role==='approved'&&r.state==='verified')?.body||''})),query)
  const scores=new Map(priority.map(r=>[r.id.slice(7),r.score]))
  groups.sort((a,b)=>(scores.get(b.key)||0)-(scores.get(a.key)||0))
  for(const group of groups){
   if(group.status!=='verified'){warnings.push(group.key+' '+group.status);continue}
   const r=rows.find(x=>x.key===group.key&&x.role==='approved')
   candidates.push({file:r.file,body:r.body,key:r.key,kind:'verified',sha256:r.sha256})
  }
  if(query){
   const packages=context(root,installed,query,Number.MAX_SAFE_INTEGER).entries
   for(const {file,body} of packages)candidates.push({file:prefix+file,body,kind:'package'})
  }
 }
 let used=0,bytes=0
 const entries=[],skipped=[]
 // Reserve space for verified sources before admitting a possibly stale checkpoint.
 let room=limit
 for(const c of candidates)if(c.kind==='verified'&&cost(c.body)<=room)room-=cost(c.body)
 for(const {file,body,...origin} of candidates){
  const estimate=cost(body)
  if(used+estimate>limit||origin.kind==='checkpoint'&&estimate>room){skipped.push(file);continue}
  used+=estimate
  bytes+=Buffer.byteLength(body)
  entries.push({file,estimate,...origin,...cmd==='budget'?{}:{body}})
 }
 const result={used,budget:limit,bytes,skipped,warnings,entries}
 if(track&&!dry){
  const log=safe(root,'retrieval.jsonl',true)
  const line=JSON.stringify({time:new Date().toISOString(),cmd,bytes,used,skipped:skipped.length})+'\n'
  assert((fs.existsSync(log)?fs.statSync(log).size:0)+Buffer.byteLength(line)<=1048576,'Archive retrieval.jsonl before tracking more')
  fs.appendFileSync(log,line)
 }
 return result
}

