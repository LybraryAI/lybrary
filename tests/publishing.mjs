import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'Lybrary publish '))
const p=s=>path.join(tmp,s)
const write=(s,v)=>fs.writeFileSync(p(s),v)
const read=s=>fs.readFileSync(p(s),'utf8')
let count=0
function run(args,ok=true){
 const r=spawnSync(process.execPath,['lybrary/tools/lybrary.mjs',...args.split(' ')],{cwd:tmp,encoding:'utf8'})
 assert.equal(r.status,ok?0:1,r.stderr+r.stdout)
 if(!ok)assert.match(r.stderr,/ERROR/)
 console.log(++count,ok?'PASS':'REJECTED',args)
}
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),p('lybrary'),{recursive:true})
 run('create example')
 assert(!fs.existsSync(p('example')))
 run('create example --apply')
 run('create example --apply',false)
 run('publish example',false)
 const m=JSON.parse(read('example/lybrary.json'))
 Object.assign(m,{id:'studio/example',publisher:'Studio',description:'Write a summary.',license:'MIT'})
 write('example/lybrary.json',JSON.stringify(m))
 const body='---\nname: example\ndescription: Write a summary.\n---\n\nSummarize approved notes.'
 write('example/SKILL.md',body)
 run('publish example',false)
 write('example/LICENSE',read('lybrary/LICENSE'))
 write('example/private.md','not declared')
 run('publish example --out invalid',false)
 assert(!fs.existsSync(p('invalid')))
 fs.unlinkSync(p('example/private.md'))
 write('example/SKILL.md',body+'\n[private](../memory/handoff.md)')
 run('publish example',false)
 write('example/SKILL.md',body)
 run('publish example example',false)
 run('publish example --out example/child',false)
 run('publish example')
 run('publish example --out release')
 run('publish example --out release',false)
 run('publish example --out repeat')
 const r=JSON.parse(read('release/catalog.json')).packages[0]
 assert.equal(r.publisher,'Studio')
 assert.equal(read('release/catalog.json'),read('repeat/catalog.json'))
 const buf=fs.readFileSync(p('release/'+r.filename))
 assert.equal(r.sha256,createHash('sha256').update(buf).digest('hex'))
 assert.equal(buf.length,r.bytes)
 assert.deepEqual(r.files,['LICENSE','SKILL.md','lybrary.json'])
 const x=spawnSync('tar',['-xf',p('release/'+r.filename),'-C',p('repeat')])
 assert.equal(x.status,0,'System tar with ZIP support required')
 assert.equal(read('repeat/example/SKILL.md'),body)
 run('install repeat/example --apply')
 run('enable example --apply')
 run('validate')
 console.log(count,'publishing scenarios passed including external ZIP extraction')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
