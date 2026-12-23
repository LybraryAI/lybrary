import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {safe,loadMap} from './brief.mjs'
import {validate,inspect} from './validate.mjs'
import {settings} from './settings.mjs'

const join=path.join, read=p=>fs.readFileSync(p,'utf8')
export const sha=data=>createHash('sha256').update(data).digest('hex')
export function digest(p){
 const s=fs.lstatSync(p)
 assert(!s.isSymbolicLink(),'Links unsupported')
 if(s.isDirectory())return sha(JSON.stringify(fs.readdirSync(p).sort().map(n=>[n,digest(join(p,n))])))
 assert(s.isFile()&&s.nlink===1,'Expected a regular file')
 return sha(fs.readFileSync(p))
}
export function versions(dir){
 return Object.fromEntries(fs.readdirSync(join(dir,'packages')).sort().map(n=>{
 const p=join(dir,'packages',n)
 const {id,version}=inspect(p)
 return [n,{id,version,sha256:digest(p)}]
 }))
}

export function audit(root){
  try{
   assert.deepEqual(JSON.parse(read(safe(root,'versions.json'))),versions(root))
  }catch{throw Error('Check versions.json and installed package contents')}
  try{
   loadMap(safe(root,'sources.json',true))
  }catch{throw Error('Check sources.json')}
  try{
   const data=JSON.parse(read(safe(root,'catalog/catalog.json')))
   assert(data.schemaVersion===1&&Array.isArray(data.packages)&&data.packages.length)
   const seen=new Set()
   for(const r of data.packages){
    assert(!seen.has(r.id)&&/^[a-z0-9-]+\/[a-z0-9-]+$/.test(r.id)&&/^\d+\.\d+\.\d+$/.test(r.version))
    seen.add(r.id)
    assert.equal(r.filename,r.id.replace('/','--')+'-'+r.version+'.zip')
    const file=safe(root,'catalog/'+r.filename)
    assert.equal(fs.statSync(file).size,r.bytes)
    assert.equal(sha(fs.readFileSync(file)),r.sha256)
   }
  }catch{throw Error('Check catalog/catalog.json and bundled archives')}
}

// The installer uses its own trusted modules to inspect the target as data.
export function diagnose(root){
 assert(!fs.lstatSync(join(root,'.pending'),{throwIfNoEntry:false}),'Pending transaction. Run recover.')
 const config=settings(path.dirname(path.resolve(root)))
 const manifest=JSON.parse(read(safe(root,'package.json')))
 assert(manifest.name==='lybrary-core'&&manifest.main==='tools/cli.mjs','Unexpected Core entry point.')
 const packages=validate(root,true).size
 audit(root)
 const ok=Number(process.versions.node.split('.')[0])>=22
 return {ok,version:manifest.version,node:process.version,packages,offline:true,index:fs.existsSync(join(root,'.lookup-v1')),config}
}
