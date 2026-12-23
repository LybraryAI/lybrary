import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {read} from './passages.mjs'

// Pass only eligible, bounded sources to an isolated parser. It never imports the project.
export function checkEdits(base,raw,prepare=false){
 assert(Buffer.byteLength(raw)<=1048576,'Expected up to 1 MiB of JSON edits')
 const edits=JSON.parse(raw.replace(/^\uFEFF/,''))
 assert(Array.isArray(edits)&&edits.length>0&&edits.length<=128,'Expected 1–128 edits')
 const files=new Map()
 let size=0
 for(const e of edits){
  assert(e&&typeof e.file==='string'&&e.file.endsWith('.py')&&typeof e.old==='string'&&e.old&&typeof e.new==='string','Expected file, old and new for a Python edit')
  if(!files.has(e.file)){
   const doc=read(base,e.file)
   const before=doc.lines.join('\n')
   size+=Buffer.byteLength(before)
   assert(size<=4194304&&files.size<32,'Use up to 32 files and 4 MiB of sources')
   files.set(e.file,{file:e.file,before,after:before,sha256:doc.sha256})
  }
  const f=files.get(e.file)
  if(e.sha256!==undefined)assert(e.sha256===f.sha256,'Stale source digest for '+e.file)
  const old=e.old.replaceAll('\r\n','\n')
  const i=f.after.indexOf(old)
  assert(i>=0&&i===f.after.lastIndexOf(old),'Expected one exact match in '+e.file)
  f.after=f.after.slice(0,i)+e.new.replaceAll('\r\n','\n')+f.after.slice(i+old.length)
 }
 const script=fileURLToPath(new URL('./check_edits.py',import.meta.url))
 for(const bin of process.platform==='win32'?['python','python3']:['python3','python']){
  const r=spawnSync(bin,['-I','-S','-B',script],{input:JSON.stringify([...files.values()]),encoding:'utf8',timeout:10000,windowsHide:true})
  if(r.error?.code==='ENOENT'||r.status===9009)continue
  if(r.error)throw r.error
  assert(r.status===0,'Static checker failed. Use Python 3.10+ and valid Python sources.')
  const report=JSON.parse(r.stdout)
  if(!prepare)return report
  for(const f of files.values())assert(read(base,f.file).sha256===f.sha256,'Source changed during review: '+f.file)
  const next=report.issues.slice(0,8).map(issue=>{
   const f=files.get(issue.file)
   // Diagnostics refer to the proposed file. Map them back to a nearby original line.
   const lines=f.before.split('\n'),after=f.after.split('\n')
   let i=Math.max(0,(issue.line||1)-1)
   const proposal=after[i]?.slice(0,240)||''
   for(let j=0;j<=30;j++){
    const candidate=after[i+j]
    if(!candidate?.trim())continue
    const n=lines.indexOf(candidate)
    if(n>=0&&lines.lastIndexOf(candidate)===n){i=n-j;break}
   }
   const line=Math.max(1,Math.min(lines.length,i+1))
   return {kind:issue.kind,proposal,job:['read',f.file,Math.max(1,line-4)+'-'+Math.min(lines.length,line+4),f.sha256.slice(0,12)]}
  })
  const prepared=report.ok?edits.map(({file,old,new:value})=>({file,old,new:value,sha256:files.get(file).sha256})):[]
  return {...report,prepared,next}
 }
 throw Error('check-edits requires Python 3.10+ on PATH')
}

export function prepareEdits(base,edits){
 return checkEdits(base,JSON.stringify(edits),true)
}

