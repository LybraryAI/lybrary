import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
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
 assert(s.isFile(),'Expected a regular file')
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
function commit(stage,before){
 assert.equal(snapshot(root),before,'Library changed during preview')
 const archive=fs.mkdtempSync(join(history,Date.now()+'-'))
 const undo=[]
 function move(a,b){fs.renameSync(a,b);undo.push(()=>fs.renameSync(b,a))}
 try{
 for(const n of state){
 move(join(root,n),join(archive,n))
 move(join(stage,n),join(root,n))
 }
 validate(root,true)
 fs.writeFileSync(join(archive,'receipt.json'),JSON.stringify({before,after:snapshot(root)}))
 }catch(e){for(const f of undo.reverse())f();throw e}
 console.log('Applied. Local backup:',archive)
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
 if(fs.existsSync(history))assert(!fs.lstatSync(history).isSymbolicLink(),'Invalid history')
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
