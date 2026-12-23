import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash,randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
import {safe,loadMap} from './brief.mjs'
import {validate,inspect} from './validate.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const [cmd='help',arg,...rest]=process.argv.slice(2)
const join=path.join, read=p=>fs.readFileSync(p,'utf8')
const state=['packages','index.md','versions.json']
const history=join(root,'.history')
const usage='hub search [TEXT] | hub check | hub install or update OWNER/NAME [--apply] [--dir FOLDER] | create DIR | publish DIR ... [--out NEW_FOLDER] | list | search TERM | validate | install DIR | update DIR | enable NAME | disable NAME | index | rollback   (append --apply to commit)'
const sha=data=>createHash('sha256').update(data).digest('hex')
function digest(p){
 const s=fs.lstatSync(p)
 assert(!s.isSymbolicLink(),'Links unsupported')
 if(s.isDirectory())return sha(JSON.stringify(fs.readdirSync(p).sort().map(n=>[n,digest(join(p,n))])))
 assert(s.isFile()&&s.nlink===1,'Expected a regular file')
 return sha(fs.readFileSync(p))
}
function versions(dir){
 return Object.fromEntries(fs.readdirSync(join(dir,'packages')).sort().map(n=>{
 const p=join(dir,'packages',n)
 const {id,version}=inspect(p)
 return [n,{id,version,sha256:digest(p)}]
 }))
}

function snapshot(d){return sha(JSON.stringify(state.map(n=>digest(join(d,n)))))}
const newer=(a,b)=>a.split('.').map((v,i)=>BigInt(v)-BigInt(b.split('.')[i])).find(x=>x!==0n)>0n
function catalog(dir){
 const result=validate(dir,true,root)
 const lines=read(join(dir,'index.md')).split(/\r?\n/)
 return Array.from(result,([p,m])=>{
 const name=p.split('/')[1]
 const folder=join(dir,'packages',name)
 const mf=join(folder,'lybrary.json')
 const desc=fs.existsSync(mf)?JSON.parse(read(mf).replace(/^\uFEFF/,'')).description:
 read(join(dir,p)).match(/^description:\s*(.+)$/m)[1]
 const at=lines.findIndex(l=>l.startsWith('|')&&l.split('|')[3]?.trim()==='active'&&l.includes(']('+p+')'))
 return {...m,name,p,desc,at}
 })
}
const pending=join(root,'.pending')
function historySafe(){
 const s=fs.lstatSync(history,{throwIfNoEntry:false})
 if(s)assert(s.isDirectory()&&!s.isSymbolicLink(),'Invalid history')
}
function commit(stage,before){
 historySafe()
 const journal=join(stage,'journal')
 fs.mkdirSync(journal)
 const expected={}
 for(const n of state){
  fs.cpSync(join(root,n),join(journal,n),{recursive:true})
  expected[n]=digest(join(stage,n))
 }
 assert(snapshot(journal)===before,'Library changed during preview')
 const after=snapshot(stage)
 fs.writeFileSync(join(journal,'receipt.json'),JSON.stringify({before,after,expected,pid:process.pid}))
 // The nonempty directory is both the exclusive writer lock and a complete undo record.
 assert(!fs.lstatSync(pending,{throwIfNoEntry:false}),'Pending transaction. Run recover.')
 fs.renameSync(journal,pending)
 try{
  assert.equal(snapshot(root),before,'Library changed during preview')
  for(const n of state){
   fs.renameSync(join(root,n),join(pending,'displaced-'+n))
   assert.equal(digest(join(pending,'displaced-'+n)),digest(join(pending,n)),'Concurrent edit')
   fs.renameSync(join(stage,n),join(root,n))
  }
  validate(root,true)
  assert.equal(snapshot(root),after,'Concurrent edit')
  const archive=join(history,Date.now()+'-'+randomUUID().replaceAll('-',''))
  fs.renameSync(pending,archive)
  console.log('Applied. Local backup:',archive)
 }catch(e){throw Error(e.message+'. Inspect with node lybrary recover')}
}
function recover(){
 assert(!rest.length&&(!arg||arg==='--apply'),'recover [--apply]')
 historySafe()
 const stat=fs.lstatSync(pending,{throwIfNoEntry:false})
 if(!stat)return console.log('No interrupted transaction.')
 assert(stat.isDirectory()&&!stat.isSymbolicLink(),'Invalid recovery directory')
 const file=join(pending,'receipt.json')
 assert(fs.lstatSync(file).isFile(),'Invalid receipt')
 const {before,pid,expected}=JSON.parse(read(file))
 assert(Number.isSafeInteger(pid)&&pid>0,'Invalid owner')
 try{process.kill(pid,0);throw Error('Writer still active')}catch(e){if(e.code!=='ESRCH')throw e}
 assert.equal(snapshot(pending),before,'Damaged recovery snapshot')
 catalog(pending)
 function inspectCurrent(n){
  const orig=digest(join(pending,n))
  const old=join(pending,'displaced-'+n)
  const displaced=fs.lstatSync(old,{throwIfNoEntry:false})
  if(displaced)assert.equal(digest(old),orig,'Concurrent edit in displaced file')
  const live=join(root,n)
  const now=fs.lstatSync(live,{throwIfNoEntry:false})?digest(live):null
  assert(now===orig||displaced&&(now===null||now===expected[n]),'Concurrent edit. Preserve changes manually.')
  return now!==orig
 }
 const changes=state.filter(inspectCurrent)
 console.log('Restore previous package state.',changes.join(', '))
 if(!arg)return console.log('Preview only. Append --apply to restore.')
 const tmp=fs.mkdtempSync(join(pending,'restore-'))
 for(const n of changes){
  const copy=join(tmp,n)
  fs.cpSync(join(pending,n),copy,{recursive:true})
  assert.equal(digest(copy),digest(join(pending,n)))
  if(!inspectCurrent(n))continue
  if(fs.existsSync(join(root,n)))fs.renameSync(join(root,n),join(tmp,'partial-'+n))
  fs.renameSync(copy,join(root,n))
 }
 assert.equal(snapshot(root),before)
 validate(root,true)
 fs.mkdirSync(history,{recursive:true})
 fs.renameSync(pending,join(history,'recovered-'+randomUUID()))
 console.log('Recovered. Previous files retained in .history.')
}

