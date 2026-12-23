import {execFileSync} from 'node:child_process'
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import assert from 'node:assert/strict'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-nav-'))
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
function bad(fn){assert.throws(fn);n++}
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),path.join(dir,'lybrary'),{recursive:true})
 const write=(file,s)=>fs.writeFileSync(path.join(dir,file),s)
 const run=(...a)=>JSON.parse(execFileSync(process.execPath,['lybrary',...a,'--json'],{cwd:dir,stdio:'pipe'}))
 const session=(...a)=>run(...a,'--session','dev')
 const code='@wrap\nasync def worker(\n    x,\n):\n    return callme(x)\n\nclass B:\n    def run(self):\n        pass\nclass C:\n    def run(self):\n        pass'
 write('a.py',code)
 write('caller.py','from a import worker\ndef launch():\n    worker(42)\n')
 const got=session('function','a.py','worker')
 eq(got.parts[0].body,code.split('\n').slice(0,5).join('\n'))
 eq(got.range.declaration,2)
 eq(session('read','a.py','3-7').skipped,3)
 eq(session('expand','a.py','1-7').skipped,7)
 eq(run('read','a.py','1-7').skipped,0)
 bad(()=>run('function','a.py','run'))
 eq(run('function','a.py','run@11').range.end,12)
 bad(()=>run('read','a.py','9-2'))
 bad(()=>run('read','../a.py','1'))
 eq(run('refs','worker').hits.map(h=>h.type),['definition','import','call'])
 eq(run('refs','worker').hits[2].scope,'launch')
 bad(()=>run('refs','.*'))
 write('a.py',code.replace('callme','notify'))
 bad(()=>session('read','a.py','1-3','--hash',got.sha256))
 eq(session('function','a.py','worker').skipped,0)
 write('example.ts','export function parse(x: string) {\n  /* } */ if(x){return "{"}\n  return x\n}\nconst main = (n) => { return parse(n) }\nparse("a");')
 eq(run('function','example.ts','parse').range.end,4)
 eq(run('function','example.ts','main').range.end,5)
 eq(run('refs','parse').hits.filter(h=>h.type==='call').length,2)
 write('big.py','def large():\n'+'    x=42\n'.repeat(160))
 eq(session('function','big.py','large').next,'141-161')
 eq(session('read','big.py','141-161').parts[0].start,141)
 eq(run('read','big.py','1-999').next,'66-162')
 write('big.py','x'.repeat(5000))
 bad(()=>session('read','big.py','1'))
 eq(run('passage','big.py','1-1').body.length,5000)
 console.log(n+' navigation checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true})}
