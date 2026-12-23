import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {spawnSync} from 'node:child_process'
const d=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-adaptive-'))
let n=0,reader
const eq=(a,b)=>{assert.deepEqual(a,b);n++}
const write=(file,s)=>fs.writeFileSync(path.join(d,file),s)
const cli=(args,input)=>spawnSync(process.execPath,['lybrary',...args,'--json'],{cwd:d,encoding:'utf8',input})
const get=(...args)=>JSON.parse(cli(args).stdout)
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),path.join(d,'lybrary'),{recursive:true})
 const original='def runjob(x):\n    return str(x)\n'
 write('main.py',original)
 for(let i=0;i<8;i++)write('mod'+i+'.py','def method'+i+'():\n    return shout("dispatch")\n')
 const base=get('investigate','dispatch')
 eq(base.reason,'broad')
 eq(base.detail,'locations')
 eq(base.excerpts,[])
 eq(base.next[0],'expand')
 eq(get('investigate','--detail','excerpts','dispatch').detail,'excerpts')
 eq(get('investigate','--detail','locations','runjob').detail,'locations')
 eq(get('investigate','runjob').detail,'excerpts')
 eq(get('investigate','main.py:1').reason,'direct')
 eq(get('investigate','topazunknown').detail,'none')
 eq(cli(['investigate','runjob','--detail','junk']).status,1)
 eq(cli(['investigate','runjob','--budget','22']).status,1)
 eq(cli(['preindex']).status,0)
 eq(get('investigate','dispatch').hits,base.hits)
 const mod=await import(pathToFileURL(path.join(d,'lybrary/tools/client.mjs')))
 reader=mod.openReader({session:'local'})
 const first=(await reader.query([['investigate','dispatch']])).results[0]
 eq(first.data.detail,'locations')
 eq((await reader.query([first.data.next])).results[0].data.skipped,0)
 eq((await reader.query([['investigate','runjob','locations']])).results[0].data.detail,'locations')
 eq((await reader.query([['read','main.py','1-2']])).results[0].data.skipped,0)
 const edit={file:'main.py',old:'str(x)',new:'int(x)'}
 const p=reader.prepare([edit])
 edit.new='surprise(x)'
 const clean=await p
 eq(clean.ok,true)
 eq(clean.prepared[0].sha256.length,64)
 eq(clean.prepared[0].new,'int(x)')
 eq(clean.next,[])
 eq((await reader.prepare(clean.prepared)).ok,true)
 const issue=await reader.prepare([edit])
 eq(issue.ok,false)
 eq(issue.prepared,[])
 eq(issue.next[0].job.slice(0,2),['read','main.py'])
 eq(issue.next[0].proposal.includes('surprise('),true)
 eq((await reader.query([issue.next[0].job])).ok,true)
 eq(JSON.parse(cli(['prepare-edits'],JSON.stringify([edit])).stdout).ok,false)
 eq(cli(['prepare-edits'],JSON.stringify(clean.prepared)).status,0)
 eq(fs.readFileSync(path.join(d,'main.py'),'utf8'),original)
 write('main.py',original+'\n')
 await assert.rejects(reader.prepare(clean.prepared),/Stale/);n++
 eq((await reader.query([issue.next[0].job])).ok,false)
 await assert.rejects(reader.prepare([{...edit,file:'../main.py'}]));n++
 eq((await reader.prepare([{...edit,new:'('}])).issues[0].kind,'syntax')
 eq((await reader.query([['prepare-edits','x']])).ok,false)
 await reader.close()
 await assert.rejects(reader.prepare([edit]),/closed/);n++
 console.log(n+' adaptive and preparation checks passed')
}finally{
 await reader?.close().catch(()=>{})
 fs.rmSync(d,{recursive:true,force:true})
}
