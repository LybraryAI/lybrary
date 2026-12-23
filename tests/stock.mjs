import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ly-stock-'))
const p=f=>path.join(dir,f)
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
function run(...a){return spawnSync(process.execPath,['lybrary',...a],{cwd:dir,encoding:'utf8'})}
function data(...a){const r=run(...a,'--json');assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)}
function write(f,s){fs.mkdirSync(path.dirname(p(f)),{recursive:true});fs.writeFileSync(p(f),s)}
const read=f=>fs.readFileSync(p(f),'utf8')
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),p('lybrary'),{recursive:true})

 const entries=data('search','--offline')
 eq(entries.length,25)
 for(const item of entries){
  const report=data('inspect',item.id,'--offline')
  eq([report.id,report.sha256,report.integrity],[item.id,item.sha256,'verified against catalog'])
 }
 eq(data('list').length,3)
 eq(data('resume').entries.length,0)
 eq(data('stats').calls,0)
 eq(data('config').memory,true)
 eq(fs.readdirSync(p('lybrary')).filter(f=>f.startsWith('.')),[])
 const manifest=JSON.parse(read('lybrary/inventory.json'))
 eq(Object.keys(manifest).filter(f=>f.startsWith('memory/')),['memory/handoff.md'])
 eq(Object.keys(manifest).some(f=>/^(\.|sources.json|retrieval.jsonl|project-index.json)/.test(f)),false)
 eq(data('doctor').version,'1.0.0')
 console.log(n+' stock checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})}
