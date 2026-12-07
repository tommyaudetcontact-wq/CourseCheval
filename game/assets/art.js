const palettes=['#cc4b87','#925ecb','#3eaa99','#e98267','#5288c4','#e0a64e','#d860a7','#4b6e6a'];
const names=['Rose royale','Lilas givré','Menthe','Pêche','Bleu céleste','Or miel','Fuchsia','Forêt'];
const coats=['#a95c40','#e8b783','#e9e2db','#604156','#ad8578','#39303d','#c48f57','#f4d8bd'];
const skin=['#f4c0a2','#b97756','#8b4d3d','#e7a781','#654039','#f7d4b7','#a96551','#ce8b68'];
const hairs=['#532e44','#cc8a44','#302537','#934b36','#e5b36a','#7754a2','#c55c8d','#72504a'];
const decorNames=['Prairie royale','Jardin de lilas','Vallée de jade','Verger au couchant','Sentier de lune','Prairie d’ambre','Royaume des roses','Bois des fées'];
const catalog={
 robe:['Tenues',['Amazone','Princesse','Écuyère','Bal des fleurs'],palettes],
 hair:['Coiffures',['Queue haute','Tresse','Boucles','Chignon'],hairs],
 skin:['Teints',['Teint'],skin],
 hat:['Couronnes',['Couronne','Diadème','Nœud','Casque'],palettes],
 boots:['Bottes',['Cavalière','Rubans','Bottines','Guêtres'],palettes],
 neck:['Colliers',['Pendentif','Ras-du-cou','Perles','Médaillon'],palettes],
 wrist:['Bracelets',['Perles','Ruban','Jonc','Étoile'],palettes],
 coat:['Robes du cheval',['Uni','Étoile','Liste blanche','Pommelé'],coats],
 mane:['Crinières',['Souple','Tressée','Ondulée','Rubans'],hairs],
 tack:['Sellerie',['Velours','Brodé','Cœur','Étoile'],palettes],
 decor:['Décors',decorNames,null],
 mount:['Montures',mounts.map(m=>m[0]),null]
};
const defaults=Object.fromEntries(Object.keys(catalog).map(k=>[k,0]));
const starter=Object.fromEntries(Object.keys(catalog).map(k=>[k,k==='decor'?[0]:k==='mount'?[0,1,3]:[0,1,2]]));
const rivalLook={...defaults,coat:25,mane:5,robe:10,hat:12,skin:1,tack:18,boots:12,hair:10};
const meadow=new Image(); meadow.src='meadow.jpg';
const filters=['none','hue-rotate(28deg) saturate(1.2)','hue-rotate(310deg) saturate(1.16)','sepia(.34) saturate(1.35)','brightness(.62) hue-rotate(25deg) saturate(1.5)','sepia(.55) saturate(1.5)','hue-rotate(54deg) saturate(1.3)','hue-rotate(292deg) brightness(.86)'];
function ellipse(c,x,y,rx,ry,color,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fill();
}
function line(c,color,width,...pts){
 c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...pts[0]);
 for(const pt of pts.slice(1))c.lineTo(...pt);c.stroke();
}
function shape(c,fill,d,stroke,width=2){
 const p=new Path2D(d);c.fillStyle=fill;c.fill(p);
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke(p)}
}
function star(c,x,y,r,fill){
 shape(c,fill,'M '+x+' '+(y-r)+' Q '+(x+1)+' '+(y-1)+' '+(x+r)+' '+y+' Q '+(x+1)+' '+(y+1)+' '+x+' '+(y+r)+' Q '+(x-1)+' '+(y+1)+' '+(x-r)+' '+y+' Q '+(x-1)+' '+(y-1)+' '+x+' '+(y-r));
}
function horse(c,x,y,s,l,t,motion,portrait=false){
 const kind=l.mount||0, feline=kind>0&&kind<8;
 const extras=Object.fromEntries(Object.keys(catalog).map(k=>[k,extraItem(k,l[k])]));
 const colorFor=(k,colors)=>extras[k]?.color??colors[l[k]%8];
 const outline='#4c2b48',body=(feline?mounts[kind][1]:colorFor('coat',coats)),mane=colorFor('mane',hairs),dress=colorFor('robe',palettes),face=colorFor('skin',skin),hair=colorFor('hair',hairs),tack=colorFor('tack',palettes),boot=colorFor('boots',palettes),hat=colorFor('hat',palettes);
 const anatomy=[
  [38,-44,-58,-57,29,31,29,28,29,25,1,1],
  [39,-43,-51,-49,25,27,26,25,27,30,1.18,1.12],
  [37,-42,-52,-50,27,29,27,25,24,23,1.25,1.35],
  [38,-42,-61,-59,32,32,30,29,31,29,.75,.78],
  [38,-42,-48,-47,24,26,25,23,30,33,.9,1.07],
  [39,-40,-44,-43,23,24,22,22,18,18,1.6,1.65],
  [39,-42,-49,-47,25,26,24,23,29,30,.9,1],
  [37,-43,-43,-41,21,26,23,22,19,32,1.1,1.5],
  [38,-44,-58,-57,29,31,29,28,29,25,.94,1]
 ][kind];
 const gait=Math.sin(t*11)*motion, bounce=motion*(1-Math.cos(t*22)) * (kind===5?1.5:kind===7?5:2.8);
 c.save();c.translate(x,y);c.scale(s,s);
 ellipse(c,0,2,78,7,'#492b4c39');
 c.translate(0,-bounce);
 function leg(front,far){
  const rootX=front?anatomy[0]:anatomy[1], rootY=front?anatomy[2]:anatomy[3];
  const cycle=((t*2.1+(front?(kind===7?.12:.54):0)+(far?.15:0))%1);
  const ground=cycle<.59, step=ground?cycle/.59:(cycle-.59)/.41;
  const spread=front?anatomy[8]:anatomy[9];
  const neutral=far?(front?8:-10):0;
  const travel=ground?(1-2*step)*spread:(-Math.cos(step*Math.PI))*spread;
  const hoofX=rootX+neutral+motion*travel+(front?3:-3);
  const hoofY=-4+bounce-motion*(ground?0:Math.pow(Math.sin(step*Math.PI),1.4)*(front?21:18))-(far?2:0);
  const dx=hoofX-rootX,dy=hoofY-rootY,dist=Math.hypot(dx,dy),a=front?anatomy[4]:anatomy[5],b=front?anatomy[6]:anatomy[7];
  const d=Math.min(a+b-.1,dist), along=(a*a-b*b+d*d)/(2*d), bend=Math.sqrt(Math.max(0,a*a-along*along))*(front?1:-1);
  const kneeX=rootX+(dx*along+dy*bend)/dist,kneeY=rootY+(dy*along-dx*bend)/dist;
  const color=far?'#75515d':body, midX=kneeX*.30+hoofX*.70,midY=kneeY*.30+hoofY*.70;
  if(!front&&!far){
   const angle=Math.atan2(kneeY-rootY,kneeX-rootX)-Math.PI/2;
   ellipse(c,rootX+1,rootY-1,feline?12:15,feline?15:18,outline,angle);
   ellipse(c,rootX+1,rootY-2,feline?10:13,feline?13:16,color,angle);
   ellipse(c,rootX-4,rootY-7,7,10,'#fff5de20',angle);
  }
  line(c,outline,(far?10:12)*anatomy[10],[rootX,rootY],[kneeX,kneeY]);
  line(c,color,(far?7:9)*anatomy[10],[rootX,rootY],[kneeX,kneeY]);
  line(c,outline,(far?6.7:8)*anatomy[11],[kneeX,kneeY],[midX,midY],[hoofX,hoofY]);
  line(c,color,(far?4.1:5.4)*anatomy[11],[kneeX,kneeY],[midX,midY],[hoofX,hoofY-1]);
  if(extras.coat?.variant===4&&!far)line(c,extras.coat.trim,4,[midX,midY+2],[hoofX,hoofY-3]);
  if(kind===1&&!far)line(c,mounts[kind][2],2.8,[midX-3,midY-1],[midX+3,midY+2]);
  c.save();c.translate(hoofX,hoofY);c.rotate(ground?0:motion*Math.sin(step*Math.PI)*(front?-.45:.38));
  shape(c,outline,feline&&[1,2,4,5,6,7].includes(kind)?'M-6 -2 Q-1 -6 6 -3 Q11 0 9 4 L-6 4Z':'M-4 -4 Q0 -5 4 -3 L7 1 Q6 4 -5 3Z');if(feline&&kind!==3){
   line(c,'#f9e3bf',1.2,[2,1],[3,3]);
   if(kind===2)line(c,'#fff2ce',1.4,[6,0],[9,2]);
  }
  c.restore();
 }
 leg(false,true);leg(true,true);
 if(feline){
  animalBody(c,kind,gait,tack);leg(false,false);leg(true,false);
 }else{
 c.save();c.translate(-56,-66);c.rotate(gait*.14);
 shape(c,mane,'M5 2 C-16 -14 -30 10 -44 1 C-53 -8 -56 -2 -53 6 C-46 25 -24 23 -16 19 C-21 27 -30 30 -37 29 C-18 41 -1 23 8 11Z',outline);
 if(l.mane>=8)line(c,palettes[l.mane%8],3,[-32,17],[-19,15],[-7,10]);c.restore();
 shape(c,body,'M-61 -65 C-59 -83 -39 -88 -23 -81 Q-14 -77 -4 -78 Q19 -76 30 -79 Q42 -87 48 -105 Q52 -118 66 -120 Q77 -121 85 -107 L99 -97 Q108 -89 100 -81 Q92 -77 79 -84 L72 -87 Q66 -67 55 -54 Q50 -46 39 -45 Q24 -44 12 -49 Q-5 -56 -19 -53 Q-28 -51 -36 -45 Q-58 -41 -61 -65Z',outline,2.8);
 if(extras.coat)horsePattern(c,extras.coat);
 leg(false,false);leg(true,false);
 shape(c,mane,'M47 -103 Q50 -122 62 -123 Q72 -126 78 -115 Q65 -114 62 -108 Q60 -85 43 -79 L48 -90 L41 -87Z',outline);
 if(extras.mane)manePattern(c,extras.mane);
 const mv=Math.floor(l.mane/8);
 if(mv===1) for(let i=0;i<4;i++)ellipse(c,50+i*3,-88-i*6,3.8,4,'#eaa3be');
 if(mv===2)line(c,'#f4b3c680',2,[44,-87],[51,-94],[56,-110],[65,-117]);
 if(mv===3)star(c,57,-108,7,'#ffe19a');
 shape(c,body,'M61 -118 Q53 -133 58 -138 Q66 -135 70 -120Z M72 -119 Q72 -134 78 -136 Q84 -129 79 -116Z',outline);
 const cv=Math.floor(l.coat/8);
 if(cv===1)star(c,82,-103,6,'#fff3dd');
 if(cv===2)shape(c,'#fff3dd','M77 -113 Q85 -107 94 -101 L99 -91 L93 -90 L85 -100Z');
 if(cv===3)for(let i=0;i<7;i++)ellipse(c,-48+i*8,-65+Math.sin(i*2)*6,3,2,'#fff4de91');
 ellipse(c,95,-87,3,2,outline);ellipse(c,80,-105,4,4.7,outline);ellipse(c,81,-107,1.5,1.5,'#fff9f1');
 if(kind===8){shape(c,'#ffd89a','M76 -116 L93 -145 L86 -108Z',outline);line(c,'#c28ead',1.5,[80,-121],[87,-119]);star(c,68,-117,5,'#ffe6ad')}
 }
 if(portrait){c.restore();return}
 if(!feline)line(c,tack,3,[74,-114],[70,-95],[92,-87],[96,-97]);ellipse(c,72,-95,3.8,3.8,'#ffd28f');
 shape(c,tack,'M-30 -79 Q-10 -86 14 -78 L20 -58 Q-2 -48 -26 -55Z',outline);
 line(c,'#ffdcaa',2,[-28,-74],[-24,-58],[-5,-54],[16,-61]);
 const tv=Math.floor(l.tack/8);
 if(tv===1)for(let i=0;i<4;i++)ellipse(c,-19+i*8,-62,2,2,'#ffe4a8');
 if(tv===2)shape(c,'#ffe4a8','M-2 -60 C-12 -67 -7 -73 -2 -68 C3 -74 9 -68 -2 -60Z');
 if(tv===3)star(c,-3,-64,7,'#ffe4a8');
 if(extras.tack)itemLayer(c,'tack',extras.tack,-5,-66,.64,-.03);
 c.save();c.translate(-4,-82);c.rotate(.10+gait*.08);
 const hv=Math.floor(l.hair/8);
 if(extras.hair){
  c.save();c.translate(0,-38);c.scale(.82,.82);shape(c,hair,silhouettes.hair[extras.hair.variant],outline);c.restore();
 }else if(hv<3)shape(c,hair,hv===1?'M-8 -44 Q-28 -39 -25 -17 Q-33 -6 -25 4 Q-15 -4 -17 -19 Q-10 -34 -4 -38Z':hv===2?'M-7 -47 Q-25 -52 -26 -41 Q-38 -37 -31 -25 Q-37 -17 -26 -12 Q-14 -8 -15 -21 Q-2 -24 -9 -38Z':'M-8 -44 Q-26 -49 -34 -31 Q-40 -22 -51 -24 Q-45 -10 -26 -17 Q-14 -20 -11 -33Z',outline);
 else ellipse(c,-14,-58,10,9,hair);
 line(c,outline,12,[1,-5],[10,11],[4,25]);line(c,boot,8,[10,12],[4,25],[12,26]);
 const bv=Math.floor(l.boots/8);
 if(bv)line(c,'#ffd699',2,[6,17],[12,19],[5,21]);
 if(extras.boots)itemLayer(c,'boots',extras.boots,7,19,.28,-.22);
 const rv=Math.floor(l.robe/8);
 if(extras.robe)itemLayer(c,'robe',extras.robe,1,-15,.64);
 else shape(c,dress,['M-10 -31 Q1 -37 12 -29 L15 -12 L8 4 L-13 1Z','M-10 -31 Q1 -38 12 -29 L11 -11 L25 6 Q3 17 -22 5 L-11 -11Z','M-10 -31 Q1 -38 12 -29 L13 -7 L10 7 L-17 5 L-12 -10Z','M-10 -31 Q1 -38 12 -29 L10 -12 L19 6 L8 8 L1 13 L-6 8 L-19 7 L-11 -11Z'][rv],outline);
 if(rv&&!extras.robe)line(c,'#ffd5ac',2,[-10,-10],[10,-8]);
 if(rv>=2&&!extras.robe)star(c,0,-20,5,'#ffe0a0');
 ellipse(c,3,-40,16,17,hair);ellipse(c,8,-39,12,13,face);
 shape(c,hair,'M-11 -43 Q-10 -60 6 -58 Q16 -58 21 -45 Q9 -44 4 -50 Q0 -39 -9 -37Z');
 ellipse(c,14,-41,2,3,outline);ellipse(c,17,-35,2.5,1.8,'#d97886');
 const av=Math.floor(l.hat/8);
 if(extras.hair)line(c,extras.hair.trim,1.6,[-7,-48],[-3,-53],[3,-55]);
 if(extras.hat)itemLayer(c,'hat',extras.hat,5,-60,.42,-.1);
 else shape(c,hat,['M-7 -55 L-10 -66 L-2 -62 L4 -70 L10 -62 L17 -66 L17 -55Z','M-8 -55 L-2 -59 L5 -68 L11 -59 L18 -54Z','M1 -58 L-9 -68 L-11 -55 L1 -57 L11 -66 L13 -54Z','M-13 -47 Q-18 -65 1 -68 Q19 -67 20 -53 L25 -49 L4 -50Z'][av],outline);
 if(!extras.hat)star(c,4,-60,4,'#ffe1a0');
 line(c,colorFor('neck',palettes),2,[-5,-30],[2,-25],[9,-30]);
 const nv=Math.floor(l.neck/8);
 if(extras.neck)emblem(c,2,-24,4.5,extras.neck);
 else if(nv===2){for(let i=-2;i<=2;i++)ellipse(c,2+i*2,-25-Math.abs(i),1.1,1.1,'#fff2d6')}
 else star(c,2,-24,nv===1?2:4,'#ffe2a1');
 line(c,tack,2,[21,-17],[43,-10],[77,feline?-5:-15]);
 line(c,outline,7,[7,-27],[15,-16],[26,-17]);line(c,face,5,[7,-27],[15,-16],[26,-17]);
 const wc=colorFor('wrist',palettes);
 line(c,wc,3,[21,-19],[22,-14]);if(extras.wrist)emblem(c,22,-16,3.8,extras.wrist);else if(l.wrist>=8)star(c,22,-16,3,'#ffe0a0');
 c.restore();c.restore();
}
function backdrop(c,w,h,decor){
 const item=extraItem('decor',decor);
 if(item){decorScene(c,w,h,item);return}
 const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#b68bc7');sky.addColorStop(.6,'#f8bbd4');sky.addColorStop(1,'#f2c5a7');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 if(!meadow.complete||!meadow.naturalWidth)return;
 const sw=meadow.naturalWidth,sh=meadow.naturalHeight;
 const crop=Math.min(sh,sw*h/w),cw=crop*w/h;
 c.filter=filters[decor];c.drawImage(meadow,(sw-cw)/2,(sh-crop)*.58,cw,crop,0,0,w,h);c.filter='none';
 if(!decor)return;
 const t=performance.now()/1000, glow=['','#f9dbff','#afffe1','#ffd185','#c8dcff','#ffdf91','#ffd2e4','#ccffd3'][decor];
 if(decor===3||decor===4||decor===5){
  const x=w*(decor===4?.78:.22), y=h*.19, r=Math.min(w,h)*.074;
  ellipse(c,x,y,r*1.55,r*1.55,glow+'44');
  ellipse(c,x,y,r,r,glow);
  if(decor===4)ellipse(c,x+r*.44,y-r*.37,r*.85,r*.85,'#777096');
 }
 for(let i=0;i<19;i++){
  const x=((i*.179+t*(.007+(i%4)*.003))%1)*w;
  const y=h*(.08+((i*.371+t*.025)%1)*.85), r=1.5+(i%4);
  c.globalAlpha=.35+.3*Math.sin(t*2+i);
  if(decor===1||decor===3||decor===6)ellipse(c,x,y,r,r*.55,glow,t+i);
  else star(c,x,y,r,glow);
 }
 c.globalAlpha=1;
}
function paint(canvas,draw){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const ratio=Math.min(2,devicePixelRatio);
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 }
 const c=canvas.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);draw(c,w,h);
}


