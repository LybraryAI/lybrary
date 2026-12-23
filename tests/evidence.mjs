import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'evidence-'))
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),path.join(dir,'lybrary'),{recursive:true})
 fs.mkdirSync(path.join(dir,'tests'))
 const write=(p,s)=>fs.writeFileSync(path.join(dir,p),s)
 write('tests/test_flag.py','assert fn(flag=False)')
 write('main.py','flag=True')
 write('README.md','# flag')
 const cli=(args,data={})=>JSON.parse(execFileSync(process.execPath,['lybrary','--json',...args],{cwd:dir,input:JSON.stringify(data),stdio:'pipe'}))
 const a=cli(['lookup','--hybrid','--evidence','flag','missingThing'])
 assert.deepEqual(a.evidence.mixed,['flag'])
 assert.deepEqual(a.evidence.missing,[])
 assert.deepEqual(a.evidence.unmatched,['missingthing'])
 assert.equal(a.results.length,3)
 assert.equal(cli(['lookup','--hybrid','flag']).results.length,2)
 const check=(actual,sources=a.results)=>cli(['check-evidence'],{sources,cases:[{input:1,expected:2,actual,source:0}]})
 assert.equal(check(2).matched,1)
 assert.throws(()=>check(3))
 assert.throws(()=>check(2,[]))
 assert.throws(()=>check(2,[{...a.results[0],sha256:''}]))
 write('main.py','flag=False')
 assert.throws(()=>check(2))
 console.log('10 evidence checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true})}
