import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ly-candidate-'))
const p=f=>path.join(dir,f)
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
function run(...a){return spawnSync(process.execPath,['lybrary',...a],{cwd:dir,encoding:'utf8'})}
function data(...a){const r=run(...a,'--json');assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)}
function write(f,s){fs.mkdirSync(path.dirname(p(f)),{recursive:true});fs.writeFileSync(p(f),s)}
const read=f=>fs.readFileSync(p(f),'utf8')
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),p('lybrary'),{recursive:true})

 const version=data('--version').version
 eq(version,JSON.parse(read('lybrary/package.json')).version)
 for(const [candidate,update] of [['0.9.18',false],['1.0.0-rc.2',false],['1.0.0',false],['1.0.1',false],['1.1.0',false],['1.1.1',false],['1.1.2',true]]){
  write('release.json',JSON.stringify({name:'lybrary-core',version:candidate}))
  eq(data('core-check','release.json').update,update)
 }
 eq(run('core-check','https://example.invalid').status,1)
 eq(run('core-check','//example.invalid').status,1)
 write('project.ts','export function costOfPlan() { return 42 }')
 eq(data('ask','costOfPlan','--explain').hits[0].file,'project.ts')
 eq(run('ask','costOfPlan','--explain').status,0)
 eq(run('ask','project.ts:1','--explain').status,0)
 eq(run('ask','missingName','--explain').status,0)
 const original=read('lybrary/memory/handoff.md')
 write('lybrary/memory/handoff.md',original.replace('Status: empty','prior project'))
 write('lybrary/memory/owner.md','local only')
 eq(data('resume').entries[0].body,'prior project')
 eq(data('text','local only').hits.length,0)
 write('.lybrary.json','{"memory":false,"allowOnline":false}')
 eq(data('resume').entries.length,0)
 eq(run('package-check','--online').status,1)
 eq(run('setup','--target','unknown').status,1)
 eq(data('package-check').length,3)
 eq(run('doctor').status,0)
 eq(run('validate').status,0)
 console.log(n+' candidate checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})}
