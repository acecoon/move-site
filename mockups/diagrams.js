let graphic=0
function gothamInches(){
 const {metric,travelCm}=products.gotham
 return [metric[0],metric[1],travelCm].map(cm=>cm/2.54)
}
function diagram(type,id){
 const g='silver'+(++graphic),m='url(#'+g+')'
 function svg(w,h,body,title){
  return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+title+'" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><defs><linearGradient id="'+g+'"><stop stop-color="#90918f"/><stop offset=".23" stop-color="#e0dfdc"/><stop offset=".58" stop-color="#aaa9a5"/><stop offset=".85" stop-color="#d8d8d6"/><stop offset="1" stop-color="#aaa9a6"/></linearGradient></defs><path fill="#f5f4f1" d="M0 0H'+w+'V'+h+'H0Z"/>'+body+'</svg>'
 }
 const box=(x,y,w,h,c,r=0,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'"/>'
 const line=(x,y,a,b,c='#777772',w=1)=>'<path fill="none" d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'"/>'
 const txt=(x,y,t,s=20,c='#323632')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+s+'" font-family="Helvetica,Arial,sans-serif">'+t+'</text>'
 function dim(cx,y,w,t){return line(cx-w/2,y,cx+w/2,y)+line(cx-w/2,y-7,cx-w/2,y+7)+line(cx+w/2,y-7,cx+w/2,y+7)+box(cx-55,y-16,110,32,'#f5f4f1')+txt(cx,y+7,t,21)}
 if(type==='$windowSizes'){
  // Scale the listed outer dimensions together, without estimating the window span.
  const edge='#545855',unit=2.32,mid=352,floor=266
  const face=(width,height,c,lineColor)=>{
   const x=mid-width*unit/2,y=floor-height*unit
   return '<rect x="'+x+'" y="'+y+'" width="'+width*unit+'" height="'+height*unit+'" rx="1" stroke-width="3" stroke="'+lineColor+'" fill="'+c+'"/>'
  }
  let b=face(251,75,'#dededa',edge)+face(240,83,'#a7c5ba88','#14532d')
  b+=txt(mid,44,'Window elevation',27)+txt(mid,152,'Plié     240 × 83 cm',26,'#14532d')+txt(mid,209,'Stack 086     251 × 75 cm',26,edge)
  b+=line(32,floor+2,672,floor+2,edge,2)+txt(mid,309,'Centered with 5.5 cm more room per end',22)
  b+=txt(mid,379,'Depth from the wall',27)+line(52,404,52,552,edge,3)
  b+=box(52,418,35*unit,47,'#14532d')+txt(372,450,'Plié     35 cm  /  13.8″',25,'#14532d')
  b+=box(52,487,38*unit,47,edge)+txt(372,519,'Stack 086     38 cm  /  15″',25,edge)
  return svg(704,577,b,'Both Plié pieces are 240 cm wide, 83 high and 35 deep. Stack 086 is 251 wide, 75 high and 38 deep.')
 }
 if(type==='$map'){
  let b='',wall='#858984'
  const space=(x,y,w,h,color='#e7e8e5')=>box(x,y,w,h,color,3,wall)
  b+=space(32,32,334,222)+space(32,32,112,65,'#d6d9d4')+space(370,32,272,185)+space(646,32,124,185)
  b+=space(368,221,402,86,'#e1e6dd')+space(32,258,332,318)+space(32,580,332,316)+space(32,900,332,108)
  b+=space(462,310,205,118)+space(462,432,205,207)+space(369,643,298,365)
  b+=box(85,456,209,61,'#b7bcb6')+box(50,640,42,201,'#aab3ac')+box(123,631,77,211,'#bebfba')+box(171,631,97,58,'#bebfba')+box(212,719,44,102,'#abb0aa')+box(324,662,27,159,'#bbb')
  b+=box(499,739,154,157,'#b6bbb6')+box(382,741,34,146,'#b6bbb6')+box(41,190,246,47,'#b6bbb6')+box(50,107,49,70,'#b6bbb6')+box(647,280,88,17,'#a1aba4')
  b+=box(462,310,202,36,'#cfd2cd')+box(470,459,56,124,'#c7cbc6')+box(520,55,94,128,'#c7cbc6')
  return svg(800,1040,b,'Approximate room positions. Choose a dot to visit a room.')
 }
 if(type==='$balcony'){
  let b=dim(400,86,636,'159″')+box(82,150,636,232,'#e2e4e0',1,'#535c53')
  for(let x=106;x<710;x+=31)b+=line(x,151,x,381,'#caccce')
  b+=line(82,378,718,378,'#69716a',9)+txt(400,440,'58″ deep  /  keep the door clear',23)
  return svg(800,498,b,'Balcony floor, dimensions taken from the plan')
 }
 if(type==='$drawer'){
  // The retailer rounds to half inches. Scale the drawer using Tonelli's metric drawing.
  const [length,depth,travel]=gothamInches()
  const origin=334,top=375-length*2,end=origin+depth*4,open=end+travel*4,h=length*4
  const gap=Math.round((560-open)/4),green='#14532d',ink='#262927'
  let b=box(97,42,444,490,'#e8e5df')+box(104,55,166,476,'#c7c4bd',6)+box(256,55,154,164,'#c7c4bd',6)
  b+=txt(400,29,'Gotham 130   /   Drawer open',24)+txt(330,143,'Chaise',24)+txt(186,370,'119″ sofa',23)
  b+=box(560,139,68,320,'#333532',2)+'<text transform="translate(603 345) rotate(-90)" font-family="Arial" font-size="21" fill="white">TV unit</text>'
  b+=line(52,531,740,531,'#535751',3)+txt(415,574,'Balcony wall',24)
  b+=box(origin,top,end-origin,h,ink,2)+box(origin+5,top+5,end-origin-10,h-10,'#505450',1)
  b+=box(end,top+3,open-end,h-6,'#bed5c6',1,green)+box(open-6,top,6,h,m,1,green)
  b+='<text transform="translate(477 377) rotate(-90)" text-anchor="middle" font-family="Arial" font-size="20" fill="'+green+'">17.7″ drawer</text>'
  b+=line(270,403,origin,403,ink,2)+txt(302,393,'16″',21)
  b+=line(open,403,560,403,green,2)+txt((open+560)/2,393,'≈'+gap+'″',21,green)
  b+=txt(400,616,'TV side   ·   ≈31″ closed   /   ≈'+gap+'″ open',25,green)
  return svg(800,648,b,'Estimated clearance to the TV unit with the drawer open is about '+gap+' inches.')
 }

 if(type==='$size'){
  // Reconstructed from the 119-inch sectional on the furniture plan.
  const [length,depth]=id==='gotham'?gothamInches():products[id].dim.replace('″','').split(' × ').map(Number)
  const x=334,y=375-length*2,w=depth*4,h=length*4
  const margin=+((78-length)/2).toFixed(1),accent=id==='roxton'?'#b82512':'#14532d'
  let b=box(97,42,444,490,'#e8e5df')+box(104,55,166,476,'#c7c4bd',6)+box(256,55,154,164,'#c7c4bd',6)
  b+=line(52,531,740,531,'#535751',3)+txt(415,575,'Balcony wall',25)
  b+=txt(330,143,'Chaise',24)+txt(187,368,'119″ sofa',23)
  b+=box(560,139,68,320,'#333532',2)+'<text transform="translate(603 345) rotate(-90)" font-family="Arial" font-size="21" fill="#fff">TV unit</text>'
  b+=box(x+3,y+4,w,h,'#c4c2be')+box(x,y,w,h,id==='water'?m:'#2c302f',2)
  if(id!=='water')b+=box(x+8,y+8,w-16,h-16,id==='roxton'?'#999d9d':id==='gotham'?'#505450':id==='lakiq'?'#39393b':'#c2cbcb',1)
  if(id==='roxton')for(let i=1;i<3;i++)b+=line(x+8,y+h*i/3,x+w-8,y+h*i/3,'#575858',2)
  b+=line(680,219,680,531)+line(667,219,693,219)+line(667,531,693,531)+box(641,350,82,48,'#f5f4f1')+txt(682,383,'≈78″',24)
  b+=line(430,219,430,y,accent,3)+line(430,y+h,430,531,accent,3)
  b+=txt(521,209,'≈'+margin+'″',25,accent)+txt(521,518,'≈'+margin+'″',25,accent)
  b+=txt(397,29,(id==='lakiq'?'LAKIQ lift-top':products[id].name)+'   /   '+(id==='gotham'?length.toFixed(1):length)+' × '+(id==='gotham'?depth.toFixed(1):depth)+'″',24)
  return svg(800,604,b,products[id].name+' between the chaise and the balcony wall. About '+margin+' inches left at each end.')
 }
 if(type==='$console'){
  let b=dim(400,60,674,'168½″')+line(63,106,63,416)+line(737,106,737,416)+line(63,416,737,416)
  b+=box(228,252,344,10,'#202221')+box(231,262,6,154,'#202221')+box(563,262,6,154,'#202221')+dim(400,208,344,'86″')
  return svg(800,480,b,'Console width on the wall across from the island')
 }
 if(type==='$deckWall'){
  // Illustrative deck sizes, not a measurement of the usable plaster.
  const rows=[['#171717','#39483d','#97bfe8','#ed9f3d','#efcd2e','#31591d','#388450','#f6f6f2','#252525','#dfdeda','#474747'],
   ['#455160','#102b36','#bd1f30','#af695f','#483837','#60923f','#f1efea','#a5c7cc','#242524','#eeeae7']]
  const unit=6,deck=8.25*unit,len=32*unit,gap=unit,span=11*deck+10*gap,ht=2*len+2*unit
  const left=46,top=80,right=left+span,edge='#595b56'
  let b=dim(left+span/2,40,span,'100¾″')
  rows.forEach((row,j)=>row.forEach((color,i)=>{
   const x=left+i*(deck+gap),y=top+j*(len+unit*2)
   b+=box(x+2,y+3,deck,len,'#dedbd5',deck/2)+box(x,y,deck,len,color,deck/2,'#aaa69f')
   for(let d of [30,42,len-42,len-30])for(let u of [-7,7]){
    b+='<circle cx="'+(x+deck/2+u)+'" cy="'+(y+d)+'" r="1.4" fill="#a59f94"/>'
   }
  }))
  b+=line(692,top,692,top+ht,edge)+line(684,top,700,top,edge)+line(684,top+ht,700,top+ht,edge)
  b+=box(658,top+ht/2-20,68,40,'#f5f4f1')+txt(692,top+ht/2+9,'66″',25)
  b+=txt(370,536,'11 above  ·  10 below',29,'#1f2621')+txt(370,580,'Assumes 8¼ × 32″ decks, 1″ apart, 2″ between rows',24)
  return svg(740,616,b,'Approximate layout of 21 vertical decks. The lower right spot stays open.')
 }
 if(type==='$shelf'){
  let w=+id.slice(1),x=330-w*5,b=dim(330,34,w*10,w+'″')
  for(let y of [102,275])b+=box(x,y+5,w*10,10,'#dededb')+box(x,y,w*10,6,m,1,'#8a8b87')
  b+='<path fill="#202122" d="M204 274L212 188Q214 181 220 181H310L315 188L323 274Z"/><path d="M237 202C237 126 288 126 288 202" fill="none" stroke="#242524" stroke-width="7"/><path d="M211 203L262 214L316 203M217 194H311" stroke="#666560" fill="none"/><path d="M207 265H319" stroke="#393939" stroke-width="3"/>'
  b+=box(254,206,18,10,m)+box(387,94,69,8,'#242426',2)+box(397,86,54,8,'#49372e',2)+box(280,97,68,5,m)
  b+='<path d="M210 80q15-5 31 1q12-6 31 0q-4 24-19 17l-12-12q-6 20-23 10Z" fill="#2c2b2a"/>'
  b+=line(28,642,632,642,'#c5c4c0',2)+box(28,643,604,14,'#e3e2dc')
  for(let y of [363,501]){
   b+=box(143,y,374,137,m,1,'#999')+box(148,y+5,364,126,'#92928e')
   for(let i=0;i<8;i++){
    let X=153+45*i,C=['#e6e3db','#222323','#c9c5be','#343333'][(Math.floor(i/2)+(y===363?0:1))%4]
    b+=box(X,y+19+i%2*3,39,104,'#dbd9d4',19)+box(X+3,y+22+i%2*3,33,100,C,15)
    for(let j=0;j<4;j++)b+=line(X+11,y+51+j*7,X+28,y+51+j*7,'#a09e98',2)
   }
   b+=box(143,y+87,374,50,m,1,'#8b8b87')
  }
  b+=dim(330,690,374,'37.4″')+line(70,106,70,275)+line(64,106,76,106)+line(64,275,76,275)+box(40,174,60,32,'#f5f4f1')+txt(70,197,'17″')
  return svg(660,726,b,w+' inch shelves with bag, keys and two upright racks')
 }
 if(id==='gear'){
  let b=dim(400,38,594,'66″')+box(103,128,594,12,'#252524')+box(103,229,164,11,'#252524')+box(526,229,171,11,'#252524')
  b+=box(103,424,594,12,'#252524')+box(111,436,15,161,'#2d2c2b')+box(674,436,15,161,'#2d2c2b')
  b+=box(272,244,256,141,'#111',7)+box(379,383,42,39,'#777')+box(342,418,116,6,'#777')
  for(let i of [142,550])b+=box(i,171,90,58,'#363634',6)+box(i+27,163,37,13,'#222',3)
  b+=box(350,70,101,58,'#2c2c2a',8)+box(460,77,90,51,'#484742',6)
  return svg(800,615,b,'Black shelves above the desktop monitor and desk')
 }
 const n=id==='plie2'?2:3
 let b=''
 if(id==='kgt'){
  b=box(75,170,650,63,m)
  for(let k=0;k<3;k++)b+=box(78+216*k,174,212,55,m,0,'#8b8a88')+box(158+216*k,174,50,5,'#494945')
  b+=dim(400,117,650,'45.7″')
 }else{
  for(let i=0;i<n;i++)b+=box(125,60+(260/(n-1))*i,550,14,m,1,'#93938f')
  b+=box(125,60,8,274,m)+box(667,60,8,274,m)
 }
 return svg(800,395,b,products[id].name+' schematic')
}
