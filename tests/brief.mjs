import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary brief '))
const p=f=>path.join(tmp,f)
let count=0
function run(cmd,ok=true){
 const r=spawnSync(process.execPath,['lybrary',...cmd.split(' '),'--json'],{cwd:tmp,encoding:'utf8'})
 assert.equal(r.status,ok?0:1,cmd+' '+r.stderr)
 count++
 return JSON.parse(ok?r.stdout:r.stderr)
}
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),p('lybrary'),{recursive:true})
 fs.mkdirSync(p('docs'))
 fs.writeFileSync(p('docs/a.md'),'Cloud')
 fs.writeFileSync(p('docs/b.md'),'Local')
 assert.deepEqual(run('map').candidates,['docs/a.md','docs/b.md'])
 assert.equal(run('resume').entries.length,0)
 const m=p('lybrary/memory/handoff.md')
 fs.writeFileSync(m,fs.readFileSync(m,'utf8').replace('Status: empty','Ready')+'Private notes')
 assert.equal(run('resume').entries[0].body,'Ready')
 assert.equal(run('resume').entries[0].file,'lybrary/memory/handoff.md')
 assert.equal(run('brief evidence').entries[1].file,'lybrary/packages/evidence-labels/reference.md')
 const setup='map mode:approved:docs/b.md mode:draft:docs/a.md'
 run(setup+' --dry-run')
 assert(!fs.existsSync(p('lybrary/sources.json')))
 run(setup)
 assert.equal(run('verify mode')[0].state,'verified')
 assert.equal(run('resolve')[0].status,'verified')
 assert.equal(run('brief local').entries[1].body,'Local')
 assert.equal(run('brief --budget 1').skipped.length,2)
 assert(!JSON.stringify(run('budget')).includes('Ready'))
 assert.equal(run('stats').calls,0)
 run('brief sensitive --track')
 assert.equal(run('stats').calls,1)
 assert(!fs.readFileSync(p('lybrary/retrieval.jsonl'),'utf8').includes('sensitive'))
 fs.appendFileSync(p('docs/b.md'),' changed')
 assert.equal(run('brief').warnings[0],'mode changed')
 assert.equal(run('verify mode')[0].state,'changed')
 run(setup.replace('draft','approved'))
 assert.equal(run('resolve')[0].status,'conflict')
 assert.equal(run('brief').entries.length,1)
 run('map x:approved:docs/../lybrary/index.md',false)
 run('brief --budget 0',false)
 run('verify nonexistent',false)
 fs.unlinkSync(p('docs/a.md'))
 assert.equal(run('verify')[1].state,'unavailable')
 console.log(count,'brief checks passed')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
