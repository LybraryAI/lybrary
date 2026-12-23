import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ly-releasefixes-'))
const p=f=>path.join(dir,f)
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
function run(...a){return spawnSync(process.execPath,['lybrary',...a],{cwd:dir,encoding:'utf8'})}
function data(...a){const r=run(...a,'--json');assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)}
function write(f,s){fs.mkdirSync(path.dirname(p(f)),{recursive:true});fs.writeFileSync(p(f),s)}
const read=f=>fs.readFileSync(p(f),'utf8')
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),p('lybrary'),{recursive:true})

 write('docs/decision.md','Reviewed')
 for(const file of ['docs/memory/history.md','docs/Private/foo.md','docs/credentials.md','docs/handoff.md','docs/Memory.md','docs/keys.secret.md']){
  write(file,'CobaltBeacon9')
  eq(run('map','rule:approved:'+file).status,1)
  eq(run('read',file,'1').status,1)
 }
 eq(data('map').candidates,['docs/decision.md'])
 eq(data('lookup','CobaltBeacon9').matches,0)
 eq(data('text','CobaltBeacon9').hits.length,0)
 eq(data('ask','CobaltBeacon9').hits.length,0)
 eq(data('scan').indexed,1)
 for(const broken of ['broken','{"version":1,"files":[{}]}']){
  write('lybrary/project-index.json',broken)
  eq(data('scan','--dry-run').invalidCache,true)
  eq(read('lybrary/project-index.json'),broken)
  eq(data('scan').invalidCache,true)
  eq(data('scan').changed,0)
 }
 data('map','rule:approved:docs/decision.md')
 const zip=JSON.parse(read('lybrary/catalog/catalog.json')).packages[0].filename
 for(const f of ['versions.json','catalog/catalog.json','sources.json','catalog/'+zip,'packages/handoff/SKILL.md']){
  const file='lybrary/'+f, orig=fs.readFileSync(p(file))
  fs.appendFileSync(p(file),'damage')
  eq(run('doctor').status,1)
  write(file,orig)
  eq(data('doctor').ok,true)
 }
 console.log(n+' releasefixes checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})}
