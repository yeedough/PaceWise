'use strict'
const E=Engine,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
const paths={
 desk:'M3 4h7v7H3zM14 4h7v4h-7zM14 12h7v8h-7zM3 15h7v5H3z',
 deck:'M7 16 3 14 8 3l4 2M9 19l-3-1 6-14 5 2M14 7l8 2-3 13-9-2z',
 library:'M3 4h4v16H3zM10 4h3v16h-3zM15 5l3-1 4 15-3 1z',
 asc:'M5 20V4m-3 3 3-3 3 3M11 6h4m-4 6h7m-7 6h11',
 desc:'M5 4v16m-3-3 3 3 3-3M11 6h11m-11 6h7m-7 6h4',
 legacies:'M9 2h6v5H9zM2 17h6v5H2zM16 17h6v5h-6zM12 7v5M5 17v-5h14v5',
 skills:'m13 2-10 12h8l-1 8 11-13h-9z',
 history:'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v6l4 2',
 settings:'M3 6h9m4 0h5M3 18h3m4 0h11M14 4v4M8 16v4M3 12h13m4 0h1M18 10v4',
 plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18 18 6',save:'M5 3h12l4 4v14H3V3h2M7 3v6h9V3M7 21v-8h10v8',
 scan:'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M3 12h18M8 8h8M8 16h8',
 pin:'M8 3h8M9 3v7l-4 4h14l-4-4V3M12 14v8',
 edit:'M4 16 16 4l4 4L8 20H4zM14 6l4 4',arrow:'M5 12h14M13 6l6 6-6 6',
 check:'m4 12 5 5L20 6',down:'m6 9 6 6 6-6',send:'M3 3l18 9-18 9 3-9zM6 12h15',
 coach:'M11 3c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9M19 2v5M16.5 4.5h5',
 target:'M18 8a8 8 0 1 1-4-3M15 11a3 3 0 1 1-2-2M12 12l8-8M17 3v4h4',
 flag:'M5 21V4c5-4 10 4 15 0v10c-5 4-10-4-15 0',
 speed:'M3 18a10 10 0 1 1 18 0M12 15l5-6M6 18h12',stamina:'M12 21 3 12C-2 4 8 1 12 7c4-6 14-3 9 5z',
 power:'M2 10v4M6 6v12M18 6v12M22 10v4M6 12h12M2 12h4M18 12h4',guts:'M12 22c9-1 11-10 4-14v5C13 10 18 6 10 2c2 7-9 9-5 16 1 2 4 4 7 4Z',
 wit:'M12 7C9 4 6 4 2 5v13c4-1 7-1 10 2 3-3 6-3 10-2V5c-4-1-7-1-10 2v13',
 group:'M8 11a4 4 0 1 1 .01 0M2 21v-3c0-6 12-6 12 0v3M16 5a3 3 0 1 1 0 6M17 14q5 0 5 6',
 search:'M10 18a8 8 0 1 1 .01 0M16 16l5 5',back:'M19 12H5m6-6-6 6 6 6',folder:'M2 6h8l2 2h10v12H2z',
 dot:'M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0'
}
function icon(k,size=18){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]||paths.dot}"/></svg>`}
const btn=(act,label,ico='',cls='',title='')=>`<button type="button" class="${cls}" data-act="${esc(act)}" title="${esc(title||label)}">${ico?icon(ico):''}${esc(label)}</button>`
const opt=(arr,selected)=>arr.map(a=>{let [v,t]=Array.isArray(a)?a:[a,a];return `<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(t)}</option>`}).join('')
const sel=(key,values,value)=>`<select aria-label="${key}" data-key="${key}">${opt(values,value)}</select>`
const num=(key,value,max=9999,min=0)=>`<input aria-label="${key}" type="number" min="${min}" max="${max}" value="${Number(value)}" data-key="${key}">`
const field=(label,control)=>`<label><span>${esc(label)}</span>${control}</label>`
const title=(text,ico,action='')=>`<div class="sect"><h2>${ico?icon(ico,20):''}${esc(text)}</h2>${action}</div>`
const badge=(text,cls='')=>`<span class="badge ${cls}">${esc(text)}</span>`
const M=$('#modal'),main=$('#main'),key='pacewise.v1'
let allGuests=false,compact=false,page='desk',pinned=false,timer,state,question='',options=[],draft,scan,picker='',idx,persisted=true
function fresh(){return {run:E.demo(),collection:[30028,30101,30005,30134,30010,30016,30019,20023,20013,20012].map(id=>E.slot(id)),guests:[30137,30134].map(id=>E.slot(id)),archive:[]}}
try{state=JSON.parse(localStorage.getItem(key))||fresh()}catch{state=fresh()}
let R=state.run
const setRun=r=>{R=state.run=r;options=[];question='';allGuests=false}
const names={desk:'Career desk',deck:'Support deck',library:'Support library',legacies:'Legacies',skills:'Skills',history:'Run history',settings:'Settings'}
const scenarios=['Grandmasters','Our Grand Concert','Trackblazer','Unity Cup','URA Finale']
const moods=['Awful','Bad','Normal','Good','Great']
const labels={track_id:'Racecourse',rotation:'Direction',season:'Season',weather:'Weather',ground_condition:'Going',is_basis_distance:'Distance class',uphill:'Uphill section',downhill:'Downhill section',post_number:'Starting bracket',is_dirtgrade:'Race category'}
function raceDetails(){
 draft={...R.race}
 modal('Target race conditions',`<p>${R.distance} · ${R.surface} · ${R.style}. Fill in known conditions to filter situational skills. Leave anything uncertain unset.</p>
 <div class="formgrid">${Object.entries(E.courseFields).map(([k,list])=>field(labels[k],sel('draft.'+k,[['','Unknown'],...list],draft[k]??''))).join('')}</div>
 <p>Saving clears any earlier manual skill confirmations. This checks race conditions, but cannot guarantee positioning, timing or activation.</p>${footer('setrace','Use conditions',btn('clearrace','Clear all','','text'))}`,true)
}
function raceName(){
 return Object.entries(E.courseFields).map(([k,list])=>list.find(a=>String(a[0])===String(R.race?.[k]))?.[1]).filter(Boolean).join(' · ')||'Add race conditions to check situational skills.'
}
const colors=['#398bfa','#ed6577','#e99a34','#df64b0','#24ae88']
const ts=()=>new Date().toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
function toast(t){$('#toast').textContent=t;$('#toast').className='show';clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',3800)}
function save(){try{localStorage.setItem(key,JSON.stringify(state));persisted=true}catch{persisted=false;toast('Storage full. Export your data before closing.')}}
function modal(heading,html,wide=false){
 M.className=wide?'wide':''
 M.innerHTML=`<header><h2>${esc(heading)}</h2>${btn('close','','close','plain','Close')}</header><div class="dialog-body">${html}</div>`
 if(!M.open)M.showModal()
 M.scrollTop=0
}
const footer=(act,text,other='')=>`<footer>${other}${btn(act,text,'check','primary')}</footer>`
const cardImg=id=>`<img class="thumb" src="cards/${id}.png" alt="">`
const traineeImg=id=>`<img class="portrait" src="umas/${id}.png" alt="">`
const umaName=u=>u.name+' · '+u.variant
function render(reset=false){
 const y=reset?0:window.scrollY
 $('#side').innerHTML=`<div class="brand"><img src="mark.svg" alt="">Pacewise</div>
 ${btn('new',R.sample?'Start my career':'New career','plus','create')}
 <div class="eyebrow">Workspace</div>
 <nav>${Object.entries(names).filter(([k])=>k!=='settings').map(([k,v])=>btn('nav:'+k,v,k,k===page?'active':'')).join('')}</nav>
 <div class="spacer"></div>
 <div class="sidenote"><div class="tag"><i></i> Global · EN</div><small>Data · 14 Dec 2026</small></div>
 <nav>${btn('compact',compact?'Expand':'Compact view','desk')+btn('pin',pinned?'Unpin window':'Always on top','pin',pinned?'active':'')+btn('nav:settings','Settings','settings',page==='settings'?'active':'')}</nav>`
 const head=`<header class="top"><h1>${names[page]}</h1>${R.sample?badge('Sample run','demo'):''}<div class="spacer"></div>
 ${page==='library'?btn('import','Scan cards','scan')+btn('pick:collection','Add card','plus','primary'):!['settings','history'].includes(page)?btn('import','Scan image','scan')+btn('save','Save checkpoint','save','primary'):''}</header>`
 main.innerHTML=`<div class="content">${head}${({desk,deck,library:SupportLibrary.view,legacies,skills:skillPage,history:historyPage,settings})[page]()}</div>`
 window.scrollTo(0,y)
}
function go(p){M.close();page=p;render(true)}
function sync(reset=false){save();render(reset)}
function hero(){
 const u=E.trainees[R.uma],next=u.objectives.find(o=>o[0]>=R.turn)
 return `<section class="hero">
 <svg class="track" viewBox="0 0 700 160" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="1.4">${Array.from({length:9},(_,i)=>`<path opacity=".18" d="M${40+i*19} 200 C 440 200 370 ${64+i*16} 540 ${38+i*17} S730 ${14+i*16} 800 ${22+i*16}"/>`).join('')}</g></svg>
 <div class="runner">${traineeImg(R.uma)}</div>
 <div class="identity"><div class="kicker"><i></i>${esc(R.scenario)}</div><h2>${esc(u.name)}</h2><div class="meta">${esc(R.surface)}<b>·</b>${esc(R.distance)}<b>·</b>${esc(R.style)}</div></div>
 <div class="calendar"><div class="kicker">Career date</div><div class="daterow"><button data-act="date">${E.date(R.turn)} ${icon('down',16)}</button>${R.turn<73?btn('advance','','arrow','advance','Save checkpoint and advance one turn'):''}</div><div class="meta">${icon('flag',15)} ${next?esc(next[1]):'Final preparations'}</div></div>
 ${btn('plan','Edit plan','edit','ghost')}</section>`
}
function progress(){
 return `<section class="panel">${title('Training progress','',btn('plan','Edit targets','target','text'))}
 <div class="stat-header"><span>Stat</span><span>Current</span><span></span><span>Target</span></div>
 ${E.stats.map((k,i)=>`<div class="stat" style="--color:${colors[i]}"><div><i>${icon(k.toLowerCase(),17)}</i>${k}</div>
 ${num('actual.'+i,R.actual[i],2500)}<div class="bar"><b style="width:${Math.min(100,100*R.actual[i]/R.target[i])}%"></b></div><strong>${R.target[i].toLocaleString('en-US')}</strong></div>`).join('')}
 <div class="vitals">${field('Energy (%)',num('energy',R.energy,100))}${field('Mood',sel('mood',moods,R.mood))}${field('Skill points',num('points',R.points))}</div></section>`
}
function advice(){
 const a=E.coach(R,question)
 const prompt=E.nextStep(R)
 return `<section class="panel advice">${title('Career coach','coach',badge('Local guide','green'))}
 <div class="callout">${question?`<div class="sect"><small>You asked · ${esc(question)}</small>${btn('ask:','','close','plain','Clear question')}</div>`:''}<h3>${esc(a.title)}</h3><p>${esc(a.body)}</p>${a.page!=='desk'?btn('nav:'+a.page,names[a.page],'arrow','text'):''}
 ${prompt&&!a.body.includes(prompt)&&!a.body.includes(E.wisdomTip(R))?`<div class="remind">${icon('flag',16)}<span>${esc(prompt)}</span></div>`:''}</div>
 <div class="chips">${['What to train?','Buy skills?','On track?','Next race?',...(R.scenario==='Grandmasters'?['Wisdom?']:[]),'Since last save?'].map(q=>btn('ask:'+q,q,'',q===question?'chosen':'')).join('')}</div>
 <form id="ask"><input maxlength="160" aria-label="Ask the local coach" placeholder="Try “Should I buy Tail Held High?”"><button aria-label="Ask coach">${icon('send',17)}</button></form>
 <small>Rule-based guidance · Uses your current entries</small></section>`
}
function miniDeck(deck,act='card'){
 return `<div class="lineup">${deck.map((x,i)=>`<button class="deckbox" data-act="${act}:${i}" title="${x?esc(E.cards[x.id].name)+' · '+E.cards[x.id].r+' · '+E.cards[x.id].type:'Choose support'}">${x?cardImg(x.id):icon('plus',24)}<small>${i===5?'Guest':x?'Lv '+x.lv:'Slot '+(i+1)}</small></button>`).join('')}</div>`
}
function tree(){
 return `<section class="panel tree">${title('Insight tree','',badge(R.frags.length+' / 8'))}
 <div class="slots">${Array.from({length:8},(_,i)=>`<button data-act="trim:${i}" title="Remove from slot ${i+1}" class="gem ${R.frags[i]||''} ${i===0||i===4?'key':''}">${i+1}</button>`).join('')}</div>
 <div class="chips">${['Red','Blue','Yellow'].map(c=>btn('frag:'+c,c,'plus',c)).join('')}${btn('clearfrags','Reset','','text')}</div>
 <p>${esc(E.wisdomTip(R))}</p></section>`
}
function desk(){
 return hero()+`<div class="split desk-flow"><div class="stack">${progress()}<section class="panel">${title('Support deck','',btn('nav:deck','Manage','arrow','text'))}${miniDeck(R.deck)}</section>
 <section class="panel">${title('Compare training','',btn('train','Add option','plus','text'))}
 ${R.training.length?E.training(R).map((t,i)=>`<div class="item">${i===0&&t.score>0?badge('Lead','green'):''}<strong>${t.type}</strong><small>${t.gain.map((g,j)=>g?'+'+g+' '+E.stats[j]:'').filter(Boolean).join(' · ')} · ${t.fail}% risk</small>${btn('untrain:'+R.training.indexOf(R.training.find(a=>a.type===t.type)),'','close','plain','Remove option')}</div>`).join(''):'<p>Compare the gains and failure rates you see this turn.</p>'}
 <small>Heuristic comparison. Check energy and fragments separately.</small></section>
 </div><div class="stack">${advice()}${R.scenario==='Grandmasters'?tree():''}<section class="panel">${title('Run notes','edit')}<textarea data-key="note" maxlength="1500" placeholder="Anything to remember for the next checkpoint?">${esc(R.note)}</textarea></section></div></div>`
}
function dateDialog(){
 modal('Update career date',field('Current turn',`<select id="turn">${opt(Array.from({length:73},(_,i)=>[i+1,E.date(i+1)]),R.turn)}</select>`)+'<p>Changing turns clears training offers. Update energy, stats and fragments to match the game.</p>'+footer('setdate','Update date'))
}
function setup(isNew,reuse=false){
 draft=isNew?E.base():structuredClone(R)
 if(reuse)for(const k of ['uma','distance','style','scenario','surface','goal','target','focus','deck','sparks','race','must'])draft[k]=structuredClone(R[k])
 const list=[...DB.trainees].sort((a,b)=>umaName(a).localeCompare(umaName(b))).map(u=>[u.id,umaName(u)])
 modal(isNew?'Start a career':'Edit career plan',`<div class="formgrid">
 ${field('Trainee',sel('draft.uma',list,draft.uma))}
 ${field('Scenario',sel('draft.scenario',scenarios,draft.scenario))}
 ${field('Distance',sel('draft.distance',E.distances,draft.distance))}
 ${field('Style',sel('draft.style',E.styles,draft.style))}
 ${field('Surface',sel('draft.surface',['Turf','Dirt'],draft.surface))}
 ${field('Goal',sel('draft.goal',['Race performance','Team Trials','Finish reliably'],draft.goal))}
 ${field('Deck priority',sel('draft.focus',['Balanced',...E.stats],draft.focus))}
 ${field('Current turn',sel('draft.turn',Array.from({length:73},(_,i)=>[i+1,E.date(i+1)]),draft.turn))}
 </div><p id="affinity"></p><h3>Stat targets</h3><div class="five">${E.stats.map((s,i)=>field(s,num('draft.target.'+i,draft.target[i],2500,1))).join('')}</div>
 <p>Distance presets are editable starting points. Check your course and recovery plan. Scenario-specific coaching covers Grandmasters.</p>
 ${isNew?`<p>${R.sample?'The sample collection and run will be cleared. Your saved legacy families stay available.':reuse?'Your deck, sparks and targets carry over. Stats, learned skills, dates and checkpoints start fresh. The previous attempt stays in History.':'Your current run goes to History. Your collection and guest options stay available.'}</p>`:''}
 <p id="warning"></p>${footer(isNew?'start':'applyplan',isNew?'Start career':'Save plan',isNew&&!R.sample?btn(reuse?'new':'repeat',reuse?'Start blank':'Reuse current setup','history','text'):'')}`,true)
 affinity()
}
function affinity(){
 const u=E.trainees[draft.uma],a=u.apt
 $('#affinity').textContent='Base aptitudes · '+draft.surface+' '+a.Surface[draft.surface]+'  /  '+draft.distance+' '+a.Distance[draft.distance==='Sprint'?'Short':draft.distance]+'  /  '+draft.style+' '+a.Strategy[draft.style.split(' ')[0]]+'     •     Growth '+Object.entries(u.bonus).filter(x=>x[1]).map(([k,n])=>k+' +'+n+'%').join(', ')
}
function train(){
 draft={type:'Speed',fail:0,gain:[0,0,0,0,0]}
 modal('Add training option',`<div class="formgrid">${field('Training',sel('draft.type',E.stats,draft.type))}${field('Failure risk (%)',num('draft.fail',0,100))}</div><h3>Displayed stat gains</h3>
 <div class="five">${E.stats.map((s,i)=>field(s,num('draft.gain.'+i,0,500))).join('')}</div><p>Adding the same training again replaces it for this turn.</p>${footer('addtrain','Compare')}`)
}
function detail(x){
 let c=E.cards[x.id]
 return `<div class="item">${cardImg(x.id)}<div class="grow"><strong>${esc(c.name)}</strong><small class="card-title">${esc(c.title)}</small><small>${c.r} · ${c.type} · Lv ${x.lv} · ${x.lb} LB · #${x.id}</small></div></div>`
}
function savedSupports(k,q=''){
 return state[k].map((x,i)=>SupportLibrary.matches(E.cards[x.id],q)?`<button class="rowbtn" data-act="editcard:${k}:${i}">${detail(x)}${icon('edit',16)}</button>`:'').join('')||
  (q?'<p>No matching saved cards.</p>':'<p>Choose options to include in deck comparisons.</p>')
}
function heldSlots(){return (R.held||[]).filter(i=>R.deck[i])}
function deck(){
 const u=E.trainees[R.uma],complete=R.deck.filter(Boolean)
 const held=heldSlots()
 const hints=[...new Set(complete.flatMap(x=>[...E.cards[x.id].hints,...E.cards[x.id].events]))].map(id=>E.skills[id]).filter(s=>s&&E.match(s,R))
 const conflict=E.conflict(R,R.deck)
 return hero()+`<section class="panel">${title('Current lineup','deck',btn('pick:deck','Find a card','search','text'))}
 <div class="cardrow">${R.deck.map((x,i)=>`<div class="slot"><button data-act="card:${i}" class="bigcard ${i===5?'guest':''}">${badge(i===5?'Guest':x?E.cards[x.id].type:'Owned',i===5?'green':'')}
 ${x?cardImg(x.id):icon('plus',30)}<strong>${x?esc(E.cards[x.id].name):'Add card'}</strong><small>${x?E.cards[x.id].r+' · Lv '+x.lv+' · '+x.lb+' LB':'Slot '+(i+1)}</small></button>
 ${x?btn('hold:'+i,held.includes(i)?'Kept':'Keep',held.includes(i)?'check':'pin',held.includes(i)?'text kept':'text','Keep this exact slot in comparisons'):''}</div>`).join('')}</div>
 ${conflict?`<p class="warn">${esc(conflict)}</p>`:''}
 ${complete.some(x=>[30067,30081].includes(x.id))?'<p class="warn">Check group member restrictions in the game. These two older groups are excluded from auto-build.</p>':''}
 <div class="inline wrap"><small>Growth · ${Object.entries(u.bonus).filter(x=>x[1]).map(([k,n])=>k+' +'+n+'%').join(' / ')}</small>
 <small>${hints.length} potential skills fit your style and distance</small>${btn('hints','View sources','skills','text')}</div></section>
 <div class="split"><div class="stack"><section class="panel">
 ${title('Deck suggestions','coach')}
 ${held.includes(5)?badge('Keeping guest · '+esc(E.cards[R.deck[5].id].name),'green'):`<div class="chips">${btn('savedguests','Saved guests','group',allGuests?'':'chosen')}${btn('maxguests','Explore maxed guests','',allGuests?'chosen':'')}</div>`}
 <p>${allGuests&&!held.includes(5)?'Guest suggestions assume maxed cards and may be unavailable. ':''}Compare five owned supports and one guest for ${R.distance} · ${R.style}. Prioritize ${R.focus==='Balanced'?'balanced training':R.focus}. ${held.length?'Keeping '+held.length+' of 6 slots fixed.':'Use Keep to fix a card in every suggestion.'}</p>
 ${field('Preferred hint or event skill (optional)',sel('must',[[0,'No preference'],...purchasable.map(s=>[s.id,s.name])],R.must))}
 <div class="inline wrap">${btn('suggest','Compare decks','target','primary')}${btn('swap','Check one swap','deck')}</div>
 <p class="dim">Estimates use growth, sparks, levels, friendship, skills and scenario bonuses. Some unique effects and event conditions are unmodeled.</p>
 <div id="proposals">${recommendations()}</div></section></div>
 <div class="stack">${['guests','collection'].map(k=>`<section class="panel">${title((k==='guests'?'Guest options':'My collection')+' · '+state[k].length,'',btn('pick:'+k,'Add','plus','text'))}
 <input type="search" data-saved="${k}" placeholder="Character, card title or ID" aria-label="Search saved ${k}" maxlength="160">
 <div class="library" id="saved-${k}">${savedSupports(k)}</div></section>`).join('')}</div></div>`
}
const purchasable=DB.skills.filter(s=>s.cost&&s.rank>0).sort((a,b)=>a.name.localeCompare(b.name))
function recommendations(){
 const current=E.goldEvents(R,R.deck)
 return options.map((p,i)=>{
  const added=p.deck.filter(x=>!R.deck.some(y=>y&&y.id===x.id&&y.lv===x.lv)), removed=R.deck.filter(x=>x&&!p.deck.some(y=>y.id===x.id&&y.lv===x.lv))
  const types=p.deck.map(x=>E.cards[x.id].type)
  const offered=E.goldEvents(R,p.deck)
  const lost=current.filter(s=>!offered.includes(s))
  const missing=R.must&&!p.deck.some(x=>[...E.cards[x.id].events,...E.cards[x.id].hints].includes(R.must))
  return `<div class="proposal"><h3>${i===0?'Top suggestion':'Alternative '+i}</h3>
  ${miniDeck(p.deck,'preview'+i)}
  <p>${[...new Set(types)].map(k=>types.filter(t=>t===k).length+' '+k).join(' · ')}<br>Guest · ${esc(E.cards[p.deck[5].id].name)}</p>
  <small>${added.length?'Add '+added.map(x=>esc(E.cards[x.id].name)).join(', '):'Same cards and levels as current lineup.'}${removed.length?' · Replace '+removed.map(x=>esc(E.cards[x.id].name)).join(', '):''}</small>
  ${p.deck.some(x=>x.id===30137)&&R.scenario==='Grandmasters'?'<p>Progenitors and Guides adds fragment opportunities in Grandmasters.</p>':''}
  ${offered.length?`<p>Possible gold event skills · ${offered.map(s=>esc(s.name)).join(', ')}</p>`:''}
  ${lost.length?`<p class="warn">Lost event sources · ${lost.map(s=>esc(s.name)).join(', ')}</p>`:''}
  ${R.must?`<p class="${missing?'warn':''}">${missing?'No known source for ':'Possible source for '}${esc(E.skills[R.must].name)}</p>`:''}
  ${btn('apply:'+i,'Use this lineup','check')}</div>`
 }).join('')
}
function hints(){
 const entries=R.deck.filter(Boolean)
 modal('Possible skill sources',entries.map(x=>{
  const c=E.cards[x.id]
  return detail(x)+[['Training hints',c.hints],['Events',c.events]].map(([label,ids])=>`<p><strong>${label} · </strong>${ids.map(id=>E.skills[id]).filter(s=>s&&E.match(s,R)).map(s=>esc(s.name)).join(', ')||'None listed'}</p>`).join('')
 }).join('')||'<p>Add supports first.</p>',true)
}
function pick(where,index){
 picker=where;idx=index
 modal(where==='learned'?'Learned skills':where==='shop'?'Add an available skill':where==='guests'?'Choose a guest':'Choose a support',`<div class="inline"><input type="search" id="query" maxlength="160" placeholder="${where==='learned'||where==='shop'?'Search name or ID…':'Character, card title or ID'}">
 ${where==='shop'||where==='learned'?'':`<select id="typefilter">${opt(['All types',...E.stats,'Friend','Group'])}</select>`}</div><div id="results"></div>`)
 search();$('#query').focus()
}
function search(){
 const q=E.clean($('#query').value),t=$('#typefilter')?.value
 const sk=picker==='shop'||picker==='learned'
 const list=sk?(picker==='shop'?purchasable:DB.skills.filter(s=>s.rank>0)):DB.cards
 const raw=$('#query').value
 const found=list.filter(c=>(!t||t==='All types'||t===c.type)&&(sk?E.clean(c.name+' '+c.id).includes(q):SupportLibrary.matches(c,raw)))
 if(!sk)found.sort((a,b)=>Number(state.collection.some(x=>x.id===b.id))-Number(state.collection.some(x=>x.id===a.id))||b.id-a.id)
 $('#results').innerHTML=`<small>${found.length} matches</small>`+found.slice(0,120).map(c=>{
 const used=sk?(R.learned.includes(c.id)?'Learned':R.shop.some(x=>x.id===c.id)?'Listed':''):(state.collection.some(x=>x.id===c.id)?'Owned':'')
 return `<button data-act="choose:${c.id}" class="result">${sk?icon('skills'):cardImg(c.id)}
 <div class="grow"><strong>${esc(c.name)}</strong>${sk?'':'<small class="card-title">'+esc(c.title)+'</small>'}<small>${sk?(c.r===6?'Evolved':c.r>2?'Unique':c.id>=900000?'Inherited':c.r===2?'Gold':'Normal')+' · '+esc(c.desc):c.r+' · '+c.type+' · #'+c.id}</small></div>${used?badge(used):''}${icon('plus')}</button>`
 }).join('')+(found.length>120?'<p>Refine your search for more matches.</p>':'')
}
function editCard(where,i,x){
 picker=where;idx=i
 if(!x){pick(where,i);return}
 draft={...x}
 const c=E.cards[x.id]
 modal('Support details',`${detail(x)}
 ${where==='deck'?field('Deck slot',`<select id="slot">${opt(R.deck.map((v,j)=>[j,(j===5?'Guest':'Slot '+(j+1))+' · '+(v?E.cards[v.id].name:'Empty')]),i)}</select>`):''}
 <div class="formgrid">${field('Limit breaks',sel('draft.lb',[0,1,2,3,4],x.lb))}${field('Current level',num('draft.lv',x.lv,E.maxLevel(x.id,x.lb),1))}</div>
 <div id="effect"></div><small>Estimates between five-level milestones. Conditional unique effects may be excluded.</small>
 <p id="warning"></p>
 ${footer('cardok','Save support',btn('pick:'+where+':'+i,'Replace','search','text')+(i>=0&&(where==='deck'?R.deck:state[where])[i]?btn('removeCard','Remove','','danger'):''))}`)
 effects()
}
function effects(){
 const x=draft,c=E.cards[x.id]
 $('#effect').innerHTML=`<div class="effect">${Object.keys(c.effects).map(k=>`<div>${esc(k)}<b>${E.effect(x,k)}</b></div>`).join('')}</div>`
}
const sparkNames=['Turf','Dirt',...E.distances,...E.styles]
function legacies(){
 const totals=E.sparks(R)
 return Legacy.slots()+`<section class="panel" id="inheritance">${title('Starting inheritance','legacies',badge(R.sparks.filter(s=>s.b).length+' / 6 blue sparks'))}
 <div class="five">${E.stats.map((k,i)=>`<div class="summary" style="--color:${colors[i]}">${k}<strong>+${totals.bonus[k]}</strong></div>`).join('')}</div>
 <div class="inline wrap">${Object.entries(totals.pink).map(([k,n])=>badge(k+' · '+n+'★','pink')).join('')||'<small>Add aptitude sparks for star totals.</small>'}</div>
 <div class="aptitudes">${E.aptitudes(R).map(a=>`<div><small>${a.name}</small><strong>${a.base} → ${a.grade}</strong><small>${a.next?a.next+'★ more for next grade':a.grade==='A'?'At starting cap':'Four ranks gained'}</small></div>`).join('')}</div>
 <p>Blue bonuses inform deck comparisons. Your current stats already include them. Pink sparks improve starting grades at 1, 4, 7 and 10 stars, up to A. Check inspiration in Classic and Senior April.</p>${Legacy.grayReport(R.sparks).html}</section>
 <div class="columns">${[0,3].map(j=>`<section class="panel">${title('Legacy '+(j?'B':'A'),'legacies',`<div>${btn('recall:'+j,'Load','folder','text')}${btn('keep:'+j,'Save','save','text')}</div>`) }
 ${R.sparks.slice(j,j+3).map((s,n)=>{
 const p='sparks.'+(j+n)+'.'
 return `<div class="spark"><div class="sect"><h3>${n?'Grandparent '+n:'Parent'}</h3>${btn('sparkscan:'+(j+n),'Scan','scan','text')}</div>
 ${Legacy.picker(p,s)}
 ${[['blue','b',E.stats],['pink','p',sparkNames]].map(([k,l,list])=>`<div class="sparkrow"><i class="${k}"></i>${sel(p+k,list,s[k])}${sel(p+l,[[0,'Unknown'],[1,'1 ★'],[2,'2 ★'],[3,'3 ★']],s[l])}</div>`).join('')}
 <div class="factor-tags">${Legacy.factors(s)}</div><input aria-label="Extra sparks" data-key="${p}other" placeholder="Notes" value="${esc(s.other)}"></div>`
 }).join('')}</section>`).join('')}</div>`+Legacy.library()
}
function skillPage(){
 const plan=E.plan(R),m=E.ramonu(R),u=E.trainees[R.uma]
 return hero()+`<div class="split skills"><div class="stack">
 <section class="panel">${title('Available skills','skills',btn('pick:shop','Add skill','plus','primary'))}
 <div class="race"><span>${esc(raceName())}</span>${btn('race','Race setup','flag','text')}</div>
 <p>Use your remaining cost after discounts, including any required lower tier. Mark learned deducts that price.</p>
 ${plan.rows.map((x,i)=>{
 const s=E.skills[x.id]
 return `<div class="skillrow"><div class="sect"><h3>${esc(s.name)}</h3>${badge(x.action,x.action==='Prioritize'||x.action==='Buy'?'green':x.action==='Skip'?'dim':'')}</div>
 <small>${E.kind(s)} · ${esc(s.desc)}</small><p>${esc(x.reason)}</p>
 <div class="inline"><span>SP</span>${num('shop.'+i+'.cost',x.cost,9999,1)}
 ${x.action==='Check'||x.confirm?btn('condition:'+i,x.confirm?'Confirmed':'Confirm requirements','check','text'):''}<div class="spacer"></div>
 ${btn('buy:'+i,'Mark learned','check','text')+btn('dropskill:'+i,'','close','plain','Remove skill')}</div></div>`
 }).join('')||'<div class="empty">Add available skills and prices to compare a purchase plan.</div>'}</section>
 <section class="panel">${title('Learned · '+R.learned.length,'',btn('pick:learned','Log skill','plus','text'))}
 <div class="chips">${R.learned.map(id=>btn('forget:'+id,E.skills[id].name,'close')).join('')}</div>
 <p>Include a qualifying trainee unique for Ramonu. Removing a log entry leaves SP unchanged.</p></section></div>
 <div class="stack"><section class="panel">${title('Purchase plan','target')}
 <div class="formgrid">${field('Skill points',num('points',R.points))}${field('Keep in reserve',num('reserve',R.reserve))}</div>
 <div class="callout"><h3>${plan.sp} SP suggested</h3><p>${plan.ids.length?plan.ids.map(id=>esc(E.skills[id].name)).join(' + '):'Hold your points for now.'}</p><strong>${R.points-plan.sp} SP remaining</strong></div>
 <p>Heuristic bundle for ${R.goal.toLowerCase()}. Verify course timing. In early turns, wait for discounts unless a goal or a training benefit justifies buying now.</p>
 ${m.active?`<h3>Ramonu · ${m.count}/5 · +${m.boost}%</h3><p>Logged velocity skills count when training with her. The bonus caps at 20%.</p>`:''}
 <div class="formgrid">${field('Early triggers',num('early',R.early,99))}${field('Mid-race triggers',num('mid',R.mid,99))}</div>
 <p>Count other reliable activations for Groundwork and Tail Held High.</p></section>
 <section class="panel">${title('Potential & evolution','skills')}
 ${u.skills.map(([id,n,ev])=>`<p><strong>${esc(E.skills[id]?.name||id)}</strong> · ${n?'Lv '+n:'Base'}${ev.length?'<br>↳ '+ev.map(x=>esc(E.skills[x]?.name||x)).join(', '):''}</p>`).join('')}<small>Verify the evolution requirements in game.</small></section></div></div>`
}
function historyPage(){
 return `${runChart()}<section class="panel">${title(E.trainees[R.uma].name+' · '+R.checks.length+' checkpoints','history',R.sample?'':btn('repeat','Reuse setup','history','text'))}
 <p>Restore a checkpoint to continue from that point. Your checkpoint list stays intact.</p>
 ${R.checks.map((s,i)=>`<div class="item"><div class="grow"><strong>${E.date(s.turn)} · ${s.points} SP</strong><small>${esc(s.saved)} · ${E.stats.map((k,j)=>k+' '+s.actual[j]).join(' / ')}</small><p>${esc(s.note)}</p></div>${btn('restore:'+i,'Restore','history')}</div>`).reverse().join('')||'<div class="empty">No checkpoints saved for this run.</div>'}</section>
 <section class="panel">${title('Other careers','folder')}${state.archive.map((s,i)=>`<div class="item">${traineeImg(s.uma)}<div class="grow"><strong>${esc(umaName(E.trainees[s.uma]))}</strong><small>${s.distance} · ${E.date(s.turn)} · ${s.checks.length} saves</small></div>${btn('resume:'+i,'Resume','arrow')}</div>`).join('')||'<p>Starting another career will archive your current one here.</p>'}</section>`
}
function settings(){
 return `<section class="panel">${title('Local data','folder')}<p>Edits are automatically saved in this Windows profile. Back up your careers, guests and collection before switching computers.</p><div class="inline">${btn('export','Export backup','save','primary')+btn('load','Restore backup','folder')}<input hidden type="file" id="backup" accept=".json"></div>
 <p>${R.sample?'You are exploring a sample. Start your own career to clear the sample cards and entries.':'Your active profile is saved locally.'}</p></section>
 <section class="panel">${title('Pacewise · Windows preview','desk')}<p>Global snapshot · ${DB.date} · game version ${DB.version}</p>
 <p>${DB.trainees.length} trainees · ${DB.cards.length} supports · ${DB.skills.length} skill records (${purchasable.length} purchasable entries).</p>
 <p>Uses local rules, not an online language model. Deck and purchase rankings are estimates, not win probabilities. Double-check restrictions, unknown effects and conditional skills in game.</p>
 <p>Ctrl+V pastes a screenshot. Ctrl+S saves a checkpoint. Choose Always on top to keep this window visible. Images are processed locally and discarded after review.</p>
 <p>Unofficial fan companion. No game login or client access. Data derived from UmaTools by daftuyda, GPL-3.0. Umamusume artwork and game content belong to their respective owners. See the licenses folder.</p></section>`
}
function upsert(list,x){const j=list.findIndex(c=>c.id===x.id);if(j<0)list.push({...x});else list[j]={...x}}
function updateOwned(x){
 upsert(state.collection,x)
 // Only the five owned slots in the active plan follow inventory changes.
 R.deck.forEach((slot,i)=>{if(i<5&&slot?.id===x.id)R.deck[i]={...x}})
 options=[]
}
function checkpoint(){
 const {checks,...rest}=R
 R.checks.push(structuredClone({...rest,saved:ts()}))
 sync()
 if(persisted)toast('Checkpoint saved · '+E.date(R.turn))
}
function saveCard(){
 const x={...draft}
 if(picker==='deck'){
  const n=+$('#slot').value,deck=[...R.deck];deck[n]=x
  const reason=E.conflict(R,deck)
  if(reason){$('#warning').textContent=reason;return}
  if(R.deck[n]?.id!==x.id)R.held=heldSlots().filter(i=>i!==n)
  R.deck=deck;upsert(n===5?state.guests:state.collection,x)
 }else if(picker==='collection'){
  updateOwned(x)
  if(page==='library')SupportLibrary.reveal(x.id)
 }else upsert(state[picker],x)
 M.close();options=[];sync()
}
function choose(id){
 if(picker==='shop'||picker==='learned'){
  const s=E.skills[id]
  if(R.learned.includes(id)){M.close();toast('Already recorded as learned');return}
  if(picker==='learned'){
   R.shop=R.shop.filter(x=>x.id!==id)
   learn(id);M.close();sync();return
  }
  draft={id,cost:R.shop.find(x=>x.id===id)?.cost||E.baseCost(R,s)}
  modal(s.name,`<p>${esc(s.desc)}</p>${field('Remaining total SP cost',num('draft.cost',draft.cost,9999,1))}
  <p>A new entry estimates undiscounted tiers. Replace the estimate with the total still owed in the shop.</p>${footer('addskill','Save price')}`)
 }else{
  const list=picker==='deck'?(idx===5?state.guests:state.collection):state[picker]
  const x=list.find(y=>y.id===id)
  if(picker==='deck'&&idx==null)idx=R.deck.findIndex(y=>!y)
  editCard(picker,picker==='deck'?Math.max(0,idx):list.indexOf(x),x||E.slot(id,0,1))
 }
}
function learn(id){
 const s=E.skills[id]
 if(R.learned.some(i=>E.skills[i].group===s.group&&E.skills[i].rank>=s.rank)){toast('Already learned or upgraded');return false}
 R.learned=R.learned.filter(i=>E.skills[i].group!==s.group);R.learned.push(id);return true
}
function runAction(action){
 const [a,b,c]=action.split(':'),i=+b
 switch(a){
 case 'nav':go(b);return
 case 'close':M.close();return
 case 'compact':window.chrome?.webview?.postMessage('compact');return
 case 'pin':window.chrome?.webview?.postMessage('pin');return
 case 'save':checkpoint();return
 case 'advance':
  if(R.turn<73){
   checkpoint()
   if(!persisted)return
   R.turn++;R.training=[];question='';toast('Previous turn saved. Update energy, stats and scenario details.')
  }
  break
 case 'plan':setup(false);return
 case 'race':raceDetails();return
 case 'clearrace':case 'setrace':
  R.race=a==='clearrace'?{}:draft
  R.shop.forEach(s=>delete s.confirm)
  options=[];break
 case 'new':setup(true);return
 case 'repeat':setup(true,true);return
 case 'start':
  if(E.conflict(draft,draft.deck)){$('#warning').textContent=E.conflict(draft,draft.deck)+' Use a blank setup or keep your previous trainee.';return}
  if(!R.sample)state.archive.unshift(R)
  else {state.collection=[];state.guests=[];state.archive=[];SupportLibrary.reset()}
  setRun(draft);page='desk';break
 case 'applyplan':
  if(E.conflict(draft,draft.deck)){$('#warning').textContent=E.conflict(draft,draft.deck)+' Remove the conflicting card first.';return}
  if(draft.turn!==R.turn)draft.training=[]
  if(draft.distance!==R.distance||draft.surface!==R.surface||draft.style!==R.style){
   draft.race={};draft.shop.forEach(s=>delete s.confirm)
  }
  if(draft.scenario!==R.scenario)draft.frags=[]
  setRun(draft);break
 case 'date':dateDialog();return
 case 'setdate':if(+$('#turn').value!==R.turn){R.training=[];R.turn=+$('#turn').value;question=''}break
 case 'ask':question=b;render();return
 case 'train':train();return
 case 'addtrain':R.training=R.training.filter(x=>x.type!==draft.type).concat(draft);question='What to train?';break
 case 'untrain':R.training.splice(i,1);break
 case 'frag':if(R.frags.length<8)R.frags.push(b);else toast('Tree full. Reset after absorbing Wisdom.');break
 case 'clearfrags':R.frags=[];break
 case 'trim':R.frags=R.frags.slice(0,i);break
 case 'card':editCard('deck',i,R.deck[i]);return
 case 'hold':{
  const kept=heldSlots()
  R.held=kept.includes(i)?kept.filter(j=>j!==i):[...kept,i]
  options=[];break}
 case 'editcard':editCard(b,+c,state[b][+c]);return
 case 'pick':pick(b,c===undefined?undefined:+c);return
 case 'choose':choose(i);return
 case 'hints':hints();return
 case 'keep':
  idx=i
  modal('Save a legacy set',field('Name this parent and their two grandparents',`<input maxlength="70" id="familyname" value="${esc(R.sparks[i].name)}" placeholder="Give this set a memorable name">`)+'<p>Reuse this set in another career. Saving creates a separate copy.</p><p id="warning"></p>'+footer('keepok','Save set'));return
 case 'keepok':{
  const name=$('#familyname').value.trim()
  if(!name){$('#warning').textContent='Enter a name first.';return}
  state.families??=[]
  state.families.unshift({name,entries:structuredClone(R.sparks.slice(idx,idx+3))})
  toast('Legacy set saved');break}
 case 'recall':
  idx=i
  modal('Load into legacy '+(i?'B':'A'),state.families?.length?
   '<p>Loading replaces all three entries in this branch. Check parent eligibility and affinity in game.</p>'+state.families.map((f,j)=>{
    const combined=R.sparks.slice();combined.splice(i,3,...f.entries)
    const totals=E.sparks({sparks:f.entries})
    const blue=Object.entries(totals.bonus).filter(x=>x[1]).map(([k,n])=>'+'+n+' '+k).join(', ')
    return `<div class="item">${Legacy.portrait(f.entries[0].name)}<div class="grow"><strong>${esc(f.name)}</strong><small>${esc(blue||'No stat sparks recorded')}</small><small>Combined · ${E.aptitudes({...R,sparks:combined}).map(a=>a.name+' '+a.grade).join(' · ')}</small></div>${btn('loadset:'+j,'Load','check')}${btn('delset:'+j,'','close','plain','Delete saved set')}</div>`
   }).join(''):'<p>Use Save on a legacy branch to keep it for future runs.</p>');return
 case 'loadset':R.sparks.splice(idx,3,...structuredClone(state.families[i].entries));options=[];break
 case 'delset':modal('Delete saved set?',`<p>${esc(state.families[i].name)} will be removed from your library. The current run stays unchanged.</p>`+footer('delsetok:'+i,'Delete'));return
 case 'delsetok':state.families.splice(i,1);break
 case 'cardok':saveCard();return
 case 'removeCard':
  if(picker==='deck'){R.deck[idx]=null;R.held=heldSlots()}
  else state[picker].splice(idx,1)
  options=[];break
 case 'savedguests':case 'maxguests':allGuests=a==='maxguests';options=[];render();return
 case 'swap':{
  if(R.deck.some(x=>!x)){toast('Fill all six slots first, or use Compare decks.');return}
  if(R.deck.some(x=>[30067,30081].includes(x.id))){toast('This group needs a manual eligibility check.');return}
  if(heldSlots().length===6){toast('Release a kept card to compare a change.');return}
  const result=E.swap(R,state.collection,state.guests,allGuests,heldSlots())
  if(!result){modal('Keep your lineup','<p>No clear single swap in this pool improves the current estimate. Try adding alternatives, changing your deck priority, or comparing full decks.</p>');return}
  draft=result.deck
  modal(result.i===5?'Change the guest':'Change slot '+(result.i+1),`<small>Current</small>${detail(result.prev)}<small>Try instead</small>${detail(result.x)}
   <div class="callout">${esc(result.reason)}</div><p>${allGuests&&result.i===5?'Check that this maxed guest is available. ':''}Use this suggestion before starting a run. It cannot change an active game deck.</p>${footer('useswap','Apply to plan')}`)
  return
 }
 case 'useswap':R.deck=structuredClone(draft);options=[];break
 case 'suggest':
  options=E.suggest(R,state.collection,state.guests,allGuests,heldSlots())
  if(!options.length){toast('Need 5 distinct eligible owned supports and 1 compatible guest.');return}
  render();$('#proposals').scrollIntoView({block:'nearest'});return
 case 'apply':R.deck=structuredClone(options[i].deck);options=[];window.scrollTo(0,0);toast(allGuests?'Lineup applied. Confirm this guest is available before you start.':'Suggested lineup applied');break
 case 'addskill':upsert(R.shop,draft);break
 case 'condition':R.shop[i].confirm=!R.shop[i].confirm;break
 case 'buy':{
  const x=R.shop[i]
  if(x.cost>R.points){toast('Not enough SP');return}
  if(!learn(x.id))return
  R.points-=x.cost;R.shop.splice(i,1);toast('Logged purchase · '+R.points+' SP left');break}
 case 'forget':R.learned=R.learned.filter(id=>id!==i);break
 case 'dropskill':R.shop.splice(i,1);break
 case 'restore':modal('Restore saved checkpoint?','<p>The current entries will be replaced. Unsaved changes since the last checkpoint will be lost.</p>'+footer('restoreok:'+i,'Restore'));return
 case 'restoreok':setRun({...structuredClone(R.checks[i]),checks:R.checks});page='desk';break
 case 'resume':{const other=state.archive[i];state.archive[i]=R;setRun(other);page='desk';break}
 case 'export':{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,state})],{type:'application/json'}));a.download='Pacewise-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000);return}
 case 'load':$('#backup').click();return
 case 'loadok':state=draft;setRun(state.run);SupportLibrary.reset();page='desk';break
 case 'import':startScan(scanMode());return
 case 'lib':SupportLibrary.action(b,c);return
 case 'sparkscan':startScan('Sparks',i);return
 case 'familynew':Legacy.open();return
 case 'familyedit':Legacy.open(i);return
 case 'familyside':Legacy.compare(i);return
 case 'familyuse':Legacy.choose(i);return
 case 'pair':Legacy.confirmPair(i,+c);return
 case 'applypair':
  R.sparks=structuredClone([...state.families[i].entries,...state.families[+c].entries])
  options=[];M.close();sync(true);return
 default:
  if(a.startsWith('preview')){const x=options[+a.slice(7)].deck[i];draft=x;modal('Suggested support',detail(x)+'<div id="effect"></div>');effects();return}
  if(a.startsWith('scan'))scanAction(a,b,c)
  return
 }
 M.close();sync(['start','resume','restoreok','loadok'].includes(a))
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(!b||!b.isConnected)return
 e.preventDefault();runAction(b.dataset.act)
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 if(e.target.id==='ask'){question=$('#ask input').value.trim();render()}
})
document.addEventListener('input',e=>{
 if(scan?.mode==='Sparks'&&e.target.dataset.key?.startsWith('scan.')&&e.target.matches('input[type=text],input:not([type]),textarea')){
  e.target.dispatchEvent(new Event('change',{bubbles:true}))
 }
 if(e.target.id==='query')search()
 if(e.target.id==='library-search')SupportLibrary.search(e.target.value)
 const k=e.target.dataset.saved
 if(k)$('#saved-'+k).innerHTML=savedSupports(k,e.target.value)
})
function numeric(input){
 const n=Number(input.value)
 return E.clamp(Number.isFinite(n)?Math.round(n):0,+input.min,+input.max)
}
document.addEventListener('change',e=>{
 const el=e.target
 if(el.dataset.library){SupportLibrary.change(el);return}
 if(el.id==='familyorder'){Legacy.compare(null,el.value);return}
 if(el.id==='typefilter'){search();return}
 if(el.id==='backup'){loadBackup(el.files[0]);el.value='';return}
 if(el.id==='scanfile'){readImage(el.files[0]);el.value='';return}
 if(el.id==='scanmode'){scan.mode=el.value;scanDialog();return}
 const path=el.dataset.key
 if(!path)return
 const parts=path.split('.'),k=parts.pop(),isDraft=parts[0]==='draft',isScan=parts[0]==='scan'
 let dest=isDraft?draft:isScan?scan:R
 if(isDraft||isScan)parts.shift()
 for(const p of parts)dest=dest[p]
 if(el.type==='number')el.value=numeric(el)
 dest[k]=typeof dest[k]==='number'?+el.value:el.value
 if(isDraft){
  if(k==='distance'){draft.target=[...E.presets[draft.distance]];draft.target.forEach((v,i)=>$('[data-key="draft.target.'+i+'"]').value=v)}
  if($('#affinity'))affinity()
  if(k==='lb'&&$('#effect')){
   draft.lv=Math.min(draft.lv,E.maxLevel(draft.id,draft.lb))
   const lv=$('[data-key="draft.lv"]');lv.max=E.maxLevel(draft.id,draft.lb);lv.value=draft.lv
  }
  if($('#effect'))effects()
  return
 }
 if(isScan){
  if(k==='index'&&scan.mode==='Sparks'){Legacy.action(scan,'scanmember',scan.index);return}
  if(scan.mode==='Sparks'&&['b','p'].includes(k))Legacy.refresh(scan)
  if(scan.mode==='Sparks'&&k==='kind')el.parentElement.className=dest.kind
  if(scan.mode==='Sparks'&&path.includes('.factors.')&&['name','kind'].includes(k))Legacy.updateWins(scan.entries[scan.index])
  if(['index','cols','rows','layout'].includes(k)){resetReview();return}
  if(k==='lv'&&scan.mode==='Cards'){
   if(!dest.lv)el.value=''
   refreshCardChecks()
  }
  if(k==='id'&&scan.mode==='Skills'){
   if(dest.estimated)dest.cost=E.baseCost(R,E.skills[dest.id])
   dest.uncertain=false;dest.edit=false
  }
  if(k==='id'||k==='lb'||k==='dest')scanReview()
  return
 }
 options=[]
 // Keep form elements attached while switching fields or clicking a button.
 save()
 if(page==='desk'){
  if(path.startsWith('actual.'))el.nextElementSibling.firstChild.style.width=Math.min(100,+el.value*100/R.target[+k])+'%'
  if(k!=='note')$('.advice .callout').innerHTML=asDOM(advice()).querySelector('.callout').innerHTML
 }else if(page==='skills'){
  const next=asDOM(skillPage())
  const box=$('.skills .callout');box.innerHTML=next.querySelector('.callout').innerHTML
  $$('.skillrow').forEach((row,i)=>{const n=next.querySelectorAll('.skillrow')[i];row.querySelector('p').innerHTML=n.querySelector('p').innerHTML;row.querySelector('.badge').outerHTML=n.querySelector('.badge').outerHTML})
 }else if(page==='legacies'){
  const next=asDOM(legacies())
  $('#parent-slots').innerHTML=next.querySelector('#parent-slots').innerHTML
  $('#inheritance').innerHTML=next.querySelector('#inheritance').innerHTML
  $('#family-bank').innerHTML=next.querySelector('#family-bank').innerHTML
 }else if(page==='deck')$('#proposals').innerHTML=''
})
function asDOM(html){const temp=document.createElement('template');temp.innerHTML=html;return temp.content}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&e.key.toLowerCase()==='f'&&page==='library'&&!M.open){e.preventDefault();$('#library-search').select();return}
 if(e.key==='Escape'&&M.open){M.close();return}
 if(e.key==='Enter'&&e.target.type==='number'){e.target.blur();return}
 if(e.ctrlKey&&e.key.toLowerCase()==='s'){e.preventDefault();if(!M.open){document.activeElement.blur();checkpoint()}}
})
window.chrome?.webview?.addEventListener('message',e=>{
 if(e.data.startsWith('compact:')){compact=e.data==='compact:True';document.body.classList.toggle('compact',compact);render(true)}
 if(e.data.startsWith('pin:')){pinned=e.data==='pin:True';render()}
})
function validBackup(d){
 const int=(v,a=0,b=9999)=>Number.isInteger(v)&&v>=a&&v<=b
 const support=x=>x&&int(x.id,1,99999)&&E.cards[x.id]&&int(x.lb,0,4)&&int(x.lv,1,E.maxLevel(x.id,x.lb))
 const five=(a,min=0)=>Array.isArray(a)&&a.length===5&&a.every(x=>int(x,min,2500))
 const skill=id=>int(id,1,1e10)&&E.skills[id]
 const spark=s=>int(s.p,0,3)&&int(s.b,0,3)&&E.stats.includes(s.blue)&&sparkNames.includes(s.pink)&&typeof s.name==='string'&&typeof s.other==='string'&&
  (s.wins===undefined||Array.isArray(s.wins)&&s.wins.every(k=>typeof k==='string'))&&
  (s.factors===undefined||Array.isArray(s.factors)&&s.factors.every(f=>['White','Green'].includes(f.kind)&&typeof f.name==='string'&&int(f.stars,1,3)))
 const run=(x,child=false)=>int(x.uma,1,999999)&&E.trainees[x.uma]&&E.distances.includes(x.distance)&&E.styles.includes(x.style)&&
  ['Turf','Dirt'].includes(x.surface)&&['Race performance','Team Trials','Finish reliably'].includes(x.goal)&&scenarios.includes(x.scenario)&&
  ['Balanced',...E.stats].includes(x.focus)&&int(x.turn,1,73)&&five(x.actual)&&five(x.target,1)&&int(x.energy,0,100)&&moods.includes(x.mood)&&int(x.points)&&int(x.reserve)&&int(x.early)&&int(x.mid)&&
  (!x.must||skill(x.must))&&typeof x.note==='string'&&x.frags.length<=8&&x.frags.every(c=>['Red','Blue','Yellow'].includes(c))&&
  x.deck.length===6&&x.deck.every(s=>!s||support(s))&&(!x.held||Array.isArray(x.held)&&x.held.every(i=>int(i,0,5))&&new Set(x.held).size===x.held.length)&&x.shop.every(s=>skill(s.id)&&int(s.cost,1))&&x.learned.every(skill)&&
  x.sparks.length===6&&x.sparks.every(spark)&&
  x.training.every(t=>E.stats.includes(t.type)&&int(t.fail,0,100)&&five(t.gain))&&(child||x.checks.every(s=>run(s,true)))
 return d.version===1&&(d.state.families??[]).every(f=>typeof f.name==='string'&&f.entries.length===3&&f.entries.every(spark))&&d.state.collection.every(support)&&d.state.guests.every(support)&&run(d.state.run)&&d.state.archive.every(s=>run(s))
}
async function loadBackup(file){
 try{
  if(!file||file.size>5000000)throw Error()
  const raw=JSON.parse(await file.text())
  if(!validBackup(raw))throw Error()
  draft=raw.state
  modal('Restore backup?','<p>This replaces your current careers and collections. Export your existing data first if you want to keep it.</p>'+footer('loadok','Replace data'))
 }catch{toast('Invalid or incompatible backup. No changes made.')}
}
render()

