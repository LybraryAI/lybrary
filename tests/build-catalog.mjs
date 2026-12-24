import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {prepare} from '../lybrary/tools/publish.mjs'
const root=fileURLToPath(new URL('../lybrary/',import.meta.url))
const catalog=path.join(root,'catalog')
const file=path.join(catalog,'catalog.json')
const packages=JSON.parse(fs.readFileSync(file)).packages.filter(r=>['handoff','decision-review','release-notes','evidence-labels'].includes(r.id.split('/')[1]))
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-build-'))
try{
 for(const row of fs.readFileSync(new URL('skills.txt',import.meta.url),'utf8').trim().split(/\r?\n/)){
  const [name,description,tags,steps,format,input,example,test,limit]=row.split('|')
  if(!limit||!/^[a-z0-9-]+$/.test(name))throw Error('Invalid row '+name)
  const dir=path.join(tmp,name)
  fs.mkdirSync(dir)
  const manifest={schemaVersion:1,id:'lybrary/'+name,version:'1.0.0',type:'skill',description,keywords:tags.split(' '),use_when:[description,input],avoid_when:[limit],entry:'SKILL.md',license:'MIT',files:['SKILL.md','LICENSE']}
  fs.writeFileSync(path.join(dir,'lybrary.json'),JSON.stringify(manifest,null,2)+'\n')
  fs.writeFileSync(path.join(dir,'SKILL.md'),['---','name: '+name,'description: '+description,'---','','# '+name.replaceAll('-',' '),'',description+' Outside scope — '+limit+'.','','## Procedure','',steps,'',format,'','## Example','',input,'',example,'','## Acceptance check','',test,''].join('\n'))
  fs.writeFileSync(path.join(dir,'LICENSE'),fs.readFileSync(path.join(root,'LICENSE'),'utf8').replaceAll('\r\n','\n'))
  const {record,zip}=prepare(dir)
  fs.writeFileSync(path.join(catalog,record.filename),zip)
  packages.push(record)
 }
 const sources=fileURLToPath(new URL('../catalog-src/',import.meta.url))
 for(const name of fs.readdirSync(sources).sort()){
  const dir=path.join(sources,name)
  if(!fs.statSync(dir).isDirectory())continue
  const {record,zip}=prepare(dir)
  if(packages.some(p=>p.id===record.id))throw Error('Duplicate package '+record.id)
  fs.writeFileSync(path.join(catalog,record.filename),zip)
  packages.push(record)
 }
 fs.writeFileSync(file,JSON.stringify({schemaVersion:1,packages},null,2)+'\n')
 const {createHash}=await import('node:crypto')
 const inventory=path.join(root,'inventory.json')
 const hashes=JSON.parse(fs.readFileSync(inventory,'utf8'))
 for(const filename of ['catalog.json',...packages.map(p=>p.filename)]){
  hashes['catalog/'+filename]=createHash('sha256').update(fs.readFileSync(path.join(catalog,filename))).digest('hex')
 }
 fs.writeFileSync(inventory,JSON.stringify(hashes,null,2)+'\n')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
