import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const src=new URL('../lybrary/',import.meta.url)
let passed=0
function test(label,edit,expect=0){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'Lybrary package '))
 try{
 fs.cpSync(src,dir,{recursive:true})
 const file=p=>path.join(dir,p)
 const write=(p,s)=>fs.writeFileSync(file(p),s)
 const read=p=>fs.readFileSync(file(p),'utf8')
 const manifest='packages/decision-review/lybrary.json'
 const change=data=>write(manifest,JSON.stringify({...JSON.parse(read(manifest)),...data}))
 edit({read,write,change,file})
 const r=spawnSync(process.execPath,['tools/validate.mjs'],{cwd:dir,encoding:'utf8'})
 assert.equal(r.status,expect,label+' '+r.stderr)
 if(expect)assert.match(r.stderr,/INVALID/)
 if(label==='plain skill')assert.match(r.stdout,/inactive local\/release-notes/)
 console.log('PASS',label);passed++
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
test('starter',()=>{})
test('plain skill',({file,read,write})=>{
 fs.mkdirSync(file('packages/release-notes'))
 write('packages/release-notes/SKILL.md',read('docs/authoring.md').split('```markdown')[1].split('```')[0].trim())
})
for(const [key,v] of Object.entries({schemaVersion:2,id:'fake/other',type:'script',version:'1',description:'',license:'',entry:'../index.md',files:['SKILL.md']}))
 test(key,({change})=>change({[key]:v}),1)
test('unlisted file',({write})=>write('packages/handoff/private.md','secret'),1)
test('missing license',({file})=>fs.unlinkSync(file('packages/handoff/LICENSE')),1)
test('wrong skill name',({write,read})=>{const p='packages/handoff/SKILL.md';write(p,read(p).replace('name: handoff','name: other'))},1)
test('wrong route type',({write,read})=>write('index.md',read('index.md').replace('evidence-labels | knowledge','evidence-labels | skill')),1)
test('duplicate active row',({write,read})=>write('index.md',read('index.md')+'\n'+read('index.md').trim().split('\n').at(-1)),1)
console.log(passed,'package checks passed')
