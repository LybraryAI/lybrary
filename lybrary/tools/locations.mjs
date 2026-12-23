import {excluded,settings} from './settings.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {randomUUID,createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {hybrid,passage,eligible,queryTerms,buildIndex} from './passages.mjs'

function findRg(){
 for(const dir of (process.env.PATH||'').split(path.delimiter)){
  if(!path.isAbsolute(dir))continue
  const bin=path.join(dir,process.platform==='win32'?'rg.exe':'rg')
  try{fs.accessSync(bin,fs.constants.X_OK);return bin}catch{}
 }
}
export function shortlist(base,terms){
 if(settings(base).exclude.length)return null
 const bin=findRg()
 if(!bin||!terms.length)return null
 const args=['--no-config','--no-ignore','--no-follow','--max-filesize','1M','-ilF','--null',
  '--iglob','*.{md,mdx,js,jsx,mjs,mjsx,cjs,cjsx,ts,tsx,mts,mtsx,cts,ctsx,rs,go,py,json,yaml,yml,css,toml}',
  '--iglob','!**/{lybrary,node_modules,vendor,dist,out,coverage,build,__pycache__,venv,fixture,fixtures,__fixtures__,snapshot,snapshots,__snapshots__,secret,secrets,credential,credentials,private,memory,draft,drafts,target}/**']
 for(const term of terms)args.push('-e',term)
 const r=spawnSync(bin,[...args,'--','.'],{cwd:base,encoding:'utf8',timeout:15000,maxBuffer:8388608,windowsHide:true})
 if(r.error||![0,1].includes(r.status))return null
 return r.stdout.split('\0').map(f=>f.split(path.sep).join('/').replace(/^\.\//,'')).filter(eligible).sort()
}
export function locate(base,query,includeContext=false){
 const terms=queryTerms(query)
 const indexed=fs.existsSync(path.join(base,'lybrary','.lookup-v1'))
 const files=indexed?null:shortlist(base,terms)
 const otherFiles=includeContext?[]:undefined
 const data=hybrid(base,query,5000,true,true,false,indexed?undefined:files,includeContext,otherFiles)
 const engine=indexed?'index':files?'rg':'scan'
 const hits=data.results.map(({file,start,end,sha256,role,matched,assertionLine})=>({file,start,end,sha256,role,matched,assertionLine}))
 return {engine,index:data.index,unreadable:data.unreadable,omitted:data.omitted,hits,...(otherFiles?{otherFiles}:{})}
}
export function describe(data){
 const lines=data.hits.map((r,i)=>(i+1)+' '+r.file+':'+r.start+'-'+r.end+' @'+r.sha256.slice(0,12)+' '+r.role+' '+r.matched.join(',')+(r.assertionLine?' assert '+r.assertionLine:''))
 if(!lines.length)lines.push('No ranked locations. Try direct search.')
 if(data.unreadable.length)lines.push(data.unreadable.length+' unreadable')
 return lines.join('\n')
}
export {buildIndex}
export function expand(base,file,range,hash,session){
 const r=passage(base,file,range,hash)
 if(!session)return {skipped:0,parts:[r]}
 const id=typeof session==='object'?session.name:session
 assert(typeof id==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(id),'Invalid session name')
 const dir=path.join(base,'lybrary')
 assert(fs.lstatSync(dir).isDirectory(),'Invalid installation')
 const p=path.join(dir,'.seen-'+id)
 const stat=fs.lstatSync(p,{throwIfNoEntry:false})
 assert(!stat||stat.isFile()&&stat.nlink===1&&stat.size<1048576,'Invalid session file')
 const stage=typeof session==='object'?session:null
 const seen=stage?.seen??new Map(stat?JSON.parse(fs.readFileSync(p,'utf8')):[])
 const key=createHash('sha256').update(file+'\0'+r.sha256).digest('hex')
 const ranges=seen.get(key)||[]
 const lines=r.body.split('\n')
 const parts=[]
 let skipped=0
 for(let i=r.start;i<=r.end;i++){
  if(ranges.some(([a,b])=>i>=a&&i<=b)){skipped++;continue}
  const last=parts.at(-1)
  if(last?.end===i-1){last.end=i;last.body+='\n'+lines[i-r.start]}
  else parts.push({file,start:i,end:i,body:lines[i-r.start],sha256:r.sha256})
 }
 if(parts.length){
  const merged=[]
  for(const [a,b] of [...ranges,[r.start,r.end]].sort((a,b)=>a[0]-b[0])){
   const last=merged.at(-1)
   if(last&&a<=last[1]+1)last[1]=Math.max(last[1],b)
   else merged.push([a,b])
  }
  seen.delete(key);seen.set(key,merged.slice(-256))
  const tmp=p+'.'+randomUUID()
  const body=JSON.stringify([...seen].slice(-128))
  assert(body.length<1048576,'Start a fresh session')
  const commit=()=>{
   fs.writeFileSync(tmp,body,{flag:'wx',mode:0o600})
   try{fs.renameSync(tmp,p)}finally{fs.rmSync(tmp,{force:true})}
  }
  if(stage){stage.seen=seen;stage.commit=commit}
  else commit()
 }
 return {skipped,parts}
}
