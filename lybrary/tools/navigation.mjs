import assert from 'node:assert/strict'
import {read,walk} from './passages.mjs'
import {shortlist,expand} from './locations.mjs'

const identifier=/^[A-Za-z_]\w{0,119}$/
const py=/^(\s*)(?:async\s+)?def\s+(\w+)\s*\(/
const js=/^(\s*)(?:(?:export|default|async|public|static|private|protected|abstract|readonly)\s+)*(?:function\s*\*?\s*([A-Za-z_]\w*)|(?:var|let|const)\s+(\w+)\s*=\s*(?:async\s*)?(?=function|\(?[^;]*=>)|([A-Za-z_]\w*)\s*(?:<[^>]*>)?\s*\()/
function decl(line,python){
 if(!python){
  const other=/^\s*(?:func\s+(?:\([^)]*\)\s*)?|(?:(?:pub(?:\([^)]*\))?|async|unsafe|const)\s+)*fn\s+)([a-zA-Z_]\w*)/.exec(line)
  if(other)return {name:other[1],indent:line.search(/\S/)}
 }
 const m=(python?py:js).exec(line)
 if(!m||m[4]&&!/\)\s*(?::[^{}]*)?\s*\{/.test(line))return
 const name=m[2]||m[3]||m[4]
 if(/^(if|for|while|switch|catch|return|throw|with)$/.test(name))return
 return {name,indent:m[1].length,method:!!m[4]}
}
function pythonEnd(lines,i,indent){
 let signature=true,end=i
 for(let j=i;j<lines.length;j++){
  const line=lines[j]
  if(!line.trim()||line.trimStart().startsWith('#'))continue
  if(!signature&&line.search(/\S/)<=indent)break
  end=j
  if(signature&&/\)\s*(?:->[^#]*)?:/.test(line))signature=false
 }
 return end
}
// Treat ordinary strings, comments and template strings as opaque while counting braces.
function jsEnd(lines,i){
 let comment=false,quote='',body=false,depth=0,parens=0,closed=false
 for(let j=i;j<lines.length;j++){
  const line=lines[j]
  for(let k=0;k<line.length;k++){
   const c=line[k],next=line[k+1]
   if(comment){if(c==='*'&&next==='/'){comment=false;k++}continue}
   if(quote){if(c==='\\')k++;else if(c===quote)quote='';continue}
   if(c==='/'&&next==='/')break
   if(c==='/'&&next==='*'){comment=true;k++;continue}
   if(c==="'"&&/[a-zA-Z_]/.test(next)&&line[k+2]!=="'"&&/\bfn\b/.test(lines[i]))continue
   if(c==="'"||c==='"'||c.charCodeAt(0)===96){quote=c;continue}
   if(!body){
    if(c==='(')parens++
    if(c===')'&&--parens===0)closed=true
    if(c==='='&&next==='>')closed=true
    if(c===';'&&parens===0)return closed?j:-1
    if(c!=='{'||!closed||parens!==0)continue
    body=true
   }
   if(c==='{')depth++
   if(c==='}'&&--depth===0)return j
  }
  if(!body&&closed&&/=>\s*[^{}\s].*[^,(\s]$/.test(line))return j
  if(!body&&j-i>=24)return -1
 }
 return -1
}
export function findFunction(lines,file,spec){
 const m=/^([A-Za-z_]\w{0,119})(?:@([1-9]\d*))?$/.exec(spec)
 assert(m&&/\.(py|go|rs|[cm]?[jt]sx?)$/i.test(file),'Use Python, JS/TS, Go or Rust and NAME or NAME@LINE')
 const python=/\.py$/i.test(file)
 const matches=[]
 for(let i=0;i<lines.length;i++){
  const d=decl(lines[i],python)
  if(d?.name!==m[1]||m[2]&&Number(m[2])!==i+1)continue
  const end=python?pythonEnd(lines,i,d.indent):jsEnd(lines,i)
  if(end<0)continue
  let start=i
  while(start>0&&lines[start-1].trimStart().startsWith('@'))start--
  matches.push({start:start+1,end:end+1,declaration:i+1})
 }
 assert(matches.length,'No supported function boundary. Try refs and read.')
 if(matches.length>1){
  const choices=matches.slice(0,6).map(x=>{
   const sig=lines[x.declaration-1].trim().slice(0,90)
   let owner=''
   if(python)for(let i=x.declaration-2;i>=0;i--){
    if(!lines[i].trim()||lines[i].search(/\S/)>=lines[x.declaration-1].search(/\S/))continue
    owner=/^\s*class\s+(\w+)/.exec(lines[i])?.[1]||''
    break
   }
   return (owner?owner+' ':'')+m[1]+'@'+x.declaration+' '+sig
  })
  throw Error('Use NAME@LINE to choose among '+choices.join(' | '))
 }
 return matches[0]
}
export function navigate(base,file,spec,fn,hash,session){
 const doc=read(base,file)
 const m=/^([1-9]\d*)(?:-([1-9]\d*))?$/.exec(spec)
 assert(fn||m,'Use START or START-END')
 const range=fn?findFunction(doc.lines,file,spec):{start:+m[1],end:Math.min(doc.lines.length,+(m[2]||doc.lines.length))}
 assert(range.start<=range.end,'Invalid line range')
 let bytes=0,end=range.start-1
 const cap=fn?6400:4000
 while(end<range.end&&end-range.start+1<(fn?140:65)){
  bytes+=Buffer.byteLength(doc.lines[end])+1
  if(bytes>cap)break
  end++
 }
 assert(end>=range.start,'First line exceeds the read limit. Use passage directly.')
 const current=expand(base,file,range.start+'-'+end,hash||doc.sha256,session)
 return {...current,range,sha256:doc.sha256,next:end<range.end?(end+1)+'-'+range.end:null}
}
export function refs(base,symbol){
 assert(identifier.test(symbol),'Use a simple identifier')
 const candidates=shortlist(base,[symbol])??walk(base,true)
 const word=new RegExp('\\b'+symbol+'\\b'),call=new RegExp('\\b'+symbol+'\\s*\\(')
 const named=new RegExp('^\\s*(?:export\\s+)?(?:class|const|let|var|interface|type)\\s+'+symbol+'\\b')
 const groups={definition:[],import:[],call:[],reference:[]}
 let total=0,unreadable=0
 for(const file of candidates){
  if(!/\.(py|go|rs|[cm]?[jt]sx?)$/i.test(file))continue
  let doc
  try{doc=read(base,file)}catch{unreadable++;continue}
  const python=/\.py$/i.test(file)
  let scope=''
  for(const [i,line] of doc.lines.entries()){
   if(line.length>8000||/^\s*(?:#|\/\/|\*)/.test(line))continue
   const d=decl(line,python)
   if(d)scope=d.name
   else if(/^\S/.test(line))scope=''
   if(!word.test(line))continue
   const type=d?.name===symbol||named.test(line)?'definition':
    /^\s*(?:from\s+|import\s+|use\s+)|\brequire\s*\(/.test(line)?'import':call.test(line)?'call':'reference'
   total++
   if(groups[type].length<12)groups[type].push({file,line:i+1,type,scope:type==='call'?scope:undefined})
  }
 }
 const hits=[]
 for(let i=0;i<12;i++)for(const g of Object.values(groups))if(g[i]&&hits.length<12)hits.push(g[i])
 return {hits,omitted:total-hits.length,unreadable}
}

export function calls(lines,name){
 const called=new Set()
  for(const line of lines){
   if(/^\s*(?:#|\/\/|\*)/.test(line))continue
   for(const m of line.matchAll(/\b([A-Za-z_]\w{1,119})\s*\(/g)){
    if(m[1]!==name&&!/^(?:if|for|while|return|switch|catch|range|len|str|int|bool|print|isinstance|super|new|Ok|Some|Err)$/.test(m[1]))called.add(m[1])
    if(called.size>=8)break
   }
   if(called.size>=8)break
  }
 return [...called]
}
// Return likely definition sites and consumers, plus a bounded one-hop call map.
export function related(base,name){
 const data=refs(base,name),called=new Set(),sites=[]
 for(const d of data.hits.filter(h=>h.type==='definition').slice(0,2)){
  const doc=read(base,d.file)
  let range
  try{range=findFunction(doc.lines,d.file,name+'@'+d.line)}catch{continue}
  for(const fn of calls(doc.lines.slice(range.start-1,Math.min(range.end,range.start+139)),name))if(called.size<8)called.add(fn)
 }
 if(called.size){
  const files=shortlist(base,[...called])??walk(base,true)
  const found=new Set(),names=[...called]
  for(const file of files){
   if(!/\.(py|go|rs|[cm]?[jt]sx?)$/i.test(file)||testingPath(file))continue
   let lines
   try{lines=read(base,file).lines}catch{continue}
   const python=/\.py$/i.test(file)
   for(let i=0;i<lines.length;i++){
    if(lines[i].length>8000)continue
    if(!names.some(token=>lines[i].includes(token)))continue
    const d=decl(lines[i],python)
    if(d&&called.has(d.name)&&!found.has(d.name)){
     sites.push({file,line:i+1,type:'callee '+d.name})
     found.add(d.name)
    }
   }
   if(found.size===called.size)break
  }
 }
 return {...data,hits:[...data.hits,...sites],neighbors:[...called]}
}
function testingPath(file){return /(?:^|\/)(?:tests?|__tests__)(?:\/|[._-])|[._-]tests?\./i.test(file)}
