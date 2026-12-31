// Rebuild the public preview list and invalidate stale browser assets together.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const base=new URL('./',import.meta.url)
const read=file=>readFileSync(new URL(file,base),'utf8')
function update(file,content){
 if(process.argv.includes('--check'))assert.equal(read(file)===content,true,'Resync '+file)
 else if(read(file)!==content)writeFileSync(new URL(file,base),content)
}
const source=read('catalog.js')+'\n'+read('placement.js')
const {rooms,products,groupFor,findView,custom,pairFor,pairedViews,tableImage,decidingItem}=runInNewContext(
 source+"\n;setIslandView(rooms.find(r=>r.key==='living').views[0]);"+'({rooms,products,groupFor,findView,custom,pairFor,pairedViews,tableImage,decidingItem})'
)
const media=readdirSync(new URL('media/',base)).filter(n=>n.endsWith('.webp')).sort()
function path(name){
 assert(media.includes(name+'.webp'),'Missing image for '+name)
 return 'mockups/media/'+name+'.webp'
}
const used=new Set()
for(const r of rooms)for(const v of r.views){
 if(!v.pairs)continue
 assert.equal(groupFor(v.id).key,r.key,'Wrong room for '+v.id)
 assert.equal(v.pairs['Both angles']?.length,2,v.id)
 for(const {views} of pairedViews(v)){
  assert.equal(views.length,2,v.id)
  for(const {frame} of views){
   assert(frame&&frame.id===v.id&&frame.pins.some(([key])=>key===v.id),'Wrong pin for '+v.id)
   assert(!used.has(frame.img),'Repeated room image '+frame.img)
   used.add(frame.img)
   path(frame.img)
   if(frame.bareImage)path(frame.bareImage)
  }
 }
 if(r.key==='living')assert(products[v.id].url?.startsWith('https://'),'Missing store for '+v.id)
}
const rows=[]
for(const [id,p] of Object.entries(products)){
 if(p.status==='Bought'){
  assert(Number.isInteger(p.quantity)&&p.quantity>0,'Missing quantity for '+id)
  assert(p.url?.startsWith('https://')&&pairFor(groupFor(id),p.shownWith||id),'Missing purchase reference for '+id)
 }
 if(!decidingItem(id))continue
 const r=groupFor(id),v=findView(r,id),pair=pairFor(r,id)
 const src=custom[id]||v?.img
 assert(src,'Missing preview for '+id)
 const kind=custom[id]?(src.startsWith('$')?'Schematic':'Product photo'):v.kind
 const image=path(src.startsWith('$')?'study-'+id:src)
 const detail='mockups/index.html#'
 const entry={id,title:p.name,brand:p.brand,room:r.name,kind,image,details:detail+'deciding/'+id,shop:p.url}
 if(pair){
  entry.roomLink=detail+r.key+'/'+id
  if(pair.angles.Depth)entry.depthLink=entry.roomLink+'/depth'
  const views=pairedViews(pair).map(({mode,views})=>[mode,views.map(({label,frame})=>({label,image:path(frame.img)}))])
  entry.angles=views.find(([key])=>key==='Both angles')[1]
  const others=views.filter(([key])=>key!=='Both angles')
  if(others.length)entry.alternates=Object.fromEntries(others)
  if(tableImage(r,id)){
   entry.thumbnailSource=path(tableImage(r,id))
   entry.dimensions=p.dim
   if(pair.angles['Size study'])entry.sizeLink=entry.roomLink+'/size'
   if(pair.angles['Drawer open'])entry.drawerLink=entry.roomLink+'/drawer'
  }
 }
 rows.push(entry)
}
update('previews.json',JSON.stringify(rows,null,2)+'\n')
const hash=createHash('sha256')
const html=read('index.html')
const asset=/((?:src|href)="([\w.-]+\.(?:js|css)))(?:\?v=[\da-f]+)?"/g
const files=[...html.matchAll(asset)].map(m=>m[2])
for(const file of [...files,...media.map(n=>'media/'+n)])hash.update(file).update(readFileSync(new URL(file,base)))
const tag=hash.digest('hex').slice(0,12)
update('index.html',html.replace(asset,(_,prefix)=>prefix+'?v='+tag+'"'))
console.log(rows.length+' previews, '+used.size+' paired images, revision '+tag)

