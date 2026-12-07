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
function hordeFrame(c,w,h,g,t){
 backdrop(c,w,h,profile.look.decor);
 const duration=(9+g.words[g.index]?.length*[2.3,1.6,1.12][profile.difficulty])*1000;
 if(t>=g.from&&!g.timeEnd&&g.index<5){
  if(!g.trollBorn)g.trollBorn=t;
  if(t-g.trollBorn>duration){
   g.hearts--;g.trollBorn=t;g.bad=true;g.feedback='Le troll approche ! '+g.hearts+' cœur'+(g.hearts>1?'s':'');
   chime('bad');
   if(!g.hearts){
    g.failed=true;g.timeEnd=t;stopVoice();syncRace();
   }else syncRace();
  }
 }
 const elapsed=g.trollBorn?cap((t-g.trollBorn)/duration,0,1):0;
 const heroX=w*.26,heroY=h*.92,scale=Math.min(w/390,h/205,1.45);
 horse(c,heroX,heroY,scale*.76,profile.look,t/1000,t<g.hotUntil?.8:0);
 const tx=w*(.84-elapsed*.25),ty=h*.84;
 troll(c,tx,ty,scale*.83,t/1000,t<g.hotUntil,g.index);
 if(g.index<5){
  const word=g.words[g.index],size=Math.min(23,w/(word.length*.65+3));
  c.font='900 '+size+'px system-ui';const width=Math.min(w*.8,c.measureText(word).width+24),left=cap(tx-width/2,4,w-width-4),top=ty-scale*130-35;
  c.fillStyle='#fff5f9';c.strokeStyle='#b46a9f';c.lineWidth=2;
  c.beginPath();c.roundRect(left,Math.max(8,top),width,35,11);c.fill();c.stroke();
  c.fillStyle='#63306b';c.textAlign='center';c.fillText(word,left+width/2,Math.max(8,top)+24);
 }
 if(t<g.hotUntil){
  const f=1-cap((g.hotUntil-t)/470,0,1);
  star(c,heroX+(tx-heroX)*f,heroY-scale*72-Math.sin(f*Math.PI)*30,8,'#ffe9a9');
 }
 c.textAlign='left';
}