import {publish} from './publish.mjs'
function run(){
 if(cmd==='publish')return publish(process.argv.slice(3))
 if(cmd==='create'){
 assert(arg&&rest.length<=1&&(!rest.length||rest[0]==='--apply'),'create DIR [--apply]')
 const dest=path.resolve(arg),name=path.basename(dest)
 assert(name.length<=64&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)&&!fs.existsSync(dest),'Choose an unused lowercase skill folder')
 console.log('Draft skill:',dest)
 if(!rest.length)return console.log('Preview only. Append --apply to create.')
 fs.mkdirSync(dest)
 const spec={schemaVersion:1,id:'yourname/'+name,publisher:'Your name',version:'1.0.0',type:'skill',description:'Describe the task.',entry:'SKILL.md',license:'TBD',files:['SKILL.md','LICENSE']}
 fs.writeFileSync(join(dest,'lybrary.json'),JSON.stringify(spec,null,2)+'\n')
 fs.writeFileSync(join(dest,'SKILL.md'),'---\nname: '+name+'\ndescription: Describe the task.\n---\n\n# '+name+'\n\nReplace these instructions.\n')
 fs.writeFileSync(join(dest,'LICENSE'),'')
 return console.log('Edit metadata, instructions and LICENSE before publishing.')
 }
 if(cmd==='help')return console.log(usage)
 if(cmd==='validate')return validate()
 if(cmd==='recover')return recover()
 if(cmd==='audit'){
  try{
   assert.deepEqual(JSON.parse(read(safe(root,'versions.json'))),versions(root))
  }catch{throw Error('Check versions.json and installed package contents')}
  try{
   loadMap(safe(root,'sources.json',true))
  }catch{throw Error('Check sources.json')}
  try{
   const data=JSON.parse(read(safe(root,'catalog/catalog.json')))
   assert(data.schemaVersion===1&&Array.isArray(data.packages)&&data.packages.length)
   const seen=new Set()
   for(const r of data.packages){
    assert(!seen.has(r.id)&&/^[a-z0-9-]+\/[a-z0-9-]+$/.test(r.id)&&/^\d+\.\d+\.\d+$/.test(r.version))
    seen.add(r.id)
    assert.equal(r.filename,r.id.replace('/','--')+'-'+r.version+'.zip')
    const file=safe(root,'catalog/'+r.filename)
    assert.equal(fs.statSync(file).size,r.bytes)
    assert.equal(sha(fs.readFileSync(file)),r.sha256)
   }
  }catch{throw Error('Check catalog/catalog.json and bundled archives')}
  return
 }
 assert(!fs.lstatSync(pending,{throwIfNoEntry:false}),'Pending transaction. Run recover.')
 const items=catalog(root)
 if(['list','search'].includes(cmd)){
 for(const i of items)if(cmd==='list'||(i.id+' '+i.desc).toLowerCase().includes((arg||'').toLowerCase()))
 console.log(i.at<0?'inactive':'active',i.id,i.version,'—',i.desc)
 return
 }
 assert(['index','enable','disable','install','update','rollback'].includes(cmd),usage)
 const noArg=['index','rollback'].includes(cmd)
 const flags=noArg?process.argv.slice(3):rest
 assert((noArg||arg)&&(!flags.length||flags.length===1&&flags[0]==='--apply'),usage)
 const apply=flags.length===1
 historySafe()
 const before=snapshot(root)
 const lock=JSON.parse(read(join(root,'versions.json')))
 const live=versions(root)
 if(cmd==='index')for(const n of Object.keys(lock))assert.deepEqual(live[n],lock[n],'Local package changes detected: '+n);else assert.deepEqual(live,lock,'Local package changes detected. Preserve edits and reconcile versions.json before managing packages.')
 const stage=fs.mkdtempSync(join(root,'.preview-'))
 try{
 const copy=(src,n)=>fs.cpSync(join(src,n),join(stage,n),{recursive:true})
 if(cmd==='rollback'){
 const last=fs.readdirSync(history).filter(n=>/^\d+-\w+$/.test(n)||/^\d+-[a-zA-Z0-9]+$/.test(n)).sort().at(-1)
 assert(last,'No backup')
 const prev=join(history,last);assert(!fs.lstatSync(prev).isSymbolicLink())
 const receipt=JSON.parse(read(join(prev,'receipt.json')))
 assert(receipt.after===before&&receipt.before===snapshot(prev),'Backup or installed state changed')
 for(const n of state)copy(prev,n)
 console.log('Restore',last)
 }else{
 for(const n of state)copy(root,n)
 const index=join(stage,'index.md')
 const lines=read(index).split(/\r?\n/)
 if(['install','update'].includes(cmd)){
 const src=path.resolve(arg), name=path.basename(src)
 assert(!fs.lstatSync(src).isSymbolicLink()&&fs.statSync(src).isDirectory(),'Expected a package folder')
 const pkg=inspect(src)
 const dest=join(stage,'packages',name)
 const old=items.find(i=>i.name===name)
 if(cmd==='install')assert(!fs.existsSync(dest),'Already installed')
 else{
 assert(old&&old.id===pkg.id&&old.type===pkg.type&&old.entry===pkg.entry,'Identity, entry or type mismatch')
 assert(![old.version,pkg.version].includes('local')&&newer(pkg.version,old.version),'Expected a higher manifest version')
 fs.renameSync(dest,join(stage,'previous'))
 }
 fs.cpSync(src,dest,{recursive:true})
 assert.equal(digest(src),digest(dest))
 console.log(pkg.id,old?.version??'inactive install','->',pkg.version)
 }else{
 const target=items.find(i=>i.name===arg)
 if(cmd!=='index')assert(target,'Unknown package')
 if(cmd==='disable'){
 assert(arg!=='handoff'&&target.at>=0,'Required or inactive')
 lines[target.at]=lines[target.at].replace(/\|\s*active\s*\|/,'| draft |')
 }else if(cmd==='enable'){
 assert(target.at<0,'Already active')
 const pos=lines.findIndex(l=>l.startsWith('|')&&l.includes(']('+target.p+')'))
 if(pos>=0){
 assert(lines[pos].split('|')[3].trim()==='draft','Review inactive row manually')
 const parts=lines[pos].split('|');parts[3]=' active ';lines[pos]=parts.join('|')
 }else{
 assert(!/[|\r\n]/.test(target.desc),'Unsafe table description')
 while(lines.at(-1)==='')lines.pop();lines.push('| '+target.name+' | '+target.type+' | active | '+target.desc+' | [Open]('+target.p+') |')
 }
 }else{
 for(const i of items)if(i.at<0 && !lines.some(l=>l.includes(']('+i.p+')'))){
 assert(!/[|\r\n]/.test(i.desc),'Unsafe table description')
 while(lines.at(-1)==='')lines.pop();lines.push('| '+i.name+' | '+i.type+' | draft | '+i.desc+' | [Open]('+i.p+') |')
 }else if(i.at>=0){
 const fields=lines[i.at].split('|')
 fields[5]=' [Open]('+i.p+') '
 lines[i.at]=fields.join('|')
 }
 }
 fs.writeFileSync(index,lines.join('\n').trimEnd()+'\n')
 }
 fs.writeFileSync(join(stage,'versions.json'),JSON.stringify(versions(stage),null,2)+'\n')
 }
 const next=catalog(stage)
 for(const i of next)console.log(i.at>=0?'active':'inactive',i.id,i.version)
 if(!apply)return console.log('Preview only. Append --apply to commit.')
 if(snapshot(stage)===before)return console.log('No changes')
 fs.mkdirSync(history,{recursive:true})
 commit(stage,before)
 }finally{fs.rmSync(stage,{recursive:true,force:true})}
}
import {hub} from './hub.mjs'
try{if(cmd==='hub')await hub(process.argv.slice(3),root,newer);else run()}catch(e){console.error('ERROR:',e.message==='fetch failed'?'Cannot reach lybrary.ai. Check your connection or use --dir FOLDER.':e.message);process.exitCode=1}
