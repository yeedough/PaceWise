'use strict'
function createPairPlanner(engine,groups){
 const byName=new Map(),members=new Map(),cache=new Map()
 const char=id=>Math.floor(id/100)
 for(const u of Object.values(engine.trainees)){
  byName.set(engine.clean(u.name),char(u.id))
  byName.set(engine.clean(u.name+u.variant),char(u.id))
 }
 for(const g of groups)for(const id of g.slice(1)){
  if(!members.has(id))members.set(id,[])
  members.get(id).push(g)
 }
 const identify=v=>byName.get(engine.clean(v.name))
 function shared(...ids){
  if(ids.some(x=>!x)||new Set(ids).size!==ids.length)return 0
  const key=ids.slice().sort().join('/')
  if(!cache.has(key)){
   const score=(members.get(ids[0])||[]).reduce((sum,g)=>sum+(ids.every(id=>g.includes(id))?g[0]:0),0)
   cache.set(key,score)
  }
  return cache.get(key)
 }
 const common=(a,b)=>[...a].filter(win=>b.has(win)).length
 function branch(run,entries,wins=v=>new Set(v.wins),hints=new Set()){
  const [parent,g1,g2]=entries.map(identify),trainee=char(run.uma)
  const problem=parent===trainee?'Parent matches the trainee':parent&&(parent===g1||parent===g2)?'Parent also appears as their own parent':g1&&g1===g2?'Both grandparents are the same character':''
  const [races,left,right]=entries.map(wins)
  const base=shared(trainee,parent)+shared(trainee,parent,g1)+shared(trainee,parent,g2)
  const {bonus,pink}=engine.sparks({sparks:entries})
  return {parent,base,problem,races,sharedWins:common(races,left)+common(races,right),missing:[parent,g1,g2].filter(x=>!x).length,entries,bonus,pink,hints}
 }
 function evaluate(run,a,b){
  const problem=a.problem||b.problem||(a.parent&&a.parent===b.parent?'Both parents are the same character':'')
  const between=shared(a.parent,b.parent),base=a.base+b.base+between
  const race=3*(a.sharedWins+b.sharedWins+common(a.races,b.races))
  const affinity=base+race,missing=a.missing+b.missing
  const grades=engine.aptitudes({...run,sparks:a.entries.concat(b.entries)})
  const max=Math.max(...run.target),bonus={}
  let stats=0
  engine.stats.forEach((k,i)=>{
   bonus[k]=a.bonus[k]+b.bonus[k]
   const weight=(run.target[i]/max)*(run.focus===k?1.5:1)
   stats+=Math.min(run.target[i],bonus[k])*weight
  })
  // Planning weights, not game odds. Preserve value for relevant pink sparks at A.
  const aptitude=grades.reduce((total,g)=>total+g.improvement*23+Math.min(g.count,12)*(g.name===run.distance?2:1),0)
  const hints=new Set([...a.hints,...b.hints])
  const skills=Math.min(10,hints.size)*1.5+(hints.has(run.must)?6:0)
  const score=stats+aptitude+affinity*.25+skills
  return {problem,score,stats,aptitude,skills,bonus,grades,base,between,race,affinity,missing,hints:hints.size,verified:!!(a.parent&&b.parent)}
 }
 function rank(run,branches){
  let count=0,skipped=0
  const top=[]
  for(let i=0;i<branches.length;i++)for(let j=i+1;j<branches.length;j++){
   const a=branches[i],b=branches[j]
   if(a.problem||b.problem||(a.parent&&a.parent===b.parent)){skipped++;continue}
   const result=evaluate(run,a,b)
   count++
   top.push({...result,i,j})
   top.sort((x,y)=>Number(y.verified)-Number(x.verified)||y.score-x.score||x.missing-y.missing)
   if(top.length>3)top.pop()
  }
  return {count,skipped,top}
 }
 return {identify,shared,branch,evaluate,rank}
}
if(typeof module!=='undefined')module.exports=createPairPlanner
