'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], app=$('#app')
const byKey=k=>rooms.find(r=>r.key===k), esc=t=>String(t).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const heart='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4 3.6 12a5.65 5.65 0 0 1 8.4-7.55A5.65 5.65 0 0 1 20.4 12Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'
let prefs={wall:"grid",bare:false,picks:{},saved:[],angle:'Both angles'}, filter='All', query='', group='all', live, frames=[], route, room, index, openKey, activePin, hideTimer
for(const r of rooms){
 const view=purchasedView(r)
 if(view)prefs.picks[r.key]=r.views.indexOf(view)
}
let lastRoom='living',tablesOnly=false
const assetQuery=document.currentScript?.src.match(/[?]v=[a-f0-9]+$/)?.[0]||''
const pickName=r=>r.key==='living'?'coffee-table':'view-'+r.key
const choiceName=v=>({water:'waterfall',cora:'corallo',vista:'vista',roxton:'roxton',lakiq:'lakiq',gotham:'gotham'})[v.id]||(v.finish?v.id:v.pairs?'shelf':v.img.replace('$',''))+'-'+v.id
function tell(slot,option){
 if(parent!==window)parent.postMessage({type:'mockup-choose',slot,option},'*')
}
function syncKitchen(){
 const living=byKey('living')
 setIslandView(living.views[prefs.picks.living]||living.views[0])
}
function pick(key,n){
 const r=byKey(key)
 prefs.picks[key]=n
 tell(pickName(r),choiceName(r.views[n]))
}
window.addEventListener('message',e=>{
 if(e.source!==parent||e.data?.type!=='mockup-choices'||!e.data.choices)return
 const data=e.data.choices
 let refresh=false
 for(const r of rooms){
  // An explicit link takes priority over an older saved selection.
  const direct=location.hash.split('/')[1]
  if(room===r&&((r.key==='entry'&&['photos','prints','art'].includes(direct))||direct==='compare'||r.views.some(v=>v.id===direct)))continue
  const i=r.views.findIndex(v=>choiceName(v)===data[pickName(r)])
  if(i>=0&&alternative(r.views[i].id))continue
  if(i>=0&&prefs.picks[r.key]!==i){
   prefs.picks[r.key]=i
   if(room===r)refresh=true
  }
 }
 for(const id of Object.keys(products)){
  const flag=data['heart-'+id],i=prefs.saved.indexOf(id)
  if(flag==='yes'&&i<0)prefs.saved.push(id)
  if(flag==='no'&&i>=0)prefs.saved.splice(i,1)
 }
 syncKitchen()
 if(refresh||room?.key==='kitchen'||room?.key==='home'){hidePin();renderRoom()}
 else if(!room&&filter==='Shortlist')results()
 else all('[data-save]').forEach(b=>b.setAttribute('aria-pressed',prefs.saved.includes(b.dataset.save)))
})
function shop(id,label){
 const p=products[id]
 return p.url?'<a class="shop" href="'+esc(p.url)+'" rel="noreferrer noopener" target="_blank" aria-label="'+esc((label||p.link)+' '+p.name)+'">'+(label||p.link)+'</a>':''
}
function save(id){
 if(bought(id))return ''
 return '<button class="save" aria-label="Shortlist '+esc(products[id].name)+'" aria-pressed="'+prefs.saved.includes(id)+'" data-save="'+id+'">'+heart+'</button>'
}
function statusText(p){
 if(p.status==='Bought')return 'Bought · Qty '+p.quantity
 return bought(p.compareTo)?'Alternative':p.status
}
function meta(p){
 const state=p.status==='Bought'?'<span class="purchased">'+statusText(p)+'</span>':statusText(p)
 return '<span class="meta">'+esc(p.brand)+' <i>·</i> '+state+'</span>'
}
function img(name,alt,lazy=false,mode=prefs.wall){
 // Thumbnails, enlarged views and the depth guide all use the same camera.
 if(mode==='grid'&&Object.hasOwn(wallCameras,name)){
  return '<img data-wall-camera="'+name+'" src="media/'+wallCameras[name][0]+'.webp'+assetQuery+'" alt="'+esc(alt)+'">'
 }
 return '<img '+(lazy?'loading="lazy" ':'')+'src="media/'+name+'.webp'+assetQuery+'" alt="'+esc(alt)+'">'
}
function art(v,r){
 if(v.img==='$depth'){
  const source=pairFor(r,v.id).angles.Hallway
  return '<div class="shelfDepth">'+img(v.bareWall?source.bareImage:source.img,v.label)+depthGuide(v.id)+'</div>'
 }
 return v.img.startsWith('$')?diagram(v.img,v.id):img(v.img,r.name+' · '+v.label+' · '+v.kind)
}
function title(name){return '<div class="title"><div><h1>'+name+'</h1></div></div>'}
function selectRoom(){
 return '<label class="select"><span class="sr">Change room</span><select id="roomPick">'+rooms.map(r=>'<option value="'+r.key+'" '+(r===room?'selected':'')+'>'+r.name+'</option>').join('')+'</select></label>'
}
// New mockups open with two in-room cameras. Keep plans and details optional.
function cameraMode(v){
 if(!v.angles)return ''
 if(v.finish&&prefs.angle==='Compare all')return prefs.angle
 if(v.pairs?.[prefs.angle]||v.angles[prefs.angle])return prefs.angle
 return v.pairs?'Both angles':Object.keys(v.angles)[0]
}
// The clear-wall comparison keeps each camera and removes only the artwork pin.
function wallVersion(frame){
 if(!frame?.bareImage)return frame
 if(!prefs.bare){
  const pins=frame.pins.map(pin=>{
   if(pin[0]!=='prints'||prefs.wall==='row')return pin
   const at={s42A:[74,30],printWall:[20,37],printDetail:[34,31],$depth:[74,18.6]}[frame.img]
   return at?['prints',...at]:pin
  })
  return {...frame,originalImage:frame.img,pins,note:frame.img.startsWith('print')?wallLayoutNote(prefs.wall):frame.note}
 }
 return {...frame,bareWall:true,originalImage:frame.img,img:frame.bareImage,
  label:frame.bareLabel||frame.label,note:frame.bareNote||frame.note,
  pins:frame.pins.filter(([id])=>id!=='prints')}
}
function frameSet(v,mode){
 if(!v.angles)return [v]
 return (v.pairs?.[mode]||[mode]).map(key=>wallVersion(v.angles[key]))
}
function modes(v){
 if(!v.angles)return []
 const extras=Object.entries(v.pairs||{}).filter(([name])=>name!=='Both angles')
 const grouped=new Set(extras.flatMap(([,pair])=>pair))
 return [...(v.pairs?['Both angles']:[]),...(v.pairs?.['Both angles']||[]),...extras.map(([name])=>name),...(v.finish?['Compare all']:[]),...Object.keys(v.angles).filter(k=>!grouped.has(k)&&!v.pairs?.['Both angles'].includes(k))]
}
// Measurements remain in this tab while the user switches between cameras.
// A blank wall or room field is never treated as a confirmed dimension.
const frameDefaults=()=>({width:'19',height:'22',gap:'4'})
const fitValues={prints:frameDefaults(),gotham:{sofa:'16'}}
const asInches=n=>Number(n.toFixed(2))+'″'
function fitResult(key,values){
 const number=(field,allowZero=false)=>{
  const v=String(values[field]??'').trim().replace(',','.')
  if(!v)return null
  const value=Number(v)
  if(!/^(?:\d+\.?\d*|\.\d+)$/.test(v)||!Number.isFinite(value)||value<0||(!allowZero&&value===0))return NaN
  return value
 }
 if(key==='prints')return wallFit(values,number,prefs.wall)
 const [length,depth,travel]=gothamInches()
 const span=number('span'),across=number('across'),sofa=number('sofa',true)
 if([span,across,sofa].some(Number.isNaN))return 'Use positive room widths and a sofa gap of zero or more.'
 const notes=[]
 if(span!==null){
  const extra=span-length
  notes.push(extra<0?'Table exceeds the span by '+asInches(-extra)+'.':'Centered, about '+asInches(extra/2)+' at each end.')
 }
 if(across!==null&&sofa!==null){
  const closed=across-sofa-depth,open=closed-travel
  notes.push(closed<0?'The table needs '+asInches(-closed)+' more room even when closed.':
    'TV side · '+asInches(closed)+' closed. '+(open<0?'The drawer needs '+asInches(-open)+' more to open fully.':asInches(open)+' with the drawer fully open.'))
 }else if(across!==null)notes.push('Enter the gap from sofa to table.')
 return notes.join(' ')||'Plan estimate · 78″ along the sofa and 72½″ across to the TV unit. Enter your own measurements to check the clearances.'
}
function fitPanel(key,expanded){
 const fields=key==='prints'?
  [['width','Frame width'],['height','Frame height'],['gap','Gap between frames'],['wall','Clear wall width']]:
  [['span','Chaise to balcony wall'],['across','Sofa to TV unit'],['sofa','Sofa to table']]
 const values=fitValues[key]
 const inputs=fields.map(([id,label])=>'<label>'+label+'<input data-field="'+id+'" type="text" inputmode="decimal" autocomplete="off" maxlength="9" value="'+esc(values[id]||'')+'" placeholder="inches"></label>').join('')
 const help=key==='prints'?'The starting sizes are estimates for four equal frames. Measure one outer frame and the clear span between trim and switches. The fields recalculate the fit only.':
  'Measure from the sofa front to the TV unit face. The drawer opens toward the TV. Calculations use the metric dimensions. The diagrams keep the original plan estimates.'
 return '<details class="fitPanel" data-fit="'+key+'" '+(expanded?'open':'')+'><summary>'+(key==='prints'?'Will the four frames fit?':'Check your table clearances')+'</summary>'+
  '<p>'+help+'</p><div class="row"><span>All measurements in inches</span><button type="button" class="textbtn" data-fit-reset="'+key+'">Reset</button></div>'+
  '<div class="fitFields">'+inputs+'</div><output aria-live="polite">'+fitResult(key,values)+'</output></details>'
}
document.addEventListener('input',e=>{
 const el=e.target,field=el.dataset?.field
 if(!field)return
 const panel=el.closest('[data-fit]'),key=panel?.dataset.fit
 if(!fitValues[key])return
 fitValues[key][field]=el.value
 panel.querySelector('output').textContent=fitResult(key,fitValues[key])
})


