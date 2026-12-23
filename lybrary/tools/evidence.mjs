import assert from 'node:assert/strict'
import {passage} from './passages.mjs'

// Check supplied observations only. Never evaluate a repository or a case file.
export function verifyCases(base, input){
 const {sources,cases}=input
 assert(Array.isArray(sources)&&sources.length>0&&sources.length<=32,'Supply 1–32 source references')
 assert(Array.isArray(cases)&&cases.length>0&&cases.length<=100,'Supply 1–100 observations')
 for(const {file,start,end,sha256} of sources){
  assert(typeof sha256==='string'&&/^[0-9a-f]{64}$/.test(sha256),'Full file SHA-256 required')
  assert(Number.isSafeInteger(start)&&Number.isSafeInteger(end),'Integer lines required')
  passage(base,file,start+'-'+end,sha256)
 }
 for(const c of cases){
  assert(Number.isInteger(c.source)&&c.source>=0&&c.source<sources.length,'Unknown source index')
  assert(Object.hasOwn(c,'expected')&&Object.hasOwn(c,'actual')&&Object.hasOwn(c,'input'),'Include input, expected and actual')
  assert.deepStrictEqual(c.actual,c.expected,'Observation '+(cases.indexOf(c)+1)+' differs from expected')
 }
 return {sources:sources.length,matched:cases.length}
}
