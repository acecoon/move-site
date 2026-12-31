'use strict'
// These are the existing comparison photographs in the public gallery.
// Keep every layout local to the viewer. No upload, storage or external requests.
const wallCameras={
 s42A:       ['s42Clear',         1110,1151,264,439,234,451],
 printWall:  ['printWallClear',    241, 452,220,703,328,608],
 printDetail:['printDetailClear',  273, 897, 68,945,304,675]
}
// Projected corners of the four frame faces in the original public close-up.
// Each surface is described by left/right x and its top/bottom at each edge.
const frameFaces=[
 [155,498,64,790,185,729],[545,745,199,721,268,686],
 [774,909,278,681,324,658],[929,1023,331,654,363,638]
]
function wallPoint(q,t){
 const [x,r,top,bottom,tip,end]=q
 const fraction=t*(bottom-top)/((1-t)*(end-tip)+t*(bottom-top))
 return [x+(r-x)*fraction,top+(tip-top)*fraction,bottom+(end-bottom)*fraction]
}
function wallTile(plane,col,row){
 const gutter=.085,span=(1-gutter)/2
 const left=wallPoint(plane,col*(span+gutter)),right=wallPoint(plane,col*(span+gutter)+span)
 const from=row*(span+gutter),to=from+span
 const h=(a,p)=>a[1]+(a[2]-a[1])*p
 return [left[0],right[0],h(left,from),h(left,to),h(right,from),h(right,to)]
}
function paintWallTile(ctx,source,face,tile){
 const [l,r,t,b,u,v]=tile
 const edge=Math.max(1,(b-t+v-u)/145)
 ctx.save()
 ctx.shadowColor='rgba(36,20,13,.38)'
 ctx.shadowOffsetX=-edge*1.2
 ctx.shadowOffsetY=edge*2.2
 ctx.shadowBlur=edge*2.9
 ctx.fillStyle='#181511'
 ctx.beginPath()
 ctx.moveTo(l-edge,t)
 ctx.lineTo(r+edge,u)
 ctx.lineTo(r+edge,v+edge)
 ctx.lineTo(l-edge,b+edge)
 ctx.closePath()
 ctx.fill()
 ctx.restore()
 // Slivers follow the convergence of the wall and the camera in the source.
 for(let x=Math.ceil(l);x<r;x++){
  const s=(x+.5-l)/(r-l)
  const y=t+(u-t)*s,base=b+(v-b)*s
  const f=s*(v-u)/((1-s)*(b-t)+s*(v-u))
  const p=wallPoint(face,Math.min(1,Math.max(0,f)))
  const sw=Math.max(1,(face[1]-face[0])/(r-l))
  ctx.drawImage(source,Math.max(face[0],Math.min(face[1]-sw,p[0]-sw/2)),p[1],sw,p[2]-p[1],x,y,1,base-y)
 }
}
const wallCache=new Map()
function loadWallPhoto(key,cors=true){
 return new Promise((resolve,reject)=>{
  const image=new Image()
  if(cors)image.crossOrigin='anonymous'
  image.onload=()=>resolve(image)
  image.onerror=()=>cors?resolve(loadWallPhoto(key,false)):reject(new Error('The wall photograph could not be loaded.'))
  image.src='media/'+key+'.webp'+assetQuery
 })
}
function wallPreview(key){
 if(wallCache.has(key))return wallCache.get(key)
 const [background,...surface]=wallCameras[key]
 const build=Promise.all([loadWallPhoto(background),loadWallPhoto('printDetail')]).then(([base,detail])=>{
  const canvas=document.createElement('canvas')
  canvas.width=1536
  canvas.height=1024
  const ctx=canvas.getContext('2d')
  ctx.drawImage(base,0,0,canvas.width,canvas.height)
  for(const [i,index] of [2,3,0,1].entries()){
   paintWallTile(ctx,detail,frameFaces[index],wallTile(surface,i%2,i>>1))
  }
  try{return canvas.toDataURL('image/jpeg',.95)}catch{return canvas}
 }).catch(err=>{wallCache.delete(key);throw err})
 wallCache.set(key,build)
 return build
}
function prepareWallViews(parentNode){
 for(const image of parentNode.querySelectorAll('img[data-wall-camera]')){
  if(image.dataset.started)continue
  image.dataset.started='yes'
  const key=image.dataset.wallCamera
  const link=image.closest('.visual')?.querySelector('.saveView')
  if(link)link.hidden=true
  wallPreview(key).then(src=>{
   if(!image.isConnected)return
   if(typeof src!=='string'){
    // Embedded views may display the same photographs but disallow exports.
    const copy=document.createElement('canvas')
    copy.width=src.width
    copy.height=src.height
    copy.setAttribute('role','img')
    copy.setAttribute('aria-label',image.alt)
    copy.className='wallCanvas'
    copy.getContext('2d').drawImage(src,0,0)
    image.replaceWith(copy)
    if(link){
     link.removeAttribute('download')
     link.href=location.href
     link.textContent='Open view ↗'
     link.setAttribute('aria-label','Open view in a separate tab')
     link.hidden=false
    }
    return
   }
   image.src=src
   if(link){
    link.href=src
    link.download=key+'-grid.jpg'
    link.hidden=false
   }
  }).catch(()=>{
   if(!image.isConnected)return
   const retry=document.createElement('button')
   retry.className='wallRetry'
   retry.textContent='Reload picture grid'
   retry.onclick=()=>{
    retry.remove()
    delete image.dataset.started
    prepareWallViews(image.parentNode)
   }
   image.insertAdjacentElement('afterend',retry)
  })
 }
}
function wallLayoutNote(key){
 if(key==='grid')return 'Two over two. Center the group on the clear wall and leave space for trim, switches and door swings.'
 if(key==='row')return 'Single row for comparison. Check the length of the clear wall before hanging.'
 return 'Same view without the four prints.'
}
function wallFit(values,number,layout){
 const width=number('width'),height=number('height'),gap=number('gap',true),wall=number('wall')
 if([width,height,gap,wall].some(Number.isNaN))return 'Use positive dimensions and a gap of zero or more.'
 if(!width||!height||gap===null)return 'Enter a frame width, frame height and gap to check the spacing.'
 const grid=layout!=='row'
 const span=grid?2*width+gap:4*width+3*gap
 const rise=grid?2*height+gap:height
 const intro=(grid?'Grid':'Row')+' · '+asInches(span)+' wide × '+asInches(rise)+' high. '
 if(!wall)return intro+'Add the clear wall width to see the side margins.'
 const spare=wall-span
 if(spare< -1e-7)return intro+'Too wide by '+asInches(-spare)+'.'
 if(spare<1e-7)return intro+'No room at the sides.'
 return intro+asInches(spare/2)+' at each side when centered.'
}
