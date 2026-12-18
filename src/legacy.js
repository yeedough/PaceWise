'use strict'
const Legacy=(()=>{
// Single-column Veteran details. Locate complete colored bars independently
// of the avatar column, then sample the three star positions in each bar.
async function readList(c,lines){
 const {width:w,height:h}=c,px=c.getContext('2d').getImageData(0,0,w,h).data
 function color(x,y){
  const k=(y*w+x)*4,r=px[k],g=px[k+1],b=px[k+2]
  if(b>200&&g>145&&g-r>38&&b-g>18)return 'Blue'
  if(r>222&&r-g>42&&b-g>18&&r-b>15)return 'Pink'
  if(g>165&&g-r>24&&r-b>40)return 'Green'
  if(r>=198&&r<=240&&Math.max(r,g,b)-Math.min(r,g,b)<15)return 'White'
 }
 const bands=[]
 for(let y=0;y<h;y++){
  const counts={}
  for(let x=0;x<w;x+=3){
   const k=color(x,y)
   if(k)counts[k]=(counts[k]||0)+3
  }
  const kind=Object.keys(counts).find(k=>counts[k]>w*.43)
  if(!kind)continue
  const last=bands.at(-1)
  if(last&&last.kind===kind&&y-last.end<w*.025+1)last.end=y
  else bands.push({kind,start:y,end:y})
 }
 const rows=[]
 for(const {kind,start,end} of bands){
  const height=end-start+1,cy=(start+end)/2
  if(height<w*.069||height>w*.18)continue
  const spans=[]
  for(let x=0;x<w;x++){
   let n=0
   for(let y=start;y<=end;y+=2)if(color(x,y)===kind)n+=2
   if(n<height*.34)continue
   if(!spans.length||x-spans.at(-1)[1]>height*.9)spans.push([x,x])
   else spans.at(-1)[1]=x
  }
  const [left,right]=spans.sort((a,b)=>b[1]-b[0]-a[1]+a[0])[0]||[]
  const width=right-left
  if(!(width>w*.56&&height/width>.096&&height/width<.15))continue
  let stars=0
  for(let i=0;i<3;i++){
   let gold=0
   for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
    const x=Math.round(left+width*(.761+i*.059+a*.0025)),y=Math.round(cy+height*b*.02)
    const k=4*(y*w+x)
    if(px[k]>205&&px[k+1]>125&&px[k+1]-px[k+2]>65&&px[k]-px[k+2]>105)gold++
   }
   if(gold>=30&&stars===i)stars++
  }
  if(!stars)continue
  const text=lines.flatMap(l=>l.words).filter(v=>Math.abs(v.y+v.h/2-cy)<height*.35&&v.x+v.w/2>left+width*.06&&v.x+v.w/2<left+width*.73).sort((a,b)=>a.x-b.x).map(v=>v.text).join(' ')
  rows.push({left,cy,width,height,kind,stars,text})
 }
 if(!rows.length)return []
 const labels=Scan.canvas(860,rows.length*72),ctx=labels.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,labels.width,labels.height)
 rows.forEach(({left,cy,width,height},i)=>ctx.drawImage(c,left+.066*width,cy-height*.28,width*.65,height*.56,12,i*72+6,803,60))
 const mask=ctx.getImageData(0,0,labels.width,labels.height)
 for(let i=0;i<mask.data.length;i+=4){
  const r=mask.data[i],g=mask.data[i+1],b=mask.data[i+2]
  const ink=rows[Math.floor(i/(4*860*72))].kind==='White'?r>g+32&&g<150:Math.min(r,g,b)>211
  mask.data[i]=mask.data[i+1]=mask.data[i+2]=ink?15:255
 }
 ctx.putImageData(mask,0,0)
 const clean=await Scan.read(labels)
 const words=Array.isArray(clean)?clean.flatMap(l=>l.words):[]
 const output=[]
 for(const [i,{kind,stars,text}] of rows.entries()){
  let alt=words.filter(v=>Math.floor((v.y+v.h/2)/72)===i).sort((a,b)=>a.x-b.x).map(v=>v.text).join(' ')
  const choices=kind==='Blue'?E.stats:kind==='Pink'?sparkNames:[]
  const strip=t=>t.trim().replace(/^[Oo0]\s+/,'').replace(/\s+[Oo0]$/,' ○')
  if(choices.length&&!choices.some(n=>E.clean(n)===E.clean(strip(text))||E.clean(n)===E.clean(alt))){
   const retry=Scan.canvas(800,120),t=retry.getContext('2d')
   t.fillStyle='white';t.fillRect(0,0,800,120)
   t.fillStyle='black';t.font='bold 36px Segoe UI';t.fillText('Spark',20,72)
   t.drawImage(labels,0,i*72,860,72,147,31,630,55)
   const data=await Scan.read(retry)
   if(Array.isArray(data))alt=data.map(l=>l.text).join(' ').replace(/^Spark\s*/i,'')||alt
  }
  output.push({kind,stars,name:choices.find(n=>[E.clean(strip(text)),E.clean(alt)].includes(E.clean(n)))||strip(text||alt)})
 }
 return output
}
const roles=['Parent','Grandparent 1','Grandparent 2']
const outfits=[...DB.trainees].sort((a,b)=>a.name.localeCompare(b.name))
function portrait(name){
 const u=outfits.find(u=>umaName(u)===name)
 return u?traineeImg(u.id):''
}
function picker(prefix,v){
 const id='outfits-'+prefix.replaceAll('.','-')
 return `<div class="vet-picker"><span>${portrait(v.name)}</span><input role="combobox" aria-label="Veteran name and outfit" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}" autocomplete="off" data-key="${prefix}name" maxlength="100" placeholder="Search name or outfit" value="${esc(v.name)}"><div id="${id}" role="listbox" hidden></div></div>`
}
function closePicker(el){
 el.nextElementSibling.hidden=true
 el.setAttribute('aria-expanded','false')
 el.removeAttribute('aria-activedescendant')
}
function suggest(el){
 const list=el.nextElementSibling,box=el.getBoundingClientRect()
 const terms=el.value.split(/\s+/).map(E.clean).filter(Boolean)
 const matches=outfits.filter(u=>terms.every(t=>E.clean(umaName(u)).includes(t)))
 list.innerHTML=matches.map(u=>`<div role="option" id="${list.id}-${u.id}" data-outfit="${u.id}">${traineeImg(u.id)}<div>${esc(u.name)}<small>${esc(u.variant)}</small></div></div>`).join('')||'<small>No outfit found. You can keep a custom name.</small>'
 list.classList.toggle('above',innerHeight-box.bottom<240&&box.top>240)
 list.hidden=false;list.scrollTop=0
 el.setAttribute('aria-expanded','true')
 el.removeAttribute('aria-activedescendant')
}
function selectOutfit(el,item){
 el.value=umaName(E.trainees[item.dataset.outfit])
 el.dispatchEvent(new Event('change',{bubbles:true}))
 closePicker(el)
}
const isPicker=el=>el.matches?.('.vet-picker input')
document.addEventListener('focusin',e=>{if(isPicker(e.target)){e.target.select();suggest(e.target)}})
document.addEventListener('focusout',e=>{if(isPicker(e.target))closePicker(e.target)})
document.addEventListener('input',e=>{if(isPicker(e.target)){
 e.target.previousElementSibling.innerHTML=portrait(e.target.value)
 suggest(e.target)
}})
document.addEventListener('change',e=>{if(isPicker(e.target))e.target.previousElementSibling.innerHTML=portrait(e.target.value)})
document.addEventListener('mousedown',e=>{if(e.target.closest('.vet-picker [role=listbox]'))e.preventDefault()})
document.addEventListener('click',e=>{
 const item=e.target.closest('[data-outfit]')
 if(item)selectOutfit(item.parentElement.previousElementSibling,item)
 else if(isPicker(e.target))suggest(e.target)
})
document.addEventListener('keydown',e=>{
 const el=e.target
 if(!isPicker(el))return
 const list=el.nextElementSibling
 if(list.hidden&&e.key==='ArrowDown')suggest(el)
 if(list.hidden||!['ArrowDown','ArrowUp','Enter','Escape'].includes(e.key))return
 e.preventDefault();e.stopImmediatePropagation()
 if(e.key==='Escape')return closePicker(el)
 const items=[...list.querySelectorAll('[data-outfit]')]
 if(!items.length)return closePicker(el)
 const i=items.findIndex(item=>item.ariaSelected==='true')
 if(e.key==='Enter')return selectOutfit(el,items[i]||items[0])
 const next=items[E.clamp(i+(e.key==='ArrowDown'?1:-1),0,items.length-1)]
 if(i>=0)items[i].ariaSelected='false'
 next.ariaSelected='true';el.setAttribute('aria-activedescendant',next.id)
 next.scrollIntoView({block:'nearest'})
})
function init(s){
 s.entries=structuredClone(R.sparks)
 for(const x of s.entries)x.factors??=[]
 s.counts=Array(6).fill(0)
 s.message=''
}
function open(index=-1){
 startScan('Sparks')
 scan.saved=index
 const family=state.families?.[index]
 scan.entries=structuredClone(family?.entries||E.base().sparks.slice(0,3))
 for(const x of scan.entries)x.factors??=[]
 scan.label=family?.name||''
 scanDialog()
}
function merge(x,rows){
 let repeats=0
 for(const row of rows){
  if(row.kind==='Blue'||row.kind==='Pink'){
   const blue=row.kind==='Blue',key=blue?'blue':'pink',n=blue?'b':'p'
   if(!(blue?E.stats:sparkNames).includes(row.name))continue
   if(x[key]===row.name&&x[n]===row.stars)repeats++
   x[key]=row.name;x[n]=row.stars
  }else{
   const key=t=>E.clean(t)+(t.match(/[○◎]/)?.[0]||'')
   const match=x.factors.find(f=>f.kind===row.kind&&f.name&&key(f.name)===key(row.name))
   if(match){repeats++;continue}
   x.factors.push({...row})
  }
 }
 return repeats
}
async function collect(s,c,node){
 const rows=await readList(c,s.lines)
 const groups=rows.length?[]:await readFamilies(c,s.lines)
 if(s!==scan||!node.isConnected)return
 const x=s.entries[s.index]
 s.sp=x
 s.family=[x]
 if(rows.length){
  const repeats=merge(x,rows)
  const missed=rows.filter(r=>r.kind==='Blue'&&!E.stats.includes(r.name)||r.kind==='Pink'&&!sparkNames.includes(r.name))
  s.message=rows.length+' rows read · '+repeats+' repeated. '+(missed.length?'Check unrecognized stat or aptitude manually.':'Verify names and stars below.')
 }else{
  const valid=groups.filter(v=>v.blue||v.pink||v.other)
  if(!valid.length){s.message='No sparks detected. Try a tighter crop or enter them below.';return}
  s.family=s.entries.slice(s.index,s.index+(s.index%3?1:groups.length>3?3:groups.length))
  s.family.forEach((entry,i)=>{
   const v=groups[i]
   if(v.blue){entry.blue=v.blue;entry.b=v.b}
   if(v.pink){entry.pink=v.pink;entry.p=v.p}
   if(v.other&&!entry.other.includes(v.other))entry.other=[entry.other,v.other].filter(Boolean).join(', ')
  })
  s.message='Read '+s.family.length+' Veteran(s). Review each tab. Extra overview text is in Notes.'
 }
 s.counts[s.index]++
}
const count=x=>Number(!!x.b)+Number(!!x.p)+(x.factors?.length||0)
function tabs(s){
 const start=s.index-s.index%3
 return `${s.saved!==undefined?field('Family name',`<input data-key="scan.label" maxlength="70" value="${esc(s.label)}" placeholder="Use parent name or give this family a label">`):field('Record under',sel('scan.index',roles.concat(roles).map((r,i)=>[i,(i<3?'A':'B')+' · '+r]),s.index))}
 <div class="family-tabs">${roles.map((r,i)=>btn('scanmember:'+(start+i),r+' · '+count(s.entries[start+i]),'',start+i===s.index?'primary':'')).join('')}</div>`
}
function review(s){
 const x=s.entries[s.index],prefix='scan.entries.'+s.index+'.',n=s.index%3
 const stars=(key,v)=>sel(prefix+key,[[0,'Unknown'],[1,'1 ★'],[2,'2 ★'],[3,'3 ★']],v)
 return `<div class="sect"><h3 id="review-member">${roles[n]} · ${count(x)} sparks</h3>${btn('scanfile','Add screenshot','plus','text')}</div>
 ${s.counts[s.index]?`<small>${s.counts[s.index]} image reads for this Veteran · Repeated names keep the first star count.</small>`:''}
 ${s.message?`<p class="remind">${esc(s.message)}</p>`:''}
 <small>Veteran name and outfit</small>${picker(prefix,x)}
 <div class="factor-line"><i class="Blue">Stat</i>${sel(prefix+'blue',E.stats,x.blue)}${stars('b',x.b)}</div>
 <div class="factor-line"><i class="Pink">Aptitude</i>${sel(prefix+'pink',sparkNames,x.pink)}${stars('p',x.p)}</div>
 ${x.factors.map((f,i)=>{
  const key='factors.'+i+'.'
  return `<div class="factor-line"><div class="${f.kind}">${sel(prefix+key+'kind',['White','Green'],f.kind)}</div><input data-key="${prefix+key}name" value="${esc(f.name)}" maxlength="120" placeholder="Spark name">${stars(key+'stars',f.stars)}${btn('scanfremove:'+i,'','close','plain','Remove spark')}</div>`
 }).join('')}
 ${btn('scanfadd','Add spark','plus','text')}
 ${raceEditor(x)}
 ${field('Notes',`<textarea data-key="${prefix}other">${esc(x.other)}</textarea>`)}
 <p id="warning" class="warn"></p>
 ${footer('scanapply',s.saved===undefined?'Apply reviewed values':'Save family',btn('scanfile','Add screenshot','plus','text')+(n<2?btn('scanmember:'+(s.index+1),'Next · '+roles[n+1],'arrow'):''))}`
}
function refresh(s){
 $('.family-tabs').innerHTML=asDOM(tabs(s)).querySelector('.family-tabs').innerHTML
 const heading=$('#review-member')
 if(heading)heading.textContent=roles[s.index%3]+' · '+count(s.entries[s.index])+' sparks'
}
function action(s,a,b){
 const factors=s.entries[s.index].factors
 if(a==='scanmember'){
  s.index=+b;s.img?.close();s.img=null;s.box=null;s.lines=null;s.error='';s.message=''
  scanDialog();return
 }
 if(a==='scanfadd')factors.push({kind:'White',name:'',stars:1})
 if(a==='scanfremove')factors.splice(+b,1)
 scanReview()
 if(a==='scanfadd')$$('.factor-line input').at(-1).focus()
}
function apply(s){
 const bad=s.entries.findIndex(x=>x.factors.some(f=>!f.name.trim()||!f.stars))
 if(bad>=0){$('#warning').textContent='Check spark names and stars for '+roles[bad%3]+'.';return false}
 if(s.saved===undefined)R.sparks=structuredClone(s.entries)
 else{
  const name=s.label.trim()||s.entries[0].name.trim()
  if(!name){$('#warning').textContent='Enter a family or parent name above.';return false}
  state.families??=[]
  const data={name,entries:structuredClone(s.entries)}
  if(s.saved<0)state.families.unshift(data)
  else state.families[s.saved]=data
 }
 return true
}
// Global reward pairs from gacha-data.com/umamusume/factors/ and uma.guide/guides/race-sparks.
const rewardKey=x=>Engine.clean(x)+(x.match(/[○◎]/)?.[0]||'')
const raceRewards={
"February S.":["Power","Winter Runner ○"],
"Takamatsunomiya Kinen":["Speed","Chukyo Racecourse ○"],
"Osaka Hai":["Guts","Standard Distance ○"],
"Oka Sho":["Guts","Hanshin Racecourse ○"],
"Satsuki Sho":["Power","Nakayama Racecourse ○"],
"Tenno Sho (Spring)":["Stamina","Spring Runner ○"],
"NHK Mile C.":["Speed","Power"],
"Victoria Mile":["Speed","Power"],
"Japanese Oaks":["Stamina","Tokyo Racecourse ○"],
"Japanese Derby":["Guts","Tokyo Racecourse ○"],
"Yasuda Kinen":["Speed","Tokyo Racecourse ○"],
"Takarazuka Kinen":["Guts","Summer Runner ○"],
"Sprinters S.":["Speed","Standard Distance ○"],
"Shuka Sho":["Wit","Kyoto Racecourse ○"],
"Kikuka Sho":["Stamina","Kyoto Racecourse ○"],
"Tenno Sho (Autumn)":["Speed","Fall Runner ○"],
"Queen Elizabeth II Cup":["Stamina","Non-Standard Distance ○"],
"Mile Ch.":["Speed","Standard Distance ○"],
"Japan C.":["Stamina","Tokyo Racecourse ○"],
"Champions C.":["Power","Chukyo Racecourse ○"],
"Hanshin J.F.":["Speed","Power"],
"Asahi Hai F.S.":["Speed","Guts"],
"Arima Kinen":["Guts","Nakayama Racecourse ○"],
"Hopeful S.":["Speed","Stamina"],
"Teio Sho":["Power","Oi Racecourse ○"],
"J.D. Derby":["Power","Oi Racecourse ○"],
"JBC L. Classic":["Speed","Guts"],
"JBC Sprint":["Power","Guts"],
"JBC Classic":["Stamina","Guts"],
"Tokyo Daishoten":["Power","Oi Racecourse ○"],
"M.C. Nambu Hai":["Wit","Morioka Racecourse ○"],
"Kashiwa Kinen":["Speed","Funabashi Racecourse ○"],
"Zen-Nippon Junior Yushun":["Power","Night Races ○"],
"Kawasaki Kinen":["Wit","Kawasaki Racecourse ○"],
}
const rewards=new Map(Object.entries({
...raceRewards,
"Our Grand Concert":["Speed","Guts"],
"URA Finale":["Speed","Stamina"],
"URA Finals":["Speed","Stamina"],
"Unity Cup":["Power","Wit"],
"Trackblazer":["Stamina","Guts"],
"Grand Masters":["Speed","Power"],
"Grandmasters":["Speed","Power"],
"Grand Concert":["Speed","Guts"]
}).map(([k,v])=>[rewardKey(k),v]))
const hintSkills=new Map(DB.skills.filter(s=>s.cost&&s.rank>0).map(s=>[rewardKey(s.name),s]))
function grayReport(entries){
 const hints=new Set(),lines=[]
 entries.forEach((v,i)=>{
  for(const f of v.factors||[]){
   if(f.kind!=='White')continue
   const pair=rewards.get(rewardKey(f.name))
   const skill=hintSkills.get(rewardKey(pair?.[1]||f.name))
   const effect=pair?.join(' + ')||skill?.name
   let status='',fits=false
   if(skill){
    const fit=E.fit(skill,R)
    if(R.learned.some(id=>E.skills[id]?.group===skill.group&&E.skills[id].rank>=skill.rank))status='Already learned'
    else if(fit==='no')status='Outside race plan'
    else if(fit==='unknown')status='Check race conditions'
    else{
     hints.add(skill.id);fits=true
     status=R.must===skill.id?'Preferred skill':'Fits plan'
    }
   }
   const role=(entries.length>3?(i<3?'A · ':'B · '):'')+roles[i%3]
   lines.push(`<div><span>${role} · ${esc(f.name)} ${f.stars}★</span><span class="${fits?'fits':''}">${pair?esc(effect):skill?'Skill hint':'Effect unknown'}${status?' · '+status:''}</span></div>`)
  }
 })
 const count=hints.size
 return {count,hints,html:lines.length?`<details class="gray-report"><summary>Gray sparks · ${count} distinct skill hint${count===1?'':'s'} fit your plan</summary>
 <p>${R.surface} · ${R.distance} · ${R.style}. Possible inspiration rewards only. Matching checks known race conditions and excludes learned skills. Repeated hints count once.</p>${lines.join('')}</details>`:''}
}
const planner=createPairPlanner(Engine,AffinityGroups)
const races=Object.keys(raceRewards).sort()
function wins(v){
 const sparks=new Set((v.factors||[]).filter(f=>f.kind==='White').map(f=>rewardKey(f.name)))
 return new Set(races.filter(k=>sparks.has(rewardKey(k))||v.wins?.includes(k)))
}
function raceEditor(v){
 const selected=wins(v),automatic=wins({...v,wins:[]})
 return `<details class="g1-editor"><summary>G1 wins for affinity · ${selected.size}</summary>
 <p>Race sparks count automatically. Tick any other G1 wins for this Veteran. Each race counts once.</p>
 <div>${races.map((k,i)=>`<label><input type="checkbox" data-win="${i}" ${selected.has(k)?'checked':''} ${automatic.has(k)?'disabled':''}>${esc(k)}</label>`).join('')}</div></details>`
}
document.addEventListener('change',e=>{
 const el=e.target
 if(el.dataset.win!==undefined){
  const v=scan.entries[scan.index],list=new Set(v.wins),race=races[+el.dataset.win]
  if(el.checked)list.add(race)
  else list.delete(race)
  v.wins=[...list]
  el.closest('details').querySelector('summary').textContent='G1 wins for affinity · '+wins(v).size
 }
})
function updateWins(v){
 const box=$('.g1-editor')
 if(box){const open=box.open;box.outerHTML=raceEditor(v);$('.g1-editor').open=open}
}
function branch(entries){
 return planner.branch(R,entries,wins,grayReport(entries).hints)
}
const statLine=bonus=>E.stats.filter(k=>bonus[k]).map(k=>'+'+bonus[k]+' '+k).join(' · ')||'No blue bonuses'
const pinkLine=pink=>Object.entries(pink).map(([k,n])=>k+' '+n+'★').join(' · ')||'No pink sparks'
function affinityLine(p){
 if(p.problem)return esc(p.problem)
 return `Affinity ${p.affinity}${p.missing?' · partial':''} <small>${p.base} base + ${p.race} known G1 points</small>`
}
function advantage(p,q){
 if(!q)return 'Only eligible combination on record.'
 if(p.verified!==q.verified)return 'Both parent identities are known. The next pair needs a name check.'
 if(Math.abs(p.score-q.score)<.001)return 'Tied with the next pair on the current plan.'
 const gains=E.stats.map((k,i)=>[(p.bonus[k]-q.bonus[k])*R.target[i]/Math.max(...R.target)*(R.focus===k?1.5:1),k])
 const stat=gains.sort((a,b)=>b[0]-a[0])[0][1]
 const best=[[p.stats-q.stats,(p.bonus[stat]-q.bonus[stat])+' more '+stat+' toward your targets'],
  [p.aptitude-q.aptitude,'stronger aptitude coverage for this race'],
  [(p.affinity-q.affinity)/4,(p.affinity-q.affinity)+' more affinity points'],
  [p.skills-q.skills,'better matching skill hints']].sort((a,b)=>b[0]-a[0])[0]
 return 'Top advantage over the next pair · '+best[1]
}
function slots(){
 const list=state.families||[]
 const active=[0,3].map(n=>branch(R.sparks.slice(n,n+3)))
 const current=planner.evaluate(R,...active)
 const branches=list.map(f=>branch(f.entries))
 const {top,count,skipped}=planner.rank(R,branches)
 const names=list.map((f,i)=>f.name||branches[i].entries[0].name)
 const slot=(b,i)=>{
  const v=b.entries[0],label=i?'B':'A'
  const match=list.find(f=>JSON.stringify(f.entries)===JSON.stringify(b.entries))
  const name=match?.name||v.name||(b.entries.some(v=>v.b||v.p||v.factors?.length)?'Custom family':'Choose a parent')
  return `<div class="parent-slot"><div class="inline">${portrait(v.name)||'<b class="slot-letter">'+label+'</b>'}
  <div class="grow"><small>Legacy ${label}</small><strong>${esc(name)}</strong>${v.name&&v.name!==name?`<small>${esc(v.name)}</small>`:''}</div>
  ${list.length?btn('recall:'+i*3,'Choose','down'):btn('familynew','Add parent','plus')}</div>
  <div>${esc(statLine(b.bonus))}</div><small>${esc(pinkLine(b.pink))}</small></div>`
 }
 function recommendation(p,n){
  const chosen=(x,y)=>[x,y].every((id,k)=>JSON.stringify(active[k].entries)===JSON.stringify(list[id].entries))
  const loaded=chosen(p.i,p.j)||chosen(p.j,p.i)
  return `<div class="pair-choice"><div class="grow"><small>${n?'Alternative '+n:p.verified?'Recommended pair':'Provisional pair · check parent names'}</small>
   <strong>${esc(names[p.i])} + ${esc(names[p.j])}</strong>
   <small>${esc(statLine(p.bonus))} · ${p.hints} matching hints</small>
   <small>${p.grades.map(g=>g.name+' '+g.grade+' ('+g.count+'★)').join(' · ')}</small>
   ${n?'':`<small class="pair-why">${esc(advantage(p,top[1]))}</small>`}</div>
   <div>${affinityLine(p)}</div>
   ${loaded?badge('Selected'):btn('pair:'+p.i+':'+p.j,'Use pair','check',n?'':'primary')}</div>`
 }
 return `<section class="panel" id="parent-slots">
 ${title('Selected legacies','legacies',btn('familynew','Add parent','plus','text'))}
 <div class="inline wrap pair-plan">${traineeImg(R.uma)}<strong>${esc(E.trainees[R.uma].name)}</strong>
 <span>${R.surface} · ${R.distance} · ${R.style}</span><div class="spacer"></div>
 <div class="inline">${btn('date',E.date(R.turn),'down','text')}${R.turn<73?btn('advance','','arrow','plain','Save checkpoint and advance one turn'):''}</div>
 ${btn('plan','Edit plan','edit','text')}</div>
 <div class="columns">${active.map(slot).join('')}</div>
 <div class="pair-current">${current.problem||active.some(b=>b.parent)?affinityLine(current):'Select parent outfits to calculate affinity.'}</div>
 ${top.length?recommendation(top[0],0):`<p>${list.length<2?'Save at least two families to get a pair recommendation.':'No eligible pair. Choose two different parents who are not the trainee. Check each family for duplicate grandparents.'}</p>`}
 ${list.length>=2?`<details class="pair-info"><summary>${count} pairs compared · ${skipped} excluded · Ranking details</summary>
 ${top.slice(1).map((p,i)=>recommendation(p,i+1)).join('')}
 <p>For ${esc(E.trainees[R.uma].name)} · ${R.surface} · ${R.distance} · ${R.style}. Higher stat targets and your focus give blue bonuses more weight. Each starting grade gained adds 23 points. Relevant pink stars still help at A, with double weight for distance. Matching gray hints and your preferred skill break close calls.</p>
 <p>Every four affinity points add one ranking point. Base affinity uses the trainee, both parents and their shared groups with each grandparent. Each shared G1 win adds 3 affinity between parents and between a parent and their own parents. Add missing wins in Scan. Unrecorded wins are omitted.</p>
 <p>Partial means some names are missing or unmatched. Recognized parent pairs rank first. Confirm eligibility and final affinity in game. Ranking points are a planning estimate.</p>
 ${branches.map((b,i)=>b.problem?`<small>${esc(names[i])} · ${esc(b.problem)}</small>`:'').join('')}</details>`:''}</section>`
}
function confirmPair(i,j){
 const a=state.families[i],b=state.families[j]
 modal('Use recommended legacies?',`<p>Legacy A · ${esc(a.name)}<br>Legacy B · ${esc(b.name)}</p>
 <p>This replaces both active families, including their grandparents. Save any edits you want to keep first. Your saved families stay unchanged.</p>${footer('applypair:'+i+':'+j,'Use pair')}`)
}
let side=0,sort='Saved order'
function matrix(rows){
 const names=new Map()
 const data=rows.map(({f})=>{
  const map=new Map()
  for(const v of f.entries){
   for(const spark of [{kind:'Blue',name:v.blue,stars:v.b},{kind:'Pink',name:v.pink,stars:v.p},...v.factors||[]]){
    if(!spark.stars)continue
    const key=spark.kind+'-'+spark.name.trim().toLowerCase()
    names.set(key,spark)
    if(!map.has(key))map.set(key,[])
    map.get(key).push(spark.stars)
   }
  }
  return map
 })
 if(rows.length<2||!names.size)return ''
 return `<details class="spark-matrix"><summary>Compare individual sparks · ${names.size}</summary>
 <p>Each column includes one parent and both grandparents. Repeated sparks show each source separately. A dash means no recorded spark.</p>
 <div><table><thead><tr><th>Spark</th>${rows.map(({f})=>`<th>${esc(f.name)}</th>`).join('')}</tr></thead>
 <tbody>${['Blue','Pink','Green','White'].map(kind=>[...names].filter(([,s])=>s.kind===kind).map(([key,s])=>`<tr><th><small>${kind}</small>${esc(s.name)}</th>${data.map(m=>`<td>${m.has(key)?m.get(key).map(n=>n+'★').join(' · '):'—'}</td>`).join('')}</tr>`).join('')).join('')}</tbody></table></div></details>`
}
function factors(x){
 return (x.factors||[]).map(f=>`<span class="factor-tag ${f.kind}">${esc(f.name)} <b>${f.stars}★</b></span>`).join('')
}
function library(){
 const list=state.families||[],slot=side?'B':'A'
 const baseline=E.sparks(R).bonus
 const rows=list.map((f,i)=>{
  const sparks=R.sparks.slice()
  sparks.splice(side,3,...f.entries)
  const {bonus,pink}=E.sparks({sparks})
  const grades=E.aptitudes({...R,sparks})
  return {f,i,bonus,pink,grades,gray:grayReport(f.entries)}
 })
 if(E.stats.includes(sort))rows.sort((a,b)=>b.bonus[sort]-a.bonus[sort])
 if(sort==='gray')rows.sort((a,b)=>b.gray.count-a.gray.count)
 const gradeText=(grades,pink)=>grades.map(g=>`<span>${g.name} <b>${g.grade}</b> · ${pink[g.name]||0}★</span>`).join('')
 const totals=(bonus)=>E.stats.map(k=>{
  const diff=bonus[k]-baseline[k]
  return `<span><small>${k}</small><strong>+${bonus[k]}</strong>${diff?`<em class="${diff>0?'gain':'loss'}">${diff>0?'+':''}${diff}</em>`:''}</span>`
 }).join('')
 return `<section class="panel" id="family-bank">
 ${title('Saved families · '+list.length,'legacies',btn('familynew','Add parent','plus','primary'))}
 ${!list.length?'<p>Add a parent and their two grandparents, or save either branch below. Compare starting stats and aptitudes before choosing a family.</p>':`
 <div class="inline wrap"><div class="chips">${[0,3].map(n=>btn('familyside:'+n,'Compare for '+(n?'B':'A'),'',side===n?'chosen':'')).join('')}</div><div class="spacer"></div>
 <select id="familyorder" aria-label="Rank families" style="width:auto">${opt(['Saved order',['gray','Most matching gray hints'],...E.stats.map(k=>[k,'Highest '+k])],sort)}</select></div>
 <p>Each row replaces ${slot} and keeps ${side?'A':'B'} fixed. Changes are relative to your current pair. Gray hint counts cover the saved family alone. Actual inheritance can vary.</p>
 ${matrix(rows)}
 <div class="family-result current"><strong>Current pair</strong><div class="family-stats">${totals(baseline)}</div><div class="family-grades">${gradeText(E.aptitudes(R),E.sparks(R).pink)}</div></div>
 ${rows.map(({f,i,bonus,pink,grades,gray})=>`<div class="family-result">
 <div class="inline wrap">${portrait(f.entries[0].name)}<strong class="grow">${esc(f.name)}</strong>${btn('familyedit:'+i,'','edit','plain','Edit family')}${btn('delset:'+i,'','close','plain','Delete family')}${btn('familyuse:'+i,'Use as '+slot,'check','text')}</div>
 <div class="family-stats">${totals(bonus)}</div>
 <div class="family-grades">${gradeText(grades,pink)}</div>
 ${gray.html}
 <details><summary>View family · ${f.entries.reduce((sum,v)=>sum+count(v),0)} total</summary>${f.entries.map((v,j)=>`<div class="family-member">${portrait(v.name)}<b>${roles[j]} · ${esc(v.name||'Unnamed')}</b><div class="factor-tags">${v.b?badge(v.blue+' '+v.b+'★'):''}${v.p?badge(v.pink+' '+v.p+'★','pink'):''}${factors(v)}</div><small>${esc(v.other)}</small></div>`).join('')}</details></div>`).join('')}`}</section>`
}
function compare(n,order=sort){
 side=n??side;sort=order;$('#family-bank').outerHTML=library()
}
function choose(i){
 idx=side
 modal('Replace legacy '+(side?'B':'A')+'?',`<p>Load ${esc(state.families[i].name)} and both grandparents? Save any changes to the current branch first if you want to keep them.</p>${footer('loadset:'+i,'Load family')}`)
}
return {readList,init,open,collect,tabs,review,refresh,action,apply,library,compare,choose,factors,picker,portrait,grayReport,slots,confirmPair,updateWins}
})()

