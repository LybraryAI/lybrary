import {excluded,settings} from './settings.mjs'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {createInterface} from 'node:readline'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {testEdits} from './testing.mjs'
import {prepareEdits} from './check-edits.mjs'

// Import the client from the target project's trusted Lybrary installation.
export function openReader({session,budget=settings(fileURLToPath(new URL('../../',import.meta.url))).readerBytes,timeout=30000}={}){
 assert(Number.isInteger(budget)&&budget>=512&&budget<=65536,'Invalid budget')
 assert(Number.isInteger(timeout)&&timeout>=1&&timeout<=2147483647,'Invalid timeout')
 assert(session===undefined||typeof session==='string'&&/^[A-Za-z0-9_-]{1,48}$/.test(session),'Invalid session')
 const args=[fileURLToPath(new URL('./cli.mjs',import.meta.url)),'serve','--budget',String(budget)]
 if(session)args.push('--session',session)
 const proc=spawn(process.execPath,args,{windowsHide:true,stdio:['pipe','pipe','ignore']})
 const lines=createInterface({input:proc.stdout,crlfDelay:Infinity})[Symbol.asyncIterator]()
 let failure,closing=false,queue=Promise.resolve(),shutdown
 function fail(err){
  failure??=err
  if(proc.exitCode===null)proc.kill()
 }
 proc.on('error',fail)
 proc.stdin.on('error',fail)
 proc.stdout.on('error',fail)
 const exited=new Promise(resolve=>proc.once('close',resolve))
 async function send(line){
  if(failure)throw failure
  const timer=setTimeout(()=>fail(new Error('Reader timed out')),timeout)
  try{
   if(proc.exitCode!==null)throw Error('Reader exited')
   if(!proc.stdin.write(line+'\n'))await Promise.race([once(proc.stdin,'drain'),exited])
   const {value,done}=await lines.next()
   if(done)throw failure||Error('Reader closed before response')
   return JSON.parse(value)
  }catch(e){fail(e);throw e}finally{clearTimeout(timer)}
 }
 return {
  pid:proc.pid,
  async test(edits,options){
   assert(!closing,'Reader closed')
   const snapshot=structuredClone([edits,options])
   const result=queue.then(()=>{
    if(failure)throw failure
    return testEdits(fileURLToPath(new URL('../../',import.meta.url)),...snapshot)
   })
   queue=result.catch(()=>{})
   return result
  },
  async prepare(edits){
   assert(!closing,'Reader closed')
   const snapshot=structuredClone(edits)
   const result=queue.then(()=>{
    if(failure)throw failure
    return prepareEdits(fileURLToPath(new URL('../../',import.meta.url)),snapshot)
   })
   queue=result.catch(()=>{})
   return result
  },
  async query(jobs){
   assert(!closing,'Reader closed')
   const line=JSON.stringify(jobs)
   assert(Array.isArray(jobs)&&Buffer.byteLength(line)<=65536,'Invalid request')
   const result=queue.then(()=>send(line))
   queue=result.catch(()=>{})
   return result
  },
  close(){
   closing=true
   return shutdown??=queue.then(async()=>{
    proc.stdin.end()
    const code=await exited
    if(failure)throw failure
    if(code!==0)throw Error('Reader exited with status '+code)
   })
  }
 }
}

