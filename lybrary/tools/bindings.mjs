// Hints only. Never evaluate the source or resolve packages.
export function bindings(file,lines,query,excerpt){
 if(!/\.(?:py|[cm]?[jt]sx?)$/i.test(file))return []
 const py=file.endsWith('.py')
 const words=s=>new Set((s.match(/[A-Za-z_$][\w$]*/g)||[]).map(w=>w.toLowerCase()))
 const asked=words(query),used=words(excerpt),items=[]
 const ignored=new Set('import from as const let var default require type'.split(' '))
 for(let i=0;i<lines.length;i++){
  let s=lines[i].trim()
  if(s.length>400||!(py?/^(?:from\s+[\w.]+\s+import\s|import\s)/.test(s):/^(?:import\s+|(?:const|let|var)\s+.*\brequire\()/.test(s)))continue
  if(py&&s.includes('(')||!py&&s.includes('{')){
   for(let j=i+1;j<lines.length&&j<i+16&&s.length<=300&&!s.includes(py?')':'}');j++)s+=' '+lines[j].trim()
  }
  if(s.length>300||excerpt.includes(s))continue
  let score=0
  for(const w of words(s))if(!ignored.has(w)){
   if(asked.has(w))score+=8
   if(used.has(w))score+=2
  }
  if(score)items.push({file,line:i+1,text:s,score})
 }
 return items.sort((a,b)=>b.score-a.score||a.line-b.line).slice(0,4)
}

