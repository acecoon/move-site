'use strict'
// Pixel landmarks on the near ends in each hallway view, normalized to 860 wide.
// The dimension bars below the perspective use one scale for all three depths.
const shelfEnds={
 s36:[[116,58,155,54],[116,278,159,281]],
 s42:[[96,52,139,50],[99,271,151,275]],
 s48:[[83,57,119,50],[68,278,115,282]]
}
function depthGuide(id){
 const [upper,lower]=shelfEnds[id]
 const items=[
  {name:'Upper shelf',size:8,edge:upper},
  {name:'Bag shelf',size:10,edge:lower},
  {name:'Upright rack',size:17/2.54,edge:id==='s42'?[118,343,147,345]:[123,348,154,351]}
 ]
 const ink='#1c2220',paper='#f8f7f3',green='#14532d',red='#e10600'
 const type=(x,y,label,size,color=ink,anchor='middle',weight=500)=>
  '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'">'+label+'</text>'
 const path=(d,color,width)=>'<path d="'+d+'" stroke="'+color+'" fill="none" stroke-width="'+width+'"/>'
 const rect=(x,y,w,h,fill,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>'
 let marks='',scale=''
 const hall=44.25,start=34,span=792
 items.forEach(({name,size,edge},i)=>{
  const [x,y,x2,y2]=edge,mid=(x+x2)/2,top=i===1?Math.min(y,y2)-69:Math.max(y,y2)+24
  const label=Number(size.toFixed(1))+'″',w=i===2?104:88
  const bar='M'+x+' '+y+'L'+x2+' '+y2+'M'+x+' '+(y-8)+'v16M'+x2+' '+(y2-8)+'v16'
  const stem='M'+mid+' '+((y+y2)/2)+'V'+(i===1?top+46:top)
  marks+=path(stem,'white',5)+path(stem,ink,2)+path(bar,'#fff',7)+path(bar,red,3.6)
  marks+=rect(mid-w/2,top,w,46,ink,8)+type(mid,top+34,label,32,'white','middle',600)
  const y0=659+i*68,depth=span*size/hall,available=i===2?'≈ 37.6″':(hall-size-.25)+'¼″'
  scale+=rect(start,y0,span,55,'#e3eee7',5)+rect(start,y0,depth,55,ink,4)
  scale+=type(start+depth/2,y0+38,label,30,'white','middle',600)
  scale+=type(start+depth+23,y0+37,name,28,ink,'start')
  scale+=type(start+span-20,y0+38,available,31,green,'end',600)
 })
 const title=type(start,628,'If the entry is 44¼″ wide',33,ink,'start',600)
 const clear=type(start+span,627,'Space left',26,green,'end',600)
 const note=type(start,899,'The plan labels the main hall. Check the width at the shelves.',25,ink,'start')
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 925" role="img" aria-label="Shelf depths at the entrance. The upper shelf projects 8 inches, the bag shelf 10 inches and the upright rack about 6.7 inches. If this segment is 44 and one quarter inches wide, the bag shelf leaves 34 and one quarter inches." font-family="Jost, Helvetica Neue, Helvetica, Arial, sans-serif">'+marks+rect(0,571,860,354,paper)+title+clear+scale+note+'</svg>'
}
