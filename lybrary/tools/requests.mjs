import {literal} from './text.mjs'
import {testPlan,planText} from './testing.mjs'
import {investigate} from './investigate.mjs'
import assert from 'node:assert/strict'
import {createInterface} from 'node:readline'
import {once} from 'node:events'
import {locate,describe,expand} from './locations.mjs'
import {navigate,refs,related,calls} from './navigation.mjs'
import {render} from './passages.mjs'

// Only retrieval operations are exposed. No general CLI dispatch.
export function request(base,args,session,limit){
 // Space-split batch adapters may send an unquoted literal in several words.
 if(Array.isArray(args)&&args[0]==='text'&&args.length>2&&args.length<=16&&args.every(x=>typeof x==='string'&&x.length>0&&x.length<=1024)){
  const last=args.at(-1)
  if(/[\\/]|\.\w+$/.test(last))args=['text',args.slice(1,-1).join(' '),last]
  else args=['text',args.slice(1).join(' ')]
 }
 assert(Array.isArray(args)&&args.length>=2&&args.length<=4&&args.every(x=>typeof x==='string'&&x.length>0&&x.length<=1024),'Expected an array of command words')
 if(args[0]==='text'){
  assert(args.length<=3,'Use text LITERAL [FILE]')
  return literal(base,args[1],args[2])
 }
 if(args[0]==='test-plan'){
  const data=testPlan(base,args.slice(1))
  return {data,text:planText(data)}
 }
 if(args[0]==='read'&&args.length===4&&/^\d{1,8}$/.test(args[2])&&/^\d{1,8}$/.test(args[3]))args=['read',args[1],args[2]+'-'+args[3]]
 const [op,file,spec,hash]=args
 if(op==='investigate'){
  assert(args.length<=3,'Provide a query and optional detail mode')
  return investigate(base,file,session,spec,limit)
 }
 if(op==='rg')throw Error('Run rg separately in the shell. For ranked excerpts use investigate.')
 if(op==='locate'){
  assert(args.length===2,'Provide one query string')
  const data=locate(base,file)
  return {data,text:describe(data)}
 }
 if(op==='refs'||op==='related'){
  assert(args.length===2,'Provide one identifier')
  const data=op==='refs'?refs(base,file):related(base,file)
  const lines=data.hits.map(h=>h.type+' '+h.file+':'+h.line+(h.scope?' in '+h.scope:''))
  if(data.neighbors?.length)lines.push('Related calls: '+data.neighbors.join(', '))
  if(!lines.length)lines.push('No symbol references found.')
  if(data.omitted||data.unreadable)lines.push(data.omitted+' omitted, '+data.unreadable+' unreadable')
  return {data,text:lines.join('\n')}
 }
 assert(['expand','function','read'].includes(op)&&spec,'Use text, test-plan, investigate, locate, refs, related, expand, function or read')
 const data=op==='expand'?expand(base,file,spec,hash,session):navigate(base,file,spec,op==='function',hash,session)
 const lines=data.parts.map(render)
 if(op==='function'){
  const hints=calls(data.parts.flatMap(p=>p.body.split('\n')),spec.split('@')[0])
  if(hints.length)lines.push('Possible calls: '+hints.slice(0,5).join(', '))
 }
 if(data.next)lines.push('Continue with read '+file+' '+data.next+' @'+data.sha256.slice(0,12))
 if(data.skipped)lines.push(data.skipped+' previously supplied lines skipped')
 return {data,text:lines.join('\n')}
}
function checkBudget(n){
 assert(n===undefined||Number.isInteger(n)&&n>=512&&n<=65536,'Budget must be 512 to 65536 UTF-8 bytes')
}
const defer=()=>({ok:false,deferred:true,error:'Deferred by budget'})
const format=(r,i)=>'['+(i+1)+'] '+(r.ok?r.text:'Error: '+r.error)
export function batch(base,input,session,budget){
 checkBudget(budget)
 assert(Array.isArray(input)&&input.length>0&&input.length<=12,'Send 1 to 12 requests')
 if(session)assert(/^[a-zA-Z0-9_-]{1,48}$/.test(session),'Invalid session name')
 // Reserve a short status for each outstanding job. Commit coverage only for
 // complete results actually included in the response, even on partial success.
 let left=budget??Infinity
 const results=input.map((args,i)=>{
  const stage=session?{name:session}:undefined
  let r
  const available=left-(i?1:0)-32*(input.length-i-1)-Buffer.byteLength(format({ok:true,text:''},i))
  try{r={ok:true,...request(base,args,stage,available)}}
  catch(e){r={ok:false,error:e.message}}
  const fits=()=>Buffer.byteLength(format(r,i))+(i?1:0)+32*(input.length-i-1)<=left
  if(!fits())r=defer()
  if(r.ok&&stage?.commit){
   try{stage.commit()}catch{r={ok:false,error:'Coverage write failed'}}
  }
  if(!fits())r=defer()
  left-=Buffer.byteLength(format(r,i))+(i?1:0)
  return r
 })
 return {ok:results.every(r=>r.ok),results}
}
export const printBatch=b=>b.results.map(format).join('\n')
export async function serve(base,session,budget){
 checkBudget(budget)
 const rl=createInterface({input:process.stdin,crlfDelay:Infinity})
 for await(const line of rl){
  let response
  try{
   assert(Buffer.byteLength(line)<=65536,'Request exceeds 64 KiB')
   response=batch(base,JSON.parse(line),session,budget)
  }catch(e){response={ok:false,error:e.message}}
  if(!process.stdout.write(JSON.stringify(response)+'\n'))await once(process.stdout,'drain')
 }
}
