import assert from 'node:assert/strict'
import {excluded,settings} from './settings.mjs'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {read,walk} from './passages.mjs'

const testFile=/(?:^|\/)(?:test[s]?|__tests__|specs?)(?:\/|[._-])|[._-](?:test|spec)s?\./i
const lang=f=>/\.go$/.test(f)?'go':/\.rs$/.test(f)?'rust':/\.py$/.test(f)?'python':/\.[cm]?[jt]sx?$/.test(f)?'node':null
const stem=f=>path.posix.basename(f).replace(/^(?:test|spec)[_-]|(?:[._-](?:test|spec)s?)?\.[^.]+$/gi,'').replace(/^_/,'').toLowerCase()
const sha=raw=>createHash('sha256').update(raw).digest('hex')
export function testPlan(base,files){
 assert(Array.isArray(files)&&files.length&&files.length<=32,'Supply 1 to 32 source paths')
 const inputs=[...new Set(files)].map(file=>{
  assert(typeof file==='string'&&lang(file),'Use Python, JS/TS, Go or Rust sources')
  const doc=read(base,file)
  const names=new Set()
  for(const line of doc.lines){
   const m=/^\s*(?:(?:export|async|pub|public|default)\s+)*(?:class|function|def|fn|struct|func(?:\s+\([^)]*\))?|interface|type|const)\s+(\w{4,80})/.exec(line)
   if(m)names.add(m[1])
   if(names.size===32)break
  }
  return {file,stem:stem(file),dir:path.posix.dirname(file),lang:lang(file),names}
 })
 const candidates=[]
 let skipped=0,bytes=0,scanned=0
 for(const file of walk(base,true)){
  const language=lang(file)
  if(!language||!inputs.some(x=>x.lang===language))continue
  const inline=language==='rust'&&files.includes(file)
  if(!inline&&!testFile.test(file))continue
  if(scanned>=2000||bytes>=16777216){skipped++;continue}
  let text
  try{text=read(base,file).lines.join('\n')}catch{skipped++;continue}
  bytes+=Buffer.byteLength(text);scanned++
  const unit=inline&&/#\s*\[\s*test\s*\]/.test(text)
  if(!testFile.test(file)&&!unit)continue
  const words=new Set(text.match(/\w+/g)||[])
  const reasons=[]
  let score=0
  for(const x of inputs){
   if(x.lang!==language)continue
   if(x.file===file){reasons.push(unit?'inline test':'changed test');score+=20;continue}
   if(x.stem&&x.stem===stem(file)){score+=12;reasons.push('same name')}
   if(path.posix.dirname(file)===x.dir){score+=language==='go'?5:1;reasons.push('same directory')}
   const refs=[...x.names].filter(n=>words.has(n)).slice(0,4)
   if(refs.length){score+=3*refs.length;reasons.push(...refs)}
  }
  if(score)candidates.push({file,language,score,reasons:[...new Set(reasons)].slice(0,8)})
 }
 candidates.sort((a,b)=>b.score-a.score||a.file.localeCompare(b.file,'en'))
 return {files:[...new Set(files)],tests:candidates.slice(0,8),scanned,skipped,omitted:Math.max(0,candidates.length-8)}
}
export const planText=p=>[...p.tests.map(t=>t.file+' ('+t.reasons.join(', ')+')'),...(!p.tests.length?['No likely tests. Select a suite manually.']:[]),...(p.skipped||p.omitted?[p.skipped+' skipped, '+p.omitted+' omitted']:[])].join('\n')

