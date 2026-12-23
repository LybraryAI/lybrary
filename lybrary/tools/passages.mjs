import {indexed} from './local-index.mjs'
import {excluded,settings,privatePath} from './settings.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {safe} from './brief.mjs'

const type=/\.(?:md|mdx|[cm]?[jt]sx?|go|rs|py|json|ya?ml|css|toml)$/i
const ignore=/^(?:node_modules|vendor|dist|out|coverage|build|lybrary|__pycache__|venv|fixtures?|__fixtures__|snapshots?|__snapshots__|secrets?|credentials?|private|memory|drafts?|target)$/i
const blocked=/(?:^|[._-])(?:secrets?|credentials?|private|tokens?|lock|env(?=\.(?:json|ya?ml|toml)$)|passwords?|min|generated)(?:[._-]|$)/i
const component=s=>/^[a-z0-9_][a-z0-9_.-]*$/i.test(s)&&!s.endsWith('.')&&!ignore.test(s)
export function eligible(file){
 return type.test(file)&&file.split('/').every(component)&&!blocked.test(path.posix.basename(file))
}
const testing=/(?:^|\/)(?:tests?|__tests__|specs?)(?:\/|[._-])|[._-](?:test|spec)s?\./i
export function *walk(base,evidence,dir='',rules=settings(base)){
 for(const ent of fs.readdirSync(path.join(base,dir),{withFileTypes:true})){
  if(ent.isSymbolicLink()||!component(ent.name))continue
  const f=dir?dir+'/'+ent.name:ent.name
  if(!evidence&&/(^|\/)(tests?|__tests__)$/i.test(f))continue
  if(privatePath(f)||rules.exclude.length&&excluded(base,f))continue
  if(ent.isDirectory())yield* walk(base,evidence,f,rules)
  else if(ent.isFile()&&eligible(f))yield f
 }
}
export function read(base,file){
 assert(eligible(file)&&!excluded(base,file),'Unsupported source path')
 const p=safe(base,file),s=fs.lstatSync(p)
 assert(s.isFile()&&s.size<=1048576,'Expected a regular file up to 1 MiB')
 const raw=fs.readFileSync(p)
 const text=new TextDecoder('utf-8',{fatal:true}).decode(raw)
 assert(!text.includes('\0'),'Binary file')
 return {lines:text.split(/\r?\n/),sha256:createHash('sha256').update(raw).digest('hex')}
}
function snippet(doc,file,a,b,matched=[],heading=''){
 const body=doc.lines.slice(a,b).join('\n')
 return {file,start:a+1,end:b,sha256:doc.sha256,heading,matched,body,estimate:Math.ceil(Buffer.byteLength(body)/4)}
}
export function passage(base,file,range,hash){
 const doc=read(base,file)
 const m=/^([1-9]\d*)-([1-9]\d*)$/.exec(range)
 assert(m&&+m[1]<=+m[2]&&+m[2]<=doc.lines.length&&+m[2]-m[1]<200,'Expected inclusive START-END within file (max 200 lines)')
 if(hash)assert(/^[0-9a-f]{12,64}$/.test(hash)&&doc.sha256.startsWith(hash),'Source changed or invalid digest. Repeat lookup.')
 return snippet(doc,file,+m[1]-1,+m[2])
}
const words=s=>s.match(/(?:--)?[\p{L}\p{N}_]+(?:-[\p{L}\p{N}_]+)*/gu)||[]
const stop=new Set('a of for an the can how what and to is with this that should from on in using do does it are why where when'.split(' '))
const declaration=/^\s*(?:(?:export|default|async|pub|public|private|static|abstract)\s+)*(?:class|function|func(?:\s+\([^)]*\))?|fn|struct|def|type|interface|const|let|var)\s+([\w$]+)/
function sections(lines){
 const headers=[],fences=[]
 let open=null
 for(const [i,line] of lines.entries()){
  const fence=/^ {0,3}(`{3,}|~{3,})/.exec(line)
  if(open){
   if(fence&&fence[1][0]===open.mark[0]&&fence[1].length>=open.mark.length&&!line.slice(fence[0].length).trim()){
    fences.push([open.i,i+1]);open=null
   }
  }else if(fence)open={mark:fence[1],i}
  else if(/^ {0,3}#{1,6}\s/.test(line))headers.push(i)
 }
 if(open)fences.push([open.i,lines.length])
 return {headers,fences}
}
function spans(doc,file,terms){
 const markdown=/\.mdx?$/i.test(file)
 const {lines}=doc
 const {headers,fences}=markdown?sections(lines):{headers:[],fences:[]}
 let h=-1
 const groups=[]
 for(let i=0;i<lines.length;i++){
  if(i===headers[h+1])h++
  const line=lines[i]
  if(line.length>8000)continue
  const low=line.toLowerCase()
  if(!terms.some(t=>low.includes(t)))continue
  const parts=new Set(words(low))
  const hits=terms.filter(t=>parts.has(t)||t.startsWith('--')&&[...parts].some(p=>p.startsWith(t+'-')))
  if(!hits.length)continue
  const decl=declaration.exec(line)?.[1]?.toLowerCase()
  const exact=hits.includes(decl)
  const title=markdown&&i===headers[h]
  let a=Math.max(0,i-4),b=Math.min(lines.length,i+8)
  if(markdown){
   const left=headers[h]??0,right=headers[h+1]??lines.length
   if(right-left<=42){a=left;b=right}
   else {a=Math.max(left,i-6);b=Math.min(right,i+9)}
   for(const [x,y] of fences)if(x<b&&y>a){a=Math.min(a,x);b=Math.max(b,y)}
  }else if(exact){
   a=i
   const indent=line.search(/\S/)
   for(let j=i+1;j<Math.min(lines.length,i+72);j++){
    if(!lines[j].trim())continue
    if(lines[j].search(/\S/)<=indent&&(/^\s*}[;,\s]*$/.test(lines[j])||declaration.test(lines[j]))){
     b=j+Number(/^\s*}/.test(lines[j]));break
    }
   }
  }
  const heading=h>=0?lines[headers[h]].trim():''
  const prev=groups.at(-1)
  const weight=exact?18:title?15:markdown?7:/^\s*(?:export\s*\{|import |\*|[/][/])/.test(line)?-3:5
  if(prev&&a<=prev.b&&b-prev.a<=75&&prev.heading===heading){
   if(exact&&prev.weight!==18)prev.line=i
   if(exact)prev.declarations++
   prev.b=Math.max(b,prev.b);prev.weight=Math.max(weight,prev.weight)
   hits.forEach(t=>prev.hits.add(t));prev.n++
  }else groups.push({declarations:Number(exact),a,b,heading,weight,hits:new Set(hits),n:1,line:i})
 }
 return groups.map(g=>({...g,doc,file,markdown}))
}
const assertion=/\b(?:assert(?:\.\w+)?|expect|raises|should|toEqual|toBe|toThrow)\b/
function pinAssertion(g,terms){
 const lines=g.doc.lines
 const start=Math.max(0,g.a-2),end=Math.min(lines.length,g.b+3)
 let best=-1,score=0
 for(let i=start;i<end;i++){
  if(!assertion.test(lines[i]))continue
  const nearby=lines.slice(Math.max(start,i-3),i+3).join(' ').toLowerCase()
  const hits=terms.filter(t=>nearby.includes(t)).length
  if(hits>score){best=i;score=hits}
 }
 if(best<0)return
 g.score+=12
 g.a=Math.max(start,best-3)
 g.b=Math.min(end,best+4)
 g.line=best
 g.assertion=best+1
}
export function buildIndex(base){
 const unreadable=[]
 const stats=indexed(base,walk(base,true),[],words,read,()=>{},unreadable,false)
 assert(stats.persisted,'Could not save local index')
 return {...stats,unreadable}
}
export function queryTerms(query){
 const terms=[...new Set(words(query.toLowerCase()).filter(t=>t.length>=2&&!stop.has(t)))]
 assert(terms.length<=24,'Use at most 24 search terms')
 return terms
}
export function hybrid(base,query,budget,evidence=false,auto=false,refresh=false,files=undefined,includeContext=false,otherFiles){
 const terms=queryTerms(query)
 const candidates=[],unreadable=[]
 const accept=(doc,file)=>{for(const g of spans(doc,file,terms))candidates.push(g)}
 let index
 if(auto&&terms.length&&files===undefined)index=indexed(base,walk(base,true),terms,words,read,accept,unreadable,refresh)
 else if(terms.length)for(const file of files??walk(base,evidence)){
  let doc
  try{doc=read(base,file)}catch{unreadable.push(file);continue}
  for(const g of spans(doc,file,terms))candidates.push(g)
 }
 const direct=!includeContext&&auto&&terms.length===1&&candidates.reduce((n,c)=>n+(kind(c.file)==='source'?c.declarations:0),0)===1
 if(auto&&budget===undefined)budget=direct?480:terms.length<=2?900:terms.length<=5?1200:1500
 assert(Number.isSafeInteger(budget)&&budget>0,'Use a positive integer budget')
 const hints=words(query.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ')).map(s=>s.toLowerCase()).filter(t=>t.length>=3)
 const freq=new Map(terms.map(t=>[t,candidates.filter(g=>g.hits.has(t)).length]))
 for(const c of candidates){
  c.score=c.weight+Math.min(6,c.n*2)+[...c.hits].reduce((n,t)=>n+7+Math.log((1+candidates.length)/freq.get(t)),0)
  if(auto&&kind(c.file)==='test')pinAssertion(c,terms)
  const pathWords=c.file.toLowerCase().split(/[^a-z0-9]+/)
  if(hints.some(t=>pathWords.includes(t)))c.score+=5
  if(!c.markdown&&/(?:\bif\s*\(|\bthrow\b|\|\||\?\?)/.test(c.doc.lines.slice(c.a,c.b).join(' ')))c.score+=5
  if(/(?:^|\/)(?:blog|archive|changelog|release-notes|examples?|playground)(?:[./-]|$)/i.test(c.file))c.score-=12
 }
 candidates.sort((a,b)=>b.score-a.score||a.file.localeCompare(b.file,'en')||a.a-b.a)
 if(direct){
  const i=candidates.findIndex(c=>kind(c.file)==='source'&&c.weight===18)
  candidates.unshift(...candidates.splice(i,1))
 }else if(evidence){
  const priority=[]
  for(const role of ['source','test','docs']){
   const g=candidates.find(c=>kind(c.file)===role)
   if(g)priority.push(g)
  }
  candidates.unshift(...priority)
  for(const g of priority)candidates.splice(candidates.lastIndexOf(g),1)
 }
 const results=[],seen=new Set()
 let estimated=0
 // Prefer one passage from each relevant file before filling gaps.
 for(const repeat of [false,true]){
  for(const g of candidates){
   if(results.length>=(direct?1:auto?5:7))break
   if(direct&&g!==candidates[0])break
   if(!repeat&&seen.has(g.file))continue
   if(!repeat&&results.filter(r=>/\.mdx?$/i.test(r.file)===g.markdown).length>=3)continue
   if(results.some(r=>r.file===g.file&&g.a<r.end&&g.b>=r.start))continue
   if(g.score<Math.max(10,(candidates[0]?.score||0)*0.31))continue
   let r=snippet(g.doc,g.file,g.a,g.b,[...g.hits],g.heading)
   const room=budget-estimated
   if(r.estimate>room||r.estimate>(evidence&&testing.test(g.file)?280:750)){
    if(g.markdown&&sections(g.doc.lines).fences.some(([a,b])=>g.line+5>a&&g.line-2<b))continue
    r=snippet(g.doc,g.file,Math.max(g.a,g.line-2),Math.min(g.b,g.line+5),[...g.hits],g.heading)
    r.partial=true
   }
   if(r.estimate>room)continue
   if(evidence){
    r.role=kind(g.file)
    if(g.assertion&&r.start<=g.assertion&&g.assertion<=r.end)r.assertionLine=g.assertion
    r.matched=r.matched.filter(t=>r.body.toLowerCase().includes(t))
    if(!r.matched.length)continue
   }
   seen.add(g.file);results.push(r);estimated+=r.estimate
  }
 }
 if(otherFiles){
  for(const g of candidates){
   if(seen.has(g.file)||kind(g.file)!=='source')continue
   seen.add(g.file)
   otherFiles.push({file:g.file,line:g.line+1})
   if(otherFiles.length===8)break
  }
 }
 return {...(auto?{index,strategy:direct?'direct':'evidence'}:{}),...(evidence?{evidence:audit(results,terms)}:{}),reviewed:false,estimated,budget,matches:candidates.length,omitted:candidates.length-results.length,unreadable,results}
}
export function render(r){
 return r.file+':'+r.start+'-'+r.end+' @'+r.sha256.slice(0,12)+(r.partial?' excerpt':'')+'\n'+r.body
}


function kind(file){
 return testing.test(file)?'test':/\.mdx?$/i.test(file)?'docs':/\.(json|toml|ya?ml|css)$/i.test(file)?'config':'source'
}
export function audit(results,terms){
 const missing=['source','test','docs'].filter(k=>!results.some(r=>r.role===k))
 const unmatched=terms.filter(t=>!results.some(r=>r.matched.includes(t)))
 const values=new Map()
 for(const r of results){
  for(const m of r.body.matchAll(/\b([\w-]+)\s*(?:=|:)\s*(true|false)\b/gi)){
   const key=m[1].toLowerCase()
   if(!terms.includes(key))continue
   if(!values.has(key))values.set(key,new Set())
   values.get(key).add(m[2].toLowerCase())
  }
 }
 const mixed=[...values.keys()].filter(k=>values.get(k).size>1)
 return {missing,unmatched,mixed,partial:results.some(r=>r.partial),verified:false}
}
export function advice(e){
 return ['Evidence review',e.missing.length&&'missing '+e.missing.join(','),
  e.unmatched.length&&'unmatched '+e.unmatched.join(','),
  e.mixed.length&&'check opposing boolean examples for '+e.mixed.join(','),
  e.partial&&'partial excerpts','Verify an edge case against source and tests before relying on this.'].filter(Boolean).join(' | ')
}
