import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {spawnSync} from 'node:child_process'
const d=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-client-'))
let reader,n=0
function eq(a,b){assert.deepEqual(a,b);n++}
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),path.join(d,'lybrary'),{recursive:true})
 const {openReader}=await import(pathToFileURL(path.join(d,'lybrary/tools/client.mjs')))
 const {printBatch}=await import(pathToFileURL(path.join(d,'lybrary/tools/requests.mjs')))
 const write=(name,s)=>fs.writeFileSync(path.join(d,name),s)
 write('a.py','def load():\n    return parse(data())\n')
 write('b.py','é'.repeat(300)+'\nsecond')
 const a=['function','a.py','load'],b=['read','b.py','1-2']
 for(const opts of [{budget:1},{budget:65537},{session:'../path'},{timeout:0}]){assert.throws(()=>openReader(opts));n++}
 reader=openReader({session:'one',budget:512})
 eq(reader.pid>0,true)
 const [r,t]=await Promise.all([reader.query([b,a]),reader.query([a])])
 eq(r.results[0].deferred,true)
 eq(r.results[1].text.includes('Possible calls: parse, data'),true)
 eq(t.results[0].data.skipped,2)
 eq(Buffer.byteLength(printBatch(r))<=512,true)
 const q=await reader.query(Array(12).fill(b))
 eq(q.results.every(v=>v.deferred),true)
 eq(Buffer.byteLength(printBatch(q))<=512,true)
 eq((await reader.query([['install','fake'],['read','a.py','1']])).results.map(x=>x.ok),[false,true])
 eq((await reader.query([])).ok,false)
 await assert.rejects(reader.query([['read','z'.repeat(70000)]]));n++
 write('a.py','def load():\n    return fresh()\n')
 eq((await reader.query([a])).results[0].text.includes('fresh()'),true)
 await Promise.all([reader.close(),reader.close()])
 await assert.rejects(reader.query([a]));n++
 reader=openReader({session:'one'})
 const after=await reader.query([b])
 eq(after.results[0].data.skipped,0)
 eq(after.results[0].text.includes('second'),true)
 const cli=(limit)=>spawnSync(process.execPath,['lybrary','batch','--budget',limit,'--json'],{cwd:d,input:JSON.stringify([b,a]),encoding:'utf8'})
 eq(cli('0').status,1)
 eq(cli('512').status,1)
 eq(JSON.parse(cli('512').stdout).results[0].deferred,true)
 eq(cli('1024').status,0)
 const pending=reader.query([a])
 await reader.close()
 eq((await pending).ok,true)
 console.log(n+' persistent client checks passed')
}finally{await reader?.close().catch(()=>{});fs.rmSync(d,{recursive:true,force:true})}

