import assert from 'node:assert/strict'
import {walk,read} from './passages.mjs'
import {shortlist} from './locations.mjs'
export function literal(base,needle,file){
 assert(typeof needle==='string'&&needle.length&&needle.length<=256&&!/[\r\n\0]/.test(needle),'Use a single literal of up to 256 characters')
 const hits=[]
 let skipped=0,more=false
 outer:for(const f of file?[file]:shortlist(base,[needle])??walk(base,true)){
  let doc
  try{doc=read(base,f)}catch(e){if(file)throw e;skipped++;continue}
  for(const [i,line] of doc.lines.entries()){
   const at=line.indexOf(needle)
   if(at<0)continue
   if(hits.length>=24){more=true;break outer}
   const start=Math.max(0,at-55)
   hits.push({file:f,line:i+1,sha256:doc.sha256,excerpt:line.slice(start,start+Math.max(164,needle.length+55)).trim()})
  }
 }
 const text=hits.map(h=>h.file+':'+h.line+' '+h.excerpt)
 if(!hits.length)text.push('No exact matches.')
 if(more)text.push('More matches. Narrow the query or supply a file.')
 if(skipped)text.push(skipped+' unreadable')
 return {data:{hits,more,skipped},text:text.join('\n')}
}
