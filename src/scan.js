'use strict'
// Pixel work stays in the renderer. Only the selected crop goes to Windows OCR.
const Scan=(()=>{
const pending=new Map()
let seq=0,templates
window.chrome?.webview?.addEventListener('message',e=>{
 const m=e.data.match(/^ocr:(\d+):([\s\S]*)$/)
 if(!m)return
 const cb=pending.get(+m[1])
 if(cb){pending.delete(+m[1]);cb(JSON.parse(m[2]))}
})
function canvas(w,h){
 const c=document.createElement('canvas')
 c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h))
 return c
}
function cut(img,b,long=2400,enhance=false){
 const [x,y,w,h]=b,k=Math.min(long/Math.max(w,h),enhance?2.4:1)
 const c=canvas(w*k,h*k),ctx=c.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)
 ctx.drawImage(img,x,y,w,h,0,0,c.width,c.height)
 return c
}
function read(c){
 if(!window.chrome?.webview)return Promise.resolve({error:'Use the Windows app for OCR.'})
 return new Promise(resolve=>{
  const id=++seq,timer=setTimeout(()=>{pending.delete(id);resolve({error:'Windows OCR timed out. Try a smaller crop.'})},15000)
  pending.set(id,result=>{clearTimeout(timer);resolve(result)})
  window.chrome.webview.postMessage('ocr:'+id+':'+c.toDataURL('image/png').split(',')[1])
 })
}
const words=lines=>lines.flatMap(l=>l.words).sort((a,b)=>a.y-b.y||a.x-b.x)
function rows(lines){
 const list=[]
 for(const w of words(lines)){
  const y=w.y+w.h/2
  let row=list.find(a=>Math.abs(a.y-y)<.58*Math.max(w.h,a.h))
  if(!row){row={y,h:w.h,words:[]};list.push(row)}
  row.words.push(w)
 }
 for(const row of list){
  row.words.sort((a,b)=>a.x-b.x)
  row.text=row.words.map(w=>w.text).join(' ')
 }
 return list.sort((a,b)=>a.y-b.y)
}
const number=t=>/^[a-z+]?\d[\d,]{0,5}$/i.test(t)?parseInt(t.replace(/\D/g,''),10):NaN
function career(lines){
 const out={}, parsed=rows(lines),kinds=[...Engine.stats,'Skill Pts']
 for(let k=0;k<6;k++){
  const re=new RegExp('\\b'+(k===5?'skill (?:pts|points)':kinds[k])+'\\.?\\s*[:+]?\\s*([0-9,]+)','i')
  for(const l of lines){
   const m=l.text.match(re)
   if(m){out[k]=number(m[1]);break}
  }
 }
 // Never shift later values to the left when a single cell fails OCR.
 const headings=parsed.map(r=>({...r,labels:r.words.map(w=>({...w,index:['speed','stamina','power','guts','wit','skill'].indexOf(Engine.clean(w.text))})).filter(w=>w.index>=0)}))
 const header=headings.find(r=>r.labels.length>=3)
 const candidates=parsed.map(r=>({...r,digits:r.words.filter(w=>number(w.text)>=0&&number(w.text)<10000)}))
 if(header){
  const strip=candidates.find(a=>a.y>header.y&&a.y<header.y+header.h*5&&a.digits.length>=2)
  const first=header.labels[0],last=header.labels.at(-1)
  const mid=w=>w.x+w.w/2
  const width=(mid(last)-mid(first))/(last.index-first.index)
  if(strip&&width>0){
   const seen=new Set()
   for(const w of strip.digits){
    const i=Math.round((mid(w)-mid(first))/width)+first.index
    if(i<0||i>5)continue
    if(seen.has(i))delete out[i]
    else out[i]=number(w.text)
    seen.add(i)
   }
  }
 }else{
  const strip=candidates.find(a=>a.digits.length===6)
  if(strip)strip.digits.forEach((w,i)=>out[i]=number(w.text))
 }
 const text=lines.map(x=>x.text).join(' ')
 const en=text.match(/energy\s*[: ]*\s*(\d{1,3})\s*%/i)
 if(en)out.energy=Math.min(100,+en[1])
 const mood=text.match(/\b(Great|Normal|Awful|Good|Bad)\b/i)
 if(mood)out.mood=mood[1][0].toUpperCase()+mood[1].slice(1).toLowerCase()
 const date=text.match(/(Junior|Classic|Senior)\s*(?:Year)?\W*(Early|Late)\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i)
 if(date)out.turn=1+24*['junior','classic','senior'].indexOf(date[1].toLowerCase())+2*'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(date[3].toLowerCase())+Number(/late/i.test(date[2]))
 return out
}
function editDist(a,b){
 let prev=Array.from({length:b.length+1},(_,n)=>n)
 for(let i=0;i<a.length;i++){
  let next=[i+1]
  for(let j=0;j<b.length;j++)next.push(Math.min(next[j]+1,prev[j+1]+1,prev[j]+Number(a[i]!==b[j])))
  prev=next
 }
 return prev[b.length]
}
function findName(text,list){
 const q=Engine.clean(text)
 if(q.length<3)return
 let best,bestErr=.21
 for(const entry of list){
  const name=Engine.clean(entry.name)
  if(Math.abs(name.length-q.length)>Math.max(name.length,q.length)*bestErr)continue
  let err=name===q?0:editDist(q,name)/Math.max(q.length,name.length)
  if(err>0&&q.length<5)continue
  if(/[◎○]/.test(text)&&/[◎○]/.test(entry.name)&&!text.includes(entry.name.at(-1)))err+=.2
  if(err<bestErr){bestErr=err;best=entry}
 }
 return best&&{...best,uncertain:bestErr>0||(/[◎○]/.test(best.name)&&!/[◎○]/.test(text))}
}
function skillRows(lines){
 const found=[]
 const list=DB.skills.filter(s=>s.cost>0&&s.rank>0).sort((a,b)=>a.rank-b.rank)
 for(const r of rows(lines)){
  const price=r.words.filter(w=>/^\d{1,4}$/.test(w.text)&&+w.text>=10).at(-1)
  for(const raw of [r.text,...lines.filter(l=>Math.abs((l.words[0]?.y||0)-r.y)<r.h).map(l=>l.text)]){
   const text=raw.replace(/\b(hint|lv|level|cost|skill pts)\b.*/i,'').replace(/[\d ,]+(?:SP|pts)?\s*$/i,'').trim()
   const match=findName(text,list)
   if(match&&!found.some(x=>x.id===match.id)){
    found.push({rowY:r.y,id:match.id,cost:price?+price.text:match.cost,estimated:!price,uncertain:match.uncertain})
    break
   }
  }
 }
 return found.slice(0,30)
}
// Connected golden components in the same row as a spark. Unfilled stars are left out.
function stars(c,row,xStart){
 if(!c)return 0
 const x=Math.min(c.width-1,Math.floor(xStart)),y=Math.max(0,Math.floor(row.y-row.h)),w=c.width-x,h=Math.min(c.height-y,Math.ceil(row.h*2))
 if(w<1||h<1)return 0
 const data=c.getContext('2d').getImageData(x,y,w,h).data
 const mask=new Uint8Array(w*h)
 for(let i=0;i<w*h;i++){
  let r=data[4*i],g=data[4*i+1],b=data[4*i+2]
  if(r>185&&g>116&&g>=b+45&&r>b+75&&g<=r+10)mask[i]=1
 }
 let count=0
 for(let i=0;i<mask.length;i++)if(mask[i]){
  let l=w,t=h,r=0,b=0,pixels=0
  const todo=[i];mask[i]=0
  while(todo.length){
   const j=todo.pop(),xx=j%w,yy=Math.floor(j/w)
   pixels++;l=Math.min(l,xx);r=Math.max(r,xx);t=Math.min(t,yy);b=Math.max(b,yy)
   for(let k of [j-1,j+1,j-w,j+w])if(mask[k]){mask[k]=0;todo.push(k)}
  }
  if(r-l>.37*row.h&&b-t>.35*row.h&&r-l<row.h*2&&Math.abs(b-t-r+l)<row.h*.55&&pixels>row.h*row.h*.06)count++
 }
 return count<=3?count:0
}
function spark(lines,c){
 const out={other:[]},names=[...Engine.stats,'Turf','Dirt',...Engine.distances,...Engine.styles]
 for(const row of rows(lines)){
  const v=row.text.replace(/[★☆*✦✧⭐]+/gu,'').replace(/\b[123]\b/g,'').trim()
  const match=names.find(n=>Engine.clean(v)===Engine.clean(n)||Engine.clean(v).startsWith(Engine.clean(n))&&Engine.clean(v).length<=Engine.clean(n).length+2)
  const n=row.text.match(/[★⭐*]/gu)?.length||+(row.text.match(/\b([123])\b/)?.[1]||0)||stars(c,row,row.words[0].x+row.words[0].w)
  if(match){
   const k=Engine.stats.includes(match)?'blue':'pink'
   if(!out[k]){out[k]=match;out[k==='blue'?'b':'p']=n<=3?n:0}
  }else{
   const s=findName(v,DB.skills)
   if(s)out.other.push(s.name+(n?' '+Math.min(3,n)+'★':''))
  }
 }
 out.other=[...new Set(out.other)].join(', ')
 return out
}
function pixels(img){
 const c=canvas(img.width,img.height),ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(img,0,0)
 return {data:ctx.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height}
}
// Compare a coarse grid of colors inside each square icon. Avoid overlays at its corners and bottom.
const cells=[]
for(let y=1;y<=7;y++)for(let x=1;x<=8;x++)if(y>3||x>3)cells.push([(x+.5)/10,(y+.5)/10])
function features(img,x,y,size){
 const f=new Float32Array(cells.length*3)
 let i=0
 for(const [xx,yy] of cells){
  const px=Math.floor(x+size*xx),py=Math.floor(y+size*yy),d=Math.max(1,Math.floor(size/48))
  for(let a=0;a<3;a++){
   let sum=0
   for(let dx=-d;dx<=d;dx+=d)for(let dy=-d;dy<=d;dy+=d)sum+=img.data[4*((py+dy)*img.w+px+dx)+a]||0
   f[i++]=sum/9
  }
 }
 return f
}
async function loadRefs(){
 if(!templates)templates=Promise.all(DB.cards.map(async card=>{
  const img=new Image();img.src='cards/'+card.id+'.png';await img.decode()
  return {id:card.id,f:features(pixels(img),0,0,img.width)}
 }))
 return templates
}
// Full cards use a different illustration from the square deck icons.
// Compare low-resolution color signatures at a few likely crop margins.
const portraitRefs=Object.entries(Portraits).map(([id,b64])=>({id:+id,f:Uint8Array.from(atob(b64),s=>s.charCodeAt(0))}))
function portraitFeatures(img,x,y,w,h){
 const f=new Float32Array(192)
 let n=0
 for(let j=2;j<10;j++)for(let i=1;i<9;i++){
  for(let v=0;v<5;v++)for(let u=0;u<5;u++){
   const xx=Math.floor(x+(i+.1+u/5)*w/10),yy=Math.floor(y+(j+.1+v/5)*h/12)
   const p=4*(yy*img.w+xx)
   for(let k=0;k<3;k++)f[n+k]+=img.data[p+k]/25
  }
  n+=3
 }
 return f
}
// Locate the "Lvl" baseline independently of artwork and uneven grid gutters.
// The two tall stems and the foot of the L give a position and a scale.
function footerBox(img,x,y,cw,ch){
 const {data,w:stride}=img,size=Math.min(cw,ch*.75)
 const step=Math.max(1,Math.floor(size/150))
 const ink=(p,q)=>{
  const k=4*(Math.round(q)*stride+Math.round(p))
  const r=data[k],g=data[k+1],b=data[k+2]
  return r>g+27&&g>b+9&&g<177&&r>88&&r<230
 }
 let best=0,box
 for(let cy=Math.floor(y+ch*.69);cy<y+ch-.03*size;cy+=step){
  for(let cx=Math.floor(x+cw*.39);cx<x+cw*.69;cx+=step){
   if(!ink(cx,cy))continue
   for(let n=75;n<=104;n++){
    const w=size*n/100,left=cx-w*.547,top=cy-w*1.21
    if(left<x-.055*size||left+w>x+cw+.055*size||top<y-.06*size||cy+w*.12>y+ch+.06*size)continue
    const at=(u,v)=>ink(cx+w*u,cy+w*v)
    if(!at(.156,0))continue
    let score=0
    for(const dy of [-.043,-.024,0,.022,.042]){
     for(const dx of [0,.156]){
      score+=at(dx,dy)?2:-2
      score-=Number(at(dx-.021,dy))+Number(at(dx+.021,dy))
     }
    }
    if(score<9)continue
    for(const [dx,dy] of [[.022,.044],[.041,.044],[.082,0],[.12,0],[.1,.041]])score+=at(dx,dy)?1:-1
    for(const dx of [0,.156])for(const dy of [-.074,.074])if(at(dx,dy))score-=2
    // Reward positions centered on all four diamond interiors, including empty ones.
    for(let slot=0;slot<4;slot++){
     for(const dx of [-.017,0,.017]){
      const k=4*(cy*stride+Math.round(cx+w*(slot*.12-.45+dx)))
      if(diamondColor(data,k))score+=1
     }
    }
    if(score>best){best=score;box=[left,top,w,w/.75]}
   }
  }
 }
 return best>=22?box:null
}
function diamondColor(data,k){
 const r=data[k],g=data[k+1],b=data[k+2]
 if(b>155&&g>123&&b>r+65&&g>r+55)return 1
 if(Math.max(r,g,b)-Math.min(r,g,b)<27&&r>=105&&r<=203)return -1
 return 0
}
function diamonds(img,rect){
 if(!rect)return -1
 const [x,y,w,h]=rect
 let count=0
 for(let slot=0;slot<4;slot++){
  let cyan=0,gray=0,all=0
  for(let j=-4;j<=4;j++)for(let i=-3;i<=3;i++){
   const px=Math.round(x+w*(.097+.12*slot+i*.007)),py=Math.round(y+h*(.903+j*.005))
   const color=diamondColor(img.data,(py*img.w+px)*4)
   if(color===1)cyan++
   if(color===-1)gray++
   all++
  }
  // Filled diamonds must be consecutive. Ambiguous or missing slots
  // must stay unknown rather than being interpreted as zero limit breaks.
  if(cyan>all*.53&&gray<all*.15){
   if(count!==slot)return -1
   count++
  }else if(gray<all*.52||cyan>all*.15)return -1
 }
 return count
}
function portrait(img,x,y,cw,ch){
 const size=Math.min(cw,ch*.75),scores=new Map()
 for(const scale of [1,.96,.91,.85,.79,.72]){
  const w=size*scale,h=w/.75
  for(const dx of [0,.5,1])for(const dy of [0,.5,1]){
   const rect=[x+(cw-w)*dx,y+(ch-h)*dy,w,h]
   const f=portraitFeatures(img,...rect)
   for(const ref of portraitRefs){
    let d=0
    for(let i=0;i<192;i++)d+=Math.abs(f[i]-ref.f[i])
    if(!scores.has(ref.id)||d<scores.get(ref.id).d)scores.set(ref.id,{id:ref.id,rect,d})
   }
  }
 }
 const [best,next]=[...scores.values()].sort((a,b)=>a.d-b.d)
 const reliable=best.d/192<31&&best.d<next.d*.90
 return {id:reliable?best.id:0,guess:best.id,rect:best.rect,uncertain:!reliable}
}
async function readLevels(img,boxes,retry=false){
 // Isolate the brown level digits in small white cells for a second OCR pass.
 const cols=Math.min(5,boxes.length),out=canvas(cols*220,Math.ceil(boxes.length/cols)*90)
 const t=out.getContext('2d')
 t.fillStyle='white';t.fillRect(0,0,out.width,out.height)
 for(const [i,b] of boxes.entries()){
  const [x,y,w,h]=b
  t.drawImage(img,x+w*.745,y+h*.86,w*.225,h*.123,i%cols*220+52,Math.floor(i/cols)*90+15,98,62)
 }
 const pixels=t.getImageData(0,0,out.width,out.height)
 for(let k=0;k<pixels.data.length;k+=4){
  const [r,g,b]=[pixels.data[k],pixels.data[k+1],pixels.data[k+2]]
  const on=retry?r>g+17&&r>b+27&&g<184&&r<230:r>g+24&&r>b+36&&g<158&&r<215
  pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=on?20:255
 }
 t.putImageData(pixels,0,0)
 const levels={}
 for(let pass=0;pass<2;pass++){
  if(!pass){
   t.fillStyle='#111';t.font='bold 34px Segoe UI'
   boxes.forEach((b,i)=>t.fillText('Lv',i%cols*220+3,Math.floor(i/cols)*90+58))
  }else t.putImageData(pixels,0,0)
  const lines=await read(out)
  if(!Array.isArray(lines))break
  // One number can be returned as two words ("3", "0"). Group by cell
  // before parsing so a final zero cannot be lost or joined to a neighbor.
  const tokens=words(lines)
  for(let i=0;i<boxes.length;i++){
   if(levels[i]!=null)continue
   const left=i%cols*220,top=Math.floor(i/cols)*90
   const value=tokens.filter(v=>{
    const x=v.x+v.w/2-left,y=v.y+v.h/2-top
    return x>=0&&x<220&&y>=0&&y<90
   }).sort((a,b)=>a.x-b.x).map(v=>v.text).join('').replace(/\s/g,'').replace(/^lv\.?/i,'')
   if(!/^[1-9]\d?$/.test(value)||+value>50)continue
   if(value.length===1){
    // If both digit positions contain ink, don't trust a partial read.
    let ink=0
    for(let y=20;y<70;y++)for(let x=56;x<100;x++)if(pixels.data[((top+y)*out.width+left+x)*4]<100)ink++
    if(ink>120)continue
   }
   levels[i]=+value
  }
  if(Object.keys(levels).length===boxes.length)break
 }
 return levels
}
// A tight crop often has no outer padding but a large gutter between rows.
// Split only when every expected run of artwork has a plausible extent.
function grid(img,cols,nrows){
 const xs=new Uint32Array(img.w),ys=new Uint32Array(img.h)
 for(let y=0,i=0;y<img.h;y++)for(let x=0;x<img.w;x++,i+=4){
  const r=img.data[i],g=img.data[i+1],b=img.data[i+2]
  if(Math.min(r,g,b)<193||Math.max(r,g,b)-Math.min(r,g,b)>39){xs[x]++;ys[y]++}
 }
 function spans(axis,n,other){
  const step=axis.length/n,parts=[]
  for(let i=0;i<axis.length;i++){
   if(axis[i]<other*.16)continue
   if(!parts.length||i-parts.at(-1)[1]>step*.035)parts.push([i,i+1])
   else parts.at(-1)[1]=i+1
  }
  const candidates=parts.filter(([lo,hi])=>hi-lo>step*.42)
  if(candidates.length===n&&candidates.every(([lo,hi],i)=>hi-lo>step*.54&&Math.abs((lo+hi)/2-(i+.5)*step)<step*.33))return candidates
  return Array.from({length:n},(_,i)=>[step*i,step*(i+1)])
 }
 return {xs:spans(xs,cols,img.h),ys:spans(ys,nrows,img.w)}
}
async function cards(c,cols,nrows,lines,layout="Auto"){
 const img=pixels(c),found=[],{xs,ys}=grid(img,cols,nrows)
 const lvWords=words(lines),full=layout==="Portrait"||(layout==="Auto"&&(ys[0][1]-ys[0][0])/(xs[0][1]-xs[0][0])>1.15),boxes=[]
 if(Math.min(c.width/cols,c.height/nrows)<24)throw Error('The grid is too small. Crop to fewer icons.')
 const refs=full?[]:await loadRefs()
 for(let row=0;row<nrows;row++)for(let col=0;col<cols;col++){
  const x=xs[col][0],y=ys[row][0],cw=xs[col][1]-x,ch=ys[row][1]-y,size=Math.min(cw,ch)
  if(full){
   const entry=portrait(img,x,y,cw,ch)
   const footer=footerBox(img,x,y,cw,ch)
   entry.lb=diamonds(img,footer)
   const box=footer||[x+(cw-size)/2,y+(ch-size/.75)/2,size,size/.75]
   const [bx,by,bw,bh]=box
   entry.strip=cut(c,[bx,by+bh*.83,bw,bh*.17],310,true).toDataURL()
   entry.aligned=!!footer
   boxes.push(box)
   const label=lvWords.filter(w=>w.x+w.w/2>=x+cw*.52&&w.x+w.w/2<x+cw&&w.y+w.h/2>=y+ch*.73&&w.y+w.h/2<y+ch).sort((a,b)=>a.x-b.x).map(w=>w.text).join('')
   found.push({...entry,lv:Number(label.match(/(?:Lv[lI]?\.?|^)([1-4]\d|50)$/i)?.[1]||0),cell:row*cols+col})
   continue
  }
  let best=Infinity,next=Infinity,id
  const matches={}
  for(const k of [1,.94,.88,.81,.73])for(const dx of [0,.5,1])for(const dy of [0,.25,.5,.75,1]){
   const s=size*k,f=features(img,x+(cw-s)*dx,y+(ch-s)*dy,s)
   for(const ref of refs){
    let d=0,limit=matches[ref.id]??Infinity
    for(let i=0;i<f.length;i++){d+=Math.abs(f[i]-ref.f[i]);if(d>=limit)break}
    if(d<limit)matches[ref.id]=d
   }
  }
  for(const [key,d] of Object.entries(matches)){
   if(d<best){next=best;best=d;id=+key}else if(d<next)next=d
  }
  const local=lvWords.filter(w=>w.x+w.w/2>=x&&w.x+w.w/2<x+cw&&w.y+w.h/2>=y&&w.y+w.h/2<y+ch).map(w=>w.text).join(' ')
  const lv=Number(local.match(/(?:Lv[lI1]?\.?\s*|^|\s)([1-4]?\d|50)\b/i)?.[1]||0)
  const reliable=best/cells.length/3<33&&best<next*.92
  found.push({id:reliable?id:0,guess:id,lv:lv<=50?lv:0,lb:-1,uncertain:!reliable,cell:row*cols+col})
  if(cols*nrows>6)await new Promise(resolve=>setTimeout(resolve,0))
 }
 if(full){
  const levels=await readLevels(c,boxes)
  found.forEach((x,i)=>{x.lv=levels[i]||x.lv})
  // Retry faint digits with a lighter threshold. Fall back to artwork bounds
  // only when the label itself could not be localized.
  const missed=found.filter(x=>!x.lv)
  if(missed.length){
   const cells=missed.map(x=>x.aligned?boxes[x.cell]:x.rect)
   const extra=await readLevels(c,cells,true)
   missed.forEach((x,i)=>x.lv=extra[i]||0)
  }
 }
 return found
}
return {read,cut,rows,career,skillRows,spark,cards,canvas}
})()

