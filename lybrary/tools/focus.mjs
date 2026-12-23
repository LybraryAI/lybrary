import path from 'node:path'

// These are retrieval hints, never grants of authority.
const old=/\b(?:retired|superseded|obsolete|draft|archived|deprecated|pending approval|pending review)\b/i
const current=/\b(?:ratified|signed|binding|active|approved|accepted|current)\b/i
const code=/\b[a-z]{1,10}[-_]?\d{2,8}\b/gi
const ids=s=>new Set((s.match(code)||[]).map(x=>x.toLowerCase()))
const compare=(a,b)=>b.priority-a.priority||a.file.localeCompare(b.file,'en')

export function focus(docs,query,limit,unreadable){
 const byPath=new Map(),byId=new Map(),frequency=new Map()
 for(const d of docs){
  byPath.set(d.file,d)
  for(const w of d.hits)frequency.set(w,(frequency.get(w)||0)+1)
  d.keys=ids(d.body)
  for(const key of d.keys){
   if(!byId.has(key))byId.set(key,[])
   byId.get(key).push(d)
  }
  const lead=d.body.slice(0,128)
  d.stale=old.test(lead)&&!current.test(lead)
  d.weight=current.test(lead)?1:0
 }
 const found=new Map()
 const includeOld=old.test([...query].join(' '))
 for(const d of docs){
  if(!d.hits.length)continue
  d.priority=d.hits.reduce((n,w)=>n+Math.log(1+docs.length/frequency.get(w)),0)+d.weight
  d.via='direct'
  found.set(d.file,d)
 }
 const ordered=()=>[...found.values()].sort(compare)
 const expand=(doc,via)=>{
  if(!doc||found.has(doc.file))return
  doc.priority=doc.weight/2
  doc.via=via
  found.set(doc.file,doc)
 }
 // One shared-identifier hop only; common codes are too ambiguous.
 for(const d of ordered().filter(d=>!d.stale).slice(0,8)){
  for(const key of d.keys){
   const peers=byId.get(key)
   if(peers.length<=8)for(const peer of peers)expand(peer,'identifier')
  }
 }
 // Follow only relative .md links already in the safe docs inventory.
 const visited=new Set()
 for(let depth=0;depth<2;depth++){
  for(const d of ordered().filter(d=>!d.stale&&!visited.has(d.file)).slice(0,20)){
   visited.add(d.file)
   for(const [,link] of d.body.matchAll(/\]\(([^#\s():\\]+\.md)(?:#[^)\s]*)?\)/gi)){
    if(link.startsWith('/'))continue
    expand(byPath.get(path.posix.join(path.posix.dirname(d.file),link)),'link')
   }
  }
 }
 const all=ordered()
 const hide=!includeOld&&all.some(d=>!d.stale)
 const results=[],excluded=[],skipped=[],duplicates=[]
 const seen=new Map()
 let used=0
 for(const d of all){
  if(hide&&d.stale){excluded.push(d.file);continue}
  if(seen.has(d.body)){duplicates.push({file:d.file,sameAs:seen.get(d.body)});continue}
  const size=Math.ceil(Buffer.byteLength(d.body)/4)
  if(used+size>limit||results.length>=20){skipped.push(d.file);continue}
  seen.set(d.body,d.file)
  used+=size
  results.push({file:d.file,body:d.body,via:d.via})
 }
 const warnings=[]
 if(excluded.length)warnings.push(excluded.length+' possibly outdated')
 if(duplicates.length)warnings.push(duplicates.length+' identical')
 if(skipped.length)warnings.push(skipped.length+' over limit')
 if(unreadable.length)warnings.push(unreadable.length+' unreadable')
 const header='Unreviewed'+(warnings.length?' | omitted: '+warnings.join(', '):'')
 const text=[header,...results.map(r=>r.file+' '+r.body)].join('\n')
 return {text,data:{reviewed:false,estimated:used,matches:all.length,results,excluded,duplicates,skipped,unreadable}}
}
