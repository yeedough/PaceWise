'use strict'
const {test}=require('node:test'),assert=require('node:assert/strict')
global.DB=require('../dist/ui/data')
const E=require('../src/engine')
const P=require('../src/pairs')(E,require('../src/affinity'))
function family(ids,extra={}){
 return E.base().sparks.slice(0,3).map((v,i)=>{
  const u=E.trainees[ids[i]]
  return {...v,...extra,name:u?u.name+' · '+u.variant:''}
 })
}
test('all outfits resolve to their base character with Global affinity data',()=>{
 for(const u of DB.trainees){
  const id=Math.floor(u.id/100)
  assert.equal(P.identify({name:u.name+' · '+u.variant}),id)
  assert.ok([1001,1002,1003,1006].some(x=>P.shared(id,x)>0))
 }
 assert.equal(P.shared(1001,1002),27)
 assert.equal(P.shared(1001,1002,1003),19)
 assert.equal(P.shared(1001,1002,1001),0)
})
test('shared groups and G1 wins count once per applicable link',()=>{
 const r=E.base(),a=family([100101,100301,100601]),b=family([100201])
 for(const v of [...a,b[0]])v.wins=['Victoria Mile','Victoria Mile']
 const p=P.evaluate(r,P.branch(r,a),P.branch(r,b))
 assert.equal(p.base,28+21+27+P.shared(1006,1001,1003))
 assert.equal(p.race,9)
 assert.equal(p.missing,2)
})
test('same characters across outfits are excluded and unknown parents are provisional',()=>{
 const r=E.base(),b=ids=>P.branch(r,family(ids))
 const result=P.rank(r,[[100601],[100602],[100101],[100102],[100201],[]].map(b))
 assert.equal(result.count,5)
 assert.equal(result.skipped,10)
 assert.equal(result.top[0].verified,true)
 assert.equal(result.top[2].verified,false)
 assert.ok(b([100101,100301,100302]).problem)
 assert.ok(b([100101,100102]).problem)
})
test('targets change which pair wins and affinity settles equal spark outcomes',()=>{
 const r=E.base(),entries=['Speed','Stamina','Power'].map((blue,i)=>family([100101+i*100],{blue,b:3}))
 const best=()=>P.rank(r,entries.map(x=>P.branch(r,x))).top[0]
 r.target=[1500,1450,50,100,100]
 assert.deepEqual([best().i,best().j],[0,1])
 r.target=[10,1450,1500,100,100]
 assert.deepEqual([best().i,best().j],[1,2])
 for(const v of entries.flat())v.b=0
 assert.equal(best().affinity,Math.max(...P.rank(r,entries.map(x=>P.branch(r,x))).top.map(p=>p.affinity)))
})
test('style, distance, trainee and gray hints affect the plan',()=>{
 const r=E.base()
 const pair=()=>P.evaluate(r,P.branch(r,family([100101],{pink:'Mile',p:1})),P.branch(r,family([100201],{pink:'Pace Chaser',p:1})))
 const original=pair()
 r.distance='Long'
 assert.ok(pair().score<original.score)
 const long=pair()
 r.style='End Closer'
 assert.ok(pair().score<long.score)
 r.uma=100301
 assert.notEqual(pair().base,original.base)
 const a=P.branch(r,family([100101])),b=P.branch(r,family([100201]))
 a.hints.add(1);b.hints.add(1)
 assert.equal(P.evaluate(r,a,b).hints,1)
})
