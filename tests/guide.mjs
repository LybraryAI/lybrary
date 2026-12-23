import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ly-guide-'))
const p=f=>path.join(dir,f)
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
function run(...a){return spawnSync(process.execPath,['lybrary',...a],{cwd:dir,encoding:'utf8'})}
function data(...a){const r=run(...a,'--json');assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)}
function write(f,s){fs.mkdirSync(path.dirname(p(f)),{recursive:true});fs.writeFileSync(p(f),s)}
const read=f=>fs.readFileSync(p(f),'utf8')
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),p('lybrary'),{recursive:true})

 const docs=p('lybrary/docs')
 for(const f of fs.readdirSync(docs).filter(f=>f.endsWith('.md'))){
  const body=read('lybrary/docs/'+f)
  for(const m of body.replace(/\x60{3}[\s\S]*?\x60{3}/g,"").matchAll(/\]\(([^)]+)\)/g)){
   if(!/^(https?:|#)/.test(m[1]))assert(fs.existsSync(path.resolve(docs,m[1].split('#')[0])),f+' '+m[1])
  }
  eq(body.startsWith('# '),true)
 }
 const config=JSON.parse(read('lybrary/docs/reference.md').split('\x60\x60\x60json\n')[1].split('\n')[0])
 eq(data('config'),config)
 eq(data('search').length,25)
 eq(data('list').length,3)
 eq(data('find','changelog')[0].id,'lybrary/release-notes')
 eq(data('inspect','release-notes').id,'lybrary/release-notes')
 eq(data('install','release-notes','--dry-run').preview,true)
 eq(data('list').length,3)
 eq(data('install','release-notes').preview,false)
 eq(data('list').find(x=>x.id.endsWith('/release-notes')).active,false)
 data('enable','release-notes')
 eq(data('list').find(x=>x.id.endsWith('/release-notes')).active,true)
 eq(data('doctor').ok,true)
 console.log(n+' guide checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})}
