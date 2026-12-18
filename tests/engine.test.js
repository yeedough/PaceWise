'use strict'
const {test}=require('node:test'),assert=require('node:assert/strict')
global.DB=require('../dist/ui/data')
const E=require('../src/engine')
const all=DB.cards.map(x=>E.slot(x.id))
test('snapshot is complete and unique',()=>{
 assert.equal(DB.cards.length,279)
 assert.equal(DB.trainees.length,119)
 assert.equal(DB.skills.length,1014)
 for(const set of [DB.cards,DB.trainees,DB.skills])assert.equal(set.length,new Set(set.map(x=>x.id)).size)
})
test('date across years',()=>{
 assert.equal(E.date(24),'Junior year · Late Dec')
 assert.equal(E.date(25),'Classic year · Early Jan')
 assert.equal(E.date(55),'Senior year · Early Apr')
 assert.equal(E.date(73),'Finals')
})
test('level caps and milestone bonuses',()=>{
 assert.equal(E.maxLevel(20013,4),45)
 assert.equal(E.maxLevel(30134,0),30)
 assert.equal(E.effect(E.slot(30137,0),'Training Effectiveness'),0)
 assert.equal(E.effect(E.slot(30137,3),'Training Effectiveness'),5)
 assert.equal(E.effect(E.slot(30137),'Training Effectiveness'),10)
})
test('one extra guest cannot replace missing owned supports',()=>{
 assert.deepEqual(E.suggest(E.demo(),all.slice(0,4),all),[])
})
test('reject ordinary variants of the same character and trainee',()=>{
 assert.match(E.conflict(E.demo(),[E.slot(10005)]),/Oguri/)
 assert.match(E.conflict(E.demo(),[E.slot(30028),E.slot(10055)]),/Kitasan/)
})
test('candidate decks remain compatible, use five owned, include guest last',()=>{
 const r=E.demo(),choices=E.suggest(r,all,[E.slot(30137)])
 assert.equal(choices.length,3)
 for(const p of choices){
  assert.equal(p.deck[5].id,30137)
  assert.equal(p.deck.length,6)
  assert.equal(E.conflict(r,p.deck),'')
  assert.ok(p.deck.slice(0,5).every(x=>all.includes(x)))
 }
})
test('guest search can find the scenario card without owning it',()=>{
 const r=E.demo(),opts=E.suggest(r,r.deck.slice(0,5),[],true)
 assert.equal(opts[0].deck.at(-1).id,30137)
})
test('held slots keep their positions and levels, including a non-maxed guest',()=>{
 const r=E.demo()
 r.deck[5]=E.slot(30137,0,30)
 const held=[0,3,5]
 const proposed=E.suggest(r,all,[],true,held)
 assert.equal(proposed.length,3)
 for(const p of proposed){
  assert.equal(E.conflict(r,p.deck),'')
  held.forEach(i=>assert.deepEqual(p.deck[i],r.deck[i]))
 }
 assert.deepEqual(E.suggest(r,[],[],false,[0,1,2,3,4,5])[0].deck,r.deck)
 assert.equal(E.swap(r,all,[],true,[0,1,2,3,4,5]),null)
 r.deck[4]=E.slot(30067)
 assert.deepEqual(E.suggest(r,all,[],true,[4]),[])
})
test('gold event credit follows distance, style and goal',()=>{
 const r=E.demo()
 const ids=()=>E.goldEvents(r,r.deck).map(s=>s.name)
 assert.ok(ids().includes('Superb Gait')&&ids().includes('Speed Star'))
 r.style='Late Surger';r.distance='Long'
 assert.ok(!ids().includes('Superb Gait')&&!ids().includes('Speed Star'))
 const creek=E.slot(30016),long=E.strength(creek,r)
 r.distance='Mile'
 assert.ok(E.strength(creek,r)<long)
 r.goal='Finish reliably'
 assert.equal(E.strength(creek,r),long)
})
test('star bonuses by source, not by combined stars',()=>{
 const r=E.base()
 r.sparks[0].b=r.sparks[1].b=2
 assert.equal(E.sparks(r).bonus.Speed,24)
 r.sparks[0].b=3;r.sparks[1].b=1
 assert.equal(E.sparks(r).bonus.Speed,26)
})
test('tree excludes a majority that is neither first nor fifth',()=>{
 assert.match(E.wisdom('RYYYB YBY'.replace(' ','').split('').map(x=>({R:'Red',B:'Blue',Y:'Yellow'})[x])),/^Blue Wisdom wins/)
 assert.match(E.wisdom(['Red','Yellow','Yellow','Yellow','Blue','Yellow','Yellow','Yellow']),/50\/50/)
 assert.match(E.wisdom(['Red','Blue','Blue','Blue','Red']),/guaranteed/)
})
test('Ramonu counts velocity effects and caps at five',()=>{
 const r=E.demo()
 assert.equal(E.ramonu(r).boost,16)
 r.learned.push(200012,201601)
 assert.equal(E.ramonu(r).boost,16)
 r.learned.push(201032,201102)
 assert.equal(E.ramonu(r).boost,20)
 r.deck[3]=E.slot(30134,0,29)
 assert.equal(E.ramonu(r).active,false)
})
test('Mile and Medium advice diverge, SP is reserved and activations matter',()=>{
 const r=E.demo()
 r.points=160;r.reserve=100
 assert.deepEqual(E.plan(r).ids,[201032])
 assert.equal(E.plan(r).rows[2].action,'Wait')
 r.distance='Medium'
 assert.deepEqual(E.plan(r).ids,[201102])
 r.reserve=101;assert.deepEqual(E.plan(r).ids,[])
 r.mid=3;r.reserve=0
 assert.deepEqual(E.plan(r).ids,[201102,201611])
})
test('upgrade price includes lower tiers until learned',()=>{
 const r=E.base()
 assert.equal(E.baseCost(r,E.skills[200351]),340)
 r.learned.push(200352)
 assert.equal(E.baseCost(r,E.skills[200351]),170)
})
test('do not select both versions or count velocity upgrades twice',()=>{
 const r=E.demo()
 r.shop=[{id:201032,cost:60},{id:201031,cost:110}]
 assert.equal(E.plan(r).ids.length,1)
 r.learned.push(201032);r.learned.shift()
 assert.equal(E.plan(r).v,0)
})
test('one invalid condition branch cannot block another valid branch',()=>{
 const r=E.demo()
 assert.ok(E.match(E.skills[202531],r))
 r.distance='Medium';assert.ok(E.match(E.skills[202531],r))
 r.distance='Long';assert.ok(!E.match(E.skills[202531],r))
})
test('conditional green skills require confirmation',()=>{
 let r=E.demo()
 assert.equal(E.evaluate(r,{id:200012,cost:90}).action,'Check')
 assert.ok(E.evaluate(r,{id:200012,cost:90,confirm:true}).score>0)
})
test('planner never spends more than budget or repeats a family',()=>{
 let r=E.demo()
 for(let n=0;n<20;n++){
  r.shop=DB.skills.filter(x=>x.cost&&x.rank>0).slice(n*20,n*20+40).map(x=>({id:x.id,cost:x.cost}))
  r.points=150+n*43
  const p=E.plan(r)
  assert.ok(p.sp<=r.points-r.reserve)
  assert.equal(p.ids.length,new Set(p.ids.map(id=>E.skills[id].group)).size)
 }
})
test('recognizes dates and priorities without claiming victory',()=>{
 const r=E.demo()
 assert.match(E.coach(r).title,/Wit/)
 r.energy=10;assert.match(E.coach(r).title,/Protect/)
 assert.match(E.coach(r,'Next race?').title,/Mile Championship/)
})
test('pink sparks respect 1/4/7/10 thresholds and initial A cap',()=>{
 const r=E.base(100601,'Sprint')
 r.sparks.forEach(s=>{s.pink='Sprint'})
 const grade=()=>E.aptitudes(r)[0].grade
 assert.equal(grade(),'E')
 for(const [n,g] of [[1,'D'],[3,'D'],[4,'C'],[7,'B'],[10,'A'],[18,'A']]){
  r.sparks.forEach((s,i)=>s.p=E.clamp(n-3*i,0,3))
  assert.equal(grade(),g)
 }
 r.uma=100101
 assert.equal(grade(),'B')
})
test('coach uses familiar skill names, earned effects and reserve',()=>{
 const r=E.demo()
 assert.equal(E.coach(r,'Should I learn Tail Held High?').title,'Wait · Tail Held High')
 assert.equal(E.coach(r,'Should I buy Mile Straightaways?').title,'Buy · Mile Straightaways ○')
 r.reserve=300
 assert.equal(E.coach(r,'Buy Mile Straightaways?').title,'Wait · Mile Straightaways ○')
 assert.match(E.coach(r,'check Ramonu').title,/16%/)
})
test('recent pace skips identical current-turn saves',()=>{
 const r=E.demo()
 r.checks=[{turn:r.turn-2,actual:r.actual.map(x=>x-10)},structuredClone(r)]
 assert.equal(E.trend(r)[0].recent,5)
 assert.match(E.coach(r,'Am I behind?').body,/averaged 5/)
})
test('unknown is different from a mismatched race, multiple branches and zero work',()=>{
 const r=E.demo(),get=n=>DB.skills.find(s=>s.name===n)
 assert.equal(E.fit(get('Right-Handed ○'),r),'unknown')
 r.race={rotation:'2',ground_condition:'3',season:'3',is_basis_distance:'0',track_id:'10006'}
 assert.equal(E.fit(get('Right-Handed ○'),r),'no')
 assert.equal(E.fit(get('Left-Handed ○'),r),'yes')
 assert.equal(E.fit(get('Wet Conditions ○'),r),'yes')
 assert.equal(E.fit(get('Standard Distance ○'),r),'no')
 assert.equal(E.fit(get('Non-Standard Distance ○'),r),'yes')
 assert.equal(E.fit(get('Fall Runner ○'),r),'yes')
 assert.equal(E.fit(get('Tokyo Racecourse ○'),r),'yes')
 assert.equal(E.fit(get('Muddy ○'),r),'no')
 r.surface='Dirt'
 assert.equal(E.fit(get('Muddy ○'),r),'yes')
})
test('single swap changes only one legal slot and reports a tradeoff',()=>{
 const r=E.demo()
 const result=E.swap(r,all,[],true)
 assert.ok(result.reason.length>0)
 assert.equal(E.conflict(r,result.deck),'')
 assert.equal(result.deck.filter((x,i)=>x.id!==r.deck[i].id).length,1)
 assert.deepEqual(E.swap(E.base(),all,[],true),null)
})
test('course features, bracket ranges and unlogged trigger requirements gate purchases',()=>{
 const r=E.demo(),get=n=>DB.skills.find(s=>s.name===n)
 for(const name of ['Inner Post Proficiency ○','Lucky Seven','Highlander','Determined Descent']){
  assert.equal(E.fit(get(name),r),'unknown')
 }
 r.race={post_number:'7',uphill:'1',downhill:'0'}
 assert.equal(E.fit(get('Inner Post Proficiency ○'),r),'no')
 assert.equal(E.fit(get('Outer Post Proficiency ○'),r),'yes')
 assert.equal(E.fit(get('Lucky Seven'),r),'yes')
 assert.equal(E.fit(get('Highlander'),r),'yes')
 assert.equal(E.fit(get('Determined Descent'),r),'no')
 const item={id:get('Shake It Out').id,cost:70}
 assert.equal(E.evaluate(r,item).action,'Check')
 assert.equal(E.evaluate(r,{...item,confirm:true}).action,'Consider')
})
test('preferred optional source is preserved in a swap',()=>{
 const r=E.demo()
 r.must=E.cards[30005].events.find(id=>!r.deck.some(x=>x.id!==30005&&[...E.cards[x.id].hints,...E.cards[x.id].events].includes(id)))
 assert.ok(r.must)
 const rec=E.swap(r,all,[],true)
 if(rec)assert.ok(rec.deck.some(x=>[...E.cards[x.id].hints,...E.cards[x.id].events].includes(r.must)))
})
test('triggers are always counted against the matching race phase',()=>{
 const r=E.demo()
 r.early=2;r.mid=3
 assert.equal(E.evaluate(r,{id:201601,cost:80}).action,'Wait')
 assert.equal(E.evaluate(r,{id:201611,cost:80}).action,'Consider')
})
test('full tree always yields either first, fifth, or a tie between those colors',()=>{
 const colors=['Red','Blue','Yellow']
 for(let n=0;n<6561;n++){
  const f=Array.from({length:8},(_,i)=>colors[Math.floor(n/(3**i))%3])
  const result=E.wisdom(f)
  const count=c=>f.filter(v=>v===c).length
  if(f[0]!==f[4]&&count(f[0])===count(f[4]))assert.ok(result.includes('50/50'))
  else assert.ok(result.startsWith(count(f[0])>=count(f[4])?f[0]:f[4]))
 }
})
