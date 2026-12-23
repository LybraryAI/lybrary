import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'Lybrary short '))
const p=s=>path.join(tmp,s)
let count=0
function run(command,pass=true){
 const r=spawnSync(process.execPath,['.',...command.split(' '),'--json','--offline'],{cwd:tmp,encoding:'utf8'})
 assert.equal(r.status,pass?0:1,r.stderr)
 const value=JSON.parse(pass?r.stdout:r.stderr)
 console.log(++count,command)
 return value
}
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),tmp,{recursive:true})
 const index=fs.readFileSync(p('index.md'))
 assert.equal(run('search changelog')[0].id,'lybrary/release-notes')
 assert.equal(run('find release notes')[0].id,'lybrary/release-notes')
 assert.equal(run('search unicorn').length,0)
 assert.match(run('info release-notes').body,/Draft a release/)
 assert.equal(run('list').length,3)
 assert(run('install release-notes --dry-run').preview)
 assert(!fs.existsSync(p('packages/release-notes')))
 assert(index.equals(fs.readFileSync(p('index.md'))))
 run('install nonexistent',false)
 run('install release-notes')
 assert.equal(run('search changelog')[0].status,'inactive')
 run('enable lybrary/release-notes')
 assert(run('list').find(i=>i.id.endsWith('/release-notes')).active)
 assert.equal(run('update').length,4)
 run('update release-notes',false)
 run('disable release-notes')
 run('rollback')
 assert.equal(run('search changelog')[0].status,'active')
 const file=p('catalog/catalog.json')
 const cat=JSON.parse(fs.readFileSync(file))
 const r=cat.packages.find(i=>i.id==='lybrary/release-notes')
 cat.packages.push({...r,id:'other/release-notes',filename:'other--release-notes-1.0.0.zip'})
 fs.writeFileSync(file,JSON.stringify(cat))
 assert.match(run('info release-notes',false).error,/Ambiguous/)
 assert.equal(run('info lybrary/release-notes').id,r.id)
 fs.appendFileSync(p('catalog/'+r.filename),'x')
 assert.match(run('info lybrary/release-notes',false).error,/checksum/)
 console.log(count,'short CLI checks passed')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