// Screen import works on a disposable draft. No image or OCR text is written to storage.
function resetReview(){
 scan.lines=null
 $('#review').outerHTML='<div id="review"></div>'
 if(scan.mode==='Sparks')scanReview()
}
function scanMode(){return ({deck:'Cards',library:'Cards',legacies:'Sparks',skills:'Skills'})[page]||'Career'}
function startScan(mode,index=0){
 const fromLibrary=page==='library'
 scan={mode,index,layout:'Auto',cols:fromLibrary?5:6,rows:fromLibrary?4:1,dest:fromLibrary?'Collection':'Deck',img:null,box:null,lines:null}
 initSparkScan()
 scanDialog()
}
function initSparkScan(){if(scan.mode==='Sparks'&&!scan.entries)Legacy.init(scan)}
function scanDialog(){
 const s=scan
 initSparkScan()
 const instructions={
  Career:'Crop to the row of five stats and Skill Pts. A full checkpoint can also read printed energy %, mood and date when visible.',
  Cards:'Drag around an evenly spaced grid of support icons or portrait cards. Match its row and column count. For best results crop tightly around one row, excluding the rest of the screen.',
  Sparks:'Paste one Veteran’s list, then click Read image. Paste the next page here to merge it. Switch tabs for grandparents. Save when finished.',
  Skills:'Crop the skill shop to visible names and prices. Confirm circles, hints, costs and prerequisites before saving.'
 }
 modal(s.saved!==undefined?s.saved<0?'Add legacy family':'Edit legacy family':'Scan a screenshot',`<div class="inline"><select id="scanmode">${opt([['Career','Career stats'],['Cards','Support cards'],['Sparks','Legacy sparks'],['Skills','Skill prices']],s.mode)}</select>
 <input id="scanfile" type="file" hidden accept="image/png,image/jpeg,image/webp,image/bmp">${btn('scanfile','Choose file','folder')}</div>
 ${R.sample&&s.saved===undefined?`<p class="warn">This is the sample run. Start your career before importing real data. ${btn('new','Start my career','plus','text')}</p>`:''}
 <p>${instructions[s.mode]}</p>
 ${s.mode==='Cards'?`<div class="formgrid">${field('Layout',sel('scan.layout',['Auto','Square','Portrait'],s.layout))}${field('Columns',num('scan.cols',s.cols,8,1))}${field('Rows',num('scan.rows',s.rows,5,1))}</div>`:''}
 ${s.mode==='Sparks'?Legacy.tabs(s):''}
 <div class="scanarea">${s.img?'<canvas id="preview"></canvas>':'<strong>Paste with Ctrl+V or choose an image</strong>'}</div>
 <div class="inline wrap"><small>Local processing · Drag to crop</small><div class="spacer"></div>${s.img?btn('scanreset','Full image','','text')+btn('scanrun','Read image','scan','primary'):''}</div>
 <div id="review"></div>`,true)
 if(s.mode==='Sparks'){
  $('#scanmode').disabled=s.saved!==undefined
  scanReview()
 }
 if(s.img){
  const c=$('#preview')
  c.width=s.img.width;c.height=s.img.height
  let start=null
  const pos=e=>{const a=c.getBoundingClientRect();return [E.clamp((e.clientX-a.left)*c.width/a.width,0,c.width),E.clamp((e.clientY-a.top)*c.height/a.height,0,c.height)]}
  c.onpointerdown=e=>{start=pos(e);c.setPointerCapture(e.pointerId)}
  c.onpointermove=e=>{
   if(!start)return
   const [x,y]=pos(e)
   s.box=[Math.min(start[0],x),Math.min(start[1],y),Math.abs(start[0]-x),Math.abs(start[1]-y)]
   drawCrop()
  }
  c.onpointerup=e=>{
   if(start&&s.box&&(s.box[2]<20||s.box[3]<12))s.box=null
   start=null;drawCrop();resetReview()
  }
  drawCrop()
 }
}
function drawCrop(){
 const c=$('#preview'),ctx=c.getContext('2d')
 ctx.drawImage(scan.img,0,0)
 if(scan.box){
  const b=scan.box
  ctx.fillStyle='#10122c99';ctx.fillRect(0,0,c.width,c.height)
  ctx.drawImage(scan.img,...b,...b)
  ctx.strokeStyle='#a1ff47';ctx.lineWidth=Math.max(2,c.width/270);ctx.strokeRect(...b)
 }
}
async function readImage(file){
 if(!file)return
 try{
  if(!/^image\/(png|jpeg|webp|bmp)$/i.test(file.type)||file.size>26000000)throw Error()
  const img=await createImageBitmap(file)
  if(img.width*img.height>48000000||img.width<24||img.height<12){img.close();throw Error()}
  if(!M.open||!$('#scanmode'))startScan(scanMode())
  scan.img?.close();scan.img=img;scan.box=null;scan.lines=null;scan.message='';scan.error='';scanDialog()
 }catch{if($('#review'))$('#review').textContent='Use a PNG, JPEG, WebP or BMP screenshot under 26 MB.';else toast('Could not open image. Try a smaller PNG.')}
}
document.addEventListener('paste',e=>{
 const file=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'))
 if(file&&(!M.open||$('#scanmode'))){e.preventDefault();readImage(file)}
})
M.addEventListener('close',()=>{if(!M.open&&scan){scan.img?.close();scan=null}})
async function recognize(){
 const s=scan,node=$('#review'),button=$('[data-act="scanrun"]')
 if(!s?.img||!button||button.disabled)return
 button.disabled=true
 node.textContent='Reading locally…'
 try{
  const c=Scan.cut(s.img,s.box||[0,0,s.img.width,s.img.height],2500,true)
  const raw=await Scan.read(c)
  if(s!==scan||!node.isConnected)return
  s.lines=raw.error?[]:raw;s.error=raw.error||''
  s.raw=s.lines.map(l=>l.text).join('\n')
  if(s.mode==='Career'){
   const a=await careerValues(c,s.lines)
   if(s!==scan||!node.isConnected)return
   s.values=Object.fromEntries(Object.entries(a).filter(([k,v])=>v!=null&&(k==='mood'||Number.isFinite(v)&&v>=0&&v<=(k==='5'?9999:2500))))
   s.detected=Object.keys(s.values)
   s.values={...R.actual,5:R.points,energy:R.energy,mood:R.mood,turn:R.turn,...s.values}
  }
  if(s.mode==='Sparks'){
   await Legacy.collect(s,c,node)
   if(s!==scan||!node.isConnected)return
  }
  if(s.mode==='Skills'){
   s.items=Scan.skillRows(s.lines)
   await shopPrices(c,s.items)
   if(s!==scan||!node.isConnected)return
   for(const row of s.items)if(row.estimated)row.cost=E.baseCost(R,E.skills[row.id])
  }
  if(s.mode==='Cards'){
   if(s.cols*s.rows>24)throw Error('Read up to 24 icons per crop.')
   s.items=await Scan.cards(c,s.cols,s.rows,s.lines,s.layout)
   if(s!==scan||!node.isConnected)return
   for(const item of s.items){
    if(!item.id)continue
    if(item.lv>E.maxLevel(item.id,4))item.lv=0
    if(item.lb>=0&&item.lv>E.maxLevel(item.id,item.lb))item.lb=-1
    if(item.lb<0&&item.lv===E.maxLevel(item.id,4))item.lb=4
   }
   s.dest=s.items.length===6&&page!=='library'?'Deck':'Collection'
  }
  scanReview()
  node.scrollIntoView({block:'nearest'})
 }catch(e){if(node.isConnected)node.textContent=e.message}
 finally{button.disabled=false}
}
function refreshCardChecks(){
 const summary=$('#cardChecks')
 if(!summary)return
 let unresolved=0,skipped=0
 for(const [i,x] of scan.items.entries()){
  const row=$('#review [data-card-cell="'+i+'"]')
  const invalid=x.id&&x.lb>=0&&x.lv>E.maxLevel(x.id,x.lb)
  const missing=x.id&&(!x.lv||x.lb<0||invalid)
  if(missing)unresolved++
  if(!x.id)skipped++
  row.querySelector('[data-key$=".lb"]').classList.toggle('check-value',!!x.id&&(x.lb<0||!!invalid))
  row.querySelector('input').classList.toggle('check-value',!!x.id&&(!x.lv||!!invalid))
  row.querySelector('.cap-note').textContent=invalid?'Level cap at '+x.lb+' LB is '+E.maxLevel(x.id,x.lb):''
 }
 summary.textContent=(scan.items.length-unresolved-skipped)+' of '+scan.items.length+' ready'+(unresolved?' · '+unresolved+' need a level or LB check':'')+(skipped?' · '+skipped+' skipped':'')
}
function scanReview(){
 const s=scan,review=$('#review')
 if(!review)return
 if(s.mode==='Sparks'){
  Legacy.refresh(s)
  review.innerHTML=(s.error?`<p class="warn">${esc(s.error)}</p>`:'')+Legacy.review(s)
  return
 }
 if(!s.lines)return
 let results='',ready=true
 if(s.mode==='Career'){
  const names={...E.stats,5:'Skill points',mood:'Mood',energy:'Energy (%)',turn:'Date'}
  ready=s.detected.length>0
  results='<p>Fields marked “previous” were unread. Update them here or keep the saved values.</p><div class="formgrid">'+Object.entries(names).map(([k,label])=>{
   const key='scan.values.'+k,v=s.values[k]
   const control=k==='mood'?sel(key,moods,v):k==='turn'?sel(key,Array.from({length:73},(_,i)=>[i+1,E.date(i+1)]),v):num(key,v,k==='5'?9999:k==='energy'?100:2500)
   return field(label+(s.detected.includes(k)?'':' · previous'),control)
  }).join('')+'</div>'
 }else if(s.mode==='Skills'){
  ready=s.items.length>0
  results=s.items.map((x,i)=>{
   const edit=x.edit?sel('scan.items.'+i+'.id',purchasable.map(s=>[s.id,s.name]),x.id):btn('scanedit:'+i,E.skills[x.id].name,'edit','text','Correct skill name')
   return `<div class="item"><div class="grow">${edit}<small>${x.estimated?'Base cost · check price':'Verify displayed price'}${x.uncertain?' · Check name':''}</small></div>${num('scan.items.'+i+'.cost',x.cost,9999,1)} SP ${btn('scandrop:'+i,'','close','plain','Ignore')}</div>`
  }).join('')
 }else{
  const list=DB.cards.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>[c.id,c.name+' · '+c.r+' '+c.type+' #'+c.id+' '+c.title])
  ready=s.items.length>0
  results=field('Destination',sel('scan.dest',s.items.length===6?['Deck','Collection']:['Collection'],s.dest))+`<strong id="cardChecks"></strong><p>Check each card against the screenshot. A question mark means unread. ${s.dest==='Deck'?'The last icon is the guest. This replaces your current deck.':'Skipped rows leave saved cards unchanged.'}</p>`
  if(s.items.some(x=>x.id&&!x.lv))results+=btn('scanmax','Max unread levels (assume 4 LB if unknown)','check','text')
  results+=s.items.map((x,i)=>{
   const k='scan.items.'+i+'.'
   const id=x.id||x.guess
   return `<div class="item scan-card" data-card-cell="${i}"><small>${i+1}</small>${cardImg(id)}<div class="grow">${sel(k+'id',[[0,'Skip · verify '+E.cards[x.guess].name],...list],x.id)}<small class="cap-note warn"></small></div>
   ${x.strip?`<img class="level-strip" src="${x.strip}" alt="Original diamonds and level" />`:''}
   <div class="scan-values">${sel(k+'lb',[[-1,'LB ?'],...[0,1,2,3,4].map(v=>[v,v+' LB'])],x.lb)} Lv <input aria-label="Card ${i+1} level" type="number" data-key="${k}lv" min="0" max="50" placeholder="?" value="${x.lv||''}"></div></div>`
  }).join('')
 }
 review.innerHTML=`<h3>Review before saving</h3>${s.error?`<p class="warn">${esc(s.error)}</p>`:''}
 ${ready?results:'<p>No matches. Crop more tightly or try another screenshot. You can also enter the values on the main screen.</p>'}
 <details><summary>Recognized text</summary>${esc(s.raw)}</details><p id="warning"></p>${ready?footer('scanapply','Apply reviewed values'):''}`
 if(s.mode==='Cards')refreshCardChecks()
}
function scanAction(a,b){
 const s=scan
 if(['scanmember','scanfremove','scanfadd'].includes(a)){Legacy.action(s,a,b);return}
 if(a==='scanfile'){$('#scanfile').click();return}
 if(a==='scanreset'){s.box=null;scanDialog();return}
 if(a==='scanrun'){recognize();return}
 if(a==='scanedit'){s.items[+b].edit=true;scanReview();$('[data-key="scan.items.'+b+'.id"]').focus();return}
 if(a==='scanmax'){
  for(const x of s.items)if(x.id&&!x.lv){
   if(x.lb<0)x.lb=4
   x.lv=E.maxLevel(x.id,x.lb)
  }
  scanReview();toast('Check assumed levels. Missing limit breaks were set to 4.');return
 }
 if(a==='scandrop'){s.items.splice(+b,1);scanReview();return}
 if(a!=='scanapply')return
 const fail=t=>{$('#warning').textContent=t}
 if(s.mode==='Career'){
  for(const [k,v] of Object.entries(s.values)){
   if(+k<5)R.actual[k]=v
   else if(k==='5')R.points=v
   else{if(k==='turn'&&v!==R.turn)R.training=[];R[k]=v}
  }
  page='desk';question=''
 }else if(s.mode==='Skills'){
  if(new Set(s.items.map(x=>x.id)).size!==s.items.length)return fail('Repeated skill. Correct the name or remove the extra entry.')
  for(const x of s.items)if(!R.learned.includes(x.id))upsert(R.shop,{id:x.id,cost:x.cost})
  page='skills'
 }else if(s.mode==='Sparks'){
  if(!Legacy.apply(s))return
  page='legacies'
 }else{
  const list=s.items.filter(x=>x.id).map(({id,lv,lb})=>({id,lv,lb}))
  if(!list.length||list.some(x=>x.lb<0||x.lv<1||x.lv>E.maxLevel(x.id,x.lb)))return fail('Confirm a level and limit break for each selected support. Check the level cap for that rarity.')
  if(new Set(list.map(x=>x.id)).size!==list.length)return fail('Duplicate card. Check the image matches or skip repeated icons.')
  if(s.dest==='Deck'){
   if(list.length!==6)return fail('Confirm all six supports or save selected supports to Collection.')
   if(E.conflict(R,list))return fail(E.conflict(R,list))
   R.held=heldSlots().filter(i=>R.deck[i].id===list[i].id)
   R.deck=list
  }
  list.forEach((x,i)=>s.dest==='Deck'&&i===5?upsert(state.guests,x):updateOwned(x))
  if(s.dest==='Collection'&&page==='library')SupportLibrary.reset()
  else page='deck'
 }
 options=[];M.close();sync(true);if(persisted)toast(s.saved===undefined?'Reviewed entries applied':'Family saved')
}

