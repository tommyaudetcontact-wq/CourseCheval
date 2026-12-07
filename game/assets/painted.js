/* Original painted sprites generated for Galop Royal. Asset provenance in painted/manifest.json. */
const paintedSources=new Map();
const paintedCache=new Map();
const originalHorse=horse;
const originalTreasure=drawTreasure;
const originalTroll=troll;
const paintedMountNames=['horse','tiger','dragon','deer','cat','bear','fox','rabbit','unicorn'];
const reducedArtMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;

function artCanvas(w,h=w){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas;
}
function artFrame(sheet,index,columns,rows,size=256){
 const canvas=artCanvas(size,Math.round(size*sheet.height/rows/(sheet.width/columns)));
 canvas.getContext('2d').drawImage(sheet,(index%columns)*sheet.width/columns,Math.floor(index/columns)*sheet.height/rows,sheet.width/columns,sheet.height/rows,0,0,canvas.width,canvas.height);
 return canvas;
}
function cacheArt(key,build){
 if(paintedCache.has(key)){
  const value=paintedCache.get(key);paintedCache.delete(key);paintedCache.set(key,value);return value;
 }
 const value=build();paintedCache.set(key,value);
 if(paintedCache.size>52)paintedCache.delete(paintedCache.keys().next().value);
 return value;
}
function artColor(k,i){
 return extraItem(k,i)?.color??catalog[k][2]?.[i%8]??'#cc4b87';
}
function artStyle(k,i){
 return i<legacyCount(k)?Math.floor(i/8):4+extraItem(k,i).variant;
}
function rgbArt(hex){
 return [1,3,5].map(start=>parseInt(hex.slice(start,start+2),16));
}
function shadeArt(target,light,reference){
 const level=light/reference;
 return target.map(channel=>Math.round(level<=1?channel*level:channel+(255-channel)*Math.min(.9,(level-1)*.48)));
}
function tintArt(canvas,transform){
 const c=canvas.getContext('2d'),image=c.getImageData(0,0,canvas.width,canvas.height),data=image.data;
 for(let offset=0;offset<data.length;offset+=4){
  if(data[offset+3]<12){data[offset+3]=0;continue}
  const r=data[offset],g=data[offset+1],b=data[offset+2],x=(offset/4)%canvas.width,y=Math.floor(offset/4/canvas.width);
  const result=transform(r,g,b,x/canvas.width,y/canvas.height);
  if(result)for(let channel=0;channel<result.length;channel++)data[offset+channel]=result[channel];
 }
 c.putImageData(image,0,0);return canvas;
}
const riderLandmarks=new WeakMap();
const unifiedOutfits=['jacket','princess','equestrian','flowers','cape','gala'];
function preparedRider(look){
 const style=artStyle('robe',look.robe),slot=[0,1,2,3,4,1,2,0,5][style];
 const sheet=paintedSources.get('rider-'+unifiedOutfits[slot]);
 if(!sheet)return null;
 const key='unified:'+slot+':'+look.robe+':'+look.hair+':'+look.boots+':'+look.skin;
 return cacheArt(key,()=>{
  const garment=rgbArt(artColor('robe',look.robe)),boots=rgbArt(artColor('boots',look.boots));
  const skinTone=rgbArt(artColor('skin',look.skin)),hair=rgbArt(artColor('hair',look.hair));
  const frame=artFrame(sheet,artStyle('hair',look.hair),3,3);
  const image=frame.getContext('2d').getImageData(0,0,frame.width,frame.height);
  let footY=0,footXs=[],gripX=0,gripY=0,gripCount=0;
  for(let y=Math.floor(frame.height*.35);y<frame.height;y++){
   for(let x=Math.floor(frame.width*.4);x<frame.width*.92;x++){
    const p=(y*frame.width+x)*4,r=image.data[p],g=image.data[p+1],b=image.data[p+2];
    const leather=image.data[p+3]>180&&r<185&&r>g*1.1&&b<g*1.65;
    if(!leather)continue;
    if(y>frame.height*.8){if(y>footY){footY=y;footXs=[]}if(y===footY)footXs.push(x)}
    if(y<frame.height*.58&&x>frame.width*.7){gripX+=x;gripY+=y;gripCount++}
   }
  }
  riderLandmarks.set(frame,{
   footX:(footXs.length?footXs.reduce((a,b)=>a+b,0)/footXs.length/frame.width:.65)*138-.52*138-5,
   footY:(footY||frame.height*.94)/frame.height*138-.62*138,
   gripX:(gripCount?gripX/gripCount/frame.width:.82)*138-.52*138-5,
   gripY:(gripCount?gripY/gripCount/frame.height:.48)*138-.62*138
  });
  return tintArt(frame, (r,g,b,x,y)=>{
   const light=.3*r+.55*g+.15*b;
   const flesh=r>170&&g>100&&b>70&&r>g*1.08&&b>g*.59&&(r-b)/r<.63;
   if(flesh&&y<.57&&x>.46)return shadeArt(skinTone,light,192);
   if(y<.4&&r>g*1.18&&g>b*1.10)return shadeArt(hair,light,112);
   if(r>g*1.6&&b>g*1.25)return shadeArt(garment,light,95);
   if(y>.67&&r<185&&r>g*1.1&&b<g*1.65)return shadeArt(boots,light,65);
   return null;
  });
 });
}
function preparedHead(look){
 const sheet=paintedSources.get('heads');if(!sheet)return null;
 const style=artStyle('hair',look.hair),key='head:'+look.hair+':'+look.skin;
 return cacheArt(key,()=>{
  const hair=rgbArt(artColor('hair',look.hair)),face=rgbArt(artColor('skin',look.skin));
  return tintArt(artFrame(sheet,style,3,3), (r,g,b,x,y)=>{
   const flesh=r>175&&g>112&&b>78&&r-g<105&&g-b<83&&x>.47;
   const copper=r>g*1.17&&g>b*1.08;
   if(flesh)return shadeArt(face,.3*r+.55*g+.15*b,192);
   if(copper)return shadeArt(hair,.3*r+.55*g+.15*b,112);
   return null;
  });
 });
}
function preparedCrown(look){
 const sheet=paintedSources.get('crowns');if(!sheet)return null;
 return cacheArt('crown:'+look.hat,()=>{
  const color=rgbArt(artColor('hat',look.hat));
  return tintArt(artFrame(sheet,artStyle('hat',look.hat),3,3,160),(r,g,b)=>{
   if(r>g*1.45&&b>g*1.12)return shadeArt(color,.3*r+.55*g+.15*b,102);
   return null;
  });
 });
}
function preparedAccessory(sheetName,k,i){
 const sheet=paintedSources.get(sheetName);if(!sheet)return null;
 return cacheArt(sheetName+':'+i,()=>{
  const color=rgbArt(artColor(k,i));
  return tintArt(artFrame(sheet,artStyle(k,i),3,3,192),(r,g,b)=>{
   if(r>g*1.45&&b>g*1.12)return shadeArt(color,.3*r+.55*g+.15*b,100);
   return null;
  });
 });
}
function mountDetails(canvas,look,kind){
 if(kind!==0&&kind!==8)return canvas;
 const c=canvas.getContext('2d'),style=artStyle('coat',look.coat),maneStyle=artStyle('mane',look.mane),w=canvas.width,h=canvas.height;
 c.save();c.scale(w,h);c.globalCompositeOperation='source-atop';
 c.globalAlpha=.72;
 if(style===1)star(c,.85,.275,.022,'#fff4d8');
 if(style===2)line(c,'#fff4df',.017,[.853,.261],[.873,.297],[.894,.323]);
 if(style===3||style===5)for(let i=0;i<11;i++)ellipse(c,.35+i*.024,.535+Math.sin(i*2.21)*.028,.009,.007,'#fff4df');
 if(style===4||style===6){
  ellipse(c,.42,.53,.095,.075,'#fff0d9',-.22);
  if(style===4)ellipse(c,.61,.52,.043,.059,'#fff0d9',.2);
 }
 if(style===7)ellipse(c,.86,.29,.031,.04,'#fff0d9',-.4);
 if(style===8)for(const x of [.31,.45,.71,.87])ellipse(c,x,.82,.03,.035,'#fff0d9');
 c.globalAlpha=.9;
 if(maneStyle===1||maneStyle===5)for(let j=0;j<6;j++)ellipse(c,.57+j*.013,.33-j*.012,.005,.007,'#ffe3ab');
 if(maneStyle===3||maneStyle===7)for(let j=0;j<3;j++)star(c,.56+j*.022,.36-j*.022,.012,'#ffe3ab');
 if(maneStyle===8)for(let j=0;j<4;j++)star(c,.17+j*.025,.56+Math.sin(j)*.025,.01,'#f2bad6');
 if(maneStyle===4||maneStyle===8)line(c,'#ffe5c0',.007,[.50,.36],[.54,.34],[.58,.30],[.63,.26]);
 c.restore();return canvas;
}
function hairCoverage(x,y){
 const ellipses=[[.20,.55,.16,.13],[.34,.49,.075,.065],[.59,.25,.17,.14],[.62,.37,.10,.12],[.76,.18,.075,.06]];
 let value=0;
 for(const [cx,cy,rx,ry] of ellipses){
  const dx=(x-cx)/rx,dy=(y-cy)/ry;
  value=Math.max(value,Math.exp(-dx*dx-dy*dy));
 }
 const v=cap((value-.18)/.53,0,1);
 return v*v*(3-2*v);
}
const furMasks=new Map();
function furCoverage(width,height){
 const key=width+'x'+height;
 if(furMasks.has(key))return furMasks.get(key);
 const values=new Float32Array(width*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)values[y*width+x]=hairCoverage(x/width,y/height);
 furMasks.set(key,values);return values;
}
function mountTexture(kind,look,frameIndex){
 const sheet=paintedSources.get(paintedMountNames[kind]);if(!sheet)return null;
 const key='mount:'+kind+':'+frameIndex+':'+look.coat+':'+look.mane;
 return cacheArt(key,()=>{
  const canvas=artFrame(sheet,frameIndex,3,2,320);
  if(kind!==0&&kind!==8)return canvas;
  if(kind===8&&look.coat===0&&look.mane===0)return canvas;
  const coat=rgbArt(artColor('coat',look.coat)),mane=rgbArt(artColor('mane',look.mane));
  const coverage=furCoverage(canvas.width,canvas.height);
  tintArt(canvas,(r,g,b,x,y)=>{
   const light=.3*r+.55*g+.15*b,saturation=Math.max(r,g,b)-Math.min(r,g,b);
   let base=[r,g,b];
   if(kind===0&&r>g*1.12&&g>b*1.06)base=shadeArt(coat,light,132);
   if(kind===8&&look.coat!==0&&light>65)base=shadeArt(coat,light,190);
   const hair=coverage[Math.round(y*canvas.height)*canvas.width+Math.round(x*canvas.width)]*cap((saturation-15)/55,0,1);
   const tinted=shadeArt(mane,light,126);
   return base.map((channel,i)=>Math.round(channel+(tinted[i]-channel)*hair));
  });
  return mountDetails(canvas,look,kind);
 });
}
function satin(c,x,y,w,h,color){
 const gradient=c.createLinearGradient(x-w/2,y-h/2,x+w/2,y+h/2);
 gradient.addColorStop(0,'#fff3dc');gradient.addColorStop(.18,color);gradient.addColorStop(.55,color);gradient.addColorStop(1,'#4d294b');
 return gradient;
}
function paintedTack(c,look,seat){
 const texture=preparedAccessory('saddles','tack',look.tack);
 if(texture){c.drawImage(texture,-36,seat-10,75,50);return}
 const color=artColor('tack',look.tack),item=extraItem('tack',look.tack),style=artStyle('tack',look.tack);
 c.save();c.translate(-2,seat+5);
 const path='M-25 -4 Q-5 -10 22 -3 L27 23 Q0 36 -28 24Z';
 shape(c,satin(c,0,10,58,38,color),path,'#78533f',1.1);
 line(c,'#ffdf9c',1.5,[-24,0],[-25,21],[-8,27],[10,26],[24,21],[21,1]);
 if(item)emblem(c,0,13,6,item);else if(style===2)emblem(c,0,13,6,{group:7,trim:'#ffe1a1'});
 else if(style===3)star(c,0,13,7,'#ffe1a1');
 else for(let i=-1;i<=1;i++)star(c,i*11,14,style?2.2:1.5,'#ffe1a1');
 shape(c,'#6e423d','M-24 -5 Q-12 -12 -3 -7 L17 -7 L23 -1 Q-3 7 -24 -1Z','#50363a',1.1);
 c.restore();
}
const mountSeats=[-88,-70,-73,-90,-68,-64,-68,-64,-90];
const mountDest=[
 [-125,-180,260,200],[-125,-160,260,178],[-125,-182,270,202],
 [-121,-188,255,207],[-123,-155,260,173],[-118,-157,250,174],
 [-126,-157,263,175],[-115,-174,250,193],[-125,-190,260,212]
];
const actorMotion=new WeakMap();
function mountedPose(c,look,t,motion,portrait){
 if(portrait||reducedArtMotion)return {index:0,bob:0,pitch:0};
 let actors=actorMotion.get(c.canvas);
 if(!actors){actors=new Map();actorMotion.set(c.canvas,actors)}
 const key=look.mount+':'+look.coat+':'+look.robe+':'+look.hair;
 let state=actors.get(key);
 if(!state){state={time:t,phase:0,speed:0,settled:true};actors.set(key,state)}
 const dt=cap(t-state.time,0,.06);state.time=t;
 const target=motion>.3?1:motion>.08?.38:0;
 state.speed+=(target-state.speed)*(1-Math.exp(-dt*9));
 if(target>0){state.settled=false;state.phase+=dt*12*state.speed;}
 else if(!state.settled){
  const before=Math.floor(state.phase/6);
  state.phase+=dt*12*Math.max(.38,state.speed);
  if(Math.floor(state.phase/6)>before){state.phase=Math.ceil(state.phase/6)*6;state.speed=0;state.settled=true;}
 }
 const angle=state.phase/6*Math.PI*2;
 return {index:Math.floor(state.phase)%6,bob:Math.sin(angle*2)*state.speed*1.3,pitch:Math.sin(angle)*state.speed*.035};
}
function saddleAttachment(kind,index){
 const sheet=paintedSources.get(paintedMountNames[kind]);
 if(!sheet)return mountSeats[kind];
 return cacheArt('seat:'+kind+':'+index,()=>{
  const frame=artFrame(sheet,index,3,2,160),w=frame.width,h=frame.height;
  const pixels=frame.getContext('2d').getImageData(0,0,w,h).data;
  const [dx,dy,dw,dh]=mountDest[kind],x=Math.round((-dx-3)/dw*w);
  const expected=(mountSeats[kind]-dy)/dh*h;
  let best=expected,distance=8;
  for(let y=Math.max(1,Math.floor(expected-7));y<Math.min(h-4,expected+8);y++){
   let above=0,below=0;
   for(let offset=-3;offset<=3;offset++){
    above+=pixels[((y-1)*w+x+offset)*4+3]>160?1:0;
    below+=pixels[((y+2)*w+x+offset)*4+3]>180?1:0;
   }
   if(above<=2&&below>=6&&Math.abs(y-expected)<distance){best=y;distance=Math.abs(y-expected);}
  }
  return dy+best/h*dh;
 });
}
function paintedRider(c,look,t,motion,seat,pitch=0){
 const body=preparedRider(look);
 if(!body)return;
 c.save();c.translate(-5,seat);c.rotate(pitch);
 // This complete drawing keeps the neck, shoulders, hips, knees and boots connected.
 c.drawImage(body,-.52*138,-.62*138,138,138);
 const crown=preparedCrown(look);
 if(crown)c.drawImage(crown,-10,-96,42,28);
 const outfitTheme=extraItem('robe',look.robe);
 if(outfitTheme)emblem(c,16,-34,3,outfitTheme);
 line(c,artColor('neck',look.neck),1.6,[13,-47],[17,-42],[23,-46]);
 const trim=extraItem('neck',look.neck);
 if(trim)emblem(c,17,-42,3,trim);else star(c,17,-42,2.5,'#ffe0a2');
 line(c,artColor('wrist',look.wrist),2.1,[35,-26],[36,-22]);
 const wrist=extraItem('wrist',look.wrist);if(wrist)emblem(c,36,-23,2.2,wrist);
 const bootStyle=artStyle('boots',look.boots),bootTheme=extraItem('boots',look.boots);
 if(bootTheme)emblem(c,13,28,3,bootTheme);
 else if(bootStyle===1){ellipse(c,11,24,3,1.7,'#ffe0a2',-.4);ellipse(c,16,24,3,1.7,'#ffe0a2',.4)}
 else if(bootStyle===2)line(c,'#ffe0a2',1,[9,36],[16,37]);
 else if(bootStyle===3)for(let j=0;j<3;j++)line(c,'#ffe0a2',.8,[10,23+j*4],[15,25+j*4]);
 c.restore();
}
horse=function(c,x,y,s,look,t,motion,portrait=false){
 const kind=look.mount||0,pose=mountedPose(c,look,t,motion,portrait);
 const texture=mountTexture(kind,look,pose.index);
 if(!texture){originalHorse(c,x,y,s,look,t,motion,portrait);return}
 c.save();c.translate(x,y);c.scale(s,s);
 ellipse(c,2,2,77,6,'#392b4138');
 c.translate(0,pose.bob);
 const [dx,dy,dw,dh]=mountDest[kind];
 c.drawImage(texture,dx,dy,dw,dh);
 if(!portrait){
  const seat=saddleAttachment(kind,pose.index);
  ellipse(c,-5,seat+2,17,3.3,'#33223652');
  paintedTack(c,look,seat);
  // Reins and stirrup straps share the same seat and rider pitch.
  const body=preparedRider(look),rig=body&&riderLandmarks.get(body);
  const hand=rig||{gripX:39,gripY:-23,footX:11,footY:44};
  const gripX=hand.gripX*Math.cos(pose.pitch)-hand.gripY*Math.sin(pose.pitch);
  const gripY=seat+hand.gripX*Math.sin(pose.pitch)+hand.gripY*Math.cos(pose.pitch);
  const footX=hand.footX*Math.cos(pose.pitch)-hand.footY*Math.sin(pose.pitch);
  const footY=seat+hand.footX*Math.sin(pose.pitch)+hand.footY*Math.cos(pose.pitch);
  const muzzleX=kind===2?119:kind===3?108:102;
  const muzzleY=seat+[-12,0,-7,-21,1,0,-1,2,-18][kind];
  c.strokeStyle='#6d4045';c.lineWidth=1.3;c.beginPath();c.moveTo(gripX,gripY);
  c.quadraticCurveTo(74,seat+10,muzzleX,muzzleY);c.stroke();
  line(c,'#704b3c',1.6,[-3,seat+4],[footX,footY-2]);
  paintedRider(c,look,t,motion,seat,pose.pitch);
  shape(c,'#744b3c','M16 '+(seat-4)+' Q24 '+(seat-10)+' 27 '+(seat-3)+' L25 '+(seat+1)+' Q20 '+(seat+3)+' 16 '+(seat-4)+'Z','#4a3538',.7);
  c.strokeStyle='#efc77b';c.lineWidth=1.3;c.beginPath();c.ellipse(footX,footY-1,5,2.0,pose.pitch,0,Math.PI*2);c.stroke();
 }
 c.restore();
};
troll=function(c,x,y,s,t,hit,index){
 const sheet=paintedSources.get('trolls');
 if(!sheet){originalTroll(c,x,y,s,t,hit,index);return}
 const frameIndex=hit?3:Math.floor(t*5)%2;
 const frame=cacheArt('troll:'+frameIndex,()=>artFrame(sheet,frameIndex,3,2,256));
 c.save();c.translate(x,y);
 const bounce=reducedArtMotion?0:Math.sin(t*7)*1.3;
 c.rotate(hit?Math.sin(t*28)*.045:0);
 c.drawImage(frame,-76*s,(-148+bounce)*s,152*s,160*s);
 if(hit)star(c,35*s,-118*s,10*s,'#ffe49a');
 c.restore();
};
function paintedTreasureCard(canvas,k,i){
 const sheet=paintedSources.get(k==='hair'||k==='skin'?'heads':k==='hat'?'crowns':k==='tack'?'saddles':k==='boots'?'boots':'rider-jacket');
 const kind=['coat','mane','mount'].includes(k)?'mount':k;
 if(!sheet&&kind!=='mount'){originalTreasure(canvas,k,i);return}
 const look={...defaults,[k]:i};
 paint(canvas,(c,w,h)=>{
  const color=artColor(k,i),gradient=c.createLinearGradient(0,0,w,h);
  gradient.addColorStop(0,'#fff9ef');gradient.addColorStop(1,color+'42');
  c.fillStyle=gradient;c.fillRect(0,0,w,h);
  c.fillStyle='#ffffff50';c.beginPath();c.ellipse(w*.54,h*.6,w*.36,h*.36,0,0,Math.PI*2);c.fill();
  if(kind==='mount'){
   const mount=k==='mount'?i:0;
   look.mount=mount;
   horse(c,w*.48,h*.94,Math.min(w/244,h/192),look,0,0,true);
  }else if(k==='hair'||k==='skin'){
   const sprite=preparedHead(look);
   c.drawImage(sprite,w*.02,-h*.04,w*.94,h*1.08);
  }else if(k==='hat'){
   const sprite=preparedCrown(look);
   c.drawImage(sprite,w*.04,-h*.02,w*.92,h*1.03);
  }else if(k==='tack'||k==='boots'){
   const sprite=preparedAccessory(k==='tack'?'saddles':'boots',k,i);
   c.drawImage(sprite,w*.02,h*.01,w*.96,h*.98);
  }else if(k==='robe'){
   c.save();c.translate(w*.50,h*.61);c.scale(Math.min(w/150,h/172),Math.min(w/150,h/172));
   paintedRider(c,look,0,0,0);c.restore();
  }
  star(c,w*.13,h*.18,3.5,'#fffdf1');
 });
}
drawTreasure=function(canvas,k,i){
 if(['robe','hair','skin','hat','boots','coat','mane','mount'].includes(k)){
  paintedTreasureCard(canvas,k,i);return;
 }
 originalTreasure(canvas,k,i);
};
function loadPainted(name){
 return new Promise(resolve=>{
  const image=new Image();
  image.onload=()=>{
   const width=name.startsWith('rider-')?960:['heads','crowns','saddles','boots'].includes(name)?768:960;
   const canvas=artCanvas(width,Math.round(image.naturalHeight*width/image.naturalWidth));
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
   paintedSources.set(name,canvas);
   image.src='';
   if(typeof paintTreasures==='function'&&(page==='shop'||page==='wardrobe'))paintTreasures();
   resolve(true);
  };
  image.onerror=()=>resolve(false);
  image.src='painted/'+name+'.webp';
 });
}
const paintedReady=Promise.all([...paintedMountNames,'heads','crowns','trolls','saddles','boots',...unifiedOutfits.map(name=>'rider-'+name)].map(loadPainted));




