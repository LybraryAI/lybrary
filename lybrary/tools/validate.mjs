import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../',import.meta.url))
const text=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n')
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/
const str=s=>typeof s==='string' && s.trim().length>0
function child(dir,name){
 assert(/^[A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(name)&&!name.endsWith('.')&&fs.readdirSync(dir).includes(name),'missing or invalid component '+name)
 const p=path.join(dir,name)
 assert(!fs.lstatSync(p).isSymbolicLink(),'link '+name)
 return p
}
function inventory(dir,prefix=''){
 return fs.readdirSync(dir).flatMap(n=>{
 const p=child(dir,n)
 if(fs.statSync(p).isDirectory())return inventory(p,prefix+n+'/')
 assert(fs.statSync(p).isFile(),'regular files only')
 return [prefix+n]})
}
export function inspect(dir){
 const files=inventory(dir)
 const spec=files.includes('lybrary.json')?JSON.parse(text(path.join(dir,'lybrary.json'))):null
 const name=path.basename(dir)
 assert(name.length<=64&&slug.test(name),'folder slug')
 if(spec!==null){
 assert(spec.schemaVersion===1 && typeof spec.id==='string' && spec.id.split('/').length===2 && slug.test(spec.id.split('/')[0]) && spec.id.split('/')[1]===name,'schema or id')
 assert(typeof spec.version==='string'&&/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(spec.version),'version')
 assert(str(spec.description)&&str(spec.license)&&['skill','knowledge'].includes(spec.type),'metadata')
 for(const key of ['keywords','use_when','avoid_when','compatible_with']){
  if(Object.hasOwn(spec,key))assert(Array.isArray(spec[key])&&spec[key].length<=32&&spec[key].every(v=>str(v)&&v.length<=200&&!/[\x00-\x1f]/.test(v)),'Invalid '+key)
 }
 assert(Array.isArray(spec.files)&&spec.files.includes('LICENSE')&&spec.files.includes(spec.entry),'file list')
 assert.deepEqual([...spec.files,'lybrary.json'].sort(),files.sort(),'undeclared or missing file')
 assert(str(text(path.join(dir,'LICENSE'))),'empty license')
 }else assert(!files.includes('lybrary.json'),'invalid manifest')
 assert(files.every(f=>f==='LICENSE'||f==='lybrary.json'||f.endsWith('.md')),'Markdown-only profile')
 const entry=spec?.entry??'SKILL.md',type=spec?.type??'skill'
 assert(files.includes(entry)&&entry.endsWith('.md'),'entry')
 const body=text(path.join(dir,entry))
 assert(str(body),'empty entry')
 if(type==='skill'){
 assert(entry==='SKILL.md','skill entry')
 const front=body.match(/^---\n([\s\S]*?)\n---\n([\s\S]+)/)
 assert(front&&str(front[2]),'front matter or body')
 for(const [key,expected] of [['name',name],['description',null]]){
 const matches=[...front[1].matchAll(new RegExp('^'+key+':([^\\n]*)$','gm'))]
 assert(matches.length===1,'missing or repeated '+key)
 const v=matches[0][1].trim().replace(/^(['"])(.*)\1$/,'$2')
 assert(v && (expected?v===expected:v.length<=1024&&!/^[>|]/.test(v)),key)
 }}
 return {entry,type,id:spec?.id??'local/'+name,version:spec?.version??'local'}
}
export function validate(rootDir=root,quiet=false,project=rootDir){
 const root=rootDir
 const packages=child(root,'packages'), all=new Map(),ids=new Set()
 for(const n of fs.readdirSync(packages)){
 try{const pkg=inspect(child(packages,n));all.set('packages/'+n+'/'+pkg.entry,pkg)}
 catch(e){throw Error(n+' — '+e.message)}
 }
 const rows=text(child(root,'index.md')).split('\n').filter(s=>s.startsWith('|')).slice(2)
 const used=new Set()
 for(const row of rows){
 const cells=row.split('|').map(s=>s.trim())
 const [,id,type,status,trigger,link]=cells
 assert(cells.length===7&&slug.test(id)&&trigger&&['active','draft','review','archived','superseded','deprecated'].includes(status),'row '+row)
 if(status!=='active')continue
 assert(!ids.has(id),'duplicate active ID '+id);ids.add(id)
 const p=link.match(/^\[[^\]]+\]\(([^)]+)\)$/)?.[1]
 assert(p,'link '+link)
 const target=p.split('/').reduce(child,p.startsWith('packages/')?root:project)
 assert(fs.statSync(target).isFile()&&p.endsWith('.md'),'invalid target')
 if(p.startsWith('packages/')){
 const pkg=all.get(p)
 assert(pkg&&pkg.type===type&&!used.has(p),'package route '+p)
 used.add(p)
 }else assert(['rule','memory','knowledge'].includes(type)&&p.startsWith(({rule:'rules',memory:'memory',knowledge:'knowledge'})[type]+'/'),'invalid route')
 if(id==='current')assert(p==='memory/handoff.md','current memory')
 if(id==='handoff')assert(p==='packages/handoff/SKILL.md','handoff workflow')
 }
 assert(ids.has('handoff')&&ids.has('current'),'handoff routes')
 const m=text(path.join(project,'memory/handoff.md'))
 const a='<!-- lybrary:begin -->',b='<!-- lybrary:end -->'
 assert(m.split(a).length===2&&m.split(b).length===2&&m.indexOf(a)<m.indexOf(b),'memory boundaries')
 if(quiet)return all; for(const [p,v] of all)console.log(used.has(p)?'active':'inactive',v.id,v.version)
 console.log('OK',ids.size,'active rows')
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url))try{validate()}catch(e){console.error('INVALID',e.message);process.exitCode=1}