// Read the Global inspiration screen as paired colored bars. Positions, not the
// Veteran's name, distinguish two copies of the same character.
function detectPedigree(c,lines){
 const {width:w,height:h}=c,data=c.getContext('2d').getImageData(0,0,w,h).data
 const ranges=[]
 for(let y=0;y<h;y++){
  let cyan=0,pink=0
  for(let i=4*y*w;i<4*(y+1)*w;i+=4){
   const r=data[i],g=data[i+1],b=data[i+2]
   if(b>185&&g>130&&g>r+34&&b>g+16)cyan++
   if(r>220&&r>g+40&&b>g+14&&r>b+6)pink++
  }
  if(cyan>w*.115&&pink>w*.12){
   if(!ranges.length||ranges.at(-1).end<y-3)ranges.push({start:y,end:y})
   else ranges.at(-1).end=y
  }
 }
 const bands=ranges.filter(r=>r.end-r.start>w*.032&&r.end-r.start<w*.15)
 if(!bands.length)return []
 const readWords=Scan.rows(lines).flatMap(r=>r.words)
 const list=[]
 for(const [i,band] of bands.entries()){
  const left=[],right=[]
  for(let x=0;x<w;x++){
   let cyan=0,pink=0
   for(let y=band.start;y<=band.end;y++){
    const k=(y*w+x)*4,r=data[k],g=data[k+1],b=data[k+2]
    if(b>185&&g>130&&g>r+34&&b>g+16)cyan++
    if(r>220&&r>g+40&&b>g+14&&r>b+6)pink++
   }
   if(cyan>(band.end-band.start)*.45)left.push(x)
   if(pink>(band.end-band.start)*.45)right.push(x)
  }
  function box(a){
   let groups=[]
   for(const x of a){
    if(!groups.length||x-groups.at(-1).at(-1)>w*.042)groups.push([])
    groups.at(-1).push(x)
   }
   const top=groups.sort((a,b)=>b.length-a.length)[0]||[]
   return [top[0],top.at(-1)-top[0]]
  }
  const l=box(left),r=box(right)
  if(!(l[1]>w*.12&&r[1]>w*.12&&l[0]<r[0]))continue
  const y0=(band.start+band.end)/2
  function readCell([x,width],y){
   const label=readWords.filter(v=>{
    const mid=v.x+v.w/2
    return mid>x+.105*width&&mid<x+width&&Math.abs(v.y+v.h/2-y)<width*.069
   }).map(v=>v.text).join(' ').replace(/^[oO0]\s+/,'').trim()
   let count=0
   for(let j=-1;j<=1;j++){
    const xx=x+width*(.5+j*.086),yy=y+width*.096
    let gold=0,total=0
    for(let dx=-8;dx<=8;dx++)for(let dy=-8;dy<=8;dy++){
     const px=Math.round(xx+dx*width*.003),py=Math.round(yy+dy*width*.003)
     if(px<0||px>=w||py<0||py>=h)continue
     const k=4*(px+py*w),red=data[k],green=data[k+1],blue=data[k+2]
     if(red>185&&green>120&&green>blue+50&&red>blue+90&&red>green-10)gold++
     total++
    }
    if(total&&gold/total>.23)count++
   }
   return {label,count}
  }
  const blue=readCell(l,y0),pink=readCell(r,y0)
  const match=(choices,v)=>choices.find(k=>Engine.clean(k)===Engine.clean(v))
  const other=[]
  for(let y=y0+l[1]*.22;y<(bands[i+1]?.start??h)-l[1]*.04;y+=l[1]*.22){
   for(const b of [l,r]){
    const cell=readCell(b,y)
    if(cell.count&&cell.label)other.push(cell.label+' '+cell.count+'★')
   }
  }
  list.push({blue:match(Engine.stats,blue.label),pink:match(['Turf','Dirt',...Engine.styles,...Engine.distances],pink.label),b:blue.count,p:pink.count,other:other.join(', ')})
 }
 return list
}
// Price labels in the in-career shop sit to the right of the description,
// below the title. Isolate the dark digits before asking Windows to read them.
async function shopPrices(c,items){
 const pending=items.filter(s=>s.estimated&&s.rowY!==undefined)
 if(!pending.length)return
 const pass=Scan.canvas(680,pending.length*100),ctx=pass.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,pass.width,pass.height)
 const w=c.width
 for(const [i,s] of pending.entries()){
  ctx.drawImage(c,w*.79,s.rowY+w*.035,w*.111,w*.071,110,i*100+13,115,74)
  ctx.drawImage(c,w*.785,s.rowY+w*.035,w*.116,w*.071,464,i*100+8,145,84)
 }
 const px=ctx.getImageData(0,0,pass.width,pass.height)
 for(let k=0;k<px.data.length;k+=4){
  const r=px.data[k],g=px.data[k+1],b=px.data[k+2]
  const ink=k/4%pass.width<340?r>g+19&&r>b+32&&g<120&&r<188:r>g+16&&r>b+25&&g<127&&r<193
  px.data[k]=px.data[k+1]=px.data[k+2]=ink?15:255
 }
 ctx.putImageData(px,0,0)
 ctx.fillStyle='#111';ctx.font='bold 38px Segoe UI'
 pending.forEach((s,i)=>{ctx.fillText('Cost',14,i*100+65);ctx.fillText('SP',372,i*100+65)})
 const raw=await Scan.read(pass)
 if(!Array.isArray(raw))return
 const words=raw.flatMap(l=>l.words)
 for(const [i,item] of pending.entries()){
  // OCR sometimes drops a narrow leading 1. Count distinct ink runs and
  // discard reads shorter than that lower bound or with conflicting values.
  let minDigits=2
  const candidates=new Set()
  for(const start of [0,340]){
   let runs=0,last=-5
   for(let x=start+105;x<start+280;x++){
    let ink=0
    for(let y=i*100;y<i*100+100;y++)if(px.data[(y*pass.width+x)*4]<100)ink++
    if(ink<4)continue
    if(x-last>2)runs++
    last=x
   }
   minDigits=Math.max(minDigits,runs)
   const value=words.filter(v=>Math.floor((v.y+v.h/2)/100)===i&&v.x>start+95&&v.x<start+340)
     .sort((a,b)=>a.x-b.x).map(v=>v.text).join('').replaceAll(' ','')
   if(/^\d{2,3}$/.test(value)&&+value>=10&&+value<=650)candidates.add(value)
  }
  const accepted=[...candidates].filter(x=>x.length>=minDigits)
  if(accepted.length===1){item.cost=+accepted[0];item.estimated=false}
 }
}

