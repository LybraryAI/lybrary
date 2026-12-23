import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
const base=path.resolve(import.meta.dirname,'..'),root=path.join(base,'lybrary')
const out=path.join(base,'dist')
function sha(data){return createHash('sha256').update(data).digest('hex')}
const payload={}
const manifest=JSON.parse(fs.readFileSync(path.join(root,'inventory.json')))
for(const f of Object.keys({...manifest,'inventory.json':null}).sort()){
 assert(f.split('/').every(x=>/^[a-z0-9_][a-z0-9_.-]*$/i.test(x)))
 const file=path.join(root,f)
 assert(fs.realpathSync(file)===file&&fs.lstatSync(file).isFile())
 const bytes=fs.readFileSync(file)
 if(f!=='inventory.json')assert.equal(sha(bytes),manifest[f],'Use clean release files: '+f)
 if(f.startsWith('memory/'))assert(f==='memory/handoff.md'&&/<!-- lybrary:begin -->\s*Status: empty\s*<!-- lybrary:end -->/.test(bytes.toString()))
 payload[f]=bytes.toString('base64')
}
const source=fs.readFileSync(path.join(base,'scripts','start.template.cjs'),'utf8')
const encoded=gzipSync(JSON.stringify(payload),{level:9})
const launcher=source.replace('__STOCK__',encoded.toString('base64')).replace('__SHA__',sha(encoded))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'lybrary-start.cjs'),launcher,{mode:0o755})
fs.copyFileSync(path.join(base,'LICENSE'),path.join(out,'LICENSE'))
fs.writeFileSync(path.join(out,'package.json'),JSON.stringify({
 name:'lybrary-start',version:'1.1.1',private:true,license:'MIT',engines:{node:'>=22'},
 bin:{'lybrary-start':'lybrary-start.cjs'},files:['lybrary-start.cjs','LICENSE']
},null,2)+'\n')
console.log('Offline installer SHA-256',sha(launcher))
