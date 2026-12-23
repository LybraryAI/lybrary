import assert from 'node:assert/strict'
import {focus} from '../lybrary/tools/focus.mjs'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {execFileSync} from 'node:child_process'
let count=0
function check(value,expected){assert.deepEqual(value,expected);count++}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'focused-'))
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),path.join(tmp,'lybrary'),{recursive:true})
 fs.mkdirSync(path.join(tmp,'docs'))
 const write=(f,body)=>fs.writeFileSync(path.join(tmp,'docs',f+'.md'),body)
 const run=(...args)=>JSON.parse(execFileSync(process.execPath,['lybrary',...args,'--json'],{cwd:tmp,encoding:'utf8'}))
 const lookup=(...args)=>run('lookup','--focus',...args)
 write('a','Signed Willow plan AB-746. [ref](b.md#heading) [remote](https://invalid.example/x.md) [out](../private.md)')
 write('b','[cycle](a.md) [spec](c.md)')
 write('c','[third](d.md)')
 write('d','outside traversal depth')
 write('e','Approved under AB-746')
 write('f','Superseded Willow draft')
 write('g','Approved Willow rule A')
 write('h','Approved Willow rule B')
 write('i','Approved Willow rule A')
 write('j','Superseded standalone')
 fs.writeFileSync(path.join(tmp,'private.md'),'hidden')
 const r=lookup('willow')
 check(r.results.map(x=>x.file).sort(),['a','b','c','e','g','h'].map(f=>'docs/'+f+'.md'))
 check(r.excluded,['docs/f.md'])
 check(r.duplicates.length,1)
 check(r.reviewed,false)
 check(r.results.find(d=>d.file==='docs/e.md').via,'identifier')
 check(lookup('standalone').results.length,1)
 check(lookup('draft').results[0].file,'docs/f.md')
 check(lookup('willow','--budget','1').results.length,0)
 check(lookup('willow','--budget','1').skipped.length>0,true)
 check(run('lookup','willow').results.some(d=>d.file==='docs/f.md'),true)
 check(run('brief','willow').entries.length,0)
 run('scan')
 check(lookup('Willow'),r)
 write('e','No shared code')
 check(lookup('Willow').results.length,5)
 for(let i=0;i<9;i++)write('other'+i,'AB-746 row '+i)
 check(lookup('willow').matches,r.matches-1)
 check(lookup('notfound').results.length,0)
 if(process.env.TEST_TOKENIZER==='1')check(lookup('willow','--exact').bodyTokens>0,true)
 console.log(count,'focus checks passed')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
