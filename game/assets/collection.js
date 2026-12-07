const collections=[
 ['Roseraie','#d95389','#ffe1a6','#ac6556','#f5bdad','#b86d5a','roses'],
 ['Nuit étoilée','#6548a2','#e9d1ff','#514260','#a279bd','#634562','étoiles'],
 ['Lagune','#218e9c','#bff6e9','#79a5aa','#bff3e3','#328791','coquillages'],
 ['Cerisier','#e78092','#ffe6f1','#bc797f','#ffb3c5','#bd5578','pétales'],
 ['Forêt féerique','#55874f','#dcf1a8','#947050','#bad6a0','#50754c','feuilles'],
 ['Ambre et miel','#bd7936','#fff0a3','#ce9252','#ffdd8a','#bb7b37','diamants'],
 ['Givre','#6297cc','#e8f9ff','#8aa4c2','#d9f3ff','#719ac4','flocons'],
 ['Bal framboise','#a92f65','#ffb6cc','#78384f','#ed8fad','#982b55','cœurs']
];
const designs={
 robe:['Cape','Robe à volants','Veste d’équitation','Tunique asymétrique','Robe de gala'],
 hair:['Demi-queue','Deux tresses','Carré ondulé','Chignon fleuri','Cascade'],
 hat:['Tiare haute','Couronne florale','Barrette','Béret','Serre-tête'],
 boots:['Bottes à revers','Bottines lacées','Bottes brodées','Guêtres festonnées','Bottes à boucle'],
 neck:['Goutte','Double chaîne','Collier de fleurs','Camée','Rivière de pierres'],
 wrist:['Manchette','Bracelet à breloques','Tresse','Bracelet de cristal','Bracelet double'],
 coat:['Pie','Appaloosa','Bicolore','Masque','Balzanes'],
 mane:['Crinière longue','Nattes perlées','Crinière en vagues','Crinière courte','Crinière bicolore'],
 tack:['Tapis à franges','Tapis matelassé','Tapis fleuri','Tapis à chevrons','Tapis de parade']
};
const shades=[
 ['#f4c5aa','#efaf93','#e6a184'],['#d99a79','#cd896b','#bf795e'],
 ['#f7d9bc','#ebc39d','#e0ad88'],['#c58973','#bb7762','#b06452'],
 ['#a87a54','#98694a','#8b5a3f'],['#d69e65','#c78a54','#b77849'],
 ['#895a51','#754940','#68413a'],['#714834','#603b2d','#4d3028']
];
const scenes=[
 ['Allée des rosiers','Serre de la reine'],['Observatoire','Lac des étoiles'],
 ['Crique aux perles','Jetée de nacre'],['Pont des cerisiers','Colline des pétales'],
 ['Clairière des fées','Tunnel de fougères'],['Verger doré','Moulins d’ambre'],
 ['Lac gelé','Palais de givre'],['Jardins du bal','Château framboise']
];
const legacyCount=k=>catalog[k][1].length*(catalog[k][2]?8:1);
const additions=Object.fromEntries(Object.keys(catalog).map(k=>[k,k==='mount'?[]:collections.flatMap((theme,group)=>{
 const labels=k==='decor'?scenes[group]:k==='skin'?['Clair','Moyen','Profond']:designs[k];
 return labels.map((label,variant)=>({
  title:k==='decor'?label:k==='skin'?theme[0]+' · '+label:label+' · '+theme[0],
  color:k==='skin'?shades[group][variant]:k==='coat'?theme[3]:k==='hair'||k==='mane'?theme[4]:theme[1],
  trim:theme[2],group,variant
 }));
})]));
const extraItem=(k,i)=>additions[k][i-legacyCount(k)];
function itemTitle(k,i){
 const [ ,styles,colors]=catalog[k];
 return extraItem(k,i)?.title??(colors?styles[Math.floor(i/8)]+' · '+(k==='skin'?String(i+1):names[i%8]):styles[i]);
}
function emblem(c,x,y,r,item){
 const color=item.trim;
 switch(item.group){
  case 0:case 3:
   for(let a=0;a<5;a++)ellipse(c,x+Math.cos(a*1.257)*r*.54,y+Math.sin(a*1.257)*r*.54,r*.43,r*.38,color);
   ellipse(c,x,y,r*.28,r*.28,'#fff5dd');break;
  case 2:
   for(let a=-2;a<=2;a++)line(c,color,r*.27,[x,y+r*.74],[x+a*r*.39,y-r*.6+Math.abs(a)*r*.15]);break;
  case 4:
   ellipse(c,x,y,r*.57,r,color,.63);line(c,'#fbffe0',r*.14,[x-r*.35,y+r*.51],[x+r*.34,y-r*.45]);break;
  case 5:
   shape(c,color,'M '+x+' '+(y-r)+' L '+(x+r)+' '+y+' '+x+' '+(y+r)+' '+(x-r)+' '+y+'Z');break;
  case 6:
   for(let a=0;a<3;a++){const dx=Math.cos(a*Math.PI/3)*r,dy=Math.sin(a*Math.PI/3)*r;line(c,color,r*.21,[x-dx,y-dy],[x+dx,y+dy])}break;
  case 7:
   ellipse(c,x-r*.39,y-r*.27,r*.57,r*.62,color,-.35);ellipse(c,x+r*.39,y-r*.27,r*.57,r*.62,color,.35);
   shape(c,color,'M '+(x-r*.88)+' '+y+' L '+x+' '+(y+r)+' '+(x+r*.88)+' '+y+'Z');break;
  default:star(c,x,y,r,color);
 }
}
function horsePattern(c,item){
 const v=item.variant;
 if(v===0){
  shape(c,item.trim,'M-56 -62 Q-51 -76 -32 -77 Q-28 -65 -14 -67 Q-20 -53 -38 -46 Q-52 -45 -56 -62Z');
  shape(c,item.trim,'M49 -98 Q64 -119 71 -115 L78 -107 Q68 -98 67 -85 L55 -78Z');
 }else if(v===1){
  for(let j=0;j<12;j++)ellipse(c,-49+j*4,-67+Math.sin(j*2.8)*9,2+(j%3)*.9,2,item.trim);
 }else if(v===2){
  shape(c,item.trim,'M-56 -69 Q-47 -83 -21 -77 L-8 -73 Q-26 -59 -32 -46 Q-59 -44 -56 -69Z');
 }else if(v===3){
  shape(c,item.trim,'M71 -116 Q83 -110 89 -102 Q100 -96 99 -88 Q94 -81 85 -86 L74 -92Z');
 }else{
  star(c,82,-105,4,item.trim);
 }
}
function decorScene(c,w,h,item){
 if(paintSceneImage(c,w,h,item))return;
 const {group,variant,color,trim}=item, t=performance.now()/1000;
 const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,group===1?'#332c66':color);
 sky.addColorStop(.73,group===1?'#877db7':trim);
 sky.addColorStop(1,'#fff2df');c.fillStyle=sky;c.fillRect(0,0,w,h);
 const unit=Math.min(w,h), sunX=w*(variant?.72:.24);
 ellipse(c,sunX,h*.18,unit*.094,unit*.094,trim+'50');
 ellipse(c,sunX,h*.18,unit*.066,unit*.066,trim);
 if(group===1)ellipse(c,sunX+unit*.027,h*.15,unit*.058,unit*.058,'#39306b');
 for(let layer=0;layer<3;layer++){
  c.fillStyle=[color,collections[group][3],'#624d70'][layer];
  c.globalAlpha=[.46,.72,.52][layer];c.beginPath();c.moveTo(0,h*.61);
  for(let x=0;x<=16;x++)c.lineTo(x*w/16,h*(.48+layer*.068+Math.sin(x*.68+group*.8+layer+variant)*(.09-layer*.014)));
  c.lineTo(w,h);c.lineTo(0,h);c.fill();
 }
 c.globalAlpha=1;
 if(group===1||group===2||group===6){
  c.fillStyle=group===1?'#6866a5':group===2?'#58b8ba':'#8cc0e6';c.fillRect(0,h*.57,w,h*.17);
  for(let j=0;j<12;j++){const x=((j*.267+t*.013)%1)*w,y=h*(.58+(j%7)*.022);line(c,trim+'a0',Math.max(1,h*.007),[x,y],[x+w*(.025+(j%4)*.014),y])}
 }
 c.save();c.translate(w*(variant?.32:.67),h*.65);c.scale(unit/180,unit/180);
 if(variant){
  shape(c,trim,'M-39 0 L-39 -49 L-31 -49 L-31 -59 L-23 -59 L-23 -49 L-15 -49 L-15 -27 L15 -27 L15 -49 L23 -49 L23 -59 L31 -59 L31 -49 L39 -49 L39 0Z');
  shape(c,color,'M-8 0 L-8 -12 Q0 -26 8 -12 L8 0Z');
  for(const x of [-27,27])ellipse(c,x,-39,2.4,4.3,color);
 }else{
  shape(c,trim,'M-44 0 L-44 -7 Q0 -45 44 -7 L44 0 L34 0 Q0 -30 -34 0Z');
  for(const x of [-33,-19,0,19,33])line(c,trim,2,[x,-7-Math.max(0,23-Math.abs(x)*.62)],[x,-18-Math.max(0,23-Math.abs(x)*.62)]);
 }
 c.restore();
 c.fillStyle=group===6?'#d7d9f4':collections[group][3];c.fillRect(0,h*.72,w,h*.28);
 c.fillStyle=group===2?'#eecba4':group===6?'#b5a9d4':'#d59ba5';c.fillRect(0,h*.79,w,h*.14);
 for(let j=0;j<24;j++){
  const x=(j*.317%1)*w,y=h*(j%2?.76:.96);
  emblem(c,x,y,unit*(.009+j%3*.003),item);
 }
 for(let j=0;j<12;j++){
  c.globalAlpha=.42+Math.sin(t+j)*.16;
  emblem(c,((j*.169+t*.012)%1)*w,h*(.07+(j*.273%1)*.55),unit*.017,item);
 }
 c.globalAlpha=1;
}
const silhouettes={
 robe:[
  'M-12 -28 L-29 -19 L-21 24 L14 27 L26 20 L13 -27 L4 -19Z',
  'M-12 -28 L-23 -19 L-13 -7 L-8 0 L-21 11 L-17 13 L-29 26 Q0 36 29 26 L17 13 L21 11 L8 0 L13 -7 L23 -19 L12 -28 Q0 -18 -12 -28Z',
  'M-10 -29 L-26 -21 L-22 -2 L-13 -7 L-12 21 L-2 19 L0 13 L2 19 L12 21 L13 -7 L22 -2 L26 -21 L10 -29Z',
  'M-10 -26 L-26 -19 L-19 -4 L-11 -9 L-13 8 L-24 22 Q0 33 27 15 L12 5 L11 -8 L19 -5 L22 -19 L9 -26Z',
  'M-11 -28 L-20 -23 L-10 -9 L-7 -1 Q-17 18 -35 27 Q0 38 35 27 Q17 18 7 -1 L10 -9 L20 -23 L11 -28 Q0 -19 -11 -28Z'
 ],
 hat:[
  'M-29 13 L-33 -12 L-20 -4 L-11 -16 L-5 -10 L0 -30 L5 -10 L11 -16 L20 -4 L33 -12 L29 13Z',
  'M-29 13 Q-38 -18 0 -23 Q38 -18 29 13 L22 8 Q20 -10 0 -10 Q-20 -10 -22 8Z',
  'M-34 6 Q-32 -7 -21 -7 L25 -10 Q39 -7 32 3 L-24 13 Q-34 13 -34 6Z',
  'M-32 10 Q-41 -2 -29 -15 Q-16 -29 8 -24 Q33 -23 37 -6 Q37 9 23 13Z',
  'M-30 21 Q-43 -10 -21 -24 Q0 -39 21 -24 Q43 -10 30 21 L24 17 Q32 -5 15 -18 Q0 -29 -15 -18 Q-32 -5 -24 17Z'
 ],
 hair:[
  'M-16 -19 Q-32 -25 -38 -8 Q-41 8 -29 20 L-18 24 Q-21 9 -12 0Z',
  'M-19 -16 Q-38 -7 -30 8 Q-37 17 -31 28 Q-31 38 -40 39 Q-21 44 -19 27 Q-15 17 -21 11 Q-13 -3 -19 -16Z',
  'M-17 -24 Q-43 -13 -32 9 Q-43 26 -19 28 L-6 23 L-12 -21Z',
  'M-15 -16 Q-44 -15 -38 -34 Q-29 -47 -15 -39 Q-7 -34 -9 -24Z',
  'M-15 -23 Q-36 -22 -33 -8 Q-42 5 -32 17 Q-41 31 -28 40 Q-18 45 -13 30 Q-7 20 -16 11 Q-4 -8 -15 -23Z'
 ]
};
function newGlyph(c,k,item,edge='#54324c'){
 const {color,trim,variant:v}=item;
 if(k==='robe'||k==='hat'){
  shape(c,color,silhouettes[k][v],edge,2.4);
  if(k==='robe'){
   line(c,trim,3,[-10,-1],[0,2],[10,-1]);
   if(v===1||v===4)line(c,trim,2,[-17,15],[0,19],[17,15]);
   emblem(c,0,-9,5,item);
  }else if(v===1||v===4){for(let j=-2;j<=2;j++)emblem(c,j*9,-17+j*j*1.8,6,item)}
  else emblem(c,0,v===3?-7:0,8,item);
 }else if(k==='hair'){
  shape(c,color,silhouettes.hair[v],edge,2.4);
  shape(c,color,'M-23 3 Q-31 -25 -8 -30 Q17 -36 25 -12 Q16 -9 6 -17 Q-2 -3 -23 3Z',edge,2);
  line(c,trim,1.8,[-20,-7],[-14,-16],[-4,-23],[7,-24]);
  if(v===1)for(let j=0;j<5;j++)ellipse(c,-27,6+j*5,3,1.4,trim,-.4);
  else emblem(c,-20,-19,5,item);
 }else if(k==='boots'){
  shape(c,color,'M-11 '+[-29,-18,-27,-25,-29][v]+' L10 '+[-29,-18,-27,-25,-29][v]+' L8 10 Q21 12 23 19 L21 25 L-13 25 L-15 18Z',edge,2.6);
  if(v===1||v===2){for(let j=0;j<4;j++)line(c,trim,2,[-7,-13+j*6],[7,-10+j*6])}
  else if(v===4){line(c,trim,3,[-10,-10],[10,-10]);shape(c,trim,'M-4 -15h9v9h-9z',edge)}
  else{line(c,trim,4,[-11,-23],[10,-22]);if(v===3)for(let j=-1;j<=1;j++)emblem(c,j*6,-15,2.5,item)}
 }else if(k==='neck'||k==='wrist'){
  const r=k==='wrist'?27:33, h=k==='wrist'?16:20;
  c.beginPath();c.ellipse(0,-1,r,h,0,0,Math.PI*2);c.strokeStyle=edge;c.lineWidth=v===0&&k==='wrist'?9:5;c.stroke();
  c.strokeStyle=color;c.lineWidth=v===0&&k==='wrist'?7:3;c.stroke();
  if(v===1||v===4)for(let j=0;j<11;j++)ellipse(c,Math.cos(j*.57)*r,Math.sin(j*.57)*h,v===4?4:2.6,v===4?4:2.6,trim);
  if(v===2)for(let j=0;j<6;j++)emblem(c,Math.cos(j*.6)*r,Math.sin(j*.6)*h,5,item);
  if(v===3)ellipse(c,0,h,9,11,color);
  emblem(c,0,h,v===3?8:6,item);
 }else if(k==='tack'){
  shape(c,color,'M-31 -25 Q0 -32 31 -25 L35 17 Q3 30 -34 16Z',edge,2.7);
  line(c,trim,2,[-25,-23],[-28,13],[0,20],[28,12],[25,-21]);
  if(v===0)for(let j=-4;j<=4;j++)line(c,trim,1.8,[j*7,18],[j*7,26]);
  if(v===1)for(let j=-2;j<=2;j++){line(c,trim,1.2,[j*9-6,-13],[j*9+6,10]);line(c,trim,1.2,[j*9+6,-13],[j*9-6,10])}
  if(v===3)for(let j=-2;j<=2;j++)line(c,trim,1.7,[j*10-5,-11],[j*10,0],[j*10+5,-11]);
  if(v===2)for(let j=-1;j<=1;j++)emblem(c,j*12,1,5,item);
  if(v===4){line(c,trim,3,[-22,-5],[22,-5]);emblem(c,0,7,7,item)}
 }
}
function itemLayer(c,k,item,x,y,s,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);newGlyph(c,k,item);c.restore();
}
function manePattern(c,item){
 const {color,trim,variant:v}=item;
 const forms=[
  'M48 -109 Q51 -127 77 -119 Q62 -107 62 -90 Q60 -75 39 -69 Q51 -79 48 -90Z',
  'M47 -104 Q49 -125 78 -117 Q63 -112 62 -99 Q66 -83 50 -78 L43 -85Z',
  'M47 -102 Q48 -124 77 -118 Q60 -109 66 -101 Q72 -87 51 -86 Q55 -76 40 -73 Q48 -86 45 -93Z',
  'M48 -105 Q50 -123 76 -118 L66 -108 L63 -99 L58 -102 L55 -93 L48 -96Z',
  'M47 -102 Q50 -124 78 -117 Q65 -112 65 -100 Q64 -86 44 -75 L48 -90Z'
 ];
 shape(c,color,forms[v],'#4c2b48',2);
 if(v===1)for(let j=0;j<5;j++)ellipse(c,50+j*2.4,-84-j*6,2.6,2.4,trim);
 else if(v===4)shape(c,trim,'M49 -89 Q56 -103 60 -113 L71 -118 Q65 -112 61 -100 Q58 -93 49 -89Z');
 else line(c,trim,1.9,[49,-90],[55,-100],[61,-113],[68,-117]);
}
function extraCard(canvas,k,i,item){
 paint(canvas,(c,w,h)=>{
  if(k==='decor'){decorScene(c,w,h,item);return}
  const bg=c.createLinearGradient(0,0,w,h);
  bg.addColorStop(0,'#fff8ed');bg.addColorStop(1,item.color+'78');
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  const scale=Math.min(w/140,h/95),x=w/2,y=h/2;
  if(k==='coat'||k==='mane'){
   horse(c,x-3*scale,y+36*scale,.49*scale,{...defaults,[k]:i},0,0);
  }else{
   if(k==='skin'){
    c.save();c.translate(x,y);c.scale(scale,scale);
    ellipse(c,0,-1,25,29,item.color);ellipse(c,-8,-3,2.6,3.2,'#54324c');ellipse(c,8,-3,2.6,3.2,'#54324c');
    line(c,'#54324c',1.7,[-4,11],[0,13],[4,11]);c.restore();
   }else{
    if(k==='hair')ellipse(c,x+scale*4,y+scale*4,scale*19,scale*24,'#eeb995');
    itemLayer(c,k,item,x-(k==='boots'?10*scale:0),y,scale);
    if(k==='boots')itemLayer(c,k,item,x+13*scale,y+2,scale);
   }
  }
  emblem(c,w*.18,h*.23,scale*6,item);
  emblem(c,w*.83,h*.72,scale*5,item);
 });
}


