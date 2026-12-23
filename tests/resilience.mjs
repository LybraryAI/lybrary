import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ly-resilience-'))
const p=f=>path.join(dir,f)
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
function run(...a){return spawnSync(process.execPath,['lybrary',...a],{cwd:dir,encoding:'utf8'})}
function data(...a){const r=run(...a,'--json');assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)}
function write(f,s){fs.mkdirSync(path.dirname(p(f)),{recursive:true});fs.writeFileSync(p(f),s)}
const read=f=>fs.readFileSync(p(f),'utf8')
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),p('lybrary'),{recursive:true})

 const mem='lybrary/memory/handoff.md'
 const secret=read(mem).replace('Status: empty','Keep Local Amber')
 fs.mkdirSync(p('team project'))
 const dest='team project/lybrary/'
 const manage=(op,...a)=>data('manage',op,'team project',...a)
 eq(manage('install').preview,true)
 eq(fs.existsSync(p(dest)),false)
 eq(manage('install','--apply').preview,false)
 eq(run('manage','install','team project','--apply').status,1)
 write(dest+'memory/handoff.md',secret)
 write(dest+'owner.md','preserve')
 write(dest+'package.json',JSON.stringify({name:'lybrary-core',version:'0.8.0'}))
 eq(manage('upgrade').from,'0.8.0')
 const upgraded=manage('upgrade','--apply')
 eq(read(dest+'memory/handoff.md'),secret)
 eq(read(dest+'owner.md'),'preserve')
 eq(fs.readFileSync(path.join(upgraded.backup,'memory/handoff.md'),'utf8'),secret)
 eq(run('manage','upgrade','team project','--apply').status,1)
 const saved=manage('uninstall','--apply')
 eq(fs.existsSync(p(dest)),false)
 eq(fs.readFileSync(path.join(saved.backup,'memory/handoff.md'),'utf8'),secret)
 write(mem,secret)
 eq(run('manage','install','team project','--apply').status,1)
 eq(fs.existsSync(p(dest)),false)
 eq(run('manage','uninstall','.','--apply').status,1)
 eq(data('resume').entries[0].body,'Keep Local Amber')
 const index='lybrary/index.md', orig=read(index)
 function interrupt(after){
  const code="const fs=require('node:fs');const orig=fs.renameSync;let i=0;fs.renameSync=(a,b)=>{orig(a,b);if(++i==="+after+")process.exit(66)};process.argv=['node','test','disable','decision-review','--apply'];import('./lybrary/tools/lybrary.mjs')"
  eq(spawnSync(process.execPath,['-e',code],{cwd:dir}).status,66)
 }
 for(const pos of [2,4,5,7]){
  interrupt(pos)
  eq(run('doctor').status,1)
  eq(data('recover').log.includes('Preview'),true)
  eq(data('recover','--apply').log.includes('Recovered'),true)
  eq(read(index),orig)
  eq(read(mem),secret)
  eq(data('doctor').ok,true)
 }
 interrupt(5)
 const altered=read(index)
 write(index,altered+'owner edit\n')
 eq(run('recover','--apply').status,1)
 eq(read(index),altered+'owner edit\n')
 write(index,altered)
 const receipt='lybrary/.pending/receipt.json', journal=read(receipt)
 write(receipt,JSON.stringify({...JSON.parse(journal),pid:process.pid}))
 eq(run('recover','--apply').status,1)
 write(receipt,journal)
 data('recover','--apply')
 eq(read(index),orig)
 eq(data('recover').log.includes('No interrupted'),true)
 write('.lybrary.json',JSON.stringify({memory:false,allowTests:false,allowOnline:false,exclude:['team','team project'.split(' ')[0]+'2']}))
 eq(data('resume').entries.length,0)
 eq(data('brief','Amber').entries.some(e=>e.body.includes('Amber')),false)
 write('src/file.ts','export const value=1')
 write('team/data.md','excluded term')
 write('memory/docs.md','private term')
 const trial=()=>spawnSync(process.execPath,['lybrary','test-edits','--trusted','--',process.execPath,'-e',"for(const n of ['team','memory','lybrary'])if(require('fs').existsSync(n))process.exit(4)"],{cwd:dir,encoding:'utf8',input:JSON.stringify([{file:'src/file.ts',old:'value=1',new:'value=2'}])})
 eq(trial().stderr.includes('Explicit trust'),true)
 write('.lybrary.json',JSON.stringify({memory:false,exclude:['team']}))
 eq(trial().status,0)
 eq(read('src/file.ts'),'export const value=1')
 for(let i=0;i<1200;i++)write('bulk/mod'+i+'.go','package example\nfunc Query'+i+'(){}')
 write('bulk/over.md','x'.repeat(1048577))
 const count=data('preindex').indexed
 eq(count>=1201,true)
 eq(data('ask','Query1199').hits[0].file,'bulk/mod1199.go')
 write('lybrary/.lookup-v1','bad')
 eq(data('preindex').indexed,count)
 eq(data('preindex').reused,count)
 eq(data('text','Amber').hits.length,0)
 eq(read(mem),secret)
 console.log(n+' resilience checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})}
