import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
import {createHash,randomUUID} from 'node:crypto'
import {validate} from './validate.mjs'
import {compareCore} from './settings.mjs'
const join=path.join
const stat=f=>fs.lstatSync(f,{throwIfNoEntry:false})
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const local=/^(packages\/|memory\/|index\.md$|versions\.json$)/
function tree(dir){
 const entries={}
 function visit(rel){
  const here=join(dir,rel)
  const s=stat(here)
  assert(s&&!s.isSymbolicLink(),'Missing path or link in '+here)
  if(s.isDirectory()){
   for(const f of fs.readdirSync(here).sort())visit(rel?rel+'/'+f:f)
  }else{
   assert(s.isFile()&&s.nlink===1&&s.size<=268435456,'Unsafe or oversized file '+here)
   Object.defineProperty(entries,rel,{enumerable:true,value:sha(here)})
  }
 }
 visit('')
 return entries
}
function clean(root){
 const actual=tree(root)
 const {['inventory.json']:ignored,...files}=actual
 const expected=JSON.parse(fs.readFileSync(join(root,'inventory.json'),'utf8'))
 assert.deepEqual(files,expected,'Use a fresh extracted release. Source has local changes.')
 validate(root,true)
 return actual
}
function inside(a,b){
 const r=path.relative(a,b)
 return !r||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep))
}
export function manage(source,action,project,apply){
 assert(['install','upgrade','uninstall'].includes(action),'Choose install, upgrade or uninstall')
 assert(project&&!/^(?:[\\/]{2}|[a-z]+:\/\/)/i.test(project),'Use an existing local project')
 const root=fs.realpathSync(source)
 assert(stat(project)?.isDirectory(),'Use an existing project directory')
 const base=fs.realpathSync(project),dest=join(base,'lybrary')
 assert(!inside(root,dest)&&!inside(dest,root),'Run from a separate extracted release')
 const stock=clean(root)
 const present=stat(dest)
 assert(action==='install'?!present:present?.isDirectory(),'Check project and action. A folder named lybrary is required for upgrade and uninstall.')
 const prior=present?tree(dest):null
 const manifest=dir=>JSON.parse(fs.readFileSync(join(dir,'package.json'),'utf8'))
 const version=manifest(root).version
 if(present){
  assert(!stat(join(dest,'.pending')),'Complete recovery first')
  const old=manifest(dest)
  assert(old.name==='lybrary-core','Unknown installation')
  if(action==='upgrade'){
   assert(compareCore(old.version,join(root,'package.json')).update,'Use a newer Core release')
   validate(dest,true)
  }
 }
 const report={action,project:base,preview:!apply,from:present?manifest(dest).version:null,to:action==='uninstall'?null:version,
  retained:present?'Entire prior directory in a private backup. Protect it like project memory.':null}
 if(!apply)return report
 const backup=present?join(base,'.lybrary-backup-'+randomUUID()):null
 const temp=fs.mkdtempSync(join(base,'.lybrary-stage-'))
 const stage=join(temp,'lybrary')
 try{
  if(action!=='uninstall'){
   if(prior)fs.cpSync(dest,stage,{recursive:true})
   for(const [f,h] of Object.entries(stock)){
    if(prior&&local.test(f))continue
    const to=join(stage,f)
    fs.mkdirSync(path.dirname(to),{recursive:true})
    fs.copyFileSync(join(root,f),to)
    assert.equal(sha(to),h,'Source changed')
   }
   validate(stage,true)
   const expected={...(prior||{})}
   for(const [f,h] of Object.entries(stock))if(!prior||!local.test(f))expected[f]=h
   assert.deepEqual(tree(stage),expected,'Staging mismatch')
  }
  if(present){
   assert.deepEqual(tree(dest),prior,'Target changed during staging')
   fs.renameSync(dest,backup)
   report.backup=backup
   assert.deepEqual(tree(backup),prior,'Concurrent change detected')
  }
  if(action!=='uninstall'){
   assert(!stat(dest),'Concurrent install')
   fs.renameSync(stage,dest)
  }
  return report
 }catch(e){
  if(report.backup&&!stat(dest))fs.renameSync(backup,dest)
  if(report.backup&&stat(backup))throw Error(e.message+' Backup at '+backup)
  throw e
 }finally{fs.rmSync(temp,{recursive:true,force:true,maxRetries:3})}
}
