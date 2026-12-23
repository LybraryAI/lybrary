import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {createInterface} from 'node:readline'
import {once} from 'node:events'
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-batch-'))
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
let child
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),path.join(tmp,'lybrary'),{recursive:true})
 const write=(file,text)=>fs.writeFileSync(path.join(tmp,file),text)
 write('details.go','package demo\nfunc (r R) Sum(x int) int {\n return Add(x, 1)\n}\n')
 write('add.go','package demo\nfunc Add(a,b int) int { return a+b }\n')
 write('lib.rs',"pub fn decode<'a>(s: &'a str) -> &'a str {\n s\n}\n")
 write('foo.py','def outer():\n    return inner(4)\n')
 write('bar.py','def inner(x):\n    return x')
 const run=(args,obj)=>spawnSync(process.execPath,['lybrary',...args],{cwd:tmp,input:JSON.stringify(obj),encoding:'utf8'})
 const single=(...args)=>JSON.parse(run([...args,'--json']).stdout)
 const jobs=[['function','details.go','Sum'],['function','lib.rs','decode'],['locate','Add'],['related','outer'],['refs','Sum'],['read','foo.py','1-2']]
 const b=JSON.parse(run(['batch','--json'],jobs).stdout)
 eq(b.ok,true)
 eq(b.results[0].data.range.end,4)
 eq(b.results[1].data.range.end,3)
 eq(b.results[2].data.hits[0].file,'add.go')
 eq(b.results[3].data.hits.some(h=>h.file==='bar.py'&&h.type==='callee inner'),true)
 eq(b.results[4].data.hits[0].type,'definition')
 eq(single('related','Sum').hits.some(h=>h.file==='add.go'),true)
 for(const [i,j] of jobs.entries())eq(b.results[i].data,single(...j))
 const bad=run(['batch','--json'],[['install','x'],['read','../foo.py','1'],jobs[0]])
 eq(bad.status,1)
 eq(JSON.parse(bad.stdout).results.map(r=>r.ok),[false,false,true])
 eq(run(['batch'],[]).status,1)
 eq(run(['batch'],Array(13).fill(jobs[1])).status,1)
 eq(run(['batch'],['X'.repeat(65537)]).status,1)
 child=spawn(process.execPath,['lybrary','serve','--session','dev'],{cwd:tmp,windowsHide:true})
 const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]()
 async function query(s){
  child.stdin.write(s+'\n')
  return JSON.parse((await lines.next()).value)
 }
 eq((await query('{')).ok,false)
 eq((await query(JSON.stringify([jobs[5]]))).results[0].data.skipped,0)
 eq((await query(JSON.stringify([['function','foo.py','outer']]))).results[0].data.skipped,2)
 write('foo.py','def outer():\n    return 42\n')
 const again=await query(JSON.stringify([jobs[5]]))
 eq(again.results[0].data.skipped,0)
 eq(again.results[0].text.includes('42'),true)
 const exit=once(child,'exit')
 child.stdin.end()
 eq((await exit)[0],0)
 console.log(n+' request checks passed')
}finally{if(child&&child.exitCode===null)child.kill();fs.rmSync(tmp,{recursive:true,force:true})}