function runChart(){
 const series=[...new Map(R.checks.map(x=>[x.turn,x])).values()].sort((a,b)=>a.turn-b.turn)
 if(series.length<2)return ''
 const first=series[0],last=series.at(-1),scale=250*Math.ceil(Math.max(250,...series.flatMap(x=>x.actual))/250)
 const x=s=>56+(s.turn-first.turn)*672/(last.turn-first.turn),y=n=>182-160*n/scale
 const delta=i=>last.actual[i]-first.actual[i]
 const previous=state.archive.filter(s=>s.uma===R.uma&&s.distance===R.distance&&s.style===R.style&&s.scenario===R.scenario)
  .flatMap(s=>[s.checks.findLast(c=>c.turn===last.turn)??(s.turn===last.turn?s:null)]).filter(Boolean)
 return `<section class="panel trend">${title('Progress across turns','history',badge(series.length+' dates'))}
 <svg class="chart" role="img" aria-label="Recorded stats from ${E.date(first.turn)} through ${E.date(last.turn)}" viewBox="0 0 750 223">
 ${[0,.25,.5,.75,1].map(n=>`<path d="M56 ${y(n*scale)}H728" stroke="#e3e4f0"/><text x="46" y="${y(n*scale)+4}" text-anchor="end">${Math.round(n*scale)}</text>`).join('')}
 ${E.stats.map((s,i)=>`<polyline fill="none" stroke="${colors[i]}" stroke-width="3.2" stroke-linejoin="round" points="${series.map(a=>x(a)+','+y(a.actual[i])).join(' ')}"/>
 ${series.map(a=>`<circle r="4" cx="${x(a)}" cy="${y(a.actual[i])}" fill="${colors[i]}" stroke="white" stroke-width="1.5"><title>${E.date(a.turn)} · ${s} ${a.actual[i]}</title></circle>`).join('')}`).join('')}
 <text x="56" y="211">${E.date(first.turn)}</text><text x="728" y="211" text-anchor="end">${E.date(last.turn)}</text></svg>
 <div class="five">${E.stats.map((k,i)=>`<div class="summary" style="--color:${colors[i]}">${k}<strong>${delta(i)>=0?'+':''}${delta(i)}</strong></div>`).join('')}</div>
 <small>Changes between your first and last saved dates. Each date uses its latest checkpoint.</small>
 ${previous.length?`<p>Compared with ${previous.length} previous attempt(s) at the same turn, trainee, scenario, distance and style</p>
 <div class="inline wrap">${E.stats.map((k,i)=>{const d=last.actual[i]-Math.round(previous.reduce((a,s)=>a+s.actual[i],0)/previous.length);return badge(k+' '+(d>=0?'+':'')+d,d>=0?'green':'pink')}).join('')}</div>`:''}
 </section>`
}

