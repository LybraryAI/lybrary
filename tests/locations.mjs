import {execFileSync} from 'node:child_process'
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import assert from 'node:assert/strict'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-locate-'))
let n=0
function eq(a,b){assert.deepEqual(a,b);n++}
try{
 fs.cpSync(new URL('../lybrary/',import.meta.url),path.join(dir,'lybrary'),{recursive:true})
 const write=(file,s)=>fs.writeFileSync(path.join(dir,file),s)
 const run=(args,env=process.env)=>JSON.parse(execFileSync(process.execPath,['lybrary',...args],{cwd:dir,env,stdio:'pipe'}))
 const cli=(...args)=>run(['--json',...args])
 const name='code.ts'
 const edit=(x)=>write(name,'export function prune(){\n  const flag = "--dry-run"\n  return "' +x+'"\n}\n// end\n')
 edit('actual body')
 write('tests.py','assert prune()')
 write('secret.ts','function prune(){}')
 write('README.md','## prune\nUse --dry-run')
 const first=cli('locate','prune')
 eq(['scan','rg'].includes(first.engine),true)
 eq(first.hits.length,1)
 eq(first.hits[0].file,name)
 eq(JSON.stringify(first).includes('actual body'),false)
 eq(fs.existsSync(path.join(dir,'lybrary/.lookup-v1')),false)
 eq(run(['locate','--json','prune'],{...process.env,PATH:''}).hits,first.hits)
 const flags=run(['locate','--json','--','--dry-run'])
 eq(flags.hits.length,2)
 eq(cli('preindex').indexed,3)
 eq(cli('preindex').reused,3)
 eq(cli('locate','prune').hits,first.hits)
 eq(cli('locate','prune').engine,'index')
 eq(run(['locate','--json','--','--dry-run']).hits,flags.hits)
 const expand=(r,...args)=>cli('expand',name,r,'--session','proj',...args)
 eq(expand('2-3').skipped,0)
 const later=expand('1-5')
 eq(later.skipped,2)
 eq(later.parts.map(p=>[p.start,p.end]),[[1,1],[4,5]])
 eq(expand('1-5').parts.length,0)
 eq(cli('expand',name,'1-5').skipped,0)
 eq(cli('expand',name,'1-5','--session','other').skipped,0)
 edit('changed')
 assert.throws(()=>expand('2-3','--hash',first.hits[0].sha256));n++
 eq(expand('1-5').skipped,0)
 assert.throws(()=>cli('expand',name,'1-2','--session','../a'));n++
 assert.throws(()=>cli('expand','../secret.ts','1-1'));n++
 eq(cli('locate','unavailable123').hits.length,0)
 const file=path.join(dir,'lybrary/.seen-proj')
 fs.linkSync(file,path.join(dir,'dup'))
 assert.throws(()=>expand('2-3'));n++
 console.log(n+' location checks passed')
}finally{fs.rmSync(dir,{recursive:true,force:true})}
