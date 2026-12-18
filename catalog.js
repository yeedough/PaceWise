// Build a compact, offline Global catalog from the pinned UmaTools snapshot.
const fs=require('node:fs'), read=file=>JSON.parse(fs.readFileSync('build/data/'+file+'.json','utf8'))
const g=read('master/global'), all=read('skills_all')
const titles=require('./support-titles.json')
const cards=read('support_hints').filter(x=>x.SupportServer==='global').map(c=>({
 id:+c.SupportId,name:c.SupportId==='30137'?'Progenitors and Guides':c.SupportName.replace(/ \((SSR|SR|R)\)$/,''),
 title:titles[c.SupportId],type:c.SupportType,r:c.SupportRarity,
 effects:Object.fromEntries(c.SupportEffects.map(a=>[a.name,a.values])),
 unique:c.SupportUnique&&{level:c.SupportUnique.level,bonus:c.SupportUnique.effects.map(e=>[e.name,e.value])},
 hints:c.SupportHints.map(h=>+h.SkillId).filter(Boolean),events:[],slug:c.SupportSlug
}))
const byId=new Map(cards.map(c=>[c.id,c]))
if(cards.some(c=>!c.title))throw Error('Missing English support title')
for(const s of all)for(const id of s.loc?.en?.sup_e?.flat()||[])byId.get(+id)?.events.push(s.id)
const trainees=read('uma_data').filter(x=>x.UmaServer==='global').map(u=>({
 id:+u.UmaId, name:u.UmaName,variant:u.UmaNickname,bonus:u.UmaStatBonuses,apt:u.UmaAptitudes,
 skills:g.career_card_skills[u.UmaId]?.map(s=>[s.skill_id,s.need_rank,(s.evolutions||[]).map(e=>e.skill_id)])||[],
 objectives:u.UmaObjectives.filter(o=>o.Turn&&+o.Turn<=72).map(o=>[+o.Turn,o.ObjectiveName]),slug:u.UmaSlug
}))
const skills=g.skills.map(s=>{
 let fx=[]
 for(let i of [1,2])for(let j of [1,2,3]){
  let k=i+'_'+j
  if(s['target_type_'+k]===1 && s['float_ability_value_'+k]>0)fx.push(s['ability_type_'+k])
 }
 return {id:s.id,name:s.name,cost:s.need_skill_point||0,r:s.rarity,group:s.group_id,rank:s.group_rate,desc:s.description,
 cond:[s.condition_1,s.condition_2].filter(Boolean).join('@'),fx:[...new Set(fx)]}
})
for(const [items,dir,folder] of [[cards,'support_thumbs','cards'],[trainees,'character_thumbs','umas']]){
 fs.mkdirSync('dist/ui/'+folder,{recursive:true})
 for(const item of items){
  let src='build/data/'+dir+'/'+item.slug+'.png'
  if(!fs.existsSync(src)){ console.log('Missing portrait',src);item.noImage=true }
  else fs.copyFileSync(src,'dist/ui/'+folder+'/'+item.id+'.png')
  delete item.slug
 }
}
fs.writeFileSync('dist/ui/data.js','// Derived from UmaTools (GPL-3.0), Global snapshot 2026-12-14. See licenses.\nconst DB='+JSON.stringify({cards,trainees,skills,version:g.source.game_version,date:g.source.imported_at.slice(0,10)})+';\nif(typeof module!=="undefined")module.exports=DB;')
console.log(cards.length,'cards,',trainees.length,'trainees,',skills.length,'skills')