function drawTreasure(canvas,k,i){
 if(k==='mount'){mountCard(canvas,i);return}
 const item=extraItem(k,i);
 if(item){extraCard(canvas,k,i,item);return}
 const colors=catalog[k][2], color=colors?colors[i%8]:'#f4d5e7', v=Math.floor(i/8);
 paint(canvas,(c,w,h)=>{
  if(k==='decor'){backdrop(c,w,h,i);return}
  const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#fff5e5');bg.addColorStop(1,color+'75');c.fillStyle=bg;c.fillRect(0,0,w,h);
  const x=w/2,y=h/2,scale=Math.min(w/135,h/94);
  c.save();c.translate(x,y);c.scale(scale,scale);
  ellipse(c,0,29,38,6,'#74435b21');
  star(c,-44,-21,6,'#fffdfa');star(c,42,10,7,'#fffdfa');
  const edge='#54324c',gold='#ffe1a1', gem='#fff6e8';
  switch(k){
   case 'robe':{
    shape(c,color,[
      'M-12 -27 L-28 -17 L-22 -4 L-14 -9 L-12 3 L-18 26 L18 26 L12 3 L14 -9 L22 -4 L28 -17 L12 -27 Q0 -15 -12 -27Z',
      'M-12 -27 L-19 -18 L-12 -8 L-9 0 Q-11 9 -34 26 Q0 37 34 26 Q11 9 9 0 L12 -8 L19 -18 L12 -27 Q0 -17 -12 -27Z',
      'M-10 -27 L-25 -18 L-21 -4 L-12 -10 L-10 2 L-18 23 L-2 28 L2 13 L8 28 L22 23 L12 2 L12 -10 L21 -4 L25 -18 L10 -27Z',
      'M-9 -27 L-21 -21 Q-26 -14 -13 -8 L-9 0 L-31 23 L-21 30 L-12 25 L0 32 L12 25 L21 30 L31 23 L9 0 L13 -8 Q26 -14 21 -21 L9 -27Z'
    ][v],edge);line(c,gold,2.5,[-12,1],[0,4],[12,1]);star(c,0,-8,5,gem);break;
   }
   case 'hat':
    shape(c,color,[
     'M-31 15 L-36 -18 L-17 -6 L0 -27 L17 -6 L36 -18 L31 15Z',
     'M-36 15 L-28 1 L-18 -4 L-9 -17 L0 -27 L9 -17 L18 -4 L28 1 L36 15Z',
     'M-4 3 C-21 -23 -39 -26 -37 -7 Q-42 19 -5 8 L-18 27 L-1 14 L11 26 L8 9 Q42 20 37 -8 Q38 -27 4 2Z',
     'M-32 12 Q-40 -24 -8 -28 Q27 -37 34 4 L46 11 Q30 17 6 15Z'
    ][v],edge);line(c,gold,2.5,[-24,10],[0,12],[24,10]);star(c,0,-1,9,gem);break;
   case 'boots':
    for(const dx of [-13,12]){c.save();c.translate(dx,dx>0?-4:0);
     shape(c,color,'M-11 '+(-29+v*5)+' L10 '+(-29+v*5)+' L8 10 Q21 12 23 19 L21 25 L-13 25 L-15 18Z',edge);
     for(let j=0;j<=v;j++)line(c,gold,2,[-11,-14+j*5],[8,-13+j*5]);c.restore()}
    break;
   case 'neck':case 'wrist':{
    const wrist=k==='wrist', r=wrist?28:34;
    c.beginPath();c.ellipse(0,-1,r,wrist?18:23,0,0,Math.PI*2);c.strokeStyle=edge;c.lineWidth=7;c.stroke();
    c.strokeStyle=color;c.lineWidth=v===1?6:4;c.stroke();
    if(v===0||v===2)for(let j=0;j<13;j++)ellipse(c,Math.cos(j*.49)*r,-1+Math.sin(j*.49)*(wrist?18:23),3.8,3.8,j%2?gem:color);
    if(v===3||!wrist){ellipse(c,0,21,8,9,gold);star(c,0,21,7,color)}break;
   }
   case 'hair':
    ellipse(c,1,2,23,27,skin[0]);shape(c,color,[
     'M-16 -18 Q-31 -23 -39 -7 Q-46 14 -35 21 Q-22 15 -25 -2 L-11 -12Z',
     'M-13 -15 Q-35 -16 -32 2 Q-28 14 -40 29 Q-32 40 -20 21 Q-13 8 -17 -7Z',
     'M-15 -22 Q-33 -31 -35 -12 Q-47 -3 -36 9 Q-44 20 -33 26 Q-24 36 -17 20 L-11 -6Z',
     'M-17 -13 Q-37 -21 -33 -34 Q-24 -46 -12 -38 Q-2 -31 -6 -22Z'
    ][v],edge);
    shape(c,color,'M-22 4 Q-32 -26 -6 -29 Q17 -38 27 -12 Q16 -9 7 -18 Q0 -2 -22 4Z',edge);
    ellipse(c,11,4,2.2,3.2,edge);ellipse(c,15,11,3,2, '#dc8294');break;
   case 'skin':
    ellipse(c,0,-1,26,30,color);ellipse(c,-9,-3,2.7,3.2,edge);ellipse(c,9,-3,2.7,3.2,edge);ellipse(c,-15,6,4,2,'#d4798d');ellipse(c,15,6,4,2,'#d4798d');line(c,edge,1.8,[-4,10],[0,13],[4,10]);break;
   case 'coat':case 'mane':case 'tack':{
    const look={...defaults,[k]:i};
    if(k==='tack'){
     shape(c,color,'M-28 -22 Q0 -32 28 -22 L34 17 Q0 31 -31 17Z',edge,3);
     line(c,gold,3,[-26,-17],[-25,13],[0,19],[28,12],[23,-17]);
     if(v===2)shape(c,gold,'M0 10 C-21 -2 -13 -13 0 -4 C12 -14 21 -2 0 10Z');
     else if(v===3)star(c,0,0,14,gold);
     else for(let j=-2;j<=2;j++)ellipse(c,j*7,2,2.5,2.5,gem);
    }else{
     const coat=coats[look.coat%8], hair=hairs[look.mane%8];
     shape(c,coat,'M-30 25 Q-20 1 -13 -15 L-16 -29 Q-9 -37 -3 -22 L6 -24 L11 -33 Q18 -36 17 -18 L28 -5 Q42 2 36 13 Q30 20 18 13 L7 7 Q3 27 -12 29Z',edge,2.5);
     shape(c,hair,'M-34 26 Q-23 7 -19 -10 Q-19 -26 4 -24 L14 -17 Q1 -18 -4 -5 Q-9 16 -24 25Z',edge);
     ellipse(c,18,-7,3.3,4.1,edge);ellipse(c,30,9,2.5,1.6,edge);
     if(k==='coat'&&v===1)star(c,17,-12,6,gem);
     if(k==='coat'&&v===2)line(c,gem,4,[18,-15],[23,-8],[28,-2]);
     if(k==='coat'&&v===3)for(let j=0;j<5;j++)ellipse(c,-9+j*2,23-j*3,2,2,gem);
     if(k==='mane'&&v)for(let j=0;j<5;j++){if(v===3)star(c,-16+j*2,17-j*7,4,gold);else ellipse(c,-16+j*2,17-j*7,3,2,v===1?gem:color)}
    }break;
   }
  }
  c.restore();
 });
}