// On a small screen Windows can merge a grade letter with a number, or read
// a /1200 cap as the current value. Locate the colored table header and OCR
// the warm-colored numbers below it separately from letters and denominators.
async function readStatBand(c){
 const {width:w,height:h}=c,px=c.getContext('2d').getImageData(0,0,w,h).data
 let best=null
 for(let y=0;y<h-8;y+=2){
  let start=-1,end=0,count=0
  for(let x=0;x<w;x+=2){
   const k=4*(y*w+x),red=px[k],green=px[k+1],blue=px[k+2]
   if(green>144&&blue<104&&green-blue>85&&red>70){
    if(start<0||x-end>w*.06){start=x;count=0}
    end=x;count+=2
   }
   if(start>=0&&count>w*.36&&end-start>w*.44&&x-end>w*.014){
    const dx=(end-start)/5
    let teal=0
    for(let xx=end+1;xx<Math.min(w,end+dx);xx++){
     const p=4*(y*w+xx)
     if(px[p]<100&&px[p+1]>120&&px[p+2]>140)teal++
    }
    if(teal>dx*.32&&(!best||best.rank<count))best={x:start,y,dx,rank:count}
    start=-1;count=0
   }
  }
 }
 if(!best)return {}
 const {x,y,dx}=best
 // Refine bottom of band by looking at the entire row, ignoring white text.
 let bottom=y
 for(let yy=y;yy<Math.min(h,y+dx*.33);yy++){
  let count=0
  for(let xx=x;xx<x+5*dx;xx+=2){
   const q=(yy*w+xx)*4
   if(px[q+1]>140&&px[q+2]<116&&px[q+1]-px[q+2]>75)count+=2
  }
  if(count>dx*2.3)bottom=yy
 }
 const out={}
 for(const [size,contrast] of [[78,22],[52,13],[66,31]]){
  const pass=Scan.canvas(550,6*92),ctx=pass.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,550,pass.height)
  for(let i=0;i<6;i++){
   const left=Math.round(x+dx*(i+(i===5?.04:.32))),top=Math.ceil(bottom+dx*(i===5?.045:.02))
   const width=Math.round(dx*(i===5?.91:.66)),height=Math.round(dx*(i===5?.35:.224))
   if(top+height>h||left+width>w)continue
   const patch=Scan.canvas(width,height),t=patch.getContext('2d'),p=t.createImageData(width,height)
   for(let j=0;j<height;j++)for(let k=0;k<width;k++){
    const a=((j+top)*w+left+k)*4,b=(j*width+k)*4
    const r=px[a],g=px[a+1],blue=px[a+2]
    const ink=r<225&&r-g>contrast&&g-blue>2&&blue<168
    p.data[b]=p.data[b+1]=p.data[b+2]=ink?0:255;p.data[b+3]=255
   }
   t.putImageData(p,0,0)
   ctx.drawImage(patch,264,i*92+(92-size)/2,width*size/height,size)
  }
  ctx.font='bold 48px Segoe UI';ctx.fillStyle='#111'
  for(let i=0;i<6;i++)ctx.fillText([...Engine.stats,'Points'][i],18,i*92+63)
  const result=await Scan.read(pass)
  if(!Array.isArray(result))break
  for(const row of Scan.rows(result)){
   const digits=row.words.filter(v=>v.x>220).map(v=>v.text).join('').replace(/[, ]/g,'')
   const i=Math.floor(row.y/92)
   if(out[i]==null&&/^\d{1,4}$/.test(digits)&&i<6&&(+digits<=2500||i===5))out[i]=+digits
  }
  if(Object.keys(out).length===6)break
 }
 return out
}

async function careerValues(c,lines){
 const a=Scan.career(lines)
 if([0,1,2,3,4,5].some(k=>!Number.isFinite(a[k]))){
  for(const [k,v] of Object.entries(await readStatBand(c)))if(!Number.isFinite(a[k]))a[k]=v
 }
 return a
}
async function readFamilies(c,lines){
 const groups=detectPedigree(c,lines)
 if(!groups.length)return [Scan.spark(lines,c)]
 if(groups.some(g=>!g.blue||!g.pink)){
  const retry=Scan.cut(c,[0,0,c.width,c.height],Math.max(c.width,c.height)*.7)
  const alternate=await Scan.read(retry)
  if(Array.isArray(alternate)){
   const next=detectPedigree(retry,alternate)
   if(groups.length===next.length)groups.forEach((g,i)=>{
    g.blue??=next[i].blue
    g.pink??=next[i].pink
   })
  }
 }
 return groups
}
