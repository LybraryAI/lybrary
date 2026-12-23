// Local publishing only. ZIP32, stored entries, fixed DOS date, no dependencies.
import fs from 'node:fs'
import path from 'node:path'
import {crc32} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {inspect} from './validate.mjs'

function u16(n){const b=Buffer.alloc(2);b.writeUInt16LE(n);return b}
function u32(n){const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
function archive(entries){
 const local=[],central=[]
 let offset=0
 for(const [key,bytes] of entries){
  const name=Buffer.from(key)
  const header=Buffer.concat([u16(20),u16(0x800),u16(0),u16(0),u16(33),u32(crc32(bytes)),
    u32(bytes.length),u32(bytes.length),u16(name.length),u16(0)])
  local.push(u32(0x04034b50),header,name,bytes)
  central.push(u32(0x02014b50),u16(20),header,Buffer.alloc(10),u32(offset),name)
  offset+=30+name.length+bytes.length
 }
 const table=Buffer.concat(central)
 return Buffer.concat([...local,table,u32(0x06054b50),u32(0),u16(entries.length),u16(entries.length),u32(table.length),u32(offset),u16(0)])
}

export function prepare(dir){
 const stat=fs.lstatSync(dir)
 assert(stat.isDirectory()&&!stat.isSymbolicLink(),'Expected a local package folder')
 const {id,type,entry,version}=inspect(dir)
 assert(version!=='local','Create a manifest and license before publishing')
 const [owner,name]=id.split('/')
 const m=JSON.parse(fs.readFileSync(path.join(dir,'lybrary.json'),'utf8').replace(/^\uFEFF/,''))
 const publisher=m.publisher??owner
 assert(publisher!=='Your name'&&m.description!=='Describe the task.','Complete the draft metadata')
 for(const field of [publisher,m.description,m.license])assert(typeof field==='string'&&field.trim()&&!/[\r\n|]/.test(field),'Use single-line metadata without pipes')
 assert(!/^(none|unknown|tbd)$/i.test(m.license.trim()),'Specify license terms')
 assert(owner.length<=64&&version.length<48,'Publisher ID or version too long')
 const files=['lybrary.json',...m.files].sort()
 assert(new Set(files.map(f=>f.toLowerCase())).size===files.length,'Case collision')
 let size=0
 const entries=files.map(f=>{
  assert(!/(^|\/)(memory|intake|drafts|workspace|secrets?|con|prn|aux|nul|com[0-9]|lpt[0-9])([./]|$)/i.test(f),'Private or reserved path '+f)
  const p=path.join(dir,f),s=fs.lstatSync(p)
  size+=s.size
  assert(s.isFile()&&s.nlink===1&&size<=16*1024*1024,'Regular unlinked files only, maximum 16 MiB')
  const bytes=fs.readFileSync(p)
  const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
  assert(!text.includes('Replace these instructions.')&&!text.includes('\0')&&text.trim(),'Empty or binary file '+f)
  for(const match of text.matchAll(/\]\(([^)\s]+)\)/g)){
   const ref=match[1].split(/[?#]/)[0]
   if(!ref||/^(https?:\/\/|mailto:)/i.test(ref))continue
   const rel=decodeURIComponent(ref)
   assert(!/^(\/|[a-z]+:)/i.test(rel)&&!rel.includes('\\')&&files.includes(path.posix.join(path.posix.dirname(f),rel)),'Unresolved local link '+ref)
  }
  return [name+'/'+f,bytes]
 })
 const zip=archive(entries)
 const filename=owner+'--'+name+'-'+version+'.zip'
 const record={id,publisher,version,type,description:m.description,license:m.license,entry,files,filename,bytes:zip.length,sha256:createHash('sha256').update(zip).digest('hex')}
 for(const key of ['keywords','use_when','avoid_when','compatible_with'])if(Object.hasOwn(m,key))record[key]=m[key]
 return {record,zip}
}
export function publish(args){
 const pos=args.indexOf('--out')
 assert(pos===-1||pos===args.length-2,'Put --out NEW_FOLDER last')
 const dirs=(pos<0?args:args.slice(0,pos))
 assert(dirs.length&&dirs.every(d=>!d.startsWith('-')),'publish DIR [DIR ...] [--out NEW_FOLDER]')
 const list=dirs.map(d=>prepare(path.resolve(d))).sort((a,b)=>a.record.id.localeCompare(b.record.id,'en'))
 const ids=new Set(),names=new Set()
 for(const {record:r} of list){
  assert(!ids.has(r.id)&&!names.has(r.filename),'Duplicate package or archive name')
  ids.add(r.id);names.add(r.filename)
  console.log(r.id+'@'+r.version+' · '+r.license+' · '+r.bytes+' bytes\n  '+r.files.join(', '))
 }
 if(pos<0)return console.log('Preview only. No files written.')
 const out=path.resolve(args.at(-1))
 const parent=fs.realpathSync(path.dirname(out))
 for(const d of dirs){
  const rel=path.relative(fs.realpathSync(d),parent)
  assert(path.isAbsolute(rel)||rel==='..'||rel.startsWith('..'+path.sep),'Export outside package folders')
 }
 assert(!fs.existsSync(out),'Choose a new output directory')
 const temp=fs.mkdtempSync(path.join(parent,'.release-'))
 try{
  for(const {record,zip} of list)fs.writeFileSync(path.join(temp,record.filename),zip,{flag:'wx'})
  fs.writeFileSync(path.join(temp,'catalog.json'),JSON.stringify({schemaVersion:1,packages:list.map(x=>x.record)},null,2)+'\n')
  fs.renameSync(temp,out)
 }finally{if(fs.existsSync(temp))fs.rmSync(temp,{recursive:true,force:true})}
 console.log('Local release:',out)
}
