import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ly-defaults-'))
const p=f=>path.join(dir,f)
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
function run(...a){return spawnSync(process.execPath,['lybrary',...a],{cwd:dir,encoding:'utf8'})}
function data(...a){const r=run(...a,'--json');assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)}
function write(f,s){fs.mkdirSync(path.dirname(p(f)),{recursive:true});fs.writeFileSync(p(f),s)}
const read=f=>fs.readFileSync(p(f),'utf8')
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),p('lybrary'),{recursive:true})
 eq(data('doctor').ok,true)
 eq(data('config').contextTokens,1500)
 eq(data('core-check').update,null)
 write('new.json',JSON.stringify({name:'lybrary-core',version:'2.0.0'}))
 eq(data('core-check','new.json').update,true)
 eq(data('core-check','lybrary/package.json').update,false)
 eq(data('package-check'),data('check'))
 write('docs/a.md','privateblue')
 write('avoid/mod.py','privateblue')
 write('test.py','def publicblue(): pass')
 write('.lybrary.json',JSON.stringify({allowOnline:false,allowTests:false,readerBytes:900,contextTokens:99,exclude:['docs/a.md','avoid'],memory:false}))
 eq(data('doctor').config.readerBytes,900)
 eq(data('ask','publicblue','--explain').explanation.matches[0].file,'test.py')
 eq(data('text','privateblue').hits.length,0)
 eq(data('map','--dry-run').candidates.length,0)
 eq(data('preindex').indexed,2)
 eq(data('ask','privateblue').hits.length,0)
 eq(run('read','avoid/mod.py','1').status,1)
 eq(data('brief').budget,99)
 eq(data('resume').entries.length,0)
 eq(run('check','--online').status,1)
 eq(data('brief','--budget','512').budget,512)
 for(const obj of [{foo:true},{exclude:['..']},{contextTokens:-1},{readerBytes:128},{allowTests:'yes'}]){
  write('.lybrary.json',JSON.stringify(obj))
  eq(run('doctor').status,1)
 }
 console.log(n+' defaults checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})}

