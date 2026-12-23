import assert from 'node:assert/strict'
import {read,render,queryTerms} from './passages.mjs'
import {locate,expand} from './locations.mjs'
import {calls,related,findFunction} from './navigation.mjs'
import {bindings} from './bindings.mjs'

// Produce a small first read and leave longer excerpts to read/function.
// An explicit location bypasses repository-wide search.
function point(base,file,line){
 const doc=read(base,file)
 assert(Number.isSafeInteger(line)&&line>0&&line<=doc.lines.length,'Line outside file')
 return {file,start:Math.max(1,line-4),end:Math.min(doc.lines.length,line+9),
  sha256:doc.sha256,role:'location',matched:[]}
}
function windowFor(base,hit,terms,maxLines,limit){
 const doc=read(base,hit.file)
 assert(doc.sha256===hit.sha256,'Source changed. Repeat investigate.')
 const {start,end}=hit
 let focus=hit.assertionLine||start,score=0
 if(!hit.assertionLine)for(let i=start;i<=end;i++){
  const s=doc.lines[i-1].toLowerCase()
  const n=terms.filter(t=>s.includes(t)).length
  if(n>score){score=n;focus=i}
 }
 let a=Math.max(start,focus-3),b=Math.min(end,a+maxLines-1)
 a=Math.max(start,b-maxLines+1)
 const size=()=>Buffer.byteLength(doc.lines.slice(a-1,b).join('\n'))
 while(a<b&&size()>limit){
  if(b-focus>=focus-a)b--
  else a++
 }
 if(size()>limit)return null
 return [a,b]
}
function locations(data,reason){
 const lines=[],primary=data.hits.find(h=>h.role==='source')||data.hits[0]
 if(data.broadened)lines.push('Broadened to '+data.broadened)
 for(const [i,h] of data.hits.entries())lines.push('['+(i+1)+'] '+h.role+' '+h.file+':'+h.start+'-'+h.end)
 let more=''
 for(const item of data.otherFiles||[]){
  const path=item.file+':'+item.line
  if(Buffer.byteLength(more+' '+path)<=480)more+=' '+path
 }
 if(more)lines.push('More source matches:'+more)
 const next=['expand',primary.file,primary.start+'-'+primary.end,primary.sha256.slice(0,12)]
 lines.push('Next: '+next.join(' '))
 return {data:{...data,detail:'locations',reason,next,excerpts:[],links:[],imports:[],hints:[]},text:lines.join('\n')}
}

