import {focus} from './focus.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {safe,source,inventory} from './brief.mjs'
import {createHash} from 'node:crypto'

const digest=s=>createHash('sha256').update(s).digest('hex')
export function tokens(text){
 const py=spawnSync(process.platform==='win32'?'python':'python3',['-I',path.resolve(import.meta.dirname,'tokens.py')],{input:text,encoding:'utf8',timeout:30000})
 assert(py.status===0&&/^\d+$/.test(py.stdout.trim()),'Missing local tokenizer. See docs/indexing.md for Python, tiktoken and cached o200k_base requirements.')
 return Number(py.stdout)
}
const words=s=>new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[])
export function project(root,cmd,args,dry,json,limit,exact,focused=false){
 const base=path.dirname(path.resolve(root))
 const cache=safe(root,'project-index.json',true)
 if(cmd==='tokens'){
  assert(!args.length,'Pipe text to tokens')
  const input=fs.readFileSync(0,'utf8')
  return {encoding:'o200k_base',tokens:tokens(input),bytes:Buffer.byteLength(input)}
 }
 assert(Number.isSafeInteger(limit)&&limit>0,'Expected a positive integer budget')
 assert(cmd==='scan'?!args.length:args.length,'Use scan or lookup WORDS')
 const files=inventory(base)
 let previous=new Map(),invalidCache=false
 if(fs.existsSync(cache)){
  try{
   const before=JSON.parse(fs.readFileSync(cache,'utf8'))
   assert(before.version===1&&Array.isArray(before.files))
   for(const r of before.files){
    assert(typeof r.file==='string'&&typeof r.sha256==='string'&&Array.isArray(r.terms)&&r.terms.every(w=>typeof w==='string'))
    previous.set(r.file,r)
   }
  }catch(e){
   if(e.code&&e.code!=='ERR_ASSERTION')throw e
   previous.clear()
   invalidCache=true
  }
 }
 const entries=[],matches=[],skipped=[]
 const query=words(args.join(' '))
 let changed=0
 for(const file of files){
  let body
  try{body=source(base,file)}catch{skipped.push(file);continue}
  const sha256=digest(body)
  const old=previous.get(file)
  const same=old?.sha256===sha256
  if(!same)changed++
  const terms=same?old.terms:[...words(file+' '+body)]
  entries.push({file,sha256,terms})
  if(cmd==='scan')continue
  if(focused){
   matches.push({file,body:body.trim(),hits:terms.filter(w=>query.has(w))})
   continue
  }
  const score=terms.reduce((n,w)=>n+Number(query.has(w)),0)
  if(score)matches.push({file,body:body.trim(),score})
 }
 if(cmd==='scan'){
  if(!dry){
   const tmp=cache+'.'+process.pid+'.tmp'
   fs.writeFileSync(tmp,JSON.stringify({version:1,files:entries}),{flag:'wx',mode:0o600})
   fs.renameSync(tmp,cache)
  }
  return {preview:dry,invalidCache,indexed:entries.length,changed,removed:[...previous.keys()].filter(f=>!files.includes(f)).length,skipped}
 }
 if(focused){
  const {data,text}=focus(matches,query,limit,skipped)
  if(exact)data.bodyTokens=data.results.length?tokens(data.results.map(r=>r.body).join('\n')):0
  return json?data:text+(exact?'\nBody tokens (o200k_base): '+data.bodyTokens:'')
 }
 matches.sort((a,b)=>b.score-a.score||a.file.localeCompare(b.file,'en'))
 const results=[]
 let used=0
 for(const {file,body} of matches){
  if(results.length>=20)break
  const size=Math.ceil(Buffer.byteLength(body)/4)
  if(used+size>limit)continue
  used+=size
  results.push({file,body})
 }
 const text=['Unreviewed matches. Check authority before use.',...results.map(r=>r.file+' '+r.body),'Returned '+results.length+'/'+matches.length+' | unreadable '+skipped.length].join('\n')
 const result={reviewed:false,estimated:used,matches:matches.length,skipped,results}
 if(exact)result.bodyTokens=results.length?tokens(results.map(r=>r.body).join('\n')):0
 return json?result:text+(exact?'\nBody tokens (o200k_base): '+result.bodyTokens:'')
}
