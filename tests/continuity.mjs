import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ly-continuity-'))
const p=f=>path.join(dir,f)
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
function run(...a){return spawnSync(process.execPath,['lybrary',...a],{cwd:dir,encoding:'utf8'})}
function data(...a){const r=run(...a,'--json');assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)}
function write(f,s){fs.mkdirSync(path.dirname(p(f)),{recursive:true});fs.writeFileSync(p(f),s)}
const read=f=>fs.readFileSync(p(f),'utf8')
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),p('lybrary'),{recursive:true})

 const m='lybrary/memory/handoff.md'
 const owner='\nOWNER ONLY 222'
 const saved=read(m).replace('Status: empty','Status: paused\nPrior cap 27')+owner
 write(m,saved)
 write('docs/queue.md','Use cap 38')
 write('docs/test.md','Draft cap 64')
 const spec=['queue:approved:docs/queue.md','queue:draft:docs/test.md']
 data('map',...spec)
 for(const target of ['codex','claude','gemini']){
  const f=data('setup','--target',target,'--apply').file
  eq(read(f).trim(),data('setup','--manual').block)
  const result=data('brief','queue')
  eq(result.entries.map(e=>e.kind),['checkpoint','verified'])
  eq(result.entries[1].key,'queue')
  eq(result.entries[1].sha256,data('map',...spec,'--dry-run').items[0].sha256)
  eq(JSON.stringify(result).includes('222'),false)
  eq(data('brief','queue','--budget','8').entries[0].kind,'verified')
 }
 for(let i=0;i<10;i++){
  write('docs/queue.md','Use cap '+(i+40))
  eq(data('brief','queue').warnings,['queue changed'])
  eq(data('brief','queue').entries.length,1)
  data('map',...spec)
  eq(data('brief','queue').entries[1].body,'Use cap '+(i+40))
 }
 data('map',spec[0],spec[1].replace('draft','approved'))
 eq(data('brief','queue').warnings,['queue conflict'])
 eq(read(m),saved)
 eq(data('stats').calls,0)
 console.log(n+' continuity checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})}