const paintedScenes=['cherry','moon','lagoon','forest'].map(name=>{
 const img=new Image();img.src=name+'.jpg';
 img.addEventListener('load',()=>{if(typeof paintTreasures==='function'&&(page==='shop'||page==='wardrobe'))paintTreasures()});
 return img;
});
const sceneArt=[0,1,2,0,3,0,1,3];
function paintSceneImage(c,w,h,item){
 const img=paintedScenes[sceneArt[item.group]];
 if(!img.complete||!img.naturalWidth)return false;
 const sw=img.naturalWidth,sh=img.naturalHeight;
 const ch=Math.min(sh,sw*h/w),cw=ch*w/h;
 c.filter=['none','none','none','saturate(1.22)','none','sepia(.32) saturate(1.25)','hue-rotate(332deg) brightness(1.25)','hue-rotate(305deg) saturate(1.3)'][item.group];
 c.drawImage(img,(sw-cw)*(item.variant?.9:.13),(sh-ch)*.66,cw,ch,0,0,w,h);
 c.filter='none';
 const t=performance.now()/1000,unit=Math.min(w,h);
 if(item.variant){
  c.globalAlpha=.55;
  const x=w*.79,y=h*.17,r=unit*.04;
  ellipse(c,x,y,r*1.5,r*1.5,item.trim+'80');ellipse(c,x,y,r,r,item.trim);
 }
 for(let i=0;i<17;i++){
  c.globalAlpha=.45+.28*Math.sin(t*1.7+i);
  emblem(c,((i*.183+t*.02)%1)*w,h*(.08+(i*.287%1)*.83),unit*(.008+i%3*.003),item);
 }
 c.globalAlpha=1;
 return true;
}

