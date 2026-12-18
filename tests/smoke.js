(async()=>{
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 const assert=(ok,hint)=>{if(!ok)throw Error(hint)}
 const click=act=>{const b=document.querySelector('[data-act="'+act+'"]');assert(b,'Button missing: '+act);b.click()}
 const change=(key,v)=>{const d=document.querySelector('[data-key="'+key+'"]');assert(d,'Missing input '+key);d.value=v;d.dispatchEvent(new Event('change',{bubbles:true}))}
 const shot=async name=>{
   await wait(250)
   window.testState='shot-'+name
   while(window.testState)await wait(90)
 }
 const errors=[]
 window.addEventListener('error',e=>errors.push(e.message+' line '+e.lineno))
 const fixture=(w,h,lines)=>{
   const c=Scan.canvas(w,h),t=c.getContext('2d')
   t.fillStyle='#fff';t.fillRect(0,0,w,h);t.fillStyle='#242436';t.font='bold 27px Segoe UI'
   for(const [x,y,label] of lines)t.fillText(label,x,y)
   return c
 }
 async function feed(c,mode){
   startScan(mode)
   const file=await new Promise(r=>c.toBlob(r))
   await readImage(file)
   await recognize()
   assert(scan.lines&&!scan.error,'OCR: '+scan.error+' '+document.querySelector('#review')?.textContent)
 }
 try{
  localStorage.removeItem('pacewise.v1')
  state=fresh();setRun(state.run);go('desk')
  if(window.probe){
   const legacy=new Image();legacy.src='fixtures/legacy-list.png'
   if(await legacy.decode().then(()=>true,()=>false)){
    go('legacies');click('familynew')
    change('scan.label','Oguri Cap · Mile')
    const vet=document.querySelector('[data-key="scan.entries.0.name"]')
    const filterVet=q=>{vet.value=q;vet.dispatchEvent(new Event('input',{bubbles:true}))}
    vet.focus();filterVet('oguri')
    assert(vet.nextElementSibling.children.length===2,'Oguri outfits')
    await shot('outfits')
    filterVet('ashen ogu')
    assert(vet.nextElementSibling.children.length===1,'Combined outfit search')
    vet.nextElementSibling.firstElementChild.click()
    assert(scan.entries[0].name==='Oguri Cap · Ashen Miracle'&&vet.previousElementSibling.querySelector('img').src.endsWith('100602.png'),'Selected portrait')
    async function ingest(y,end){
     const image=Scan.cut(legacy,[0,y,legacy.width,end-y])
     await readImage(await new Promise(r=>image.toBlob(r)))
     await recognize()
    }
    const expected=['Triumphant Pulse3','Victoria Mile2','Mile Ch.1','Hopeful S.2','Kawasaki Kinen2','Preferred Position2','Prepared to Pass1','Pace Chaser Corners ○2','Uma Stan2','On the Way to Our Dream1','Our Grand Concert3']
    function check(v){
     assert(v.blue==='Speed'&&v.b===2&&v.pink==='Late Surger'&&v.p===2&&v.factors.map(f=>f.name+f.stars).join()===expected.join(),'Full spark list '+JSON.stringify(v))
    }
    await ingest(0,legacy.height);check(scan.entries[0]);await shot('legacy-list')
    click('scanmember:1');await ingest(0,565);await ingest(417,legacy.height);check(scan.entries[1])
    click('scanmember:2');change('scan.entries.2.b',3);click('scanapply')
    check(state.families[0].entries[1])
    click('new');click('start');go('legacies')
    check(state.families[0].entries[1])
    click('familynew');change('scan.label','Long run');change('scan.entries.0.blue','Stamina');change('scan.entries.0.b',3);click('scanapply')
    click('familyside:3');assert(document.querySelectorAll('.family-result').length===3,'Family comparisons')
    const report=Legacy.grayReport(state.families[1].entries)
    assert(report.html.includes('Speed + Guts')&&report.html.includes('Wit + Kawasaki Racecourse')&&report.count===Legacy.grayReport(state.families[1].entries.slice(0,1)).count&&report.count>0,'Gray report '+report.html)
    Legacy.compare(3,'gray')
    const sampleHints=[{factors:['Pace Chaser Corners ○','Kawasaki Kinen','Unity Cup'].map(name=>({name,kind:'White',stars:1}))}]
    const savedRun=R
    R={...savedRun,style:'Late Surger',race:{}}
    assert(Legacy.grayReport(sampleHints).count===0&&Legacy.grayReport(sampleHints).html.includes('Power + Wit'),'Style and missing course')
    R.race.track_id=10103
    assert(Legacy.grayReport(sampleHints).count===1,'Course effect match')
    R.learned=[DB.skills.find(s=>s.name==='Kawasaki Racecourse ○').id]
    assert(Legacy.grayReport(sampleHints).count===0,'Learned hint excluded')
    R=savedRun
    assert(document.querySelector('.family-result:not(.current) img').src.endsWith('100602.png'),'Gray sorting and saved portrait')
    const gray=document.querySelector('#family-bank .gray-report')
    gray.open=true;gray.scrollIntoView();await shot('gray');gray.open=false;Legacy.compare(3,'Saved order')
    await shot('family-bank')
    const matrix=document.querySelector('.spark-matrix')
    assert(matrix.textContent.includes('Our Grand Concert')&&matrix.textContent.includes('3★ · 3★'),'Repeated sparks across generations')
    matrix.open=true;matrix.scrollIntoView();await shot('matrix')
    click('familyuse:1');click('loadset:1');check(R.sparks[3])
    const gp=document.querySelector('[data-key="sparks.4.name"]')
    gp.value='starlight beat';gp.dispatchEvent(new Event('input',{bubbles:true}))
    gp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))
    assert(R.sparks[4].name==='Oguri Cap · Starlight Beat'&&gp.previousElementSibling.querySelector('img'),'Keyboard outfit selection')
    assert(validBackup({version:1,state}),'Extended family backup')
    R.uma=100601
    state.families=[[100101,100301,100401],[100201,100501,100701],[100801,100901,101001]].map((ids,i)=>{
     const entries=E.base().sparks.slice(0,3).map((v,j)=>({...v,name:umaName(E.trainees[ids[j]]),blue:E.stats[i],b:3,pink:i?'Mile':'Pace Chaser',p:2,factors:j?[]:[{name:'Victoria Mile',kind:'White',stars:2}]}))
     return {name:E.trainees[ids[0]].name+' team',entries}
    })
    go('legacies')
    const slots=document.querySelector('#parent-slots')
    assert(slots.nextElementSibling.id==='inheritance'&&slots.nextElementSibling.nextElementSibling.nextElementSibling.id==='family-bank','Section order')
    assert(slots.querySelectorAll('.parent-slot').length===2&&slots.querySelectorAll('.pair-choice').length===3,'Pair shortlist')
    click('familyedit:0')
    const win=document.querySelector('.g1-editor input:not(:disabled)')
    win.click();click('scanapply')
    assert(state.families[0].entries[0].wins.length===1&&validBackup({version:1,state}),'G1 tracking')
    const pick=document.querySelector('[data-act^="pair:"]').dataset.act
    click(pick);click(pick.replace('pair:','applypair:'))
    assert(document.querySelectorAll('.parent-slot img').length===2&&document.querySelector('.pair-choice').textContent.includes('Selected'),'Load recommended parents')
    await shot('pairs')
    click('recall:0');click('loadset:2')
    assert(R.sparks[0].name===state.families[2].entries[0].name,'Choose A')
    state=fresh();setRun(state.run);go('desk')
   }
   const roster=new Image();roster.src='fixtures/collection-5x4.png'
   if(await roster.decode().then(()=>true,()=>false)){
    click('new');click('start');click('nav:library')
    const ids=[30145,30135,30136,20009,30137,20058,30009,30010,30075,20059,30014,20042,30042,30029,30028,30080,20002,20037,20006,20007]
    const levels=[50,50,40,35,35,30,30,30,30,30,30,30,30,30,30,30,25,25,25,25]
    const lbs=[4,4,4,2,1,1,0,0,0,1,0,1,0,0,0,0,0,0,0,0]
    for(const k of [1,.75,1.5]){
     const resized=Scan.canvas(roster.width*k,roster.height*k)
     resized.getContext('2d').drawImage(roster,0,0,resized.width,resized.height)
     click('import')
     await readImage(await new Promise(r=>resized.toBlob(r)))
     assert(scan.cols===5&&scan.rows===4&&scan.mode==='Cards','Grid defaults from support library')
     await recognize()
     assert(scan.items.length===20&&scan.dest==='Collection','Collection size or destination')
     for(const [i,x] of scan.items.entries()){
      assert(x.id===ids[i]&&x.lv===levels[i]&&x.lb===lbs[i],'Collection '+k+'x cell '+(i+1)+' read '+[x.id,x.lv,x.lb]+' expected '+[ids[i],levels[i],lbs[i]])
     }
     if(k===1){
      document.querySelector('#cardChecks').scrollIntoView({block:'center'})
      await shot('collection')
      change('scan.items.3.lb',0)
      assert(document.querySelector('#cardChecks').textContent.includes('19 of 20'),'Flag LB mismatch')
      click('scanapply')
      assert(M.open,'Reject inconsistent cap')
      change('scan.items.3.lb',2)
      click('scanapply')
      const bourbon=state.collection.find(x=>x.id===20009)
      assert(!M.open&&bourbon?.lv===35&&bourbon.lb===2,'Saved Mihono Bourbon')
      assert(page==='library'&&document.querySelectorAll('.lib-row').length===20,'Stay in library after scan')
      await shot('library-roster')
      const field=document.querySelector('#library-search')
      field.value='Bourbon';field.dispatchEvent(new Event('input',{bubbles:true}))
      click('lib:lbdown:20009')
      assert(state.collection.find(x=>x.id===20009).lv===30,'Scanned card respects SR level cap')
      click('lib:lbup:20009');click('lib:max:20009')
      assert(state.collection.find(x=>x.id===20009).lv===35,'Max up to scanned card cap')
      click('lib:reset')
     }else M.close()
     await wait(70)
    }
   }
   const deck=new Image();deck.src='fixtures/deck.png';await deck.decode()
   for(const area of [[27,6,87,676],[22,1,98,679],[27,34,87,625]]){
    const c=Scan.cut(deck,area,2500,true)
    const rect=await Scan.cards(c,1,4,await Scan.read(c))
    assert(rect.map(x=>[x.id,x.lv,x.lb].join('/')).join()==='30084/50/4,30078/50/4,20031/45/4,20009/45/4','Vertical crop '+area+' '+JSON.stringify(rect))
   }
   for(const file of ['career-home','sparks','skill-shop']){
    const img=new Image();img.src='fixtures/'+file+'.webp';await img.decode()
    for(const k of [.75,1,1.5]){
     const resized=Scan.canvas(img.width*k,img.height*k)
     resized.getContext('2d').drawImage(img,0,0,resized.width,resized.height)
     const c=Scan.cut(resized,[0,0,resized.width,resized.height],2500,true)
     const raw=await Scan.read(c)
     const verify=(actual,want)=>assert(actual===want,file+' at '+k+'x read '+actual)
     if(file==='career-home'){
      const data=await careerValues(c,raw)
      verify([0,1,2,3,4,5].map(i=>data[i]).join(),'116,91,115,80,88,120')
     }else if(file==='sparks'){
      const groups=await readFamilies(c,raw)
      verify(groups.map(x=>[x.blue,x.b,x.pink,x.p].join('/')).join(),'Speed/3/Turf/2,Stamina/3/Turf/2,Speed/3/Medium/2')
     }else{
      const items=Scan.skillRows(raw);await shopPrices(c,items)
      verify(items.map(x=>[x.id,x.cost,x.estimated].join('/')).join(),'200602/180/false,200702/160/false,201562/99/false')
     }
    }
   }
   assert(!errors.length,errors.join(','))
   window.testState='pass';return
  }
  assert(validBackup({version:1,state}),'Demo backup fails validation')
  await shot('home')
  click('compact');await wait(500);assert(compact,'Missing compact');await shot('compact');click('compact');await wait(400)
  for(const k of ['deck','library','skills','legacies','history','settings']){
   click('nav:'+k);assert(main.querySelector('h1').textContent===names[k],k);await shot(k)
   assert(document.documentElement.scrollWidth<=innerWidth,'Overflow on '+k)
  }
  click('nav:library')
  const libInput=(selector,v,kind='change')=>{
   const el=document.querySelector(selector);assert(el,'Missing library input '+selector)
   el.value=v;el.dispatchEvent(new Event(kind,{bubbles:true}))
  }
  const libFilter=(name,v)=>libInput('[data-library="'+name+'"]',v)
  const libSearch=v=>libInput('#library-search',v,'input')
  const listed=()=>[...document.querySelectorAll('.lib-row')].map(x=>Number(x.dataset.card))
  const entry=id=>state.collection.find(x=>x.id===id)
  const original=structuredClone(state)
  assert(listed().length===10,'Start on owned')
  click('lib:scope:all');assert(listed().length===279,'Full catalog')
  for(const c of DB.cards){
   assert(c.title&&SupportLibrary.matches(c,c.title)&&SupportLibrary.matches(c,c.title.slice(1,-1))&&SupportLibrary.matches(c,c.name),'Title and name lookup '+c.id)
  }
  libSearch('[Pal-Assisted Training]');assert(listed().includes(20009),'Exact card title')
  libSearch('Mihono Bourbon pal assisted training');assert(listed().join()==='20009','Combined character and title')
  go('deck')
  libInput('[data-saved="guests"]','Radiant','input')
  assert(document.querySelectorAll('#saved-guests .rowbtn').length===1&&document.querySelector('#saved-guests').textContent.includes('Mejiro Ramonu'),'Saved guests by card title')
  click('editcard:guests:1');assert(draft.id===30134,'Filtered guest index');click('close')
  libInput('[data-saved="guests"]','Progenitors','input')
  assert(document.querySelector('#saved-guests').textContent.includes('[Chasing Eternal Glory]'),'Saved guests by character')
  click('pick:guests')
  libInput('#query','Fire at My Heels','input')
  assert(document.querySelector('#results [data-act="choose:30028"]').textContent.includes('Kitasan Black'),'Add guest by title')
  libInput('#query','Mihono Bourbon','input')
  assert(document.querySelector('#results [data-act="choose:20009"]').textContent.includes('[Pal-Assisted Training]'),'Add guest by character')
  await shot('guest-search')
  click('close');go('library')
  libSearch('Mihono Bour');assert(listed().length===4,'Name search')
  libFilter('type','Power');libFilter('rarity','SR')
  assert(listed().join()==='20009','Combined search, type, rarity')
  click('lib:details:20009');change('draft.lb',2);change('draft.lv',35);click('cardok')
  assert(entry(20009).lv===35,'Added missing card')
  click('lib:lbdown:20009');assert(entry(20009).lb===1&&entry(20009).lv===30,'SR cap')
  click('lib:lbup:20009');click('lib:lvdown:20009');assert(entry(20009).lv===29,'Reduce level')
  click('lib:lvup:20009');assert(entry(20009).lv===30,'Raise level')
  click('lib:set4:20009');click('lib:max:20009');assert(entry(20009).lv===45,'Max at 4 LB')
  libInput('[data-library="level"][data-id="20009"]',14)
  assert(entry(20009).lv===14,'Direct entry')
  libFilter('lb',3);assert(!listed().length,'Empty filter')
  click('lib:reset')
  libFilter('status','grow');assert(listed().join()==='20009','Can level up')
  click('lib:reset');libFilter('sort','lv');assert(listed()[0]===20009,'Ascending level')
  click('lib:direction');assert(listed().at(-1)===20009,'Descending level')
  click('lib:max:20009');assert(listed().at(-1)!==20009&&document.querySelector('[data-id="20009"]').value==='45','Edited card moves in sorted list')
  libInput('[data-library="level"][data-id="20009"]',14);assert(listed().at(-1)===20009,'Sorted after manual input')
  libFilter('sort','lb');click('lib:set1:20009');click('lib:set0:20009')
  assert(listed().at(-1)===20009&&document.querySelector('[data-id="20009"]').max==='25','Diamond sort and clamp')
  libFilter('lb','0');assert(listed().join()==='20009','0 LB filter')
  click('lib:lbup:20009');assert(!listed().length,'Active filter reacts to inline changes')
  click('lib:scope:missing');assert(listed().length===268,'Missing count')
  click('lib:reset');libSearch('Professor of Curvature');assert(listed().includes(30028),'Search events')
  libSearch('#30028');assert(listed().join()==='30028','Search ID')
  checkpoint()
  click('lib:set2:30028')
  assert(R.deck[0].lv===40&&R.checks[0].deck[0].lv===50,'Active deck changed, checkpoint unchanged')
  assert(JSON.parse(localStorage.getItem('pacewise.v1')).collection.find(x=>x.id===30028).lb===2,'Persisted inline edit')
  click('lib:reset');libFilter('status','deck');assert(listed().length===5,'Active owned supports only')
  click('lib:reset');click('lib:scope:all');click('lib:details:30137');click('cardok')
  click('lib:lvup:30137')
  assert(entry(30137).lv===2&&R.deck[5].lv===50&&state.guests[0].lv===50,'Separate guest levels')
  click('lib:reset')
  click('compact');await wait(500);await shot('library-compact')
  assert(document.documentElement.scrollWidth<=innerWidth,'Compact library overflow')
  click('compact');await wait(500)
  click('import');assert(scan.mode==='Cards'&&scan.rows===4&&scan.cols===5,'Library scan defaults')
  M.close()
  state=original;setRun(state.run);save()
  go('skills');click('race');change('draft.rotation','1');change('draft.is_basis_distance','0');click('setrace')
  assert(E.fit(E.skills[200012],R)==='yes'&&E.fit(E.skills[200132],R)==='no','Race conditions')
  go('deck');click('hold:5');click('hold:1');click('suggest')
  assert(options.length&&options.every(p=>p.deck[5].id===30137&&p.deck[1].id===30101),'Keep slots')
  document.querySelector('#proposals').scrollIntoView({block:'start'});await shot('suggestions')
  click('hold:5');click('hold:1');click('maxguests');click('suggest');assert(options.length&&allGuests,'Guest search')
  click('swap');assert(M.open,'Swap details');click('close');click('savedguests')
  go('desk');document.querySelector('#ask input').value='Should I buy Mile Straightaways?'
  document.querySelector('#ask').requestSubmit()
  assert(document.querySelector('.advice h3').textContent.includes('Mile Straightaways'),'Named skill prompt')
  click('ask:')
  go('desk');change('actual.0',900);click('save');change('actual.0',999)
  go('history');click('restore:0');click('restoreok:0');assert(R.actual[0]===900,'Checkpoint')
  click('frag:Red');assert(R.frags.length===5,'tree')
  click('train');change('draft.gain.0',34);click('addtrain');assert(R.training.length===1,'train')
  click('date');document.querySelector('#turn').value=42;click('setdate');assert(!R.training.length&&R.turn===42,'turn')
  click('plan');change('draft.distance','Medium');click('applyplan');assert(R.distance==='Medium'&&R.target[1]===850,'plan')
  go('deck');click('suggest');assert(options.length,'suggest');click('apply:0')
  click('pick:collection');document.querySelector('#query').value='20046';search();click('choose:20046');change('draft.lb',3);change('draft.lv',40);click('cardok')
  assert(state.collection.some(c=>c.id===20046&&c.lv===40),'collection')
  go('skills');click('pick:shop');document.querySelector('#query').value='201042';search();click('choose:201042');M.close()
  click('buy:0');assert(R.points===260&&R.learned.includes(201032),'SP purchase')
  go('legacies');change('sparks.0.b',2);assert(R.sparks[0].b===2,'spark change')
  click('new');change('draft.uma',100101);click('start')
  assert(!R.sample&&R.uma===100101&&!state.collection.length,'Create real run')
  const cardCanvas=fixture(684,118,[])
  const expected=[30028,30101,30005,30134,30010,30137]
  for(const [n,id] of expected.entries()){
   const img=new Image();img.src='cards/'+id+'.png';await img.decode()
   cardCanvas.getContext('2d').drawImage(img,114*n+5,5,104,104)
  }
  await feed(cardCanvas,'Cards')
  assert(document.querySelector('[data-key="scan.items.0.lv"]').value===''&&scan.items[0].lb===-1,'Unread level and LB must remain unknown')
  assert(scan.items.map(x=>x.id).join()==expected.join(),'Icon matches '+JSON.stringify(scan.items))
  click('scanmax')
  assert(scan.items.every(x=>x.lv===50&&x.lb===4),'Fill max levels')
  await shot('scan')
  click('scanapply');assert(R.deck[3]?.id===30134&&state.guests.length===1,'Apply cards')
  const gridImage=new Image();gridImage.src='fixtures/deck.png';await gridImage.decode()
  const crop=Scan.cut(gridImage,[27,6,87,676])
  startScan('Career')
  await readImage(await new Promise(r=>crop.toBlob(r)))
  const modeSelect=document.querySelector('#scanmode')
  modeSelect.value='Cards';modeSelect.dispatchEvent(new Event('change',{bubbles:true}))
  change('scan.cols',1);change('scan.rows',4)
  await recognize()
  assert(scan.dest==='Collection'&&scan.items.map(x=>x.id).join()==='30084,30078,20031,20009','Review portrait grid')
  assert(scan.items.map(x=>x.lv).join()==='50,50,45,45','Review grid levels')
  M.close();await wait(70)
  const stats=fixture(900,130,[[20,41,'Speed'],[160,41,'Stamina'],[320,41,'Power'],[470,41,'Guts'],[605,41,'Wit'],[735,41,'Skill Pts'],[20,96,'805'],[165,96,'443'],[320,96,'680'],[470,96,'390'],[600,96,'508'],[740,96,'215']])
  await feed(stats,'Career')
  assert(!scan.detected.includes('energy')&&scan.values.energy===100,'Preserve unread energy')
  change('scan.values.energy',62)
  assert(scan.values[0]===805&&scan.values[5]===215&&(!scan.values[1]||scan.values[1]===443),'Stat OCR '+scan.raw+' '+JSON.stringify(scan.values))
  click('scanapply')
  assert(R.points===215&&R.actual[3]===390&&R.energy===62,'Save OCR stats')
  const spark=fixture(480,140,[[20,48,'Stamina'],[20,113,'Mile']]),ctx=spark.getContext('2d')
  ctx.fillStyle='#ffcf27';ctx.font='32px Segoe UI Symbol'
  for(let j=0;j<5;j++)ctx.fillText('★',255+j%3*42,j<3?48:113)
  await feed(spark,'Sparks')
  assert(scan.sp.blue==='Stamina'&&scan.sp.pink==='Mile'&&scan.sp.b===3&&scan.sp.p===2,'Spark OCR '+scan.raw+' '+JSON.stringify(scan.sp))
  click('scanapply')
  const skills=fixture(650,150,[[20,48,'Mile Straightaways'],[560,48,'60'],[20,114,'Tail Held High'],[550,114,'100']])
  await feed(skills,'Skills')
  click('scanedit:0');change('scan.items.0.id',201611);click('scanapply')
  assert(M.open&&document.querySelector('#warning').textContent.includes('Repeated'),'Prevent duplicate skill')
  click('scanedit:0');change('scan.items.0.id',201032)
  assert(scan.items.length===2&&scan.items[0].id===201032&&scan.items[0].cost===60&&scan.items[1].id===201611,'Skill OCR '+scan.raw+' '+JSON.stringify(scan.items))
  click('scanapply')
  for(const [file,expectedStats] of [['stats.png','1152,842,986,413,452'],['stats2.jpg','843,1004,487,348,541']]){
   const image=new Image();image.src='fixtures/'+file
   await image.decode()
   const canvas=Scan.cut(image,[0,0,image.width,image.height])
   await feed(canvas,'Career')
   const values=[0,1,2,3,4].map(k=>scan.values[k]).join()
   assert(values===expectedStats,file+' '+values+' '+scan.raw)
   M.close();await wait(80)
  }
  for(const [file,crops] of [['hello.png',[[0,0,70,94]]],['deck.png',[[27,34,87,115],[27,204,87,115],[27,374,87,115],[27,544,87,115]]]]){
   const img=new Image();img.src='fixtures/'+file
   await img.decode()
   const values=[]
   for(const box of crops){
    const row=Scan.cut(img,box,2500,true)
    const raw=await Scan.read(row)
    const x=(await Scan.cards(row,1,1,raw))[0]
    values.push([x.id,x.guess,x.lv,x.lb,raw.map(l=>l.text).join(' ')])
   }
   if(file==='hello.png')assert(values[0][0]===30052&&values[0][3]===2&&values[0][2]===40,'Light Hello: '+JSON.stringify(values))
   else assert(values.map(x=>x[0]).join()==='30084,30078,20031,20009'&&values.map(x=>x[2]).join()==='50,50,45,45'&&values.every(x=>x[3]===4),'Portrait samples: '+JSON.stringify(values))
  }
  for(const [file,mode] of [['career-home','Career'],['sparks','Sparks'],['skill-shop','Skills']]){
   const img=new Image();img.src='fixtures/'+file+'.webp';await img.decode()
   await feed(Scan.cut(img,[0,0,img.width,img.height]),mode)
   if(mode==='Sparks'){
    assert(scan.family.map(x=>x.blue+':'+x.b+'-'+x.pink+':'+x.p).join()==='Speed:3-Turf:2,Stamina:3-Turf:2,Speed:3-Medium:2','Sparks: '+JSON.stringify(scan.family))
    await shot('pedigree')
   }
   if(mode==='Skills')assert(scan.items.map(x=>x.id+' '+x.cost).join()==='200602 180,200702 160,201562 99','Skill prices: '+JSON.stringify(scan.items))
   click('scanapply')
   if(mode==='Career')assert(R.actual.join()==='116,91,115,80,88'&&R.points===120,'Career stats')
   if(mode==='Sparks')assert(E.sparks(R).bonus.Speed===42&&E.sparks(R).bonus.Stamina===21,'Applied Veteran stars')
   if(mode==='Skills')assert(R.shop.find(x=>x.id===201562).cost===99,'Applied discount')
   await wait(90)
  }
  assert(validBackup({version:1,state}),'Backup after import')
  go('legacies')
  click('keep:0')
  document.querySelector('#familyname').value='Veteran set A'
  click('keepok')
  assert(state.families.length===1,'Legacy library')
  click('save')
  const before=localStorage.getItem('pacewise.v1')
  click('new');change('draft.distance','Long');click('start')
  assert(state.archive.length===1&&state.collection.length===5&&R.distance==='Long','Archive')
  go('legacies');click('recall:3');click('loadset:0')
  assert(R.sparks[3].blue==='Speed'&&R.sparks[4].blue==='Stamina','Reuse legacy')
  click('advance')
  assert(R.turn===2&&R.checks[0].turn===1,'Next turn')
  go('history');click('resume:0')
  assert(R.actual[0]===116&&R.checks.length===1,'Resume')
  go('settings')
  await loadBackup(new Blob(['{"version":1}']))
  assert(!M.open&&R.actual[0]===116,'Reject invalid import')
  await loadBackup(new Blob([JSON.stringify({version:1,state:JSON.parse(before)})]))
  click('loadok')
  assert(state.archive.length===0&&state.families[0].name==='Veteran set A'&&E.sparks(R).bonus.Speed===42,'Restore saved state')
  assert(JSON.parse(localStorage.getItem('pacewise.v1')).run.checks.length===1,'Persistent storage')
  for(let i=0;i<5;i++){
   R.turn+=5
   R.actual=R.actual.map((n,j)=>n+(6-j)*10+(i%2)*j*7)
   click('save')
  }
  go('history')
  assert(document.querySelectorAll('.chart polyline').length===5,'History chart')
  await shot('history-full')
  click('repeat');click('start')
  assert(R.uma===100101&&R.deck[3].id===30134&&R.sparks[1].blue==='Stamina'&&!R.actual.some(Boolean)&&!R.shop.length&&R.turn===1&&state.archive.length===1,'Repeat setup')
  assert(!errors.length,errors.join(','))
  localStorage.removeItem('pacewise.v1')
  window.testState='pass'
 }catch(e){window.testState='FAIL '+e.message+' '+e.stack+' '+errors.join(',')}
})()


