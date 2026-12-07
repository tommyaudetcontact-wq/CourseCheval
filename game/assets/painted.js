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
function preparedRider(look){
 const sheet=paintedSources.get('rider');if(!sheet)return null;
 const style=artStyle('robe',look.robe),slot=[0,1,2,3,4,1,2,0,5][style];
 const key='rider:'+slot+':'+look.robe+':'+look.boots+':'+look.skin;
 return cacheArt(key,()=>{
  const garment=rgbArt(artColor('robe',look.robe)),boots=rgbArt(artColor('boots',look.boots)),skinTone=rgbArt(artColor('skin',look.skin));
  return tintArt(artFrame(sheet,slot,3,2), (r,g,b,x,y)=>{
   if(y<.285)return [r,g,b,0];
   if(y>.655&&x>.44&&x<.85&&r<185&&r>g*1.1&&b<g*1.65)return [r,g,b,0];
   const copper=r>g*1.35&&g>b*1.25&&g<175;
   if(y<.39&&copper&&x<.48)return [r,g,b,0];
   if(r>g*1.6&&b>g*1.25&&y<.87)return shadeArt(garment,.3*r+.55*g+.15*b,95);
   if(y>.64&&r<150&&r>g*1.1&&g>b*.9)return shadeArt(boots,.3*r+.55*g+.15*b,65);
   if(y<.53&&r>175&&g>100&&b>70&&r>g*1.12&&g>b*1.05)return shadeArt(skinTone,.3*r+.55*g+.15*b,192);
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
function mountTexture(kind,look,frameIndex){
 const sheet=paintedSources.get(paintedMountNames[kind]);if(!sheet)return null;
 const key='mount:'+kind+':'+frameIndex+':'+look.coat+':'+look.mane;
 return cacheArt(key,()=>{
  const canvas=artFrame(sheet,frameIndex,3,2,320);
  if(kind!==0&&kind!==8)return canvas;
  if(kind===8&&look.coat===0&&look.mane===0)return canvas;
  const coat=rgbArt(artColor('coat',look.coat)),mane=rgbArt(artColor('mane',look.mane));
  tintArt(canvas,(r,g,b,x,y)=>{
   const isTail=x<.29&&y>.35&&y<.75;
   const isMane=x>.42&&x<.77&&y<.44;
   const saturated=Math.max(r,g,b)-Math.min(r,g,b)>35;
   if((isTail||isMane)&&saturated)return shadeArt(mane,.3*r+.55*g+.15*b,126);
   if(kind===0&&r>g*1.22&&g>b*1.14&&!isTail&&!isMane)return shadeArt(coat,.3*r+.55*g+.15*b,132);
   if(kind===8&&look.coat!==0&&!isTail&&!isMane&&x>.29&&y>.3){const shaded=shadeArt(coat,.3*r+.55*g+.15*b,190);return shaded;}
   return null;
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
function paintedRider(c,look,t,motion,seat){
 const body=preparedRider(look),head=preparedHead(look),crown=preparedCrown(look);
 if(!body||!head)return;
 c.save();c.translate(-6,seat);c.rotate(Math.sin(t*10)*motion*.018);
 // The painted torso's seat, neck and head are aligned in a shared local rig.
 c.drawImage(body,-67,-79,143,143);
 const boot=preparedAccessory('boots','boots',look.boots);
 if(boot)c.drawImage(boot,-4,15,46,50);
 const outfitTheme=extraItem('robe',look.robe);
 if(outfitTheme)emblem(c,18,-24,3,outfitTheme);
 c.save();c.translate(0,-31);
 c.rotate(Math.sin(t*4.2)*motion*.014);
 c.drawImage(head,-75,-65,112,75);
 if(crown)c.drawImage(crown,-21,-69,44,29);
 c.restore();
 const trim=extraItem('neck',look.neck),neckColor=artColor('neck',look.neck);
 line(c,neckColor,1.9,[7,-32],[13,-27],[18,-31]);
 if(trim)emblem(c,13,-26,3.2,trim);else star(c,13,-26,3.1,'#ffe0a2');
 const wc=artColor('wrist',look.wrist);
 line(c,wc,2.8,[39,-16],[40,-11]);
 const wrist=extraItem('wrist',look.wrist);if(wrist)emblem(c,40,-12,2.7,wrist);
 const bootStyle=artStyle('boots',look.boots);
 if(bootStyle>0)line(c,'#ffe0a2',1,[24,31],[31,33]);
 c.restore();
}
horse=function(c,x,y,s,look,t,motion,portrait=false){
 const kind=look.mount||0,index=motion>.38&&!reducedArtMotion?Math.floor(t*12)%6:0;
 const texture=mountTexture(kind,look,index);
 if(!texture){originalHorse(c,x,y,s,look,t,motion,portrait);return}
 c.save();c.translate(x,y);c.scale(s,s);
 ellipse(c,2,2,77,6,'#392b4138');
 const bounce=motion>.38&&!reducedArtMotion?Math.sin(t*24)*1.2:Math.sin(t*2)*.45;
 c.translate(0,bounce);
 const [dx,dy,dw,dh]=mountDest[kind];
 c.drawImage(texture,dx,dy,dw,dh);
 if(!portrait){
  const seat=mountSeats[kind];
  paintedTack(c,look,seat);
  line(c,'#7b414f',1.4,[30,seat-14],[70,seat-8],[91,seat-19]);
  paintedRider(c,look,t,motion,seat);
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
 const sheet=paintedSources.get(k==='hair'||k==='skin'?'heads':k==='hat'?'crowns':k==='tack'?'saddles':k==='boots'?'boots':'rider');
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
   const width=['heads','crowns','saddles','boots'].includes(name)?768:960;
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
const paintedReady=Promise.all([...paintedMountNames,'rider','heads','crowns','trolls','saddles','boots'].map(loadPainted));