export function investigate(base,query,stage,detail='auto',limit=Infinity){
 assert(['auto','locations','excerpts'].includes(detail),'Use auto, locations or excerpts')
 const q=query.trim()
 assert(q,'Enter a symbol, a few terms or file:line')
 const exact=/^(.+):(\d+)$/.exec(q)
 const terms=exact?[]:queryTerms(q)
 let data
 if(exact)data={engine:'direct',hits:[point(base,exact[1],Number(exact[2]))]}
 else{
  assert(terms.length,'Use at least one searchable term')
  data=locate(base,q,true)
  // Only broaden a zero-hit compound term. Never build an index implicitly.
  if(!data.hits.length){
   const split=q.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]+/g,' ')
   if(split!==q){
    const retry=split.split(/\s+/).slice(0,12).join(' ')
    if(queryTerms(retry).length)data={...locate(base,retry,true),broadened:retry}
   }
  }
 }
 const {hits}=data
 const primary=hits.find(h=>h.role==='source')||hits[0]
 if(!primary)return {data:{...data,detail:'none',reason:'empty',excerpts:[],links:[],imports:[],hints:[]},text:'No matches. Try a shorter symbol or a relative file:line.'}
 if(detail==='locations')return locations(data,'requested')
 if(detail==='auto'&&!exact){
  const sources=new Set([...hits.filter(h=>h.role==='source'),...data.otherFiles].map(h=>h.file))
  const best=Math.max(...hits.filter(h=>h.role==='source').map(h=>h.matched.length),0)
  // Preserve a short source view on partial queries with a clear winner.
  const broad=terms.length===1?sources.size>=5:
    sources.size>=5&&best*3<=terms.length*2
  if(broad){
   const def=terms.length===1&&read(base,primary.file).lines.slice(primary.start-1,primary.end)
    .some(s=>s.match(/^\s*(?:(?:export|default|public|async|pub|static)\s+)*(?:def|function|class|const|fn|func|type|struct|interface)\s+(\w+)/)?.[1].toLowerCase()===terms[0])
   if(!def)return locations(data,'broad')
  }
 }
 // Stage all excerpts privately. A compact result consumes no line coverage.
 const pending=stage&&typeof stage==='object'?{name:stage.name}:stage
 const test=hits.find(h=>h.role==='test')
 const other=hits.find(h=>h.role==='source'&&h.file!==primary.file)
 const docs=hits.find(h=>h.role==='docs')
 const picks=[...new Set([primary,test,other||docs].filter(Boolean))]
 const lines=[],excerpts=[],links=[],imports=[]
 let remaining=720
 let hints=[]
 if(data.broadened)lines.push('Broadened to '+data.broadened)
 for(const h of picks){
  const i=hits.indexOf(h)+1
  const range=windowFor(base,h,terms,h===primary?20:7,h===primary?1220:470)
  if(!range){lines.push('['+i+'] '+h.file+':'+h.start+' long line, use passage');continue}
  const [a,b]=range
  const part=expand(base,h.file,a+'-'+b,h.sha256,pending)
  excerpts.push({hit:i,...part})
  const label='['+i+'] '+h.role
  lines.push(label+' '+(part.parts.map(render).join('\n')||h.file+':'+a+'-'+b+' already shown'))
  if(part.parts.length&&/^(source|location)$/.test(h.role)){
   const doc=read(base,h.file)
   assert(doc.sha256===h.sha256,'Source changed. Repeat investigate.')
   for(const item of bindings(h.file,doc.lines,q,part.parts.map(p=>p.body).join('\n'))){
    const text='Import L'+item.line+' '+item.text
    const n=Buffer.byteLength(text)+1
    if(n>remaining)continue
    remaining-=n
    lines.push(text)
    imports.push(item)
   }
  }
  if(h===primary&&h.role==='source')hints=calls(part.parts.flatMap(p=>p.body.split('\n')),q).slice(0,4)
 }
 if(!exact&&/^[A-Za-z_]\w{1,119}$/.test(q)&&primary.role==='source'){
  // Reuse ranked locations for broad symbols. Avoid two whole-tree searches.
  const map=data.otherFiles?.length>=4?{hits:[]}:related(base,q)
  for(const h of map.hits){
   if((h.type.startsWith('callee ')||h.type==='call')&&!links.some(l=>l.file===h.file&&l.line===h.line))links.push(h)
   if(links.length>=3)break
  }
 }
 if(hints.length)lines.push('Possible calls: '+hints.join(', '))
 for(const l of links)lines.push(l.type+(l.scope?' in '+l.scope:'')+' '+l.file+':'+l.line)
 for(const [i,h] of hits.entries())if(!picks.includes(h))lines.push('['+(i+1)+'] '+h.role+' '+h.file+':'+h.start+'-'+h.end)
 let extra=''
 for(const item of data.otherFiles||[]){
  const s=item.file+':'+item.line
  if(Buffer.byteLength(extra+' '+s)<=480)extra+=' '+s
 }
 if(extra)lines.push('More source matches:'+extra)
 const doc=read(base,primary.file)
 assert(doc.sha256===primary.sha256,'Source changed. Repeat investigate.')
 const next=['read',primary.file,Math.max(1,primary.start-6)+'-'+Math.min(doc.lines.length,primary.end+12),primary.sha256.slice(0,12)]
 if(!exact&&/^[A-Za-z_]\w{1,119}$/.test(q)&&primary.role==='source'){
  try{
   const r=findFunction(doc.lines,primary.file,q)
   if(r.start<primary.start||r.end>primary.end||r.end-r.start>19)next.splice(0,3,'function',primary.file,q)
  }catch{}
 }
 lines.push('Next: '+next.slice(0,3).join(' '))
 const text=lines.join('\n')
 if(detail==='auto'&&Buffer.byteLength(text)>limit)return locations(data,'budget')
 if(pending?.commit)stage.commit=pending.commit
 return {data:{...data,detail:'excerpts',reason:detail!=='auto'?'requested':exact?'direct':'focused',excerpts,links,hints,imports,next},text}
}

