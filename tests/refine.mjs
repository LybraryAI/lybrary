import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {request} from '../lybrary/tools/requests.mjs'
import {prepareEdits} from '../lybrary/tools/check-edits.mjs'
import {buildIndex,locate} from '../lybrary/tools/locations.mjs'
const d=fs.mkdtempSync(path.join(os.tmpdir(),'ly-refine-'))
let n=0
function eq(x,y){assert.deepEqual(x,y);n++}
try{
 fs.mkdirSync(path.join(d,'lybrary'))
 const file='main.py'
 const write=s=>fs.writeFileSync(path.join(d,file),s)
 for(const guard of ['TYPE_CHECKING','typing.TYPE_CHECKING']){
  write('import typing\nfrom typing import TYPE_CHECKING\nif '+guard+':\n    from pkg import parser\n\ndef run(x: parser.T):\n    return x\n')
  const check=value=>prepareEdits(d,[{file,old:'return x',new:value}])
  eq(check('return parser.parse(x)').issues[0].kind,'unbound')
  eq(check('return str(x)').ok,true)
  eq(check('from pkg import parser\n    return parser.parse(x)').ok,true)
 }
 write('class A:\n    def run(self): return 1\nclass B:\n    def run(self): return 2\n')
 assert.throws(()=>request(d,['function',file,'run']),/A run@2.*B run@4/);n++
 eq(request(d,['text','return','1',file]).data.hits.length,1)
 eq(request(d,['text','return','2']).data.hits.length,1)
 assert.throws(()=>request(d,['text','return','../main.py']));n++
 buildIndex(d)
 const first=locate(d,'run')
 eq(locate(d,'run').hits,first.hits)
 write('class NewClass: pass\n')
 eq(locate(d,'run').hits.length,0)
 eq(locate(d,'NewClass').hits[0].file,file)
 console.log(n+' refinement checks passed')
}finally{fs.rmSync(d,{recursive:true,force:true})}
