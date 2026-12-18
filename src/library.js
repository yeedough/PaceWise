'use strict'
// The library is a view of the same owned entries used by the deck planner.
// Keep filters local to the window. Never reorder or filter the saved collection.
const SupportLibrary=(()=>{
 const defaults={scope:'owned',q:'',type:'',rarity:'',lb:'',status:'',sort:'name',direction:1}
 let filters={...defaults}
 const reset=()=>{filters={...defaults}}
 const cache=new Map()
 function searchable(c){
  if(!cache.has(c.id)){
   const skills=[...c.hints,...c.events].map(id=>E.skills[id]?.name||'')
   cache.set(c.id,[c.name,c.title,c.type,c.r,c.id,...skills].map(E.clean))
  }
  return cache.get(c.id)
 }
 function matches(c,query,skills=false){
  const fields=searchable(c)
  const q=E.clean(query)
  if(!q||fields[0].includes(q)||fields[1].includes(q))return true
  const words=query.split(/\s+/).map(E.clean).filter(Boolean)
  return words.every(w=>['r','sr','ssr'].includes(w)?c.r.toLowerCase()===w:fields.some((t,i)=>(skills||i<5)&&t.includes(w)))
 }
 function results(){
  const f=filters,owned=new Map(state.collection.map(x=>[x.id,x]))
  const active=new Set(R.deck.slice(0,5).map(x=>x?.id))
  const values=[]
  for(const c of DB.cards){
   const x=owned.get(c.id)
   if(f.scope==='owned'&&!x||f.scope==='missing'&&x)continue
   if(f.type&&f.type!==c.type||f.rarity&&f.rarity!==c.r)continue
   if(f.lb!==''&&x?.lb!==Number(f.lb))continue
   if(f.status==='deck'&&(!x||!active.has(c.id)))continue
   if(f.status==='max'&&(!x||x.lv!==E.maxLevel(c.id,x.lb)))continue
   if(f.status==='grow'&&(!x||x.lv>=E.maxLevel(c.id,x.lb)))continue
   if(!matches(c,f.q,true))continue
   values.push({c,x,active:!!x&&active.has(c.id)})
  }
  const rarity={R:1,SR:2,SSR:3}
  values.sort((a,b)=>{
   const byName=a.c.name.localeCompare(b.c.name,'en'),k=f.sort
   let order
   if(k==='lv'||k==='lb'){
    if(Boolean(a.x)!==Boolean(b.x))return a.x?-1:1
    order=(a.x?.[k]||0)-(b.x?.[k]||0)
   }else if(k==='rarity')order=rarity[a.c.r]-rarity[b.c.r]
   else if(k==='type')order=a.c.type.localeCompare(b.c.type,'en')
   else if(k==='title')order=a.c.title.localeCompare(b.c.title,'en')
   else if(k==='id')order=a.c.id-b.c.id
   else order=byName
   return order*f.direction||byName||a.c.id-b.c.id
  })
  return values
 }
 const select=(key,label,choices)=>`<select data-library="${key}" aria-label="${label}" title="${label}" ${filters.scope==='missing'&&['lb','status'].includes(key)?'disabled':''}>${opt(choices,filters[key])}</select>`
 const savedStatus=()=>persisted?icon('check',15)+' Changes saved locally':'Changes unsaved · Storage full'
 const sortOptions=[['name','Character'],['title','Card title'],['lv','Level'],['lb','Limit breaks'],['rarity','Rarity'],['type','Type'],['id','Card ID']]
 function tabs(){
  const owned=state.collection.length,total=DB.cards.length
  return [['owned','Owned',owned],['all','All cards',total],['missing','Missing',total-owned]].map(([k,v,n])=>
   `<button type="button" data-act="lib:scope:${k}" aria-pressed="${filters.scope===k}">${v}<span>${n}</span></button>`).join('')
 }
 function direction(){
  const up=filters.direction===1
  return btn('lib:direction',up?'Ascending':'Descending',up?'asc':'desc','lib-direction','Reverse sort direction')
 }
 function view(){
  const rows=results()
  return `<section class="panel lib-panel">
    <div class="lib-bar"><div class="lib-tabs">${tabs()}</div>
    ${R.sample?'<small class="sample-hint">Sample cards · Start my career clears demo edits</small>':'<small class="lib-saved">'+savedStatus()+'</small>'}</div>
    <div class="lib-filters"><label class="lib-search">${icon('search',17)}<input type="search" id="library-search" value="${esc(filters.q)}" maxlength="160" aria-label="Search support cards" placeholder="Character, card title, skill or ID" title="Search by character, card title, skill or ID (Ctrl+F)"></label>
    ${select('type','Support type',[['','All types'],...E.stats,'Friend','Group'])}
    ${select('rarity','Rarity',[['','All rarities'],'SSR','SR','R'])}
    ${select('lb','Limit breaks',[['','All LB'],...[0,1,2,3,4].map(n=>[n,n+' LB'])])}
    ${select('status','Card status',[['','All statuses'],['deck','In deck'],['grow','Can level up'],['max','At level cap']])}
    ${btn('lib:reset','Reset','','text')}</div>
    <div class="lib-bar lib-sort"><strong id="library-count" aria-live="polite">${count(rows)}</strong>
    <div class="lib-order"><small>Sort by</small>${select('sort','Sort by',sortOptions)}${direction()}</div></div>
    <div class="lib-grid lib-header"><span>Support card</span><span>Type</span><span>Level</span><span>Limit breaks</span></div>
    <div id="library-results">${body(rows)}</div>
    <small class="lib-help">Use the diamonds to set limit breaks. Lowering the cap also lowers any level above it. Max fills the current cap.</small>
   </section>`
 }
 const count=rows=>rows.length+(rows.length===1?' card':' cards')
 function body(rows){
  if(rows.length)return rows.map(row).join('')
  if(filters.scope==='owned'&&!state.collection.length)return `<div class="empty"><h3>Your library is empty</h3><p>Scan your support cards, or find them in the catalog.</p>${btn('lib:scope:all','Browse all cards','library')}</div>`
  return `<div class="empty"><h3>No matching cards</h3><p>Try another name or change your filters.</p>${btn('lib:reset','Clear filters')}</div>`
 }
 function step(x,k,delta,disabled){
  const sign=delta>0?'Increase':'Decrease'
  const label=sign+' '+(k==='lv'?'level':'limit breaks')+' for '+E.cards[x.id].name
  return `<button class="lib-step" type="button" data-act="lib:${k}${delta>0?'up':'down'}:${x.id}" aria-label="${esc(label)}" title="${esc(label)}" ${disabled?'disabled':''}>${delta>0?'+':'−'}</button>`
 }
 function diamonds(x){
  return Array.from({length:4},(_,i)=>{
   const n=i+1,lb=x.lb===n?n-1:n
   return `<button type="button" class="lib-gem" data-act="lib:set${lb}:${x.id}" aria-pressed="${n<=x.lb}" aria-label="Set ${lb} LB for ${esc(E.cards[x.id].name)}" title="Set ${lb} LB">
    <svg viewBox="0 0 18 24" aria-hidden="true"><path d="M9 1 17 12 9 23 1 12Z"/><path class="facet" d="M9 1v15L1 12Z"/><path class="glint" d="M9 1 17 12 9 9Z"/></svg></button>`
  }).join('')
 }
 function row({c,x,active}){
  const title=esc(c.name),cap=x?E.maxLevel(x.id,x.lb):0
  const type=`<span class="lib-type t-${c.type}">${icon(E.stats.includes(c.type)?c.type.toLowerCase():'group',15)}${c.type}</span>`
  return `<div class="lib-grid lib-row" data-card="${c.id}">
   <button type="button" class="lib-name" data-act="lib:details:${c.id}" title="View ${title} details">${cardImg(c.id)}
    <span><strong>${title}</strong><small class="card-title">${esc(c.title)}</small><span class="lib-meta"><b class="rarity-${c.r}">${c.r}</b> #${c.id}${active?'<em>In deck</em>':''}</span></span></button>
   ${type}
   ${x?`<div class="lib-level">
    <div class="lib-counter">${step(x,'lv',-1,x.lv<=1)}<input type="number" data-library="level" data-id="${x.id}" min="1" max="${cap}" value="${x.lv}" aria-label="${title} level">${step(x,'lv',1,x.lv>=cap)}</div>
    <small>/ ${cap}</small><button class="lib-max" data-act="lib:max:${x.id}" title="Set to level ${cap}" ${x.lv>=cap?'disabled':''}>Max</button>
   </div>
   <div class="lib-lb">${step(x,'lb',-1,x.lb===0)}<div class="lib-gems">${diamonds(x)}</div>${step(x,'lb',1,x.lb===4)}<small>${x.lb}/4</small></div>
   ${btn('lib:details:'+x.id,'','edit','plain lib-edit','Edit '+c.name)}`:`<div class="lib-missing">${btn('lib:details:'+c.id,'Add to library','plus','text')}</div>`}
  </div>`
 }
 function refresh(){
  const rows=results()
  $('#library-count').textContent=count(rows)
  $('#library-results').innerHTML=body(rows)
 }
 function search(value){filters.q=value;refresh();window.scrollTo(0,0)}
 function reveal(id){
  if(!results().some(r=>r.c.id===id))reset()
 }
 function edit(x,lb,lv){
  const cap=E.maxLevel(x.id,lb)
  const next=E.clamp(lv,1,cap)
  if(lv>cap)toast('Level adjusted to '+cap+' for '+lb+' LB.')
  updateOwned({...x,lb,lv:next})
  save()
  const status=$('.lib-saved')
  if(status)status.innerHTML=savedStatus()
  // Keep the existing input and buttons alive when a typed level is
  // committed by clicking a different control in the same list.
  const list=$('#library-results'),el=list.querySelector('[data-card="'+x.id+'"]')
  const rows=results(),index=rows.findIndex(r=>r.c.id===x.id)
  if(index<0){refresh();return}
  const input=el.querySelector('input')
  input.value=next;input.max=cap
  el.querySelector('.lib-level small').textContent='/ '+cap
  el.querySelector('.lib-lb small').textContent=lb+'/4'
  const max=el.querySelector('.lib-max')
  max.disabled=next===cap;max.title='Set to level '+cap
  el.querySelectorAll('.lib-step').forEach((b,i)=>b.disabled=[next===1,next===cap,lb===0,lb===4][i])
  if(lb!==x.lb)el.querySelector('.lib-gems').innerHTML=diamonds(rows[index].x)
  if(list.children[index]!==el){
   const before=el.getBoundingClientRect().top
   list.insertBefore(el,index===0?list.firstElementChild:list.querySelector('[data-card="'+rows[index-1].c.id+'"]').nextElementSibling)
   window.scrollBy(0,el.getBoundingClientRect().top-before)
  }
 }
 function change(el){
  const k=el.dataset.library
  if(k==='level'){
   const x=state.collection.find(v=>v.id===+el.dataset.id)
   if(!x)return
   if(el.value===''||Number(el.value)===x.lv){el.value=x.lv;return}
   edit(x,x.lb,Math.round(Number(el.value)))
   return
  }
  filters[k]=el.value
  refresh();window.scrollTo(0,0)
 }
 function action(kind,value){
  if(kind==='scope'){
   filters.scope=value
   if(value==='missing'){filters.lb='';filters.status=''}
   render(true);return
  }
  if(kind==='reset'){reset();render(true);return}
  if(kind==='direction'){
   filters.direction*=-1
   $('.lib-direction').outerHTML=direction()
   refresh();return
  }
  const id=+value,i=state.collection.findIndex(a=>a.id===id),x=state.collection[i]
  if(kind==='details'){editCard('collection',i,x||E.slot(id,0,1));return}
  if(!x)return
  const lb=kind.startsWith('set')?+kind.slice(3):x.lb+Number(kind==='lbup')-Number(kind==='lbdown')
  const lv=kind==='max'?E.maxLevel(id,x.lb):x.lv+Number(kind==='lvup')-Number(kind==='lvdown')
  edit(x,E.clamp(lb,0,4),lv)
 }
 return {view,action,change,search,reset,reveal,matches}
})()
