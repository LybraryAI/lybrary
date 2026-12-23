import fs from 'node:fs'
import path from 'node:path'
import {createHash,randomUUID} from 'node:crypto'

// A collision costs a read. Only the current file can produce a passage.
function hashWord(s){
 let n=2166136261
 for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619)
 return n>>>0
}
function fingerprints(doc,words){
 const bits=new Set()
 for(const line of doc.lines){
  if(line.length>8000)continue
  for(const word of words(line.toLowerCase())){
   bits.add(hashWord(word))
   if(word.startsWith('--')){
    for(let p=word.indexOf('-',2);p>0;p=word.indexOf('-',p+1))bits.add(hashWord(word.slice(0,p)))
   }
  }
 }
 const buf=Buffer.alloc(bits.size*4)
 let i=0
 for(const n of bits){buf.writeUInt32LE(n,i);i+=4}
 return buf.toString('base64')
}
const checksum=s=>createHash('sha256').update(s).digest('hex')
const maxBytes=32*1024*1024
// Cache one parsed index only. Recheck its content checksum every time.
let cached
function load(file){
 const s=fs.lstatSync(file,{throwIfNoEntry:false})
 if(!s)return new Map()
 if(!s.isFile()||s.nlink!==1||s.isSymbolicLink())throw Error('Unsafe local index path')
 if(s.size>maxBytes)return new Map()
 const raw=fs.readFileSync(file,'utf8')
 const body=raw.slice(65)
 if(raw.slice(0,64)!==checksum(body))return new Map()
 if(cached?.body===body)return cached.map
 try{
  const map=new Map(JSON.parse(body))
  cached={body,map}
  return map
 }catch{return new Map()}
}
function save(file,entries){
 const data=JSON.stringify([...entries])
 if(Buffer.byteLength(data)+65>maxBytes)return false
 const temp=file+'.'+randomUUID()
 fs.writeFileSync(temp,checksum(data)+'\n'+data,{flag:'wx',mode:0o600})
 try{fs.renameSync(temp,file)}finally{fs.rmSync(temp,{force:true})}
 return true
}
export function indexed(base,paths,terms,words,read,accept,unreadable,refresh){
 const file=path.join(base,'lybrary','.lookup-v1')
 const stats={reused:0,indexed:0,opened:0,persisted:false}
 let previous=new Map(),writable=true
 try{
  const dir=fs.lstatSync(path.dirname(file))
  if(!dir.isDirectory()||dir.isSymbolicLink())throw Error()
  const old=load(file)
  if(!refresh)previous=old
 }catch{writable=false}
 const next=new Map()
 const keys=new Set(terms.map(hashWord))
 for(const name of paths){
  let doc
  try{
   const s=fs.lstatSync(path.join(base,name),{bigint:true})
   if(!s.isFile()||s.nlink!==1n||s.size>1048576n)throw Error()
   const stamp=[s.dev,s.ino,s.size,s.mtimeNs,s.ctimeNs].join('/')
   const row=previous.get(name)
   if(row?.[0]===stamp&&typeof row[1]==='string'){
    const buf=row.buffer??=Buffer.from(row[1],'base64')
    stats.reused++
    next.set(name,row)
    let found=false
    for(let i=0;i+4<=buf.length;i+=4)if(keys.has(buf.readUInt32LE(i))){found=true;break}
    if(!found)continue
    doc=read(base,name)
   }else{
    doc=read(base,name)
    next.set(name,[stamp,fingerprints(doc,words)])
    stats.indexed++
   }
   stats.opened++
  }catch{next.delete(name);unreadable.push(name);continue}
  accept(doc,name)
 }
 if(writable){
  try{stats.persisted=!refresh&&!stats.indexed&&next.size===previous.size&&fs.existsSync(file)||save(file,next)}
  catch{stats.persisted=false}
 }
 return stats
}
