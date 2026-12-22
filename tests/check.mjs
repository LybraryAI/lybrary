// Optional lab checks. No network, dependencies, or writes to the installed starter.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
const src=fileURLToPath(new URL('../lybrary/',import.meta.url))
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'Lybrary test '))
const read=p=>fs.readFileSync(path.join(tmp,p),'utf8')
const write=(p,s)=>fs.writeFileSync(path.join(tmp,p),s)
let count=0
function test(name,run){run();console.log('PASS',name);count++}
function available(index){
 const entries=new Map()
 for(const line of index.split(/\r?\n/).filter(l=>l.startsWith('|')).slice(2)){
  const [,id,type,state,when,link]=line.split('|').map(x=>x.trim())
  if(state!=='active')continue
  assert(!entries.has(id),'duplicate ID')
  const p=link.match(/^\[.+?\]\((.+)\)$/)?.[1]
  assert(p && /^[a-zA-Z0-9_.\/-]+$/.test(p),'invalid path')
  let dir=tmp
  for(const part of p.split('/')){
   assert(fs.readdirSync(dir).includes(part),'missing or wrong case')
   dir=path.join(dir,part)
   assert(!fs.lstatSync(dir).isSymbolicLink(),'unexpected link')
  }
  assert(fs.statSync(dir).isFile())
  entries.set(id,{p,type,when})
 }
 return entries
}
const begin='<!-- lybrary:begin -->',end='<!-- lybrary:end -->'
function replaceBlock(s,body){
 assert(s.split(begin).length===2 && s.split(end).length===2 && s.indexOf(begin)<s.indexOf(end),'invalid boundaries')
 return s.slice(0,s.indexOf(begin)+begin.length)+'\n'+body+'\n'+s.slice(s.indexOf(end))
}
try{
 fs.cpSync(src,tmp,{recursive:true})
 const index=read('index.md'),entry=read('lybrary.md'),rows=available(index)
 const memory=rows.get('current').p,skill=rows.get('handoff').p
 test('entry budget, index link and license',()=>{
  assert(entry.trim().split(/\s+/).length<250 && entry.includes('(index.md)'))
  assert(read('LICENSE').includes('LybraryAI'))
 })
 test('both handoff routes and skill metadata',()=>{
  assert.equal(rows.get('current').type,'memory')
  assert.equal(rows.get('handoff').type,'skill')
  for(const r of [rows.get('current'),rows.get('handoff')]) assert.match(r.when,/resume a handoff/)
  assert.match(read(skill),/^---\r?\nname: handoff\r?\ndescription: .+\r?\n---/)
 })
 const old=read(memory)
 test('checkpoint structure',()=>{replaceBlock(old,'test');assert.match(old,/Status: (empty|paused|blocked|complete)/)})
 const extra=(id,state,p)=>index.trimEnd()+'\n| '+id+' | memory | '+state+' | resume | [Link]('+p+') |'
 test('reject two active versions',()=>assert.throws(()=>available(extra('current','active',memory)),/duplicate ID/))
 test('reject wrong case',()=>assert.throws(()=>available(index.replace('SKILL.md','Skill.md')),/wrong case/))
 test('reject missing file',()=>assert.throws(()=>available(index.replace('SKILL.md','missing.md')),/missing/))
 test('reject parent traversal',()=>assert.throws(()=>available(extra('escape','active','../outside.md')),/missing/))
 test('ignore draft, retired and 100 unlisted files',()=>{
  for(let i=0;i<100;i++)write('note'+i+'.md','Status: published')
  for(const state of ['draft','superseded'])assert.deepEqual(available(extra('current',state,'note1.md')),rows)
 })
 test('refuse malformed memory markers',()=>{
  for(const s of [old+begin,old.replace(end,''),end+begin])assert.throws(()=>replaceBlock(s,'test'),/boundaries/)
 })
 test('simulate two saves, reopen, preserve owner notes',()=>{
  const note='Owner text — keep exactly.'
  let s=old+note
  for(const status of ['paused','complete']){
   write(memory,replaceBlock(s,'Status: '+status+'\nDecision: keep local'))
   s=read(available(read('index.md')).get('current').p)
   assert(s.endsWith(note) && s.includes('Status: '+status))
   assert.equal(s.slice(s.indexOf(end)),(old+note).slice((old+note).indexOf(end)))
  }
  assert(!s.includes('Status: paused'))
 })
 console.log(count,'checks passed. Fixture simulation only, not an AI benchmark.')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
