'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], app=$('#app')
const byKey=k=>rooms.find(r=>r.key===k), esc=t=>String(t).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const heart='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4 3.6 12a5.65 5.65 0 0 1 8.4-7.55A5.65 5.65 0 0 1 20.4 12Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'
let prefs={picks:{},saved:[],angle:'Balcony'}, filter='All', query='', group='all', live, route, room, index, openKey, activePin, hideTimer
const pickName=r=>r.key==='living'?'coffee-table':'view-'+r.key
const choiceName=v=>({water:'waterfall',cora:'corallo',vista:'vista',roxton:'roxton',lakiq:'lakiq'})[v.id]||v.img.replace('$','')+'-'+v.id
function tell(slot,option){
 if(parent!==window)parent.postMessage({type:'mockup-choose',slot,option},'*')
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
  const i=r.views.findIndex(v=>choiceName(v)===data[pickName(r)])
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
 if(refresh){hidePin();renderRoom()}
 else all('[data-save]').forEach(b=>b.setAttribute('aria-pressed',prefs.saved.includes(b.dataset.save)))
})
function shop(id,label){
 const p=products[id]
 return p.url?'<a class="shop" href="'+esc(p.url)+'" rel="noreferrer noopener" target="_blank" aria-label="'+esc((label||p.link)+' '+p.name)+'">'+(label||p.link)+'</a>':''
}
function save(id){
 return '<button class="save" aria-label="Shortlist '+esc(products[id].name)+'" aria-pressed="'+prefs.saved.includes(id)+'" data-save="'+id+'">'+heart+'</button>'
}
function meta(p){return '<span class="meta">'+esc(p.brand)+' <i>·</i> '+p.status+'</span>'}
function img(name,alt,lazy=false){
 return '<img '+(lazy?'loading="lazy" ':'')+'src="media/'+name+'.webp" alt="'+esc(alt)+'">'
}
function art(v,r){
 return v.img.startsWith('$')?diagram(v.img,v.id):img(v.img,r.name+' · '+v.label+' · '+v.kind)
}
function title(name){return '<div class="title"><div><h1>'+name+'</h1></div></div>'}
function selectRoom(){
 return '<label class="select"><span class="sr">Change room</span><select id="roomPick">'+rooms.map(r=>'<option value="'+r.key+'" '+(r===room?'selected':'')+'>'+r.name+'</option>').join('')+'</select></label>'
}
function getView(v){
 if(!v.angles)return v
 return v.angles[prefs.angle]||v.angles[prefs.angle.endsWith('kitchen')?'Kitchen':'Balcony']||v.angles.Raised||v.angles['Size study']
}
const custom={gear:'$drawing',rack:'rack',infinity:'infinity',lager:'lager',even:'even',kgt:'$drawing',plie2:'$drawing',plie3:'$drawing'}
function findView(r,id){
 for(let v of r.views)if(v.id===id)return Object.values(v.angles||{v})[0]
 for(let v of r.views)for(let a of Object.values(v.angles||{v}))if(a.pins.some(p=>p[0]===id))return a
}
function thumb(v,r){
 const name=v.angles?Object.values(v.angles)[0].img:v.img
 return '<span class="thumb '+(v.angles&&name!=='$size'&&v.id!=='lakiq'?'tableCrop':'')+'">'+(name.startsWith('$')?diagram(name,v.id):img(name,'',true))+'</span>'
}
function option(v,i){
 let id=v.id,p=products[id],isTable=!!v.angles
 let caption=isTable?(id==='roxton'?'Tight fit · plan only':id==='lakiq'?'Raises to 23″':p.brand):v.kind
 return '<div class="option '+(i===index?'chosen':'')+'"><button data-choice="'+i+'" aria-pressed="'+(i===index)+'">'+thumb(v,room)+'<span><strong>'+v.label+'</strong><small>'+caption+'</small>'+(isTable?'<small>'+p.dim+'</small>':'')+'</span></button>'+shop(id,'Shop')+save(id)+'</div>'
}
function roomLink(r){
 const v=r.views[prefs.picks[r.key]]||r.views[0]
 return '<a href="#'+r.key+'" class="roomlink">'+thumb(v,r)+'<span>'+r.name+'</span></a>'
}
function pin([id,x,y],i){
 const name=id.startsWith('@')?byKey(id.slice(1)).name:products[id].name
 return '<button class="pin '+(id.startsWith('@')?'place':'')+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+esc(name)+'" data-pin="'+i+'" aria-expanded="false"><span></span></button>'
}
function renderRoom(){
 index=+prefs.picks[room.key]||0
 if(!room.views[index])index=0
 let v=room.views[index],isMap=room.key==='home'
 live=getView(v)
 const p=products[live.id]
 const views=v.angles?'<div class="angles">'+Object.entries(v.angles).map(([name,a])=>'<button data-angle="'+name+'" aria-pressed="'+(live===a)+'">'+name+'</button>').join('')+'</div>':''
 const more=room.items.filter(id=>!room.views.some(v=>v.id===id))
 const media='<div class="stage '+(live.img.startsWith('$')||['plan','rod','bins','preston','officeplan'].includes(live.img)?'drawing':'')+'"><div class="visual">'+art(live,room)+'<div id="dots">'+live.pins.map(pin).join('')+'</div></div><div id="bubble" hidden></div></div>'
 let pick=p?'<div class="picked"><div class="row"><div>'+meta(p)+'<h3>'+p.name+'</h3></div>'+save(live.id)+'</div><div class="dim">'+p.dim+'</div><details><summary>Details</summary><p>'+p.desc+'</p></details><div class="row">'+shop(live.id,'View at '+p.brand)+'</div></div>':''
 const side=isMap?'<div class="maplist">'+rooms.slice(1).map(roomLink).join('')+'</div>':(room.views.length>1?'<div class="options">'+room.views.map(option).join('')+'</div>':'')+pick
 const list=more.length?'<section class="below"><h2>Also in this room</h2><div class="more">'+more.map(id=>row(id,room,false)).join('')+'</div></section>':''
 const tab=room.name
 app.innerHTML='<div class="topline">'+title(tab,'')+selectRoom()+'</div>'+
 '<div class="layout"><section class="workspace">'+media+
 '<div class="tools"><span>'+live.kind+'</span><span class="toolset"><button data-dots aria-pressed="true">Hide dots</button><button data-zoom>Enlarge</button></span></div>'+views+
 '<div class="context">'+(live.note?'<p>'+live.note+'</p>':'')+'<details><summary>Placement notes</summary><p>'+room.note+'</p></details></div></section>'+
 '<aside><div class="row"><h2>'+room.section+'</h2>'+(room.key==='living'?'<a class="subtle" href="#deciding">All options</a>':'')+'</div>'+side+'</aside></div>'+list+
 '<div class="roomnav"><h2>Room by room</h2><div class="rail">'+rooms.filter(r=>r!==room&&r.key!=='home').map(roomLink).join('')+'</div></div>'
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
 const [id]=live.pins[+b.dataset.pin],el=$('#bubble'),at=b.getBoundingClientRect(),stage=$('.stage').getBoundingClientRect(),p=products[id],x=at.left+at.width/2-stage.left,y=at.top+at.height/2-stage.top
 activePin=b;b.setAttribute('aria-expanded','true')
 el.innerHTML='<button class="dismiss" data-dismiss aria-label="Close">×</button>'+(p?'<strong>'+p.name+'</strong><small>'+p.dim+' · '+(p.status==='Owned'?'Have it':p.status)+'</small><p>'+p.desc+'</p><div class="row">'+(p.url?shop(id):'<a href="#items/'+id+'">Item details</a>')+save(id)+'</div>':'<a href="#'+id.slice(1)+'">Open '+byKey(id.slice(1)).name+'</a>')
 el.hidden=false
 let top=y>el.offsetHeight+15?y-el.offsetHeight-12:y+12
 el.style.left=Math.min(Math.max(6,x-el.offsetWidth/2),stage.width-el.offsetWidth-6)+'px'
 el.style.top=Math.max(6,Math.min(top,stage.height-el.offsetHeight-6))+'px'
}
const groupFor=id=>rooms.find(r=>r.items.includes(id))
const crop={vista:[40,75,2.4],water:[40,75,2.4],cora:[40,75,2.4],jean:[76,58,2],kalina:[45,75,1.2],bic:[60,35,1.7],stools:[65,62,2.2],mirror:[21,50,1.9],stack:[68,60,1.7],rack0:[23,73,1.55]}
function preview(id,r){
 const v=findView(r,id),src=custom[id]||v?.img,p=products[id]
 if(!src)return ''
 let cap=custom[id]?(src==='$drawing'?'Schematic':'Product photo'):v.kind
 let focus=crop[id],style=''
 if(focus)style=' style="--px:'+focus[0]+'%;--py:'+focus[1]+'%;--scale:'+focus[2]+'"'
 const visual=src.startsWith('$')?diagram(src,id):img(src,p.name+' · '+cap,true)
 return '<figure><div class="preview"'+style+'>'+visual+'</div><figcaption>'+cap+' &nbsp; / &nbsp; '+r.name+'</figcaption></figure>'
}
function row(id,r,showPreview){
 const p=products[id],v=findView(r,id),vid=r.views.findIndex(o=>Object.values(o.angles||{o}).includes(v))
 return '<div class="record"><div class="row"><div><strong>'+p.name+'</strong>'+meta(p)+'</div><div class="actions">'+shop(id)+save(id)+'</div></div>'+
 '<details data-detail="'+id+'" '+(openKey===id?'open':'')+'><summary>Details</summary>'+(showPreview||custom[id]?preview(id,r):'')+
 '<div class="dim">'+p.dim+'</div><p>'+p.desc+'</p><div class="row">'+(vid>=0?'<button class="textbtn" data-see="'+r.key+':'+vid+':'+v.img+'">See in '+r.name.toLowerCase()+'</button>':'<a href="#'+r.key+'">Open '+r.name.toLowerCase()+'</a>') +shop(id,'Shop')+'</div></details></div>'
}
function buildList(){
 const deciding=route==='deciding'
 app.innerHTML=title(deciding?'Still deciding':'Item list',deciding?'Furniture & storage':'All rooms')+
 '<p class="intro">'+(deciding?'Open Details for the preview, measurements and shop link.':'Search the room guide, including owned pieces and placement notes.')+' Use the heart to shortlist a piece.</p>'+
 '<div class="filters"><input type="search" id="search" placeholder="Find a piece" aria-label="Search items" value="'+esc(query)+'"><label class="select"><select id="group" aria-label="Filter by room"><option value="all">All rooms</option>'+rooms.slice(1).map(r=>'<option value="'+r.key+'" '+(group===r.key?'selected':'')+'>'+r.name+'</option>').join('')+'</select></label><div class="angles">'+(deciding?['All','Shortlist']:['All','Shortlist','With links','Owned']).map(f=>'<button data-filter="'+f+'" aria-pressed="'+(filter===f)+'">'+f+'</button>').join('')+'</div></div><div id="results"></div>'
 $('#search').oninput=e=>{query=e.target.value;openKey=null;results()}
 results()
}
function results(){
 let out='',n=0
 for(let r of rooms.slice(1)){
  if(group!=='all'&&r.key!==group)continue
  const ids=Object.keys(products).filter(id=>{
   const p=products[id]
   if(group==='all'?groupFor(id)!==r:!r.items.includes(id))return false
   if(route==='deciding'&&['Owned','Placement'].includes(p.status))return false
   if(filter==='Shortlist'&&!prefs.saved.includes(id)||filter==='With links'&&!p.url||filter==='Owned'&&p.status!=='Owned')return false
   return [p.name,p.brand,p.dim,p.desc,r.name,r.section].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  })
  if(!ids.length)continue
  n+=ids.length
  out+='<section class="listgroup"><h2><a href="#'+r.key+'">'+r.name+'</a></h2><div class="entries">'+ids.map(id=>row(id,r,true)).join('')+'</div></section>'
 }
 $('#results').innerHTML=out||'<p class="empty">No matches. Try another room or filter.</p>'
 $('#announce').textContent=n+' items'
}
function routeTo(){
 hidePin()
 let [key,item]=location.hash.slice(1).split('/')
 if(!byKey(key)&&!['items','deciding'].includes(key))key='living'
 route=key;room=byKey(key);filter='All';query='';group='all';openKey=item&&Object.hasOwn(products,item)?item:null
 if(key==='deciding'&&!item)openKey=byKey('living').views[prefs.picks.living||0].id
 if(key==='living'&&['roxton','lakiq'].includes(item)){
   prefs.picks.living=byKey('living').views.findIndex(v=>v.id===item)
   prefs.angle=item==='lakiq'?'Raised':'Size study'
 }
 if(room)renderRoom();else buildList()
 let tab=room?(key==='home'?'plan':'rooms'):(key==='deciding'?'decide':'items')
 all('nav a').forEach(a=>a.id==='n-'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 document.title=(room?.name||(key==='deciding'?'Still deciding':'Item list'))+' · Mockups'
 window.scrollTo(0,0)
 if(item&&openKey&&!room)document.querySelector('[data-detail="'+openKey+'"]')?.closest('.record').scrollIntoView({block:'start'})
}
function rerender(focus){
 hidePin();renderRoom()
 $(focus)?.focus({preventScroll:true})
 if(matchMedia('(max-width: 880px)').matches&&$('.stage').getBoundingClientRect().top<0)$('.stage').scrollIntoView({block:'start'})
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
 if('save' in d){
  let id=d.save,s=prefs.saved,i=s.indexOf(id);if(i<0)s.push(id);else s.splice(i,1)
  tell('heart-'+id,s.includes(id)?'yes':'no');all('[data-save="'+id+'"]').forEach(k=>k.setAttribute('aria-pressed',s.includes(id)))
  $('#announce').textContent=products[id].name+(i<0?' shortlisted':' removed from shortlist')
  if(filter==='Shortlist'&&!room)results()
 }else if('pin' in d){let id=live.pins[+d.pin][0];if(id.startsWith('@'))location.hash=id.slice(1);else showPin(b)}
 else if('dismiss' in d)hidePin()
 else if('choice' in d){
  let v=room.views[+d.choice]
  if(v.id==='roxton')prefs.angle='Size study'
  if(v.id==='lakiq'&&prefs.angle!=='Size study'&&!v.angles[prefs.angle])prefs.angle='Raised'
  if(v.angles&&prefs.angle.startsWith('Dusk')&&!v.angles[prefs.angle])prefs.angle=prefs.angle.endsWith('kitchen')?'Kitchen':'Balcony'
  pick(room.key,+d.choice);rerender('[data-choice="'+d.choice+'"]')
  $('#announce').textContent=v.label+' · '+live.kind
 }else if('angle' in d){prefs.angle=d.angle;rerender('[data-angle="'+d.angle+'"]')}
 else if('dots' in d){let el=$('#dots');el.hidden=!el.hidden;b.textContent=el.hidden?'Show dots':'Hide dots';b.setAttribute('aria-pressed',!el.hidden)}
 else if('zoom' in d){$('#zoomArt').innerHTML=art(live,room);$('#zoom').showModal()}
 else if('close' in d)$('#zoom').close()
 else if('filter' in d){filter=d.filter;openKey=null;buildList()}
 else if('see' in d){
  const [k,n,img]=d.see.split(':'),v=byKey(k).views[+n];pick(k,+n)
  if(v.angles)prefs.angle=Object.keys(v.angles).find(key=>v.angles[key].img===img)||'Balcony'
  if(location.hash==='#'+k)routeTo();else location.hash=k
 }
})
window.addEventListener('hashchange',routeTo)
window.addEventListener('resize',hidePin)
routeTo()

if(parent!==window)parent.postMessage({type:'mockup-ready'},'*')