function frameHtml(a,i,v){
 const label=Object.keys(v.angles||{}).find(k=>v.angles[k]===a||(a.originalImage&&v.angles[k].img===a.originalImage))||a.label
 const download=v.pairs&&!a.img.startsWith("$")?'<a class="saveView" href="media/'+esc(a.img)+'.webp'+assetQuery+'" download="'+esc(a.img)+'.webp" target="_blank" rel="noopener" aria-label="Save view · '+esc(a.label)+'">Save view ↓</a>':''
 const tag=frames.length===2?'<span class="camera">'+esc(label)+'</span>':''
 const zoom=frames.length===2?'<button class="magnify" data-zoom="'+i+'" aria-label="Enlarge '+esc(label)+'"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M2 8V2H8M12 2H18V8M2 12V18H8M12 18H18V12"/></svg></button>':''
 return '<div class="visual">'+art(a,room)+tag+zoom+download+'<div class="dots">'+a.pins.map((pinData,j)=>pin(pinData,j,i)).join('')+'</div></div>'
}
function comparisonFrame(a,i){
 const v=room.views.find(o=>o.id===a.id),label=v.label+' · '+v.finish
 return '<figure><figcaption><button data-both="'+room.views.indexOf(v)+'">'+label+' <span aria-hidden="true">↗</span></button><small>'+products[a.id].dim+'</small></figcaption>'+
  '<div class="visual">'+art(a,room)+'<button class="magnify" data-zoom="'+i+'" aria-label="Enlarge '+esc(label)+'"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M2 8V2H8M12 2H18V8M2 12V18H8M12 18H18V12"/></svg></button>'+
  '<div class="dots">'+pin([a.id,49,53],0,i)+'</div></div></figure>'
}
function pinTarget(b){return frames[Number(b.dataset.frame)||0].pins[+b.dataset.pin][0]}
function thumb(v,r){
 const table=tableImage(r,v.id)
 const name=table||(v.finish?v.angles['Window wall'].img:v.angles?Object.values(v.angles)[0].img:v.img)
 return '<span class="thumb '+(v.finish?'bedCrop':table?'tableCrop':'')+'">'+(name.startsWith('$')?diagram(name,v.id):img(name,'',true))+'</span>'
}
function option(v,i){
 let id=v.id,p=products[id],isTable=room.key==='living'&&!!v.angles
 let caption=id==='rack'?'Brushed aluminium':isTable?(id==='roxton'?'Tight fit · '+p.brand:id==='lakiq'?'Raised height 23″':p.brand):v.finish|| (v.pairs?'10″ lower · 8″ upper':v.kind)
 return '<div class="option '+(i===index?'chosen':'')+'"><button data-choice="'+i+'" aria-pressed="'+(i===index)+'">'+thumb(v,room)+'<span><strong>'+v.label+'</strong>'+(bought(id)?'<small class="purchased">'+statusText(p)+'</small>':'')+'<small>'+caption+'</small>'+(isTable||v.finish?'<small>'+(p.dim.split(' · ').pop())+'</small>':'')+'</span></button>'+shop(id,bought(id)?'View':'Shop')+save(id)+'</div>'
}
function roomLink(r){
 const v=r.views[prefs.picks[r.key]]||r.views[0]
 return '<a href="#'+r.key+'" class="roomlink">'+thumb(v,r)+'<span>'+r.name+'</span></a>'
}
function pin([id,x,y],i,frame=0){
 const name=id.startsWith('@')?byKey(id.slice(1)).name:products[id].name
 return '<button class="pin '+(id.startsWith('@')?'place':'')+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+esc(name)+'" data-frame="'+frame+'" data-pin="'+i+'" aria-expanded="false"><span></span></button>'
}
function renderRoom(){
 syncKitchen()
 index=+prefs.picks[room.key]||0
 if(!room.views[index])index=0
 let v=room.views[index],isMap=room.key==='home'
 const mode=cameraMode(v),comparing=mode==='Compare all'
 frames=comparing?room.views.filter(o=>o.finish).map(o=>o.angles['Window wall']):frameSet(v,mode)
 live=comparing?v.angles['Window wall']:frames[0]
 const p=products[live.id]
 if(!isMap)lastRoom=room.key
 $('#n-rooms').setAttribute('href','#'+lastRoom)
 $('#n-decide').setAttribute('href',decidingItem(v.id)?'#deciding/'+v.id:'#deciding')
 const pictureLink=room.key==='entry'&&!v.pairs?.['Picture wall']?'<a class="subtle wallShortcut" href="#entry/s42/prints">View picture wall ↗</a>':''
 const wallToggle=frames.some(a=>a.bareImage)?'<div class="wallSwitch" role="group" aria-label="Wall opposite the skateboards">'+
  '<button data-wall="grid" aria-pressed="'+(prefs.wall==='grid')+'">2 × 2 grid</button>'+
  '<button data-wall="row" aria-pressed="'+(prefs.wall==='row')+'">One row</button>'+
  '<button data-wall="bare" aria-pressed="'+prefs.bare+'">Bare wall</button></div>':''
 const views=v.angles?'<div class="angles cameras">'+modes(v).map(name=>'<button data-angle="'+name+'" aria-pressed="'+(mode===name)+'">'+name+'</button>').join('')+'</div>':''
 const extra=room.items.filter(id=>!room.views.some(v=>v.id===id))
 const more=extra.filter(id=>!alternative(id)),otherItems=extra.filter(alternative)
 const type=comparing?'comparison':frames.length===2?'pair':live.img==='$depth'?'projection':live.img.startsWith('$')||['plan','rod','bins','preston','officeplan'].includes(live.img)?'drawing':v.angles?'wide':''
 const media='<div class="stage '+type+'">'+frames.map((a,i)=>comparing?comparisonFrame(a,i):frameHtml(a,i,v)).join('')+'<div id="bubble" hidden></div></div>'
 const dimensions=live.id==='lakiq'?'<details class="dims"><summary>Dimensions</summary>'+img('lakiqClosed','Closed dimensions',true)+img('lakiqLift','Raised dimensions',true)+'</details>':''
 let pick=p?'<div class="picked"><div class="row"><div>'+meta(p)+'<h3>'+p.name+'</h3></div>'+save(live.id)+'</div><div class="dim">'+p.dim+'</div><details><summary>Details</summary><p>'+p.desc+'</p></details>'+dimensions+'<div class="row">'+shop(live.id,p.retailer?'View at '+p.retailer:'View at '+p.brand)+'</div></div>':''
 const choices=room.views.map((v,i)=>({v,i})),current=choices.filter(({v})=>!alternative(v.id)),earlier=choices.filter(({v})=>alternative(v.id))
 const cards=items=>items.map(({v,i})=>option(v,i)).join('')
 const options=room.views.length>1?'<div class="options">'+cards(current)+'</div>'+(earlier.length?'<details class="otherChoices" '+(alternative(v.id)?'open':'')+'><summary>Compare alternatives</summary><div class="options">'+cards(earlier)+'</div></details>':''):''
 const side=isMap?'<div class="maplist">'+rooms.slice(1).map(roomLink).join('')+'</div>':options+pick
 const list=more.length?'<section class="below"><h2>Also in this room</h2><div class="more">'+more.map(id=>row(id,room,false)).join('')+'</div></section>':''
 const references=otherItems.length?'<details class="otherChoices"><summary>Other alternatives</summary><div class="more">'+otherItems.map(id=>row(id,room,false)).join('')+'</div></details>':''
 const fit=v.id==='gotham'?fitPanel('gotham',false):v.id==='s42'&&frames.some(a=>a.bareImage)?fitPanel('prints',mode==='Picture wall'):''
 const tab=room.name, note=comparing?'Select a name to open both views. Sizes are width × depth × height.':live.note
 app.innerHTML='<div class="topline">'+title(tab,'')+selectRoom()+'</div>'+
 '<div class="layout"><section class="workspace">'+views+pictureLink+wallToggle+media+
 '<div class="tools"><span>'+live.kind+'</span><span class="toolset"><button data-dots aria-pressed="true">Hide dots</button>'+(frames.length===1?'<button data-zoom="0">Enlarge</button>':'')+'</span></div>'+
 '<div class="context">'+(note?'<p>'+note+'</p>':'')+(mode==='Picture wall'?'<a class="subtle" href="#entry/s42/hallway'+(prefs.wall==='grid'?'':'/'+prefs.wall)+'">View from the front door ↗</a>':'')+fit+(v.finish?'<details class="scale"><summary>Compare dimensions</summary>'+diagram('$windowSizes',v.id)+'</details>':'')+'<details><summary>Placement notes</summary><p>'+room.note+'</p></details></div></section>'+
 '<aside><div class="row"><h2>'+room.section+'</h2>'+(room.key==='living'?'<a class="subtle" href="#deciding/tables">Compare tables</a>':purchasedView(room)?'<a class="subtle" href="#items/bought">Bought</a>':'')+'</div>'+side+'</aside></div>'+list+references+
 '<div class="roomnav"><h2>Room by room</h2><div class="rail">'+rooms.filter(r=>r!==room&&r.key!=='home').map(roomLink).join('')+'</div></div>'
 prepareWallViews(app)
 all('.pin').forEach(b=>{
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showPin(b)})
  b.addEventListener('focus',()=>showPin(b))
  b.addEventListener('pointerleave',()=>{clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(!$('#bubble')?.matches(':hover')&&!activePin?.matches(':focus'))hidePin()},440)})
 })
 $('#bubble').onpointerenter=()=>clearTimeout(hideTimer)
 $('#bubble').onpointerleave=()=>{hideTimer=setTimeout(hidePin,420)}
}
function hidePin(){
 clearTimeout(hideTimer)
 activePin?.setAttribute('aria-expanded','false')
 activePin=null
 if($('#bubble'))$('#bubble').hidden=true
}
function showPin(b){
 hidePin()
 const id=pinTarget(b),el=$('#bubble'),at=b.getBoundingClientRect(),stage=$('.stage').getBoundingClientRect(),p=products[id],x=at.left+at.width/2-stage.left,y=at.top+at.height/2-stage.top
 activePin=b;b.setAttribute('aria-expanded','true')
 el.innerHTML='<button class="dismiss" data-dismiss aria-label="Close">×</button>'+(p?'<strong>'+p.name+'</strong><small>'+p.dim+' · '+(p.status==='Owned'?'Have it':statusText(p))+'</small><p>'+p.desc+'</p><div class="row">'+(id==='prints'&&prefs.angle!=='Picture wall'?'<a href="#entry/s42/prints">See picture wall ↗</a>':p.url?shop(id):'<a href="#items/'+id+'">Item details</a>')+save(id)+'</div>':'<a href="#'+id.slice(1)+'">Open '+byKey(id.slice(1)).name+'</a>')
 el.hidden=false
 let top=y>el.offsetHeight+15?y-el.offsetHeight-12:y+12
 el.style.left=Math.min(Math.max(6,x-el.offsetWidth/2),stage.width-el.offsetWidth-6)+'px'
 el.style.top=Math.max(6,Math.min(top,stage.height-el.offsetHeight-6))+'px'
}
const crop={jean:[76,58,2],kalina:[45,75,1.2],bic:[60,35,1.7],stools:[65,62,2.2],mirror:[21,50,1.9],stack:[68,60,1.7],rack0:[23,73,1.55]}
function preview(id,r){
 const match=pairFor(r,products[id].shownWith||id)
 if(match){
  const views=pairedViews(match).map(({mode,views})=>{
   const pics=views.map(({label,frame})=>'<figure>'+img(frame.img,frame.label,true,'grid')+'<figcaption>'+esc(label)+' · '+esc(frame.kind)+'</figcaption></figure>').join('')
   return [mode,'<div class="inroom">'+pics+'</div>']
  })
  const depthLink=match.angles.Depth?'<a class="subtle" href="#entry/'+match.id+'/depth">See shelf depth from the door ↗</a>':''
  if(id==='prints')return '<a class="subtle" href="#entry/s42/prints">2 × 2 grid, row or bare wall ↗</a>'+views.find(([name])=>name==='Picture wall')[1]
  const deckLink=id==='decks'?'<a class="subtle" href="#entry/s42/decks">See deck spacing ↗</a>':''
  return (deckLink||depthLink)+views.map(([mode,pics])=>mode==='Both angles'?pics:'<details class="alternate"><summary>'+esc(mode)+'</summary>'+pics+'</details>').join('')
 }
 const v=findView(r,id),src=custom[id]||v?.img,p=products[id]
 if(!src)return ''
 let cap=custom[id]?(src==='$drawing'?'Schematic':'Product photo'):v.kind
 let focus=crop[id],style=''
 if(focus)style=' style="--px:'+focus[0]+'%;--py:'+focus[1]+'%;--scale:'+focus[2]+'"'
 const visual=src.startsWith('$')?diagram(src,id):img(src,p.name+' · '+cap,true)
 return '<figure><div class="preview"'+style+'>'+visual+'</div><figcaption>'+cap+' &nbsp; / &nbsp; '+r.name+'</figcaption></figure>'
}
function tableCard(id,r){
 const p=products[id],href='#living/'+id
 const photo='<a class="tablePhoto tableCrop" href="'+href+'" aria-label="See '+esc(p.name)+' from both angles">'+img(tableImage(r,id),p.name+' · living room mockup',true)+'</a>'
 return '<article class="record tableCard" data-table="'+id+'">'+photo+
  '<div class="tableInfo"><a href="'+href+'"><strong>'+esc(p.name)+'</strong></a>'+meta(p)+'<div class="dim">'+esc(p.dim)+'</div></div>'+
  '<div class="actions">'+shop(id)+save(id)+'</div>'+
  '<details data-detail="'+id+'" '+(openKey===id?'open':'')+'><summary>Details</summary>'+preview(id,r)+'<p>'+esc(p.desc)+'</p></details>'+
  '<a class="subtle inLiving" href="'+href+'">Both angles <span aria-hidden="true">↗</span></a></article>'
}
function row(id,r,showPreview){
 if(r.key==='kitchen'&&tableImage(byKey('living'),id))r=byKey('living')
 if(tableImage(r,id))return tableCard(id,r)
 const p=products[id],v=findView(r,p.shownWith||id),vid=r.views.findIndex(o=>Object.values(o.angles||{o}).includes(v))
 return '<div class="record"><div class="row"><div><strong>'+p.name+'</strong>'+meta(p)+(bought(id)?'<small>'+p.dim+'</small>':'')+'</div><div class="actions">'+shop(id)+save(id)+'</div></div>'+
 '<details data-detail="'+id+'" '+(openKey===id?'open':'')+'><summary>Details</summary>'+(showPreview||custom[id]?preview(id,r):'')+
 (bought(id)?'':'<div class="dim">'+p.dim+'</div>')+'<p>'+p.desc+'</p><div class="row">'+(id==='prints'?'<a class="textbtn" href="#entry/s42/prints">See picture wall</a>':vid>=0?'<button class="textbtn" data-see="'+r.key+':'+vid+':'+v.img+'">See in '+r.name.toLowerCase()+'</button>':'<a href="#'+r.key+'">Open '+r.name.toLowerCase()+'</a>') +shop(id,bought(id)?'View product':'Shop')+'</div></details></div>'
}
function buildList(){
 const deciding=route==='deciding',purchases=filter==='Bought'
 if(tablesOnly){
  app.innerHTML='<div class="topline">'+title('Coffee tables')+'<a class="subtle" href="#living">Living room ↗</a></div>'+
   '<p class="intro">Same angle, approximate scale. Select a table to see both room views. Dimensions are width × depth × height.</p>'+
   '<div class="filters"><div class="angles">'+['All','Shortlist'].map(f=>'<button data-filter="'+f+'" aria-pressed="'+(filter===f)+'">'+f+'</button>').join('')+'</div><a class="subtle" href="#deciding">Still deciding</a></div><div id="results" class="tableGrid"></div>'
  results()
  return
 }
 app.innerHTML=title(deciding?'Still deciding':'Item list',deciding?'Furniture & storage':'All rooms')+
 '<p class="intro">'+(purchases?'Open Details to see each purchase in the room.':(deciding?'Open Details for the room views and measurements.':'Search the room guide, including owned pieces and placement notes.')+' Use the heart to shortlist a piece.')+'</p>'+
 '<div class="filters"><a class="subtle" href="#deciding/tables">Compare tables</a><input type="search" id="search" placeholder="Find a piece" aria-label="Search items" value="'+esc(query)+'"><label class="select"><select id="group" aria-label="Filter by room"><option value="all">All rooms</option>'+rooms.slice(1).map(r=>'<option value="'+r.key+'" '+(group===r.key?'selected':'')+'>'+r.name+'</option>').join('')+'</select></label><div class="angles">'+(deciding?['All','Shortlist']:['All','Bought','Shortlist','With links','Owned']).map(f=>'<button data-filter="'+f+'" aria-pressed="'+(filter===f)+'">'+f+'</button>').join('')+'</div></div><div id="results"></div>'
 $('#search').oninput=e=>{query=e.target.value;openKey=null;results()}
 results()
}
function results(){
 if(tablesOnly){
  const r=byKey('living'),options=r.views.filter(v=>v.pairs&&(filter!=='Shortlist'||prefs.saved.includes(v.id)))
  $('#results').innerHTML=options.map(v=>tableCard(v.id,r)).join('')||'<p class="empty">Select All and tap a heart to shortlist a table.</p>'
  $('#announce').textContent=options.length+' tables'
  return
 }
 let out='',n=0,quantity=0
 for(let r of rooms.slice(1)){
  if(group!=='all'&&r.key!==group)continue
  const ids=Object.keys(products).filter(id=>{
   const p=products[id]
   if(groupFor(id)!==r)return false
   if(route==='deciding'&&!decidingItem(id))return false
   if(filter==='Bought'&&!bought(id))return false
   if(filter==='Shortlist'&&bought(id))return false
   if(filter==='Shortlist'&&!prefs.saved.includes(id)||filter==='With links'&&!p.url||filter==='Owned'&&p.status!=='Owned')return false
   return [p.name,p.brand,p.dim,p.desc,statusText(p),r.name,tableImage(r,id)?'Coffee tables':r.key==='living'?'':r.section].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  })
  if(!ids.length)continue
  n+=ids.length
  if(filter==='Bought')quantity+=ids.reduce((sum,id)=>sum+products[id].quantity,0)
  out+='<section class="listgroup"><h2><a href="#'+r.key+'">'+r.name+'</a></h2><div class="entries">'+ids.map(id=>row(id,r,true)).join('')+'</div></section>'
 }
 if(out&&filter==='Bought')out='<h2 class="buyCount">'+quantity+(quantity===1?' piece':' pieces')+' bought</h2>'+out
 $('#results').innerHTML=out||'<p class="empty">No matches. Try another room or filter.</p>'
 prepareWallViews($('#results'))
 $('#announce').textContent=filter==='Bought'?quantity+' bought':n+' items'
}
function routeTo(){
 hidePin()
 let [key,item,view,wall]=location.hash.slice(1).split('/')
 if(['art','prints','photos'].includes(key)){key='entry';item='s42';view='prints'}
 if(key==='entry'){
  if(['art','photos','prints'].includes(item)){item='s42';view='prints'}
  if(['photos','photo-wall','picture-wall','art'].includes(view))view='prints'
  if(view==='prints')item='s42'
  prefs.wall=['bare','row'].includes(wall)?wall:['bare','row'].includes(view)?view:'grid'
  prefs.bare=prefs.wall==='bare'
 }
 if(key==='items'&&item==='photos')item='prints'
 if(!byKey(key)&&!['items','deciding'].includes(key))key='living'
 // Keep bookmarked previews available when their status changes.
 if(key==='deciding'&&Object.hasOwn(products,item)&&!decidingItem(item))key='items'
 route=key;room=byKey(key);filter=key==='items'&&item==='bought'?'Bought':'All';query='';group='all';openKey=item&&Object.hasOwn(products,item)?item:null
 tablesOnly=key==='deciding'&&item==='tables'
 $('#n-decide').setAttribute('href','#deciding')
 if(key==='deciding'&&!item){
  const id=byKey(lastRoom).views[prefs.picks[lastRoom]||0]?.id
  if(decidingItem(id))openKey=id
 }
 if(room)prefs.angle='Both angles'
 if(room&&key==='primary'&&item==='compare'){
   if(!room.views[prefs.picks[key]]?.finish)prefs.picks[key]=0
   prefs.angle='Compare all'
 }else if(room&&item){
   const pos=room.views.findIndex(v=>v.id===item)
   if(pos>=0&&room.views[prefs.picks[key]]?.id!==item)prefs.picks[key]=pos
   if(view==='size'&&room.views[pos]?.angles?.['Size study'])prefs.angle='Size study'
   if(view==='drawer'&&room.views[pos]?.angles?.['Drawer open'])prefs.angle='Drawer open'
   if(view==='prints'&&room.views[pos]?.pairs?.['Picture wall'])prefs.angle='Picture wall'
   if(view==='hallway'&&room.views[pos]?.angles?.Hallway)prefs.angle='Hallway'
   if(view==='depth'&&room.views[pos]?.angles?.Depth)prefs.angle='Depth'
   if(view==='decks'&&room.views[pos]?.angles?.['Deck wall'])prefs.angle='Deck wall'
 }
 if(room)renderRoom()
 else{
  syncKitchen()
  if(openKey)lastRoom=groupFor(openKey)?.key||lastRoom
  if(tablesOnly)lastRoom='living'
  $('#n-rooms').setAttribute('href','#'+lastRoom)
  buildList()
 }
 let tab=room?.key==='entry'&&prefs.angle==='Picture wall'?'art':room?(key==='home'?'plan':'rooms'):(key==='deciding'?'decide':'items')
 all('nav a').forEach(a=>a.id==='n-'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 document.title=(tablesOnly?'Coffee tables':room?.name||(key==='deciding'?'Still deciding':'Item list'))+' · Mockups'
 window.scrollTo(0,0)
 if(item&&openKey&&!room)document.querySelector('[data-detail="'+openKey+'"]')?.closest('.record').scrollIntoView({block:'start'})
}
function updateRoomLink(item){
 // Keep shared item links current without adding history entries for each switch.
 if(typeof history==='undefined')return
 const slug=room.views.filter(v=>v.id===item).length>1?'':'/'+item
 const angles=room.key==='entry'&&pairFor(room,item)?.angles
 const mode=prefs.angle
 const tableMode=room.key==='living'&&pairFor(room,item)?.angles?.[mode]&&({'Drawer open':'/drawer','Size study':'/size'}[mode])
 const section=tableMode||angles&&({'Depth':'/depth','Deck wall':'/decks','Picture wall':'/prints','Hallway':'/hallway'}[mode]||'')
 const showBare=angles?.Hallway?.bareImage&&prefs.wall!=='grid'&&['Both angles','Hallway','Depth','Picture wall'].includes(mode)
 const view=(section||'')+(showBare?'/'+prefs.wall:'')
 try{history.replaceState(null,'','#'+room.key+slug+view)}catch{}
}
function rerender(focus){
 hidePin();renderRoom()
 if(room.key==='entry'){
  const nav=prefs.angle==='Picture wall'?'n-art':'n-rooms'
  all('nav a').forEach(a=>a.id===nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 }
 $(focus)?.focus({preventScroll:true})
 const top=$('.cameras')||$('.stage');if(top.getBoundingClientRect().top<0)top.scrollIntoView({block:'start'})
}
document.addEventListener('change',e=>{
 if(e.target.id==='roomPick')location.hash=e.target.value
 if(e.target.id==='group'){group=e.target.value;openKey=null;results()}
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')hidePin()
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button'),d=b?.dataset
 if(!e.target.closest('#bubble,.pin'))hidePin()
 if(!b)return
 if('fitReset' in d){
  const key=d.fitReset,box=b.closest('[data-fit]')
  fitValues[key]=key==='prints'?frameDefaults():{sofa:'16'}
  for(const input of box.querySelectorAll('input[data-field]'))input.value=fitValues[key][input.dataset.field]||''
  box.querySelector('output').textContent=fitResult(key,fitValues[key])
  return
 }
 if('save' in d){
  let id=d.save,s=prefs.saved,i=s.indexOf(id);if(i<0)s.push(id);else s.splice(i,1)
  tell('heart-'+id,s.includes(id)?'yes':'no');all('[data-save="'+id+'"]').forEach(k=>k.setAttribute('aria-pressed',s.includes(id)))
  $('#announce').textContent=products[id].name+(i<0?' shortlisted':' removed from shortlist')
  if(filter==='Shortlist'&&!room)results()
 }else if('pin' in d){let id=pinTarget(b);if(id.startsWith('@'))location.hash=id.slice(1);else showPin(b)}
 else if('dismiss' in d)hidePin()
 else if('choice' in d||'both' in d){
  if('both' in d || prefs.angle==='Compare all')prefs.angle='Both angles'
  const n=+(d.both??d.choice)
  let v=room.views[n]
  if(v.pairs&&!modes(v).includes(prefs.angle))prefs.angle='Both angles'
  if(room.key==='entry'&&!v.pairs?.['Picture wall'])prefs.angle='Both angles'
  pick(room.key,n);updateRoomLink(v.id);rerender('[data-choice="'+n+'"]')
  $('#announce').textContent=v.label+' · '+live.kind
 }else if('wall' in d){
  prefs.wall=d.wall
  prefs.bare=d.wall==='bare'
  updateRoomLink(room.views[index].id)
  rerender('[data-wall="'+d.wall+'"]')
  $('#announce').textContent=wallLayoutNote(prefs.wall)
 }else if('angle' in d){
  prefs.angle=d.angle
  if(room.key==='primary'||room.key==='entry'||room.key==='living')updateRoomLink(d.angle==='Compare all'?'compare':room.views[index].id)
  rerender('[data-angle="'+d.angle+'"]')
 }
 else if('dots' in d){const hide=b.getAttribute('aria-pressed')==='true';all('.dots').forEach(el=>el.hidden=hide);b.textContent=hide?'Show dots':'Hide dots';b.setAttribute('aria-pressed',!hide)}
 else if('zoom' in d){$('#zoomArt').innerHTML=art(frames[+d.zoom||0],room);prepareWallViews($('#zoomArt'));$('#zoom').showModal()}
 else if('close' in d)$('#zoom').close()
 else if('filter' in d){
  filter=d.filter;openKey=null
  if(route==='items'&&typeof history!=='undefined'){
   try{history.replaceState(null,'',filter==='Bought'?'#items/bought':'#items')}catch{}
  }
  buildList()
 }
 else if('see' in d){
  const [k,n,img]=d.see.split(':'),v=byKey(k).views[+n];pick(k,+n)
  if(v.angles)prefs.angle=v.pairs?'Both angles':Object.keys(v.angles).find(key=>v.angles[key].img===img)||'Balcony'
  if(location.hash==='#'+k)routeTo();else location.hash=k+'/'+v.id
 }
})
// The original item and its ID remain in the public catalog.
Object.assign(products.prints,{
 dim:'4 frames · estimated size',
 desc:'Compare a compact grid with one long row. Use the spacing calculator to check the outside measurements and the margins at both ends.'
})
window.addEventListener('hashchange',routeTo)
window.addEventListener('resize',hidePin)
routeTo()

if(parent!==window)parent.postMessage({type:'mockup-ready'},'*')
