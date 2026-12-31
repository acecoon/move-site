'use strict'
// The room, the lists and the public preview index share these lookups.
const custom={gear:'$drawing',rack:'rack',infinity:'infinity',lager:'lager',even:'even',kgt:'$drawing',plie2:'$drawing',plie3:'$drawing'}
const groupFor=id=>rooms.find(r=>r.views.some(v=>v.id===id))||rooms.find(r=>r.items.includes(id))
// Keep earlier comparisons accessible when a purchase settles a choice.
const bought=id=>products[id]?.status==='Bought'
const alternative=id=>bought(products[id]?.compareTo)
const decidingItem=id=>products[id]?.status==='Considering'&&!alternative(id)
const purchasedView=r=>r.views.find(v=>v.pairs&&bought(v.id))
function findView(r,id){
 for(let v of r.views)if(v.id===id)return Object.values(v.angles||{v})[0]
 const current=purchasedView(r)
 for(const v of current?[current,...r.views]:r.views){
  for(const a of Object.values(v.angles||{v}))if(a.pins.some(p=>p[0]===id))return a
 }
}
function pairFor(r,id){
 return r.views.find(v=>v.id===id&&v.pairs)
}
function tableImage(r,id){
 const v=r.key==='living'&&pairFor(r,id)
 return v?v.angles[v.pairs['Both angles'][1]].img:null
}
function pairedViews(v){
 return Object.entries(v.pairs).map(([mode,labels])=>({
  mode,views:labels.map(label=>({label,frame:v.angles[label]}))
 }))
}
// The island camera faces the same seating area as the living room.
function setIslandView(table){
 const living=rooms.find(r=>r.key==='living'),kitchen=rooms.find(r=>r.key==='kitchen')
 const image=tableImage(living,table.id)
 const view=kitchen.views.find(v=>v.id==='stools')
 if(!image||!view)return
 const isTable=id=>!!tableImage(living,id)
 view.img=image
 view.pins=view.pins.map(pin=>isTable(pin[0])?[table.id,...pin.slice(1)]:pin)
 kitchen.items=kitchen.items.map(id=>isTable(id)?table.id:id)
}
