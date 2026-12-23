import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const defaults={readerBytes:7600,contextTokens:1500,exclude:[],memory:true,allowOnline:true,allowTests:true}
let last
export function settings(base){
 const f=path.join(base,'.lybrary.json')
 const stat=fs.lstatSync(f,{throwIfNoEntry:false,bigint:true})
 if(!stat)return defaults
 assert(stat.isFile()&&stat.nlink===1n&&stat.size<=16384,'Expected regular .lybrary.json under 16 KiB')
 const key=[f,stat.ino,stat.size,stat.mtimeNs,stat.ctimeNs].join('\0')
 if(last?.key===key)return last.config
 let obj
 try{obj=JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))}catch{throw Error('Invalid .lybrary.json')}
 assert(obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>Object.hasOwn(defaults,k)),'Unknown .lybrary.json option')
 const c={...defaults,...obj}
 for(const k of ['memory','allowOnline','allowTests'])assert(typeof c[k]==='boolean','Expected boolean '+k)
 assert(Number.isInteger(c.readerBytes)&&c.readerBytes>=512&&c.readerBytes<=65536,'readerBytes must be 512 to 65536')
 assert(Number.isInteger(c.contextTokens)&&c.contextTokens>=1&&c.contextTokens<=1000000,'Invalid contextTokens')
 assert(Array.isArray(c.exclude)&&c.exclude.length<=128&&c.exclude.every(f=>typeof f==='string'&&f.length<=240&&f.split('/').every(s=>/^[a-zA-Z0-9_][a-zA-Z0-9._-]*$/.test(s)&&!s.endsWith('.'))),'exclude expects project-relative files or directory prefixes')
 last={key,config:c}
 return c
}
export function privatePath(file){
 return file.split('/').some(part=>/^(?:lybrary|memory|private|secrets?|credentials?)$/i.test(part)||
  /(?:^|[._-])(?:private|secrets?|credentials?|passwords?|tokens?|env)(?:[._-]|$)/i.test(part)||
  /^(?:handoff|memory)\.md$/i.test(part))
}
export function excluded(base,file){
 if(privatePath(file))return true
 const candidate=file.toLowerCase()
 return settings(base).exclude.some(f=>candidate===f.toLowerCase()||candidate.startsWith(f.toLowerCase()+'/'))
}
export function compareCore(current,file){
 const result={current,source:'none',available:null,update:null}
 if(!file)return result
 assert(!/^(?:[\\/]{2}|[a-z]+:\/)/i.test(file.replace(/^[A-Za-z]:[\\/]/,'')),'Use a local manifest')
 const stat=fs.lstatSync(file)
 assert(stat.isFile()&&stat.nlink===1&&stat.size<=16384,'Use a local Core package.json')
 const pkg=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
 const parts=s=>{
  const m=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-rc\.(0|[1-9]\d*))?$/.exec(s)
  assert(m,'Invalid Core version')
  return [BigInt(m[1]),BigInt(m[2]),BigInt(m[3]),m[4]?0n:1n,BigInt(m[4]||0)]
 }
 assert(pkg.name==='lybrary-core'&&typeof pkg.version==='string','Expected lybrary-core package.json')
 const a=parts(current),b=parts(pkg.version)
 return {current,source:'local',available:pkg.version,update:(b.map((x,i)=>x-a[i]).find(n=>n!==0n)??0n)>0n}
}
