#!/usr/bin/env node
import {compareCore,settings} from './settings.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {validate} from './validate.mjs'
import {load,unpack} from './hub.mjs'
import {rank,context,init,review,block} from './discovery.mjs'
import {briefing} from './brief.mjs'
import {hybrid,passage,render,advice} from './passages.mjs'
import {project,tokens} from './project.mjs'
import {verifyCases} from './evidence.mjs'
import {locate,describe,expand,buildIndex} from './locations.mjs'
import {navigate,refs} from './navigation.mjs'
import {batch,printBatch,serve,request} from './requests.mjs'
import os from 'node:os'
import {testEdits,testPlan,planText} from './testing.mjs'
import {literal as searchText} from './text.mjs'
import {checkEdits} from './check-edits.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const usage='Lybrary Core 1.1.1 | bundled catalog by default | --online to fetch the public catalog\n  start [PROJECT | --project PATH] [--target codex|claude|gemini|manual] [--upgrade] [--dry-run|--apply]\n  checkpoint --decision "..." --next "..." [--apply]\n  recover [--apply] | manage install|upgrade|uninstall PROJECT [--apply]\n  doctor | config | ask TERMS [--explain] | core-check [LOCAL_MANIFEST] | package-check\n  text LITERAL [FILE] | test-plan PATH ... | test-edits --trusted -- ABSOLUTE_EXE [ARGS...]\n  prepare-edits | check-edits (Python replacements on JSON stdin)\n  investigate TERMS | investigate FILE:LINE [--detail auto|locations|excerpts] [--budget BYTES] [--session NAME]\n  batch | serve (JSON stdin, optional --session NAME --budget BYTES) | related SYMBOL\n  refs SYMBOL | function PATH NAME[@LINE] | read PATH START[-END] [--session NAME] [--hash DIGEST]\n  locate WORDS | preindex | expand PATH START-END [--hash DIGEST] [--session NAME]\n  scan [--dry-run] | lookup WORDS [--focus | --auto [--refresh] | --hybrid [--evidence]] [--budget N] [--exact]\n  check-evidence (JSON stdin)\n  passage PATH START-END [--hash DIGEST] | tokens (stdin)\n  brief [TASK] | resume | budget [TASK] [--budget N] | stats\n  map [KEY:ROLE:docs/file.md ...] | resolve [KEY] | verify [KEY]\n  Add --track to brief or resume to log local totals.\n  setup [--target codex|claude|gemini] [--remove] [--apply] | setup --manual\n  init [--target agents|claude|cursor|copilot|generic] [--remove]\n  find TASK | inspect NAME | context TASK [--budget N]\n  search [WORDS] | list | info NAME | check | update\n  install NAME | enable NAME | disable NAME | update NAME | rollback\n  validate | index\nUse --dry-run for previews, --json for agents, --dir FOLDER for a different catalog.'
const argv=process.argv.slice(2)
if(argv[0]==='ask')argv[0]='investigate'
if(argv[0]==='package-check')argv[0]='check'
const marker=['lookup','locate','investigate','text','test-edits'].includes(argv[0])?argv.indexOf('--'):-1
const literal=marker<0?[]:argv.splice(marker).slice(1)
function take(flag,n=0){
 const i=argv.indexOf(flag)
 if(i<0)return false
 const v=argv.splice(i,n+1)
 assert((!n||v[1]&&!v[1].startsWith('--'))&&v.length===n+1 && !argv.includes(flag),'Invalid '+flag)
 return n?v[1]:true
}
const json=argv.includes('--json')
const newer=(a,b)=>a.split('.').map((v,i)=>BigInt(v)-BigInt(b.split('.')[i])).find(x=>x!==0n)>0n
function output(data,msg){console.log(json?JSON.stringify(data):msg)}
async function main(){
 take('--json')
 const dry=take('--dry-run'),offline=take('--offline'),folder=take('--dir',1)
 const online=take('--online')
 assert([online,offline,folder].filter(Boolean).length<=1,'Choose one catalog source')
 const dir=!online&&!folder?path.join(root,'catalog'):folder?path.resolve(folder):null
 const [cmd='help',...args]=argv
 if(['help','--help','-h'].includes(cmd))return output({help:usage},usage)
 if(['--version','version','-v'].includes(cmd))return output({version:'1.1.1'},'1.1.1')
 const projectBase=path.dirname(path.resolve(root))
 if(cmd==='start'||cmd==='checkpoint'){
  const apply=take('--apply'),decision=take('--decision',1),next=take('--next',1)
  assert(!online&&!offline&&!folder&&!(apply&&dry),'Choose preview or --apply. Onboarding uses the bundled catalog.')
  const {start,checkpoint}=await import('./onboard.mjs')
  if(cmd==='checkpoint'){
   assert(argv.length===1&&decision&&next,'Use checkpoint --decision "..." --next "..." [--apply].')
   assert(!fs.lstatSync(path.join(root,'.pending'),{throwIfNoEntry:false}),'Pending transaction. Run recover.')
   const report=checkpoint(root,decision,next,apply)
   return output(report,apply?'First checkpoint saved.\nRecover it from the project folder:\nnode ./lybrary resume':report.body+'\nPreview only. Repeat with --apply to save.')
  }
  const target=take('--target',1),upgrade=take('--upgrade')
  const specified=take('--project',1)
  assert(!specified||argv.length===1,'Use either a project path or --project, not both. Quote paths with spaces.')
  assert(argv.length<=2&&!argv[1]?.startsWith('-'),'Use start [PROJECT | --project PATH] [--target codex|claude|gemini|manual] [--dry-run|--apply] [--upgrade].')
  const project=specified||argv[1]||process.cwd()
  const interactive=!json&&!dry&&!apply&&process.stdin.isTTY&&process.stdout.isTTY
  const report=await start(root,{project,target,upgrade,decision,next,apply,interactive})
  return output(report,report.message)
 }
 if(cmd==='recover'){
  const apply=take('--apply')
  assert(argv.length===1&&!online&&!offline&&!folder&&!(dry&&apply),usage)
  const log=execFileSync(process.execPath,[path.join(root,'tools','lybrary.mjs'),'recover',...(apply?['--apply']:[])],{encoding:'utf8',stdio:'pipe'})
  return output({log},log.trim())
 }
 if(cmd==='manage'){
  const apply=take('--apply')
  assert(argv.length===3&&!online&&!offline&&!folder&&!(dry&&apply),usage)
  const {manage}=await import('./manage.mjs')
  const report=manage(root,argv[1],argv[2],apply)
  return output(report,JSON.stringify(report,null,2))
 }
 assert(!fs.lstatSync(path.join(root,'.pending'),{throwIfNoEntry:false}),'Pending transaction. Run recover.')
 const config=settings(projectBase)
 assert(!online||config.allowOnline,'Online operations disabled by project config')
 if(['doctor','config','core-check'].includes(cmd)){
  assert(!dry&&!offline&&!folder&&!online&&args.length<=Number(cmd==='core-check'),usage)
  if(cmd==='config')return output(config,JSON.stringify(config,null,2))
  const version=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).version
  if(cmd==='core-check'){
   const data=compareCore(version,args[0])
   return output(data,'Core '+version+' | '+(data.source==='none'?'No comparison. Supply a local Core package.json.':data.available+(data.update?' newer':' not newer')))
  }
  const {diagnose}=await import('./diagnostics.mjs')
  const data=diagnose(root)
  const {ok,packages}=data
  if(!ok)process.exitCode=1
  return output(data,'Core '+version+' | Node '+data.node+' | '+packages+' packages | offline | '+(ok?'ready':'Node 22+ required')+'\nTry node lybrary ask "symbol" --explain')
 }
 if(['test-plan','test-edits','text'].includes(cmd)){
  const base=path.dirname(path.resolve(root))
  assert(!dry&&!online&&!offline&&!folder,'Unsupported option')
  if(cmd==='text'){
   const words=args.concat(literal)
   assert(words.length===1||words.length===2,'Use text LITERAL [FILE]')
   const r=searchText(base,...words)
   return output(r.data,r.text)
  }
  if(cmd==='test-plan'){
   const p=testPlan(base,args)
   return output(p,planText(p))
  }
  assert(args.length===1&&args[0]==='--trusted'&&literal.length,'Use test-edits --trusted -- ABSOLUTE_EXE [ARGS...]')
  const r=testEdits(base,JSON.parse(fs.readFileSync(0,'utf8').replace(/^\uFEFF/,'')),{trusted:true,command:literal})
  if(!r.ok)process.exitCode=1
  return console.log(JSON.stringify(r))
 }
 if(cmd==='check-edits'||cmd==='prepare-edits'){
  assert(!dry&&!online&&!offline&&!folder&&args.length===0,usage)
  const result=checkEdits(path.dirname(path.resolve(root)),fs.readFileSync(0,'utf8'),cmd==='prepare-edits')
  if(!result.ok)process.exitCode=1
  if(cmd==='prepare-edits')return console.log(JSON.stringify(result))
  return output(result,result.ok?'No new static findings in '+result.files.length+' Python file(s). Run tests to verify.':result.issues.map(i=>i.file+':'+i.line+' '+i.message).join('\n'))
 }
 if(['serve','batch','related','investigate'].includes(cmd)){
  assert(!dry&&!online&&!offline&&!folder,'Unsupported option')
  const base=path.dirname(path.resolve(root))
  const session=take('--session',1)
  if(cmd==='investigate'){
   const explain=take('--explain')
   const detail=take('--detail',1)||'auto'
   const limit=take('--budget',1)
   const item=batch(base,[['investigate',argv.slice(1).concat(literal).join(' '),detail]],session,limit===false?config.readerBytes:Number(limit)).results[0]
   assert(item.ok,item.error)
   if(explain){
    const why={engine:item.data.engine,mode:item.data.detail,reason:item.data.reason,matches:item.data.hits.map(h=>({file:h.file,role:h.role,terms:h.matched}))}
    return output({...item.data,explanation:why},item.text+'\n'+[why.engine,why.mode,why.reason].join(' / ')+'\n'+why.matches.map(x=>x.file+' '+x.terms.join(', ')).join('\n'))
   }
   return output(item.data,item.text)
  }
  if(cmd==='related'){
   assert(argv.length===2&&!session,usage)
   const r=request(base,['related',argv[1]])
   return output(r.data,r.text)
  }
  const limit=take('--budget',1)
  const budget=limit===false?config.readerBytes:Number(limit)
  assert(argv.length===1,usage)
  if(cmd==='serve')return serve(base,session,budget)
  const raw=fs.readFileSync(0,'utf8')
  assert(Buffer.byteLength(raw)<=65536,'Request exceeds 64 KiB')
  const data=batch(base,JSON.parse(raw),session,budget)
  if(!data.ok)process.exitCode=1
  return output(data,printBatch(data))
 }
 if(['locate','preindex','expand','function','read','refs'].includes(cmd)){
  assert(!dry&&!online&&!offline&&!folder,'Unsupported option')
  const base=path.dirname(path.resolve(root))
  if(cmd==='refs'){
   assert(argv.length===2,usage)
   const data=refs(base,argv[1])
   const lines=data.hits.map(h=>h.type+' '+h.file+':'+h.line+(h.scope?' in '+h.scope:''))
   if(!lines.length)lines.push('No symbol references found.')
   if(data.omitted||data.unreadable)lines.push(data.omitted+' omitted, '+data.unreadable+' unreadable')
   return output(data,lines.join('\n'))
  }
  if(cmd==='preindex'){
   assert(argv.length===1,usage)
   const data=buildIndex(base)
   return output(data,data.indexed+' indexed, '+data.reused+' reused, '+data.unreadable.length+' unreadable')
  }
  if(cmd==='locate'){
   const query=argv.slice(1).concat(literal).join(' ')
   assert(query.trim()&&argv.slice(1).every(a=>!a.startsWith('-')),'Use locate -- --flag for literal options')
   const data=locate(base,query)
   return output(data,describe(data))
  }
  const hash=take('--hash',1),session=take('--session',1)
  assert(argv.length===3,usage)
  const data=cmd==='expand'?expand(base,argv[1],argv[2],hash,session):navigate(base,argv[1],argv[2],cmd==='function',hash,session)
  return output(data,[...data.parts.map(render),...(data.next?["Continue with read "+argv[1]+" "+data.next+" @"+data.sha256.slice(0,12)]:[]),...(data.skipped?[data.skipped+' previously supplied lines skipped']:[])].join('\n'))
 }
 if(cmd==='check-evidence'){
  assert(argv.length===1,usage)
  const result=verifyCases(path.dirname(path.resolve(root)),JSON.parse(fs.readFileSync(0,'utf8')))
  return output(result,result.matched+' observations match supplied expectations against '+result.sources+' current references')
 }
 if(cmd==='passage'){
  const hash=take('--hash',1)
  assert(argv.length===3,usage)
  const result=passage(path.dirname(path.resolve(root)),argv[1],argv[2],hash)
  return output(result,render(result))
 }
 const auto=cmd==='lookup'&&take('--auto')
 if(cmd==='lookup'&&(auto||take('--hybrid'))){
  const refresh=auto&&take('--refresh')
  assert(!auto||!dry,'Auto updates the local index. Omit --dry-run or use --hybrid instead.')
  const evidence=auto||take('--evidence'),limit=take('--budget',1),exact=take('--exact')
  assert(argv.length+literal.length>1&&argv.slice(1).every(t=>!t.startsWith('-')),'For flags use lookup --hybrid -- --flag')
  const query=argv.slice(1).concat(literal).join(' ')
  assert(query.trim(),usage)
  const data=hybrid(path.dirname(path.resolve(root)),query,limit===false?(auto?undefined:config.contextTokens):Number(limit),evidence,auto,refresh)
  if(exact)data.bodyTokens=tokens(data.results.map(r=>r.body).join('\n'))
  const header=data.results.length?'Unreviewed passages':'No strong passage fits. Try a specific symbol or direct search.'
  const notice=(auto?" | "+data.strategy+(data.index&&!data.index.persisted?" (index unavailable)":""):"")+' | omitted '+data.omitted+' | unreadable '+data.unreadable.length
  return output(data,[header+notice,...(evidence&&data.strategy!=="direct"?[advice(data.evidence)]:[]),...data.results.map(r=>(evidence?r.role+" ":"")+render(r)),...(exact?['Body tokens (o200k_base): '+data.bodyTokens]:[])].join('\n'))
 }
 assert(marker<0,'Use -- only with lookup --hybrid or --auto')
 if(['scan','lookup','tokens'].includes(cmd)){
  const limit=take('--budget',1),exact=take('--exact'),focused=take('--focus')
  assert(cmd==='lookup'||(!exact&&!focused&&limit===false),usage)
  assert(!argv.slice(1).some(v=>v.startsWith('-')),usage)
  const result=project(root,cmd,argv.slice(1),dry,json,limit===false?config.contextTokens:Number(limit),exact,focused)
  return output(result,typeof result==='string'?result:JSON.stringify(result,null,2))
 }
 if(cmd==='setup'){
  const target=take('--target',1),remove=take('--remove'),apply=take('--apply'),manual=take('--manual')
  assert(argv.length===1&&!online&&!offline&&!folder&&!(apply&&dry),usage)
  if(manual){
   assert(!apply&&!remove&&!target,usage)
   return output({block},block)
  }
  const result=init(root,target,!apply,remove)
  return output(result,(apply?'':'Preview (add --apply) ')+result.file+' / '+result.action+'\n'+result.block)
 }
 if(cmd==='init'){
  const target=take('--target',1),remove=take('--remove')
  assert(argv.length===1,usage)
  const result=init(root,target,dry,remove)
  return output(result,(dry?'Preview · ':'')+result.action+' · '+result.file+'\n'+result.block)
 }
 if(['brief','resume','budget','map','resolve','verify','stats'].includes(cmd)){
  const track=take('--track'),limit=take('--budget',1)
  assert(!track||['brief','resume'].includes(cmd),'Track only brief or resume')
  assert(limit===false||['brief','resume','budget'].includes(cmd),'Budget not supported')
  const rest=argv.slice(1)
  assert(!rest.some(a=>a.startsWith('-')),usage)
  const data=briefing(root,activePackages(),cmd,rest,limit===false?config.contextTokens:Number(limit),dry,track)
  if(cmd!=='brief'&&cmd!=='resume')return output(data,JSON.stringify(data,null,2))
  const lines=[...data.warnings.map(w=>'Review: '+w),...data.skipped.map(f=>'Skipped: '+f),...data.entries.map(e=>(e.kind==='checkpoint'?'[Prior checkpoint, verify before reuse] ':e.kind==='verified'?'[Verified source '+e.key+'] ':'[Package guidance] ')+e.file+'\n'+e.body)]
  if(!lines.length)lines.push('No matching guidance or saved checkpoint.')
  lines.push(data.used+'/'+data.budget+' estimated tokens | '+data.bytes+' body bytes')
  return output(data,lines.join('\n'))
 }
 if(cmd==='context'){
  const budget=take('--budget',1)
  const query=argv.slice(1)
  assert(query.length&&!query.some(a=>a.startsWith('-')),usage)
  const data=context(root,activePackages(),query.join(' '),budget===false?config.contextTokens:Number(budget))
  return output(data,data.entries.map(e=>e.file+' ('+e.estimate+')\n'+e.body).join('\n')+'\nEstimated tokens: '+data.used+'/'+data.budget+' · skipped for size: '+data.skipped)
 }
 assert(!args.some(a=>a.startsWith('-')),usage)
 const name=args[0]
 function activePackages(){
 const routes=fs.readFileSync(path.join(root,'index.md'),'utf8').split(/\r?\n/).filter(l=>l.startsWith('|')).slice(2).filter(l=>l.split('|')[3]?.trim()==='active').map(l=>l.split('|')[5].trim())
 return [...validate(root,true)].map(([p,r])=>({...r,active:routes.some(l=>l.endsWith(']('+p+')'))}))
 }
 const installed=activePackages()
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
 assert(['search','find','check','inspect','info','install','update'].includes(cmd),usage)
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
 if(cmd==='find'){
  assert(args.length,usage)
  const matches=rank(results,args.join(' ')).slice(0,5)
  return output(matches,matches.map(r=>r.score+' · '+r.id+' ['+r.status+'] '+r.description+' ('+r.matched.join(', ')+')').join('\n')||'No matching packages.')
 }
 if(cmd==='search'||cmd==='check'||(cmd==='update'&&!name)){
  const check=cmd==='check'||cmd==='update'
  if(check)assert(!args.length,usage)
  const words=args.join(' ').toLowerCase().match(/[a-z0-9]+/g)||[]
  const aliases={'lybrary/release-notes':'changelog release notes changes','lybrary/handoff':'resume session memory continue','lybrary/evidence-labels':'claims proof verification','lybrary/decision-review':'conflicts proposals plans'}
  const matches=results.filter(r=>check?r.installedVersion:words.every(w=>(r.id+' '+r.description+' '+r.type+' '+(aliases[r.id]||'')).toLowerCase().includes(w)))
  return output(matches,matches.map(r=>r.id+' '+r.version+' ['+r.status+'] '+r.description).join('\n')||'No matching packages.')
 }
 assert(args.length===1,usage)
 const r=resolve(results,name)
 if(cmd==='info'||cmd==='inspect'){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lybrary-review-'))
  try{
   const file=await load(dir,r.filename,20*1024*1024)

   const src=unpack(file,catalog.packages.find(m=>m.id===r.id),tmp)
   if(cmd==='inspect'){
    const data=review(src,r,r.installedVersion?path.join(root,'packages',r.id.split('/')[1]):null)
    return output(data,JSON.stringify(data,null,2)+'\nAdvisory only. Read the source before enabling.')
   }
   const body=fs.readFileSync(path.join(src,r.entry),'utf8')
   return output({...r,body},r.id+' '+r.version+' · '+r.license+' · '+r.status+'\n'+body)
  }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 }
 return run('hub',[cmd,r.id,...(dry?[]:['--apply']),...(dir?['--dir',dir]:['--online'])])
}
function resolve(items,name){
 const found=items.filter(i=>i.id===name||i.id.split('/')[1]===name)
 assert(found.length===1,found.length?'Ambiguous name. Use one of '+found.map(i=>i.id).join(', '):'No match for '+name)
 return found[0]
}
try{await main()}catch(e){console.error(json?JSON.stringify({error:e.stderr?.trim()||e.message}):(e.stderr?.trim()||e.message));process.exitCode=1}
