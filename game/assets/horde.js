const hordeColors=['#82a787','#9d8eb7','#a0ae76','#83a5aa','#ad8f99'];
function troll(c,x,y,s,t,hit,index){
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(hit?Math.sin(t*40)*.13:Math.sin(t*3)*.025);
 const edge='#3c354d',body=hordeColors[index%5],cloth='#755986';
 ellipse(c,0,1,34,6,'#35273d45');
 line(c,edge,15,[-15,-27],[-19,-4],[-28,-3]);line(c,body,11,[-15,-27],[-19,-4],[-28,-3]);
 line(c,edge,15,[15,-27],[19,-4],[28,-3]);line(c,body,11,[15,-27],[19,-4],[28,-3]);
 ellipse(c,0,-39,26,32,edge);ellipse(c,0,-40,23,30,body);
 shape(c,cloth,'M-26 -38 Q0 -29 26 -38 L29 -22 L13 -17 L0 -22 L-15 -17 L-29 -22Z',edge);
 line(c,edge,13,[-22,-51],[-34,-35],[-38,-26]);line(c,body,9,[-22,-51],[-34,-35],[-38,-26]);
 line(c,edge,13,[22,-51],[34,-35],[38,-26]);line(c,body,9,[22,-51],[34,-35],[38,-26]);
 shape(c,body,'M-15 -73 L-41 -90 L-34 -64 L-18 -59Z M15 -73 L41 -90 L34 -64 L18 -59Z',edge,2);
 ellipse(c,0,-76,25,24,edge);ellipse(c,0,-77,22,21,body);
 shape(c,'#d4c7ab','M-17 -93 L-20 -107 L-8 -98 L0 -110 L8 -98 L20 -107 L17 -93Z',edge);
 ellipse(c,-9,-79,5,6,'#fff9e8');ellipse(c,9,-79,5,6,'#fff9e8');
 ellipse(c,-8,-79,2.4,3,edge);ellipse(c,8,-79,2.4,3,edge);
 ellipse(c,0,-70,9,6,'#b5b98e');
 line(c,edge,2,[-10,-59],[0,-62],[10,-59]);
 shape(c,'#fff2d5','M-9 -61 L-7 -67 L-4 -61Z M4 -61 L7 -67 L9 -61Z');
 if(hit)star(c,30,-91,10,'#ffdf94');
 c.restore();
}
function createEncounter(g,t){
 return {phase:'enter',since:t,opponent:g.index,position:1.2};
}
function defeatTroll(g){
 const encounter=g.encounter;
 if(!encounter)return;
 encounter.phase='knockout';
 encounter.since=now()+190;
 encounter.launchX=encounter.position;
 encounter.opponent=g.index-1;
 g.feedback='✦ Troll repoussé !';
}
function hordeAcceptsInput(g){
 return !g.horde||g.encounter?.phase==='fight';
}
function updateEncounter(g,t){
 if(!g.encounter)g.encounter=createEncounter(g,g.from);
 const e=g.encounter;
 if(t<g.from)return e;
 const age=t-e.since;
 switch(e.phase){
  case 'enter':{
   const u=cap(age/720,0,1),ease=1-Math.pow(1-u,3);
   e.position=1.2+(.84-1.2)*ease;
   if(u===1){
    e.phase='fight';e.since=t;g.trollBorn=t;g.feedback='Écris son mot pour le repousser.';syncRace();
   }
   break;
  }
  case 'fight':{
   const duration=(9+g.words[g.index].length*[2.3,1.6,1.12][profile.difficulty])*1000;
   const u=cap((t-g.trollBorn)/duration,0,1);
   e.position=.84-u*.25;
   if(Math.floor(u*100)!==Math.floor(g.rival*100)){g.rival=u;progressBar(1,u)}
   if(u===1&&!g.timeEnd){
    g.hearts--;g.bad=true;chime('bad');
    g.feedback='Le troll riposte ! '+g.hearts+' cœur'+(g.hearts>1?'s':'');
    e.phase='strike';e.since=t;
    if(g.hearts===0){g.failed=true;g.timeEnd=t;stopVoice()}
    syncRace();
   }
   break;
  }
  case 'strike':{
   const u=cap(age/480,0,1);e.position=.59-.10*Math.sin(u*Math.PI);
   if(u===1&&!g.failed){e.phase='fight';e.since=t;g.trollBorn=t;e.position=.84}
   break;
  }
  case 'knockout':
   if(age>=900){e.phase='gap';e.since=t;}
   break;
  case 'gap':
   if(age>=180&&g.index<g.words.length){
    g.encounter=createEncounter(g,t);g.rival=0;progressBar(1,0);syncRace();return g.encounter;
   }
   break;
 }
 return e;
}
function hordeFrame(c,w,h,g,t){
 backdrop(c,w,h,profile.look.decor);
 const e=updateEncounter(g,t);
 const heroX=w*.26,heroY=h*.92,scale=Math.min(w/390,h/205,1.45);
 horse(c,heroX,heroY,scale*.76,profile.look,t/1000,t<g.hotUntil?.8:0);
 if(t<g.from||e.phase==='gap'){c.textAlign='left';return}
 const ty=h*.84;
 let tx=w*e.position;
 if(e.phase==='knockout'){
  const u=cap((t-e.since)/900,0,1),fly=u*u;
  tx=w*(e.launchX+(1.43-e.launchX)*fly);
  const py=ty-h*(Math.sin(u*Math.PI)*.36+u*.32);
  c.save();c.translate(tx,py);
  c.rotate(-u*2.9);
  troll(c,0,0,scale*.83*(1-.18*u),t/1000,true,e.opponent);
  c.restore();
  for(let j=0;j<8;j++){
   const back=cap(u-j*.032,0,1);
   c.globalAlpha=(1-u)*(1-j/10);
   star(c,w*(e.launchX+(1.43-e.launchX)*back*back),ty-h*(Math.sin(back*Math.PI)*.36+back*.32),2.5+(j%3),'#ffe5a4');
  }
  c.globalAlpha=1;
 }else{
  const recoil=g.hitAt?cap(1-Math.abs(t-g.hitAt)/180,0,1):0;
  tx+=recoil*18;
  troll(c,tx,ty,scale*.83,t/1000,recoil>.2,e.opponent);
  if(g.index<g.words.length){
   const word=g.words[g.index],size=Math.min(23,w/(word.length*.65+3));
   c.font='900 '+size+'px system-ui';
   const width=Math.min(w*.8,c.measureText(word).width+24),left=cap(tx-width/2,4,w-width-4),top=ty-scale*130-35;
   c.fillStyle='#fff5f9';c.strokeStyle='#b46a9f';c.lineWidth=2;
   c.beginPath();c.roundRect(left,Math.max(8,top),width,35,11);c.fill();c.stroke();
   c.fillStyle='#63306b';c.textAlign='center';c.fillText(word,left+width/2,Math.max(8,top)+24);
  }
 }
 if(t<g.hotUntil&&e.phase!=='gap'){
  const f=cap((t-(g.hotUntil-470))/220,0,1);
  if(f<1)star(c,heroX+(w*e.position-heroX)*f,heroY-scale*95-Math.sin(f*Math.PI)*25,8,'#ffe9a9');
 }
 c.textAlign='left';
}
