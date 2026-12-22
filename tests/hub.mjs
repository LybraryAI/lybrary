import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'Local Hub '))
let count=0
const root=new URL('../lybrary/',import.meta.url)
const p=f=>path.join(tmp,f)
const read=f=>fs.readFileSync(p(f),'utf8')
function run(cmd,match,fail=false){
 const r=spawnSync(process.execPath,['lybrary/tools/lybrary.mjs',...cmd.split(' ')],{cwd:tmp,encoding:'utf8'})
 assert.equal(r.status,fail?1:0,r.stderr)
 assert.match(r.stdout+r.stderr,match)
 console.log(++count,cmd)
}
try{
 fs.cpSync(root,p('lybrary'),{recursive:true})
 const skill=p('example')
 fs.cpSync(p('lybrary/packages/decision-review'),skill,{recursive:true})
 const spec=JSON.parse(read('example/lybrary.json'))
 spec.id='studio/example'
 fs.writeFileSync(p('example/lybrary.json'),JSON.stringify(spec))
 fs.writeFileSync(p('example/SKILL.md'),read('example/SKILL.md').replace('name: decision-review','name: example'))
 run('publish example --out first',/Local release/)
 const op='hub install studio/example'
 run('hub search example --dir first',/available/)
 run('hub install missing --dir first',/Missing package/,true)
 run(op+' --dir first',/Preview only/)
 assert(!fs.existsSync(p('lybrary/packages/example')))
 run(op+' --apply --dir first',/inactive/)
 run('enable example --apply',/Applied/)
 run('hub check --dir first',/installed/)
 run('hub update studio/example --dir first',/No newer/,true)
 spec.version='1.1.0'
 fs.writeFileSync(p('example/lybrary.json'),JSON.stringify(spec))
 run('publish example --out next',/Local release/)
 run('hub check --dir next',/update from/)
 run('hub update studio/example --apply --dir next',/Applied/)
 run('list',/\nactive studio\/example 1.1.0/)
 run('rollback --apply',/Restore/)
 run('list',/\nactive studio\/example 1.0.0/)
 const cat=JSON.parse(read('next/catalog.json'))
 const file=p('next/'+cat.packages[0].filename)
 fs.appendFileSync(file,'x')
 run('hub update studio/example --apply --dir next',/checksum/,true)
 cat.packages[0].filename='../bad.zip'
 fs.writeFileSync(p('next/catalog.json'),JSON.stringify(cat))
 run('hub update studio/example --apply --dir next',/Invalid archive/,true)
 assert.equal(read('lybrary/memory/handoff.md'),fs.readFileSync(new URL('memory/handoff.md',root),'utf8'))
 console.log(count,'catalog checks passed')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
