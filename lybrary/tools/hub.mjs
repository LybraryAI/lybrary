import {settings} from './settings.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {prepare} from './publish.mjs'
import {validate} from './validate.mjs'

const help='hub search [TEXT] | hub check | hub install OWNER/NAME | hub update OWNER/NAME [--apply] [--dir LOCAL_FOLDER]'
const slug=/^[a-z0-9]+(-[a-z0-9]+)*$/
const hash=b=>createHash('sha256').update(b).digest('hex')
export async function load(dir,file,max){
 if(dir){
  assert(!/^(?:[\\/]{2}|[a-z]+:\/\/)/i.test(dir),'Use a local directory')
  const target=path.join(dir,file),s=fs.lstatSync(target)
  assert(s.isFile()&&s.size<=max,'Invalid catalog file')
  return fs.readFileSync(target)
 }
 const res=await fetch('https://lybrary.ai/catalog/'+file,{redirect:'error',signal:AbortSignal.timeout(10000)})
 assert(res.ok,'Catalog returned '+res.status)
 const chunks=[]
 let length=0
 for await(const b of res.body){
  length+=b.length
  assert(length<=max,'Catalog file too large')
  chunks.push(b)
 }
 return Buffer.concat(chunks)
}
// Accept only Lybrary's stored ZIP profile. Check paths before writing, then
// re-publish in isolation and compare the entire archive and manifest.
export function unpack(buf,r,tmp){
 assert(buf.length===r.bytes&&hash(buf)===r.sha256,'Archive size or checksum mismatch')
 const name=r.id.split('/')[1],dir=path.join(tmp,name)
 fs.mkdirSync(dir)
 let offset=0
 for(const f of r.files){
  assert(typeof f==='string'&&f.split('/').every(n=>/^[a-z0-9_][a-z0-9_.-]*$/i.test(n)&&!n.endsWith('.')&&!/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(n)),'Invalid file path')
  assert(buf.readUInt32LE(offset)===0x04034b50&&buf.readUInt16LE(offset+8)===0,'Unsupported ZIP')
  const end=offset+30+buf.readUInt16LE(offset+26)
  assert(buf.subarray(offset+30,end).toString()===name+'/'+f,'Archive entry mismatch')
  const next=end+buf.readUInt32LE(offset+18)
  assert(next<=buf.length,'Truncated ZIP')
  const dest=path.join(dir,f)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,buf.subarray(end,next),{flag:'wx'})
  offset=next
 }
 const rebuilt=prepare(dir)
 assert.deepEqual(rebuilt.record,r,'Package metadata mismatch')
 assert(rebuilt.zip.equals(buf),'Unexpected archive data')
 return dir
}
export async function hub(args,root,newer){
 const online=args.at(-1)==='--online'
 if(online)args.pop()
 assert(!online||settings(path.dirname(path.resolve(root))).allowOnline,'Online disabled by project config')
 const opt=args.indexOf('--dir')
 assert(!online||opt===-1,help)
 if(opt!==-1)assert(opt===args.length-2&&args.at(-1)&&!args.at(-1).startsWith('--'),help)
 const dir=opt===-1?(online?null:path.join(root,'catalog')):args.splice(opt,2)[1]
 const [op,id,flag]=args
 const change=['install','update'].includes(op)
 assert(change?args.length>=2&&args.length<=3&&(!flag||flag==='--apply'):op==='search'?args.length<=2:op==='check'&&args.length===1,help)
 const catalog=JSON.parse((await load(dir,'catalog.json',2097152)).toString('utf8'))
 assert(catalog.schemaVersion===1&&Array.isArray(catalog.packages),'Invalid catalog')
 const seen=new Set()
 const installed=[...validate(root,true).values()]
 for(const r of catalog.packages){
  const parts=r.id.split('/')
  assert(parts.length===2&&parts.every(s=>slug.test(s))&&!seen.has(r.id),'Invalid or duplicate ID')
  seen.add(r.id)
  assert(/^\d+\.\d+\.\d+$/.test(r.version)&&r.filename===parts.join('--')+'-'+r.version+'.zip','Invalid archive name')
  assert(Array.isArray(r.files)&&r.files.length&&typeof r.description==='string'&&!/[\x00-\x1f]/.test(r.description),'Bad metadata')
 }
 const matches=catalog.packages.filter(r=>change?r.id===id:op==='search'?(r.id+' '+r.description+' '+r.type).toLowerCase().includes((id||'').toLowerCase()):installed.some(i=>i.id===r.id))
 if(change)assert(matches.length===1,'Missing package. Use the full publisher/name ID.')
 if(!matches.length)console.log('No matching packages.')
 for(const r of matches){
  const old=installed.find(i=>i.id===r.id)
  const upgrade=old&&old.version!=='local'&&newer(r.version,old.version)
  const status=!old?'available':upgrade?'update from '+old.version:old.version===r.version?'installed':'local version '+old.version
  console.log(r.id+'@'+r.version+' ['+status+'] '+r.description)
  if(!change)continue
  assert(op==='install'?!old:upgrade,op==='install'?'Already installed':'No newer version')
  const data=await load(dir,r.filename,20*1024*1024)
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-hub-'))
  try{
   const source=unpack(data,r,tmp)
   console.log('Verified',r.sha256,'\n'+r.files.join(', '))
   execFileSync(process.execPath,[path.join(root,'tools','lybrary.mjs'),op,source,...(flag?[flag]:[])],{stdio:'inherit'})
   if(flag&&op==='install')console.log('Inactive. Review files, then run node tools/lybrary.mjs enable '+path.basename(source)+' --apply')
  }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 }
}
