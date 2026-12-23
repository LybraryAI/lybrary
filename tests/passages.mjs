import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {execFileSync} from 'node:child_process'
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hybrid-'))
let n=0
function check(a,b){assert.deepEqual(a,b);n++}
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),path.join(tmp,'lybrary'),{recursive:true})
 const write=(p,s)=>fs.writeFileSync(path.join(tmp,p),s)
 const cli=(...a)=>JSON.parse(execFileSync(process.execPath,['lybrary','--json',...a],{cwd:tmp,stdio:'pipe'}))
 const lookup=(...a)=>cli('lookup','--hybrid',...a)
 fs.mkdirSync(path.join(tmp,'docs'))
 write('docs/a.md','intro\n'.repeat(3000)+'## Willow\nrule77 here\n~~~\n# hidden\n~~~\n## unrelated\nother')
 write('main.ts','export function rule77(){ return 2 }')
 for(const p of ['.env.json','credentials.json','secrets.md','a.lock.yaml'])write(p,'rule77')
 const r=lookup('rule77')
 check(r.reviewed,false)
 check(r.results.length,2)
 const m=r.results.find(x=>x.file==='docs/a.md')
 check(m.start,3001)
 check(m.end,3005)
 check(m.sha256.length,64)
 check(cli('passage',m.file,'3001-3005','--hash',m.sha256.slice(0,12)).body,m.body)
 check(lookup('absent97').results.length,0)
 check(lookup('rule77','--budget','1').results.length,0)
 write('main.ts','const flag = "--cache"')
 const raw=execFileSync(process.execPath,['lybrary','lookup','--hybrid','--json','--','--cache'],{cwd:tmp})
 check(JSON.parse(raw).results[0].file,'main.ts')
 write(m.file,'new')
 for(const args of [[m.file,'1-1','--hash',m.sha256],['../main.ts','1-1'],['main.ts','0-1'],['credentials.json','1-1'],['main.ts','1-2']]){
  assert.throws(()=>cli('passage',...args));n++
 }
 fs.linkSync(path.join(tmp,'main.ts'),path.join(tmp,'alias.ts'))
 assert.throws(()=>cli('passage','alias.ts','1-1'));n++
 if(process.env.TEST_TOKENIZER)check(lookup('new','--exact').bodyTokens,1)
 console.log(n+' passage checks passed')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
