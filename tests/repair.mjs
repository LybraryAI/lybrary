import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {checkEdits} from '../lybrary/tools/check-edits.mjs'
import {investigate} from '../lybrary/tools/investigate.mjs'
const d=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-repairs-'))
let count=0
const eq=(a,b)=>{assert.deepEqual(a,b);count++}
const write=(f,s)=>fs.writeFileSync(path.join(d,f),s)
const source='from . import storage\nfrom .codec import encode as wrap\n'+'\n'.repeat(24)+'def serialize(x):\n    return wrap(x)\n'
const edit=(file,old,next)=>({file,old,new:next})
const probe=(...edits)=>checkEdits(d,JSON.stringify(edits))
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),path.join(d,'lybrary'),{recursive:true})
 fs.mkdirSync(path.join(d,'pkg'))
 write('pkg/main.py',source)
 write('pkg/storage.py','def put(x):\n    return x\n')
 write('extra.ts','import {save as dump} from "./store"\n'+'\n'.repeat(25)+'export function logRecord(x){return dump(x)}')
 for(let i=0;i<16;i++)write('data'+i+'.py','def consume'+i+'(x):\n    return serialize(x)\n')
 write('secret.py','serialize(x)')
 const x=investigate(d,'serialize')
 eq(x.data.imports.some(i=>i.text.endsWith('as wrap')),true)
 eq(x.data.otherFiles.length,8)
 eq(x.data.otherFiles.some(i=>i.file==='secret.py'),false)
 eq(x.text.includes('More source matches:'),true)
 eq(new Set([...x.data.hits.map(h=>h.file),...x.data.otherFiles.map(i=>i.file)]).size>=9,true)
 eq(investigate(d,'pkg/main.py:28').text.includes('Import L2'),true)
 eq(investigate(d,'logRecord').text.includes('save as dump'),true)
 eq(spawnSync(process.execPath,['lybrary','preindex'],{cwd:d}).status,0)
 const y=investigate(d,'serialize')
 eq(y.data.otherFiles,x.data.otherFiles)
 eq(y.data.imports,x.data.imports)
 const bad=edit('pkg/main.py','return wrap(x)','return codec.encode(x)')
 const good=edit('pkg/main.py','return wrap(x)','return wrap(str(x))')
 const cycle=edit('pkg/storage.py','def put','from .main import serialize\ndef put')
 const local=edit('pkg/storage.py','return x','from .main import serialize\n    return serialize(x)')
 eq(probe(bad).issues[0].kind,'unbound')
 eq(probe(bad).issues[0].line,28)
 eq(probe(good).ok,true)
 eq(probe(good,cycle).issues.map(i=>i.kind),['cycle'])
 eq(probe(good,local).ok,true)
 eq(probe(bad,edit('pkg/main.py','codec.encode','wrap')).ok,true)
 eq(probe(edit('pkg/main.py','return wrap(x)','return (')).issues[0].kind,'syntax')
 eq(probe(edit('pkg/main.py','return wrap(x)','return "$&"')).ok,true)
 for(const badInput of [[],[{...bad,sha256:'0'}],[{...bad,file:'../main.py'}],[{...bad,file:'secret.py'}],[{...bad,old:'x'}],[{...bad,old:'absent'}],[{...bad,new:null}]]){
  assert.throws(()=>probe(...badInput));count++
 }
 const cli=e=>spawnSync(process.execPath,['lybrary','check-edits','--json'],{cwd:d,encoding:'utf8',input:JSON.stringify(e)})
 eq(cli([bad]).status,1)
 eq(JSON.parse(cli([good]).stdout).ok,true)
 eq(fs.readFileSync(path.join(d,'pkg/main.py'),'utf8'),source)
 console.log(count+' repair checks passed')
}finally{fs.rmSync(d,{recursive:true,force:true})}
