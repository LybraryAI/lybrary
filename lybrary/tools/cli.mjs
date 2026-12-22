#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {validate} from './validate.mjs'
import {load,unpack} from './hub.mjs'
import os from 'node:os'

const root=fileURLToPath(new URL('../',import.meta.url))
const usage='Lybrary 0.6.0 | lybrary.ai or --offline\n  search [WORDS] | list | info NAME | check | update\n  install NAME | enable NAME | disable NAME | update NAME | rollback\n  validate | index\nUse --dry-run for previews, --json for agents, --dir FOLDER for a different catalog.'
const argv=process.argv.slice(2)
function take(flag,n=0){
 const i=argv.indexOf(flag)
 if(i<0)return false
 const v=argv.splice(i,n+1)
 assert(v.length===n+1 && !argv.includes(flag),'Invalid '+flag)
 return n?v[1]:true
}
const json=argv.includes('--json')
const newer=(a,b)=>a.split('.').map((v,i)=>BigInt(v)-BigInt(b.split('.')[i])).find(x=>x!==0n)>0n
function output(data,msg){console.log(json?JSON.stringify(data):msg)}
async function main(){
 take('--json')
 const dry=take('--dry-run'),offline=take('--offline'),folder=take('--dir',1)
 assert(!(offline&&folder),'Choose --offline or --dir')
 const dir=offline?path.join(root,'catalog'):folder?path.resolve(folder):null
 const [cmd='help',...args]=argv
 if(['help','--help','-h'].includes(cmd))return output({help:usage},usage)
 if(['--version','version','-v'].includes(cmd))return output({version:'0.6.0'},'0.6.0')
 assert(!args.some(a=>a.startsWith('-')),usage)
 const name=args[0]
 const routes=fs.readFileSync(path.join(root,'index.md'),'utf8').split(/\r?\n/).filter(l=>l.split('|')[3]?.trim()==='active')
 const installed=[...validate(root,true)].map(([p,r])=>({...r,active:routes.some(l=>l.includes(']('+p+')'))}))
 const run=(op,params)=>{
  const log=execFileSync(process.execPath,[path.join(root,'tools','lybrary.mjs'),op,...params],{encoding:'utf8',stdio:'pipe'})
  const action=op==='hub'?params[0]:op
  const target=op==='hub'?params[1]:params[0]
  const label=target&&target!=='--apply'?target:''
  const summary=action+' '+label+' complete.'+(action==='install'?' Inactive until enabled.':'')
  output({command:action,preview:dry,log},dry?log.trim():summary)
 }
 if(cmd==='list'||cmd==='validate'){
  assert(!args.length,usage)
  return output(installed,cmd==='validate'?'Valid library. '+installed.length+' packages.':installed.map(i=>i.id+' '+i.version+(i.active?' active':' inactive')).join('\n'))
 }
 if(['enable','disable','index','rollback'].includes(cmd)){
  const named=cmd==='enable'||cmd==='disable'
  assert(args.length===Number(named),usage)
  const pkg=named?resolve(installed,name):null
  return run(cmd,[...(pkg?[pkg.id.split('/')[1]]:[]),...(dry?[]:['--apply'])])
 }
 assert(['search','find','check','info','install','update'].includes(cmd),usage)
 assert(!/^(?:[\\/]{2})/.test(dir),'Use a local catalog folder')
 const catalog=JSON.parse((await load(dir,'catalog.json',2097152)).toString('utf8'))
 assert(catalog.schemaVersion===1&&Array.isArray(catalog.packages),'Invalid catalog')
 const seen=new Set()
 const results=catalog.packages.map(r=>{
  assert(/^[a-z0-9-]+\/[a-z0-9-]+$/.test(r.id)&&!seen.has(r.id)&&/^\d+\.\d+\.\d+$/.test(r.version)&&r.filename===r.id.replace('/','--')+'-'+r.version+'.zip','Invalid package identity')
  seen.add(r.id)
  const old=installed.find(i=>i.id===r.id)
  const status=!old?'available':old.version==='local'?'local':newer(r.version,old.version)?'update available':old.active?'active':'inactive'
  return {...r,status,installedVersion:old?.version??null}
 })
 if(cmd==='search'||cmd==='find'||cmd==='check'||(cmd==='update'&&!name)){
  const check=cmd==='check'||cmd==='update'
  if(check)assert(!args.length,usage)
  const words=args.join(' ').toLowerCase().match(/[a-z0-9]+/g)||[]
  const aliases={'lybrary/release-notes':'changelog release notes changes','lybrary/handoff':'resume session memory continue','lybrary/evidence-labels':'claims proof verification','lybrary/decision-review':'conflicts proposals plans'}
  const matches=results.filter(r=>check?r.installedVersion:words.every(w=>(r.id+' '+r.description+' '+r.type+' '+(aliases[r.id]||'')).toLowerCase().includes(w)))
  return output(matches,matches.map(r=>r.id+' '+r.version+' ['+r.status+'] '+r.description).join('\n')||'No matching packages.')
 }
 assert(args.length===1,usage)
 const r=resolve(results,name)
 if(cmd==='info'){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-review-'))
  try{
   const file=await load(dir,r.filename,20*1024*1024)

   const src=unpack(file,catalog.packages.find(m=>m.id===r.id),tmp)
   const body=fs.readFileSync(path.join(src,r.entry),'utf8')
   return output({...r,body},r.id+' '+r.version+' · '+r.license+' · '+r.status+'\n'+body)
  }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 }
 return run('hub',[cmd,r.id,...(dry?[]:['--apply']),...(dir?['--dir',dir]:[])])
}
function resolve(items,name){
 const found=items.filter(i=>i.id===name||i.id.split('/')[1]===name)
 assert(found.length===1,found.length?'Ambiguous name. Use one of '+found.map(i=>i.id).join(', '):'No match for '+name)
 return found[0]
}
try{await main()}catch(e){console.error(json?JSON.stringify({error:e.stderr?.trim()||e.message}):e.message);process.exitCode=1}
