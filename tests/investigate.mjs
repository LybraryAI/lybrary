import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
let n=0,client
const d=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-investigate-'))
const eq=(a,b)=>{assert.deepEqual(a,b);n++}
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),path.join(d,'lybrary'),{recursive:true})
 const write=(f,s)=>fs.writeFileSync(path.join(d,f),s)
 write('core.py','def compute(x):\n    return adjust(x)\n')
 write('helper.py','def adjust(x):\n    return x+1\n\ndef consumer():\n    return compute(3)\n')
 write('test_core.py','from core import compute\n\ndef test_compute():\n    assert compute(3)==4\n')
 write('secret.py','def compute(): return "hidden"')
 const cli=(...args)=>spawnSync(process.execPath,['lybrary',...args,'--json'],{cwd:d,encoding:'utf8'})
 const get=(...a)=>JSON.parse(cli(...a).stdout)
 const cold=get('investigate','compute')
 eq(cold.hits[0].file,'core.py')
 eq(cold.hits.some(h=>h.role==='test'),true)
 eq(cold.excerpts.some(e=>e.parts.some(p=>p.body.includes('assert compute'))),true)
 eq(cold.links.some(l=>l.type==='callee adjust'),true)
 eq(cold.links.some(l=>l.type==='call'&&l.file==='helper.py'),true)
 eq(JSON.stringify(cold).includes('hidden'),false)
 eq(cold.hints.includes('adjust'),true)
 eq(fs.existsSync(path.join(d,'lybrary/.lookup-v1')),false)
 eq(get('investigate','core.py:1').engine,'direct')
 eq(get('investigate','compute_missing').broadened,'compute missing')
 eq(get('investigate','zzzunknown').hits.length,0)
 for(const v of ['../core.py:1','core.py:0','core.py:50','secret.py:1','the is'])eq(cli('investigate',v).status,1)
 eq(cli('preindex').status,0)
 const warm=get('investigate','compute')
 eq(warm.engine,'index')
 eq(warm.hits,cold.hits)
 eq(warm.excerpts,cold.excerpts)
 const {openReader}=await import(pathToFileURL(path.join(d,'lybrary/tools/client.mjs')))
 const query=['investigate','compute']
 client=openReader({session:'work'})
 const first=await client.query([query,['read','core.py','1-2'],['read','test_core.py','1-4']])
 eq(first.ok,true)
 eq(first.results[1].data.skipped,2)
 eq(first.results[2].data.skipped,4)
 eq(first.results[0].text.includes('Next: '),true)
 const bad=await client.query([['rg','foo'],['investigate','compute','extra']])
 eq(bad.results[0].error.includes('separately'),true)
 eq(bad.results[1].ok,false)
 write('core.py','def compute(x):\n    return 99\n')
 eq((await client.query([query])).results[0].text.includes('99'),true)
 await client.close()
 write('long.py','def handler():\n'+('    # test line abcdefghijklmnopqrstuvwxyz1234567890abcdefghijklmnopqrstuvwxyz\n').repeat(25)+'    return 42')
 client=openReader({session:'narrow',budget:512})
 eq((await client.query([['investigate','handler','excerpts']])).results[0].deferred,true)
 eq((await client.query([['investigate','handler']])).results[0].data.reason,'budget')
 eq((await client.query([['read','long.py','1-3']])).results[0].data.skipped,0)
 console.log(n+' investigation checks passed')
}finally{await client?.close().catch(()=>{});fs.rmSync(d,{recursive:true,force:true})}

