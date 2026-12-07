const mounts=[
 ['Cheval',null,null],['Tigre','#eb944c','#603c4d'],['Dragon','#9670bf','#ebc4ed'],
 ['Cerf','#bc805f','#ffe2bb'],['Chat','#a8a3cb','#f7dfeb'],['Ourson','#ad795a','#eed1b8'],
 ['Renard','#d87253','#ffe3bf'],['Lapin','#d6bbd5','#fff0e8'],['Licorne','#f0dbe9','#a47dd1']
];
function animalBody(c,kind,phase,accent){
 const [,color,mark]=mounts[kind], edge='#4c2b48';
 const animal=[
  null,
  ['M-60 -63 Q-56 -83 -34 -80 L28 -74 Q49 -70 54 -56 Q39 -44 14 -47 L-44 -44 Q-59 -46 -60 -63Z','M39 -65 Q35 -79 45 -91 Q49 -101 63 -103 Q83 -102 91 -89 L99 -80 Q98 -70 88 -67 L68 -69 Q59 -56 50 -57Z'],
  ['M-62 -59 Q-44 -84 -15 -77 Q24 -81 48 -72 L59 -54 Q25 -39 -8 -46 Q-40 -41 -62 -59Z','M35 -66 Q55 -81 55 -95 Q49 -107 66 -114 L80 -112 L86 -102 L105 -99 Q109 -85 91 -83 L75 -85 Q69 -64 54 -55Z'],
  ['M-56 -60 Q-50 -82 -29 -81 L28 -75 Q53 -73 52 -52 Q39 -43 17 -49 L-13 -55 Q-38 -40 -51 -46Z','M37 -62 Q47 -81 52 -104 Q59 -116 73 -112 L87 -100 L100 -94 Q104 -86 90 -82 L75 -90 Q67 -65 53 -57Z'],
  ['M-59 -58 Q-53 -80 -31 -78 L34 -74 Q51 -72 54 -56 Q39 -43 12 -49 L-39 -45 Q-55 -44 -59 -58Z','M38 -64 Q32 -84 45 -96 Q60 -110 82 -99 Q98 -94 98 -79 Q91 -64 74 -63 Q49 -61 38 -64Z'],
  ['M-63 -63 Q-52 -86 -23 -83 L26 -80 Q48 -83 58 -64 Q56 -44 35 -43 L-35 -43 Q-60 -42 -63 -63Z','M36 -61 Q29 -89 52 -101 Q73 -111 91 -94 Q105 -87 105 -77 Q99 -60 77 -62Z'],
  ['M-59 -60 Q-46 -81 -25 -77 L31 -73 Q53 -70 54 -55 Q36 -43 6 -49 L-40 -45 Q-54 -46 -59 -60Z','M40 -65 Q39 -88 55 -98 Q72 -105 84 -93 L107 -80 Q99 -70 79 -68 L68 -61 Q52 -57 40 -65Z'],
  ['M-59 -61 Q-51 -83 -31 -83 Q-4 -82 28 -72 Q56 -73 57 -55 Q42 -43 15 -49 L-32 -43 Q-53 -43 -59 -61Z','M37 -67 Q32 -89 51 -100 Q69 -113 87 -99 Q102 -91 101 -79 Q96 -66 74 -63 Q50 -62 37 -67Z']
 ][kind];
 c.save();c.translate(-48,-63);c.rotate(phase*.16);
 if(kind===3||kind===7){
  ellipse(c,-14,-1,12,kind===7?12:7,mark,-.42);
 }else{
  const tail=kind===2?'M8 -5 Q-23 -5 -40 1 Q-62 11 -66 -8 L-71 -16 L-77 -9 Q-68 29 -35 17 L8 9Z':kind===6?'M9 4 Q-19 -19 -63 -10 Q-73 -4 -64 7 Q-40 27 7 13Z':'M7 4 Q-21 16 -38 8 Q-62 0 -60 -21 Q-60 -30 -54 -29 Q-47 -28 -49 -19 Q-47 -1 -30 -1 Q-15 -1 5 -6Z';
  shape(c,color,tail,edge,2.8);
  if(kind===6)shape(c,mark,'M-63 -10 Q-73 -4 -64 7 Q-55 14 -46 16 Q-44 7 -47 -10Z');
  if(kind===1)for(let j=0;j<3;j++)line(c,mark,3,[-53+j*10,-4+j*2],[-56+j*10,0+j*2]);
 }
 c.restore();
 shape(c,color,animal[0],edge,2.7);
 if(kind===1){
  for(let j=0;j<5;j++){const x=-45+j*18;shape(c,mark,'M '+x+' -77 q10 7 11 24 q-8 -7 -15 -19Z')}
 }else if(kind===3){
  for(let j=0;j<8;j++)ellipse(c,-43+j*8,-66+Math.sin(j*2)*4,2.6,1.8,mark);
 }else if(kind===2){
  c.save();c.translate(3,-73);c.rotate(phase*.27);
  shape(c,accent,'M4 2 Q-4 -22 -36 -42 Q-40 -22 -59 -12 Q-31 -12 -29 1 Q-12 -8 4 2Z',edge,2.6);
  line(c,mark,1.8,[3,0],[-15,-21],[-36,-40]);line(c,mark,1.8,[3,0],[-23,-12],[-53,-13]);c.restore();
 }else if(kind===5){ellipse(c,-38,-56,17,10,mark,-.15)}
 shape(c,color,animal[1],edge,2.7);
 if(kind===1||kind===5){
  for(const x of [53,72]){ellipse(c,x,-99,9,8,edge);ellipse(c,x,-99,6,5.5,color);ellipse(c,x,-98,3.3,3.4,mark)}
 }else if(kind===3){
  for(const x of [57,71]){
   shape(c,color,'M '+x+' -102 q-13 -9 -13 -21 q10 0 17 12Z',edge);
   line(c,mark,3,[x,-108],[x-2,-124],[x-8,-135],[x-6,-141]);
   line(c,mark,2.5,[x-3,-126],[x+4,-133],[x+3,-138]);
  }
 }else if(kind===7){
  for(const x of [52,66]){ellipse(c,x,-111,6.2,22,edge,-.27);ellipse(c,x,-112,4.4,19,color,-.27);ellipse(c,x,-114,2.1,14,mark,-.27)}
 }else{
  shape(c,kind===2?mark:color,'M47 -94 L45 -117 Q55 -114 62 -100Z M65 -101 L73 -121 Q81 -115 81 -100Z',edge);
  if(kind===4||kind===6)shape(c,mark,'M50 -103 L49 -113 L58 -103Z M70 -103 L74 -114 L78 -103Z');
 }
 ellipse(c,kind===6?91:85,kind===3?91*-1:-76,kind===6?14:11,6.5,kind===1?'#ffdfb9':mark,-.04);
 ellipse(c,kind===6?103:94,kind===3?-93:-79,kind===2?2:3.4,2.2,edge);
 ellipse(c,76,kind===3?-102:-88,3.6,4.4,edge);
 ellipse(c,77,kind===3?-104:-90,1.4,1.4,'#fff8ed');
 if(kind===4)for(let j=0;j<3;j++)line(c,edge,.9,[90,-75+j*2],[107,-80+j*5]);
 if(kind===1)for(let j=0;j<3;j++)line(c,mark,2.2,[56+j*5,-93],[59+j*5,-87]);
}
function mountCard(canvas,i){
 paint(canvas,(c,w,h)=>{
  const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#fff5e7');bg.addColorStop(1,(mounts[i][1]||'#a95c40')+'68');c.fillStyle=bg;c.fillRect(0,0,w,h);
  const s=Math.min(w/228,h/159);
  horse(c,w*.51,h*.91,s,{...defaults,mount:i},0,0,true);
  star(c,w*.13,h*.22,5,'#fff8e4');star(c,w*.87,h*.27,7,'#fff8e4');
 });
}
