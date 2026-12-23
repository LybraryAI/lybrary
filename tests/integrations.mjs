import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ly-integrations-'))
const p=f=>path.join(dir,f)
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
function run(...a){return spawnSync(process.execPath,['lybrary',...a],{cwd:dir,encoding:'utf8'})}
function data(...a){const r=run(...a,'--json');assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)}
function write(f,s){fs.mkdirSync(path.dirname(p(f)),{recursive:true});fs.writeFileSync(p(f),s)}
const read=f=>fs.readFileSync(p(f),'utf8')
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),p('lybrary'),{recursive:true})

 const owned='\ufeff# Team\r\n\r\nRespect existing instructions.\r\n'
 const manual=data('setup','--manual').block
 for(const [target,file] of [['codex','AGENTS.md'],['gemini','GEMINI.md'],['claude','CLAUDE.md']]){
  const args=['setup','--target',target]
  eq(data(...args).preview,true)
  eq(fs.existsSync(p(file)),false)
  eq(data(...args,'--apply').file,file)
  eq(read(file),manual+'\n')
  eq(data(...args,'--remove','--apply').action,'delete')
  eq(fs.existsSync(p(file)),false)
  write(file,owned)
  eq(data(...args,'--apply').action,'add block')
  eq(read(file),owned+'\r\n\r\n'+manual.replaceAll('\n','\r\n')+'\r\n')
  eq(data(...args,'--apply').action,'unchanged')
  eq(data(...args,'--remove').preview,true)
  eq(data(...args,'--remove','--apply').action,'remove block')
  eq(read(file),owned)
  eq(data(...args,'--remove','--apply').action,'unchanged')
 }
 eq(run('setup','--apply').status,1)
 eq(run('setup','--apply','--dry-run').status,1)
 write('GEMINI.md',manual.replace('Verify','Change'))
 eq(run('setup','--target','gemini','--remove','--apply').status,1)
 eq(read('GEMINI.md'),manual.replace('Verify','Change'))
 fs.linkSync(p('CLAUDE.md'),p('shared.txt'))
 eq(run('setup','--target','claude','--apply').status,1)
 eq(read('shared.txt'),owned)
 console.log(n+' integrations checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})}