// The caller supplies a trusted runner. Never take the runner from proposal JSON.
export function testEdits(base,edits,{trusted=false,command,timeout=30000}={}){
 assert(settings(base).allowTests&&trusted===true,'Explicit trust required to execute tests')
 assert(Array.isArray(command)&&command.length&&command.length<=128&&command.every(v=>typeof v==='string'&&!v.includes('\0'))&&path.isAbsolute(command[0]),'Supply an absolute test executable and arguments')
 assert(Number.isInteger(timeout)&&timeout>=1&&timeout<=120000,'Invalid timeout')
 assert(Array.isArray(edits)&&edits.length&&edits.length<=128&&Buffer.byteLength(JSON.stringify(edits))<=1048576,'Supply 1 to 128 edits within 1 MiB')
 const docs=new Map()
 for(const e of edits){
  const {file,old,new:value,sha256}=e
  assert(typeof file==='string'&&lang(file)&&!testFile.test(file)&&typeof old==='string'&&old&&typeof value==='string','Use exact replacements on source files')
  if(!docs.has(file)){
   assert(docs.size<32,'Too many files')
   const doc=read(base,file)
   docs.set(file,{sha256:doc.sha256,text:doc.lines.join('\n')})
  }
  const doc=docs.get(file)
  assert(sha256===undefined||sha256===doc.sha256,'Stale source digest for '+file)
  const match=old.replaceAll('\r\n','\n')
  const i=doc.text.indexOf(match)
  assert(i>=0&&doc.text.lastIndexOf(match)===i,'Expected one exact match in '+file)
  doc.text=doc.text.slice(0,i)+value.replaceAll('\r\n','\n')+doc.text.slice(i+match.length)
 }
 const plan=testPlan(base,[...docs.keys()])
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-test-'))
 try{
  const copy=new Set()
  let bytes=0
  function visit(dir=''){
   for(const ent of fs.readdirSync(path.join(base,dir),{withFileTypes:true})){
    if(ent.name.startsWith('.')||/^(lybrary|memory|private|secrets?|credentials?|node_modules|target|dist|build|__pycache__|venv|coverage)$/i.test(ent.name))continue
    const file=dir?dir+'/'+ent.name:ent.name
    const src=path.join(base,file),dest=path.join(tmp,file)
    if(excluded(base,file)||ent.isSymbolicLink()||path.resolve(src)===tmp)continue
    if(ent.isDirectory()){visit(file);continue}
    if(!ent.isFile()||/(^|[._-])(secrets?|credentials?|passwords?|private|tokens?|env)([._-]|$)|\.(key|pem|pfx)$/i.test(ent.name))continue
    const st=fs.lstatSync(src)
    if(st.nlink!==1)continue
    assert(copy.size<20000&&(bytes+=st.size)<=134217728,'Test copy exceeds 20k files or 128 MiB')
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    const doc=docs.get(file)
    if(doc){
     const raw=fs.readFileSync(src)
     assert(sha(raw)===doc.sha256,'Source changed during preparation')
     const crlf=raw.includes('\r\n')
     const bom=raw.subarray(0,3).equals(Buffer.from([239,187,191]))
     fs.writeFileSync(dest,(bom?'\ufeff':'')+(crlf?doc.text.replaceAll('\n','\r\n'):doc.text),{flag:'wx'})
    }else fs.copyFileSync(src,dest,fs.constants.COPYFILE_EXCL)
    copy.add(file)
   }
  }
  visit()
  for(const file of docs.keys())assert(copy.has(file),'Source absent from test copy: '+file)
  const [bin,...args]=command
  const r=spawnSync(bin,args,{cwd:tmp,encoding:'utf8',timeout,windowsHide:true,shell:false,maxBuffer:1048576,stdio:['ignore','pipe','pipe']})
  const output=[r.stdout,r.stderr,r.error?.message].filter(Boolean).join('\n')
  const stale=[...docs].filter(([f,d])=>read(base,f).sha256!==d.sha256).map(([f])=>f)
  return {ok:!r.error&&r.status===0&&!stale.length,status:r.status,signal:r.signal,error:r.error?.code,stale,plan,
   digests:Object.fromEntries([...docs].map(([f,d])=>[f,d.sha256])),truncated:output.length>8000,output:output.slice(-8000)}
 }finally{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3})}
}
