import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { randomUUID } from 'node:crypto'
import { createInterface } from 'node:readline/promises'
import assert from 'node:assert/strict'
import { settings, excluded } from './settings.mjs'
import { safe } from './brief.mjs'
import { manage } from './manage.mjs'
import { diagnose } from './diagnostics.mjs'
import { init } from './discovery.mjs'

const join=path.join
const stat=file=>fs.lstatSync(file,{throwIfNoEntry:false})
const clients={codex:'AGENTS.md',claude:'CLAUDE.md',gemini:'GEMINI.md'}
const markers=['package.json','pyproject.toml','Cargo.toml','go.mod','README.md','docs']
const file='memory/handoff.md'
const begin='<!-- lybrary:begin -->',end='<!-- lybrary:end -->'
const read=p=>fs.readFileSync(p,'utf8')
const manual='Read lybrary/lybrary.md. Resume the last handoff and check the current files before acting.'
const save='node ./lybrary checkpoint --decision "Your decision" --next "Your next step" --apply'
const resume='node ./lybrary resume' 

function projectPath(input){
 assert(input&&!/^(?:[\\/]{2}|[a-z]+:\/)/i.test(input.replace(/^[a-z]:[\\/]/i,''))&&!/[\x00-\x1f]/.test(input),'Choose a local project folder.')
 const resolved=path.resolve(input)
 assert(stat(resolved),'Project folder not found: '+resolved+'. Current folder: '+process.cwd()+'. Use --project with a quoted, existing folder path.')
 const project=fs.realpathSync(resolved)
 assert(!stat(join(project,'tools','cli.mjs'))||!stat(join(project,'memory','handoff.md')),'This looks like the Core folder. Run from its parent or pass --project with your project root.')

 assert(stat(project).isDirectory()&&project!==path.parse(project).root&&project!==os.homedir(),'Choose a specific project folder, not your home or drive root.')
 assert(!/[\x00-\x1f]/.test(project),'Unsupported project path.')
 return project
}
function discover(project){
 const present=name=>!excluded(project,name)&&stat(join(project,name))?.isFile()
 return {
  detected:Object.keys(clients).filter(k=>present(clients[k])),
  markers:markers.filter(name=>name==='docs'?!excluded(project,name)&&stat(join(project,name))?.isDirectory():present(name))
 }
}
function boundary(root){
 const p=safe(root,file),s=stat(p)
 assert(s.isFile()&&s.size<=1048576,'Expected a regular handoff under 1 MiB.')
 const original=read(p)
 assert(!/[\0\ufffd]/.test(original)&&original.split(begin).length===2&&original.split(end).length===2&&original.indexOf(begin)<original.indexOf(end),'Invalid handoff. Review the boundary markers manually.')
 const start=original.indexOf(begin)+begin.length,stop=original.indexOf(end)
 return {p,s,original,start,stop,empty:original.slice(start,stop).trim()==='Status: empty'}
}
function entry(project,decision,next){
 const config=settings(project)
 assert(config.memory,'Memory is disabled in .lybrary.json.')
 for(const line of [decision,next]){
  assert(typeof line==='string'&&line.trim()&&line.length<=500&&!/[\x00-\x1f\x7f\u2028\u2029]|<!--|-->/u.test(line),'Supply --decision and --next as short, single-line text without markup comments.')
 }
 const body=['Status: paused','Updated: '+new Date().toISOString().slice(0,10),'Decision: '+decision.trim(),'Next: '+next.trim()].join('\n')
 assert(Math.ceil(Buffer.byteLength(body)/4)<=config.contextTokens,'Shorten the checkpoint to fit your contextTokens budget.')
 return body
}
export function checkpoint(root,decision,next,apply){
 const project=path.dirname(path.resolve(root))
 const body=entry(project,decision,next)
 const {p,s,original,start,stop,empty}=boundary(root)
 assert(empty,'A handoff already exists. Run node ./lybrary resume and review it before editing.')
 if(apply){
  const nl=original.includes('\r\n')?'\r\n':'\n'
  const text=original.slice(0,start)+nl+body.replaceAll('\n',nl)+nl+original.slice(stop)
  assert(Buffer.byteLength(text)<=1048576,'Checkpoint file too large.')
  const tmp=p+'.'+randomUUID()+'.tmp'
  try{
   fs.writeFileSync(tmp,text,{flag:'wx',mode:s.mode&0o600})
   const current=boundary(root)
   assert(current.original===original&&current.s.ino===s.ino,'Handoff changed. Review and retry.')
   fs.renameSync(tmp,p)
  }finally{if(stat(tmp))fs.unlinkSync(tmp)}
 }
 return {preview:!apply,file:'lybrary/'+file,body}
}
function plan(source,project,target,upgrade,decision,next){
 const dest=join(project,'lybrary')
 const config=settings(project)
 const {detected,markers}=discover(project)
 const version=JSON.parse(read(join(source,'package.json'))).version
 assert(target==='manual'||Object.hasOwn(clients,target),'Choose --target codex, claude, gemini or manual.')
 const existing=stat(dest)
 let action='install',from=null,packages
 if(existing){
  assert(existing.isDirectory()&&!stat(join(dest,'.pending')),'Unsafe or pending installation. Check lybrary and run recover if needed.')
  const p=safe(dest,'package.json')
  assert(stat(p).isFile()&&stat(p).size<=16384,'Check existing lybrary/package.json.')
  const manifest=JSON.parse(read(p))
  assert(manifest.name==='lybrary-core','Existing lybrary folder is not Lybrary Core. No changes made.')
  from=manifest.version
  if(from!==version){
   assert(upgrade,'Found another Core version. Back up first, then preview with --upgrade.')
   action='upgrade'
  }else{
   action='reuse'
   packages=diagnose(dest).packages
   assert(read(safe(dest,'tools/cli.mjs'))===read(join(source,'tools/cli.mjs')),'Different CLI at this version. Check the existing installation manually.')
  }
 }
 if(action!=='reuse')manage(source,action,project,false)
 const agent=target==='manual'?null:init(dest,target,true,false)
 const state=!config.memory?'disabled':!existing||boundary(dest).empty?'empty':'saved'
 let first=null
 if(decision!==false||next!==false){
  assert(state!=='saved','A handoff already exists. Run node ./lybrary resume first.')
  first=entry(project,decision,next)
 }
 return {version,project,from,action,packages,target,agent,detected,markers,memory:state,first}
}
function summary(p){
 return ['Lybrary Core '+p.version+'  /  '+p.project,
  'Core: '+p.action+' ./lybrary'+(p.action==='upgrade'?' from '+p.from+' (private backup retained)':''),
  'Project files: '+(p.markers.join(', ')||'no standard markers found'),
  'Agent: '+(p.agent?p.agent.file+' / '+p.agent.action:'manual, no instruction changes'),
  ...(p.agent&&p.agent.action!=='unchanged'?[p.agent.block]:[]),
  'Handoff: '+(p.first?'save first checkpoint\n'+p.first:p.memory),
  'Keep handoffs and backups private. No Git settings will change.'].join('\n')
}
function nextSteps(p){
 const steps=[]
 if(p.memory==='saved')steps.push(resume,'In a fresh chat: '+manual)
 else if(p.memory==='empty')steps.push('Replace both example values before saving. Omit --apply to preview.',save,resume)
 else steps.push('Memory is off. Try node ./lybrary find changelog')
 return steps
}
export async function start(source,opts){
 assert(Number(process.versions.node.split('.')[0])>=22,'Install Node.js 22 or newer.')
 const project=projectPath(opts.project)
 const info=discover(project)
 const tty=opts.interactive?createInterface({input:process.stdin,output:process.stdout}):null
 let closed=false
 tty?.on('close',()=>{closed=true})
 const ask=async q=>{assert(!closed,'Input closed.');return (await tty.question(q)).trim()}
 try{
  let target=opts.target
  if(!target&&tty){
   const suggested=info.detected.length===1?info.detected[0]:'manual'
   console.log('Project: '+project+'\nDetected: '+([...info.markers,...info.detected].join(', ')||'no standard markers'))
   target=(await ask('Agent (codex / claude / gemini / manual) ['+suggested+']: ')).toLowerCase()||suggested
  }
  target=target||'manual'
  const preview=()=>plan(source,project,target,opts.upgrade,opts.decision,opts.next)
  const p=preview()
  if(tty)console.log('\n'+summary(p))
  const apply=opts.apply||Boolean(tty&&/^y(es)?$/i.test(await ask('Apply this plan? [y/N] ')))
  if(!apply)return {...p,preview:true,cancelled:Boolean(tty),message:tty?'Cancelled. No changes made.':summary(p)+'\nPreview only. Repeat with --apply to continue.'}
  if(tty)assert.deepEqual(preview(),p,'Project changed. Check the plan again.')
  let backup=null
  if(p.action!=='reuse')backup=manage(source,p.action,project,true).backup||null
  const root=join(project,'lybrary')
  let verification
  try{
   const report=diagnose(root)
   assert(report.ok&&report.version===p.version,'Check Core and Node versions.')
   p.packages=report.packages
   verification={ok:true,version:report.version,node:report.node,packages:report.packages,offline:true}
   if(p.agent){
    assert.deepEqual(init(root,target,true,false),p.agent,'Agent settings changed. Run setup again.')
    p.agent=init(root,target,false,false)
   }
   if(p.agent)assert(init(root,target,true,false).action==='unchanged','Agent setup could not be verified.')
   if(p.first){
    checkpoint(root,opts.decision,opts.next,true)
    p.memory='saved'
   }else if(tty&&p.memory==='empty'&&/^y(es)?$/i.test(await ask('Save a first handoff now? [y/N] '))){
    const decision=await ask('One decision (no secrets): ')
    const next=await ask('Next step: ')
    if(decision&&next&&/^y(es)?$/i.test(await ask('Save these two lines to lybrary/memory/handoff.md? [y/N] '))){
     p.first=checkpoint(root,decision,next,true).body
     p.memory='saved'
    }
   }
   if(p.first){
    const {original,start,stop}=boundary(root)
    assert(original.slice(start,stop).trim().replaceAll('\r\n','\n')===p.first,'Checkpoint verification failed.')
   }
  }catch(e){
   throw Error('Core is present. Check instructions and memory before retrying.'+(backup?' Backup: '+backup:'')+' '+e.message)
  }
  const steps=nextSteps(p)
  const message=['Lybrary Core '+p.version+' ready / '+p.packages+' installed packages','Offline doctor passed / Node '+verification.node,p.project,
   p.agent?p.agent.file+': '+p.agent.action:'Manual mode. No agent files changed.',
   ...(backup?['Private backup: '+backup]:[]),'','From the project folder:',...steps].join('\n')
  return {...p,preview:false,backup,verification,steps,message}
 }finally{tty?.close()}
}
