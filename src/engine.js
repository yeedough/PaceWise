'use strict'
const Engine=(()=>{
const index=list=>Object.fromEntries(list.map(x=>[x.id,x]))
const cards=index(DB.cards), skills=index(DB.skills), trainees=index(DB.trainees)
const stats=['Speed','Stamina','Power','Guts','Wit'], distances=['Sprint','Mile','Medium','Long'], styles=['Front Runner','Pace Chaser','Late Surger','End Closer']
const presets={Sprint:[1550,500,1200,850,1150],Mile:[1500,650,1150,750,1100],Medium:[1500,850,1100,700,1100],Long:[1450,1100,1050,650,1000]}
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),clean=x=>String(x||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'')
const maxLevel=(id,lb)=>({R:20,SR:25,SSR:30}[cards[id].r]+5*lb)
const slot=(id,lb=4,lv=maxLevel(id,lb))=>({id,lb,lv})
const base=(uma=100601,distance='Mile',style='Pace Chaser')=>({
 uma,distance,style,surface:'Turf',goal:'Race performance',scenario:'Grandmasters',focus:'Balanced',turn:1,energy:100,mood:'Normal',
 points:0,reserve:0,race:{},actual:[0,0,0,0,0],target:[...presets[distance]],deck:Array(6).fill(null),
 sparks:Array.from({length:6},()=>({name:'',blue:'Speed',b:0,pink:'Mile',p:0,other:''})),
 shop:[],learned:[],early:0,mid:0,frags:[],note:'',must:0,training:[],checks:[],sample:false
})
function demo(){
 return {...base(),sample:true,turn:39,energy:62,mood:'Great',points:320,reserve:100,
 actual:[798,386,632,358,412],deck:[30028,30101,30005,30134,30010,30137].map(x=>slot(x)),
 sparks:base().sparks.map((x,i)=>({...x,b:[3,2,0,3,1,0][i],blue:i<3?'Stamina':'Power',p:i%2?0:2})),
 frags:['Red','Blue','Yellow','Red'],learned:[100061,200362,201042,200332],mid:2,early:1,
 shop:[{id:201032,cost:60},{id:201102,cost:60},{id:201611,cost:100},{id:200352,cost:170}]}
}
function date(turn){
 if(turn>72)return 'Finals'
 const month=Math.floor(((turn-1)%24)/2)
 return ['Junior','Classic','Senior'][Math.floor((turn-1)/24)]+' year · '+(turn%2?'Early ':'Late ')+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][month]
}
function sparks(r){
 const bonus=Object.fromEntries(stats.map(k=>[k,0])),pink={}
 for(const s of r.sparks){
  bonus[s.blue]+=[0,5,12,21][s.b]
  if(s.p)pink[s.pink]=(pink[s.pink]||0)+s.p
 }
 return {bonus,pink}
}
function aptitudes(r){
 const {pink}=sparks(r),u=trainees[r.uma].apt,grades='G F E D C B A'.split(' ')
 return [[r.distance,u.Distance[r.distance==='Sprint'?'Short':r.distance]],[r.style,u.Strategy[r.style.split(' ')[0]]],[r.surface,u.Surface[r.surface]]].map(([name,base])=>{
  const count=pink[name]||0,rank=grades.indexOf(base)
  const improvement=Math.min(4,Math.ceil(count/3),6-rank)
  return {name,base,count,improvement,grade:grades[rank+improvement],next:improvement===4||rank+improvement===6?0:3*improvement+1-count}
 })
}
function wisdom(f){
 if(!f.length)return 'Choose a color for slot 1. Matching it in slot 5 locks in that Wisdom.'
 if(f.length<5)return 'Aim for '+f[0]+' in slot 5 to guarantee '+f[0]+' Wisdom. Weigh the cost of a weaker training.'
 const [a,,,,b]=f
 if(a===b)return a+' Wisdom guaranteed. '+(f.length<8?'Choose the strongest useful actions to finish the tree.':'The tree is full.')
 const n=c=>f.filter(x=>x===c).length
 const ahead=n(a)>n(b)?a:b
 if(f.length<8)return a+' ('+n(a)+') or '+b+' ('+n(b)+') can win. Only the first and fifth colors compete.'
 if(n(a)===n(b))return '50/50 tie between '+a+' and '+b+' Wisdom.'
 return ahead+' Wisdom wins. '+a+' '+n(a)+' · '+b+' '+n(b)+'.'
}
function wisdomTip(r){
 if(r.frags.length<8)return wisdom(r.frags)
 const f=r.frags,a=f[0],b=f[4],votes=x=>f.filter(v=>v===x).length
 const winner=a===b||votes(a)>votes(b)?a:votes(a)<votes(b)?b:''
 const tip=winner==='Red'?(r.turn%24===0?'Use red now for the year-end race bonus.':r.turn%24===23?'Consider holding red one turn for the year-end race.':'Red restores 50 energy and boosts races on this turn.'):winner==='Blue'?'Look for several useful hints on one training.':winner==='Yellow'?'Look for a stacked training to trigger friendships.':'Check which color the game awarded.'
 return wisdom(f)+' '+tip+' A full tree blocks more fragments.'
}
const velocity=s=>s.fx.includes(27)||s.fx.includes(22)
function addsVelocity(r,s){
 return velocity(s)&&!r.learned.some(id=>skills[id].group===s.group&&velocity(skills[id]))
}
function baseCost(r,s){
 return DB.skills.filter(t=>t.group===s.group&&t.rank>0&&t.rank<=s.rank&&
  !r.learned.some(id=>skills[id].group===s.group&&skills[id].rank>=t.rank))
  .reduce((n,t)=>n+t.cost,0)||s.cost
}
function ramonu(r){
 const active=r.deck.some(x=>x?.id===30134&&x.lv>=30)
 const count=Math.min(5,r.learned.filter(id=>velocity(skills[id])).length)
 return {active,count,boost:4*count}
}
const courseFields={
 track_id:[[10001,'Sapporo'],[10002,'Hakodate'],[10003,'Niigata'],[10004,'Fukushima'],[10005,'Nakayama'],[10006,'Tokyo'],[10007,'Chukyo'],[10008,'Kyoto'],[10009,'Hanshin'],[10010,'Kokura'],[10101,'Oi'],[10103,'Kawasaki'],[10104,'Funabashi'],[10105,'Morioka']],
 rotation:[[1,'Right-handed'],[2,'Left-handed'],[3,'Straight']],
 season:[[1,'Spring'],[2,'Summer'],[3,'Fall'],[4,'Winter']],
 weather:[[1,'Sunny'],[2,'Cloudy'],[3,'Rainy'],[4,'Snowy']],
 ground_condition:[[1,'Firm'],[2,'Good'],[3,'Soft'],[4,'Heavy']],
 is_basis_distance:[[1,'Standard (multiple of 400 m)'],[0,'Non-standard']],
 post_number:Array.from({length:8},(_,i)=>[i+1,'Bracket '+(i+1)]),
 uphill:[[1,'Has an uphill'],[0,'No uphill']],
 downhill:[[1,'Has a downhill'],[0,'No downhill']],
 is_dirtgrade:[[1,'Collaborative graded race'],[0,'Other race']]
}
const compare={ '==':(x,y)=>x===y, '!=':(x,y)=>x!==y, '>=':(x,y)=>x>=y, '<=':(x,y)=>x<=y, '>':(x,y)=>x>y, '<':(x,y)=>x<y }
// Respect OR branches. Unknown context is distinct from an impossible condition.
function fit(s,r){
 const context={...(r.race||{}),running_style:styles.indexOf(r.style)+1,distance_type:distances.indexOf(r.distance)+1,ground_type:r.surface==='Turf'?1:2}
 let possible=false
 for(const branch of s.cond.split('@')){
  let missing=false,ok=true
  for(const a of branch.split('&')){
   const m=a.match(/^(\w+)(==|!=|>=|<=|>|<)(\d+)$/)
   if(!m)continue
   let [,k,op,v]=m
   if(a==='slope==1'||a==='up_slope_random==1'){k='uphill';v=1}
   if(a==='slope==2'||a==='down_slope_random==1'){k='downhill';v=1}
   if(!['running_style','distance_type','ground_type'].includes(k)&&!Object.hasOwn(courseFields,k))continue
   if(context[k]==null||context[k]==='')missing=true
   else if(!compare[op](+context[k],+v)){ok=false;break}
  }
  if(ok&&!missing)return 'yes'
  if(ok)possible=true
 }
 return possible?'unknown':'no'
}
function match(s,r){return fit(s,r)!=='no'}
const kind=s=>s.fx.includes(9)?'Recovery':s.fx.includes(31)?'Acceleration':velocity(s)?'Velocity':s.fx.some(x=>x<=5)?'Passive':'Other'
function evaluate(r,item) {
 const s=skills[item.id], ram=ramonu(r), result=(action,reason,score=0)=>({...item,action,reason,score})
 if(!match(s,r))return result('Skip','The selected race or running style does not meet this trigger.')
 if(r.learned.some(id=>skills[id].group===s.group&&skills[id].rank>=s.rank))return result('Skip','You already have this skill or its upgrade.')
 for(const [key,count,label] of [['start',r.early,'early'],['middle',r.mid,'mid']]){
  const n=s.cond.match(new RegExp('activate_count_'+key+'>=(\\d+)'))
  if(n&&+n[1]>count)return result('Wait','Needs '+n[1]+' '+label+'-race activations. You logged '+count+'.')
 }
 if(fit(s,r)==='unknown'&&!item.confirm)return result('Check','Confirm the race conditions match before spending.')
 const trigger=s.cond.match(/activate_count_(heal|end_after|later_half|all)>=(\d+)/)
 if(trigger&&!item.confirm){
  const phase={heal:'recovery',end_after:'late-race or later',later_half:'second-half',all:'total'}[trigger[1]]
  return result('Check','Confirm at least '+trigger[2]+' '+phase+' skill activation'+(trigger[2]==='1'?'':'s')+' before relying on this skill.')
 }
 const isV=velocity(s),rec=s.fx.includes(9),acc=s.fx.includes(31),shortStam=r.actual[1]<r.target[1]*Math.min(1,(r.turn+8)/72)
 const builds=ram.active&&ram.count<5&&addsVelocity(r,s)&&r.turn<=72
 const essential=rec&&shortStam&&(['Long','Medium'].includes(r.distance)||r.goal==='Finish reliably')
 const why=essential?'Endurance is behind your plan. Check the recovery trigger.':
 builds?'Counts toward Ramonu’s next +4% training bonus.':
 acc?'Check acceleration timing against the course.':rec?'Recovery gives you endurance cover if it activates.':
 isV?'Adds velocity under the listed race conditions.':'Useful only if the listed trigger fits your race.'
 const utility=(s.r===2?1.42:1)*(essential?105:rec?28:acc?63:isV?58:30)+(builds?42:0)+(r.goal==='Team Trials'&&s.r===2?40:0)+(s.id===r.must?160:0)
 if(item.cost>r.points-r.reserve)return result('Wait','Short by '+(item.cost-Math.max(0,r.points-r.reserve))+' SP after your reserve. '+why)
 return result('Consider',why,Math.round(utility))
}
// Multiple-choice knapsack. Each row's cost must be the price still to pay, including missing lower tiers.
function plan(r){
 const rows=r.shop.map(item=>evaluate(r,item)),groups=new Map()
 for(const item of rows.filter(x=>x.score>0)){
  const key=skills[item.id].group
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(item)
 }
 const budget=Math.max(0,r.points-r.reserve),room=ramonu(r).active?5-ramonu(r).count:0
 let paths=new Map([['0:0',{sp:0,v:0,score:0,ids:[]}]])
 for(const group of groups.values()){
  const next=new Map(paths)
  for(const path of paths.values())for(const item of group){
   const sp=path.sp+item.cost
   if(sp>budget)continue
   const v=addsVelocity(r,skills[item.id])&&r.turn<=72&&room>0
   const used=Math.min(room,path.v+Number(v)),key=sp+':'+used
   const score=path.score+item.score-(v&&path.v===room?42:0)
   if(score>(next.get(key)?.score??-1))next.set(key,{sp,v:used,score,ids:[...path.ids,item.id]})
  }
  paths=next
 }
 const best=[...paths.values()].sort((a,b)=>b.score-a.score||a.sp-b.sp)[0]
 rows.forEach(x=>{
  if(!best.ids.includes(x.id))return
  x.action=r.turn>72?'Buy':'Prioritize'
  if(room&&best.v===room&&best.ids.filter(id=>addsVelocity(r,skills[id])).length>room&&x.reason.includes('Ramonu'))
   x.reason='Useful velocity. Only '+room+' more qualifying skills can increase Ramonu’s bonus.'
 })
 return {...best,rows}
}
function conflict(r,deck){
 const seen=new Set([clean(trainees[r.uma].name)])
 for(const slot of deck.filter(Boolean)){
  const c=cards[slot.id]
  if(seen.has(clean(c.name)))return c.name+' conflicts with the trainee or another support.'
  seen.add(clean(c.name))
 }
 return ''
}
function effect(entry,name){
 const c=cards[entry.id],a=c.effects[name],lv=entry.lv
 const n=clamp(lv/5,0,10),lo=Math.floor(n),hi=Math.ceil(n)
 const v=a?Math.round((a[lo]||0)*(1-n+lo)+(a[hi]||0)*(n-lo)):0
 return v+(c.unique&&lv>=c.unique.level?c.unique.bonus.filter(b=>b[0]===name).reduce((v,b)=>v+b[1],0):0)
}
function goldEvents(r,deck){
 const offered=new Set(deck.filter(Boolean).flatMap(x=>cards[x.id].events))
 return [...offered].map(id=>skills[id]).filter(s=>s?.r===2&&fit(s,r)==='yes')
}
function strength(x,r){
 const c=cards[x.id],e=n=>effect(x,n)
 const useful=c.hints.filter(id=>skills[id]&&match(skills[id],r)&&!r.learned.includes(id)).length
 let power=e('Friendship Bonus')*.68+e('Training Effectiveness')*1.35+e('Specialty Priority')*.23+e('Initial Friendship Gauge')*.43+e('Mood Effect')*.15+e('Skill Point Bonus')*7+e('Hint Levels')*1.6+Math.min(7,useful)+stats.reduce((v,n)=>v+e(n+' Bonus')*4,0)
 if(c.id===30137&&r.scenario==='Grandmasters')power+=110
 if(c.id===30134&&x.lv>=30)power+=r.distance==='Mile'||r.distance==='Medium'?22:13
 if(r.scenario==='Trackblazer')power+=e('Race Bonus')*2
 if(c.type==='Friend')power+=e('Event Recovery')*.5+e('Failure Protection')*.45
 // A possible event reward has less weight than permanent training effects.
 // Use the best matching offer rather than stacking mutually exclusive rewards.
 const gold=goldEvents(r,[x])
 if(gold.length)power+=r.goal==='Team Trials'?12:7
 if(gold.some(s=>kind(s)==='Recovery'&&!velocity(s))&&(r.distance==='Long'||r.goal==='Finish reliably'))power+=9
 return power
}
function deckRating(r,deck,weights,bonus){
 const count={},uma=trainees[r.uma]
 let score=0,access=false
 for(const x of deck){
  const c=cards[x.id],k=c.type
  score+=weights.get(x)
  const n=count[k]=(count[k]||0)+1
  if(stats.includes(k)){
   const baseNeed=k==='Speed'?2.3:k==='Wit'?2.05:k==='Stamina'?({Sprint:.05,Mile:.18,Medium:.74,Long:1.28}[r.distance]):k==='Power'?.66:r.distance==='Sprint'?.92:.54
   const need=baseNeed*(r.target[stats.indexOf(k)]/presets[r.distance][stats.indexOf(k)])-(uma.bonus[k]||0)/65-bonus[k]/160
   score+=clamp(need-n+1,0,1)*74-(n>2?40:0)+(r.focus===k&&n<=2?54:0)
  }else if(n>1)score-=60
  if(r.must&&(c.events.includes(r.must)||c.hints.includes(r.must)))access=true
 }
 return score+(access?200:0)
}
function swap(r,collection,guests,all=false,held=[]){
 if(r.deck.some(x=>!x||[30067,30081].includes(x.id))||conflict(r,r.deck))return null
 const available=all?DB.cards.map(c=>slot(c.id)):guests
 const weights=new Map([...r.deck,...collection,...available].map(x=>[x,strength(x,r)]))
 const bonus=sparks(r).bonus
 const score=deck=>deckRating(r,deck,weights,bonus)
 const before=score(r.deck)
 let result=null
 for(let i=0;i<6;i++){
  if(held.includes(i))continue
  const prev=r.deck[i]
  for(const x of i===5?available:collection){
   if([30067,30081].includes(x.id)||prev.id===x.id&&prev.lv===x.lv)continue
   const deck=r.deck.slice()
   deck[i]=x
   if(conflict(r,deck))continue
   const gain=score(deck)-before
   if(gain<=Math.max(1,result?.gain??0))continue
   const facts=[]
   const old=cards[prev.id],replacement=cards[x.id]
   if(r.must&&(replacement.hints.includes(r.must)||replacement.events.includes(r.must)))facts.push('Possible source of '+skills[r.must].name+'.')
   if(x.id===30137&&r.scenario==='Grandmasters')facts.push('Adds the Grandmasters scenario link.')
   if(x.id===30134&&x.lv>=30)facts.push('Learn useful velocity skills early to build Ramonu’s bonus.')
   if(old.type!==replacement.type)facts.push('Trades one '+old.type+' slot for '+replacement.type+'.')
   const diffs=['Training Effectiveness','Initial Friendship Gauge','Specialty Priority','Friendship Bonus','Skill Point Bonus','Hint Levels']
    .map(k=>[k,effect(x,k)-effect(prev,k)]).filter(a=>a[1]!==0)
   for(const d of [diffs.find(t=>t[1]>0),diffs.find(t=>t[1]<0)]){
    if(d)facts.push(d[0]+' '+(d[1]>0?'+':'')+d[1]+'.')
   }
   const supplies=new Set(deck.flatMap(z=>[...cards[z.id].hints,...cards[z.id].events]))
   const lost=[...old.hints,...old.events].filter(id=>!supplies.has(id)&&skills[id]&&match(skills[id],r))
   if(r.must&&lost.includes(r.must))continue
   if(lost.length)facts.push('You lose deck access to '+skills[lost.find(id=>skills[id].r===2)??lost[0]].name+(lost.length>1?' and '+(lost.length-1)+' other skills.':'.'))
   result={deck,i,prev,x,gain,reason:facts.join(' ')||'Improves the estimated training mix for this target.'}
  }
 }
 return result
}
function suggest(r,collection,guests,all=false,held=[]){
 const usable=x=>x&&![30067,30081].includes(x.id)&&!conflict(r,[x])
 const fixed=r.deck.slice(0,5).filter((_,i)=>held.includes(i))
 if(held.some(i=>!usable(r.deck[i]))||conflict(r,fixed))return []
 const owned=collection.filter(x=>usable(x)&&!conflict(r,[...fixed,x]))
 let borrow=held.includes(5)?[r.deck[5]]:all?DB.cards.map(c=>slot(c.id)).filter(usable):guests.filter(usable)
 borrow=borrow.filter(x=>!conflict(r,[...fixed,x]))
 if(owned.length+fixed.length<5||!borrow.length)return []
 const weights=new Map([...fixed,...owned,...borrow].map(x=>[x,strength(x,r)])),bonus=sparks(r).bonus
 const rate=deck=>deckRating(r,deck,weights,bonus)
 if(all){
  const pool=borrow
  borrow=[...stats,'Group','Friend'].flatMap(k=>pool.filter(x=>cards[x.id].type===k).sort((a,b)=>rate([b])-rate([a])).slice(0,3))
 }
 // Keep candidates across types, with a separate pass for each possible guest.
 const shortlist=[]
 for(const k of [...stats,'Group','Friend']){
  const items=owned.filter(x=>cards[x.id].type===k).sort((a,b)=>rate([b])-rate([a]))
  shortlist.push(...items.slice(0,6))
 }
 let results=[]
 for(const guest of borrow){
  const start=[guest,...fixed]
  let paths=[{deck:start,last:-1,score:rate(start)}]
  for(let i=fixed.length;i<5;i++){
   let next=[]
   for(const p of paths)for(let j=p.last+1;j<shortlist.length;j++){
    const deck=[...p.deck,shortlist[j]]
    if(!conflict(r,deck))next.push({deck,last:j,score:rate(deck)})
   }
   paths=next.sort((a,b)=>b.score-a.score).slice(0,80)
  }
  for(const p of paths.slice(0,3)){
   let n=1+fixed.length
   const deck=r.deck.slice(0,5).map((x,i)=>held.includes(i)?x:p.deck[n++])
   results.push({deck:[...deck,guest],score:p.score})
  }
 }
 results.sort((a,b)=>b.score-a.score)
 const provided=results.filter(p=>!r.must||p.deck.some(x=>cards[x.id].hints.includes(r.must)||cards[x.id].events.includes(r.must)))
 if(provided.length)results=provided
 const unique=new Set(),choices=[]
 for(const p of results){
  const sig=p.deck.map(x=>x.id+'-'+x.lv).sort().join()
  if(!unique.has(sig)){unique.add(sig);choices.push(p)}
  if(choices.length===3)break
 }
 return choices
}
function gaps(r){
 return stats.map((name,i)=>({name,i,left:Math.max(0,r.target[i]-r.actual[i]),ratio:r.actual[i]/r.target[i]})).sort((a,b)=>a.ratio-b.ratio)
}
function training(r){
 return r.training.map(t=>{
  const total=t.gain.reduce((v,g,i)=>v+Math.min(g,Math.max(0,r.target[i]-r.actual[i]))*(1+Math.max(0,1-r.actual[i]/r.target[i])+(stats[i]===r.focus?.5:0)),0)
  return {...t,score:Math.round(total*(1-t.fail/100)-t.fail*.7)}
 }).sort((a,b)=>b.score-a.score)
}
function trend(r){
 const prev=r.checks.findLast(x=>x.turn<r.turn)
 const remaining=Math.max(0,73-r.turn)
 return gaps(r).map(x=>({...x,
  pace:remaining?Math.ceil(x.left/remaining):null,
  recent:prev?Math.round((r.actual[x.i]-prev.actual[x.i])/(r.turn-prev.turn)*10)/10:null
 }))
}
function prior(r){
 const same=x=>x.turn===r.turn&&x.actual.join()===r.actual.join()&&x.points===r.points&&x.energy===r.energy
 return r.checks.findLast(x=>!same(x))||r.checks.at(-1)
}
function nextStep(r){
 const next=trainees[r.uma].objectives.find(x=>x[0]>=r.turn)
 if(next&&next[0]===r.turn)return 'Goal due now · '+next[1]+'. Check in-game requirements first.'
 if(r.turn>72)return 'Review your final purchases before finishing.'
 if(r.scenario==='Grandmasters'&&r.frags.length===8)return 'Wisdom ready. '+wisdomTip(r)
 if(r.turn===31||r.turn===55)return 'Inspiration this turn. Update your aptitudes, stats and new hints.'
 if([35,36,59,60].includes(r.turn))return 'Summer camp is close. Save energy for strong camp training.'
 if(next&&next[0]-r.turn<=3)return next[1]+' in '+(next[0]-r.turn)+' turns. Check the race requirements and your SP reserve.'
 if(r.scenario==='Grandmasters'&&r.turn%24>=20)return 'Approaching year-end. Look for red Wisdom in Late December.'
 if(r.mood==='Awful'||r.mood==='Bad')return 'Mood is low. Consider recreation when training offers are weak.'
 if(r.turn<=16)return 'Build friendship on useful training stacks. Check early goals.'
 return ''
}
function skillAnswer(r,q){
 const cleanQ=clean(q),choices=[...r.shop.map(x=>skills[x.id]),...r.learned.map(id=>skills[id]),...DB.skills.filter(s=>s.cost&&s.rank>0)]
 const name=choices.filter(s=>clean(s.name).length>4&&cleanQ.includes(clean(s.name))&&(!q.includes('◎')||!s.name.includes('○'))&&(!q.includes('○')||!s.name.includes('◎'))).sort((a,b)=>b.name.length-a.name.length)[0]
 if(!name)return
 const item=r.shop.find(x=>x.id===name.id)
 if(r.learned.includes(name.id))return {title:name.name+' · learned',body:name.desc+' Already counted in your plan.',page:'skills'}
 const row=evaluate(r,item||{id:name.id,cost:baseCost(r,name)})
 const p=plan(r)
 const buy=p.ids.includes(name.id)
 const now=addsVelocity(r,name)&&ramonu(r).active&&ramonu(r).count<5&&r.turn<=72
 const status=buy?(now||r.turn>72?'Buy':'Prioritize'):row.action==='Consider'?(item?'Hold':'Check price'):row.action
 const detail=item?item.cost+' SP logged. ':baseCost(r,name)+' SP before discounts. Add the shop price to compare it. '
 return {title:status+' · '+name.name,body:detail+row.reason+' '+name.desc+(buy?' Leaves '+(r.points-item.cost)+' SP if bought alone.':''),page:'skills'}
}
function coach(r,q=''){
 const text=q.toLowerCase(),g=gaps(r)[0],next=trainees[r.uma].objectives.find(x=>x[0]>=r.turn)
 const action=(title,body,page='desk')=>({title,body,page})
 if(text){
  const specific=skillAnswer(r,q)
  if(specific)return specific
 }
 if(/worth|continue|salvage|restart|on track|behind|pace check/.test(text)){
  if(!r.actual.some(Boolean))return action('Log your current stats','A pace check needs your current stats and career date.')
  const gap=trend(r)[0]
  if(!gap.left)return action('Stat targets reached','Check skills and outstanding race requirements.','skills')
  if(!gap.pace)return action('Review the next run',gap.name+' finished '+gap.left+' below target. Try a deck swap that protects the other stats.','deck')
  return action('Check your '+gap.name+' pace','Reaching '+r.target[gap.i]+' requires about '+gap.pace+' '+gap.name+' per remaining calendar turn before finals, including race days. '+(gap.recent===null?'Save a checkpoint for a later pace comparison.':'Since your previous date you averaged '+gap.recent+'. '+(gap.recent<gap.pace?'Look for stronger training stacks or revise the target.':'Your recent pace covers that gap.'))+' Events and finals can change the result.')
 }
 if(/ramonu/.test(text)){
  const m=ramonu(r)
  return action(m.active?'Ramonu · +'+m.boost+'%':'Check your Wit card',m.active?m.count+'/5 qualifying learned skills. '+(m.count===5?'No more training bonus from additional purchases.':'Log any qualifying unique and consider discounted velocity skills that suit this race. Pure acceleration and flat Speed bonuses do not count.'):'SSR Wit Mejiro Ramonu must be in the deck at level 30 or higher for this effect.','skills')
 }
 if(/skill|buy|spend|unlock|point|ramonu|purchase|\bsp\b/.test(text)){
  const p=plan(r),m=ramonu(r)
  return action(p.ids.length?'Prioritize '+p.ids.map(id=>skills[id].name).join(' + '):r.shop.length?'Hold your points':'Add your available skills',
    (p.ids.length?p.sp+' SP total, leaving '+(r.points-p.sp)+'. '+p.rows.find(x=>p.ids.includes(x.id)).reason:r.shop.length?p.rows[0].reason:'Add your current prices in Skills to compare affordable combinations.')+(m.active?' Ramonu has '+m.count+'/5 recorded velocity skills.':''),'skills')
 }
 if(/fragment|wisdom|goddess|insight|tree/.test(text))return action('Wisdom timing',r.scenario==='Grandmasters'?wisdomTip(r):'Divine Wisdom applies to Grandmasters only.')
 if(/spark|parent|legac|inherit/.test(text))return action('Starting inheritance',(Object.entries(sparks(r).bonus).filter(x=>x[1]).map(([k,v])=>'+'+v+' '+k).join(', ')||'No blue sparks logged')+'. Current stats already include starting bonuses. Refresh your stats after inspiration.','legacies')
 if(/borrow|support|deck|card/.test(text))return action('Plan the next deck','The deck is fixed once a career starts. Compare owned options with your guest list for the next run. '+(r.scenario==='Grandmasters'&&!r.deck.some(x=>x?.id===30137)?'Try adding Progenitors and Guides to guest options.':''),'deck')
 if(/race|objective|next goal|deadline/.test(text))return action(next?next[1]:'Check your final races',next?date(next[0])+' · '+(next[0]-r.turn)+' turns away. Check the in-game requirements and keep SP for recovery if needed.':'Your listed career objectives have passed. Review your skill budget.')
 if(/change|last|progress|since|history/.test(text)){
  const prev=prior(r)
  return action('Since the last save',prev?stats.map((k,i)=>k+' '+(r.actual[i]>=prev.actual[i]?'+':'')+(r.actual[i]-prev.actual[i])).join(' · '):'Save a checkpoint to compare future changes.','history')
 }
 if(r.turn>72)return action('Check final skill purchases','Compare your available SP with the skills that match your final goal. Training bonuses have less value now.','skills')
 const options=training(r)
 if(options.length&&/rest|train|risk|energy|option|choose|which one/.test(text)){
  const best=options[0]
  return action(best.score<=0?'Consider rest or a safer action':best.type+' leads the entered options','Based on remaining stat gaps and failure risk only. '+best.type+' has '+best.fail+'% failure risk. Compare fragment rewards and upcoming races separately.')
 }
 if(r.energy<32||/rest|energy|recover/.test(text))return action(r.energy<32?'Protect the next turn':'Compare the failure rates',r.energy+'% energy. '+(r.energy<32?'Favor rest or a safe Wit training unless a goal is due. ':'Check the gains before spending energy. ')+'Enter two training options below to compare.')
 if(r.scenario==='Grandmasters'&&r.frags.length===8&&!text)return action('Your Wisdom is ready',wisdomTip(r))
 const names=stats.filter(k=>new RegExp('\\b'+k.toLowerCase()+'\\b').test(text))
 if(names.length>1){
  const gapsHere=gaps(r).filter(x=>names.includes(x.name))
  return action('Compare '+names.join(' and '),gapsHere.map(x=>x.name+' needs '+x.left+' more').join('. ')+'. '+(gapsHere[0].left?'Favor '+gapsHere[0].name+' for the larger proportional gap if gains and risk are similar. Enter both options for a closer comparison.':'Both targets are met.'))
 }
 const named=stats.indexOf(names[0])
 if(named>=0){const x=gaps(r).find(a=>a.i===named);return action(stats[named]+' check',x.left?x.left+' to target. '+(g.i===named?'This is your largest proportional gap.':'Your largest proportional gap is '+g.name+'.'):'Target met. Use future turns to cover other stats.')}
 if(text&&!/plan|behind|track|prior|focus|stat|next|do|train|advice|help/.test(text))return action('I can check this run','Ask about stats, rest, a goal race, skills, inheritance, deck, progress or Wisdom. This local guide uses your entries and fixed rules.')
 if(!r.actual.some(Boolean))return action('Enter your current stats','Add a checkpoint from any turn. Set your targets under Edit plan, then use the training comparison for close calls.')
 return action(g.left?'Prioritize '+g.name:'Your stat targets are met',g.left?g.name+' is furthest from its target by percentage. You need '+g.left+' more. '+(g.name==='Wit'?'Look for an efficient Wit training to regain energy.':'Favor strong friendship training when safe.'):'Review your skill points and final race conditions.')
}
return {cards,skills,trainees,stats,distances,styles,presets,clamp,clean,maxLevel,slot,base,demo,date,sparks,aptitudes,wisdom,wisdomTip,ramonu,velocity,baseCost,match,fit,courseFields,kind,evaluate,plan,conflict,effect,strength,goldEvents,suggest,swap,gaps,training,trend,nextStep,coach}
})()
if(typeof module!=='undefined')module.exports=Engine
