const app=document.querySelector('#app'), toast=document.querySelector('#toast');
const native=window.Royal;
const SESSION_WORDS=10;
const sample=['ampoule','champ','comprendre','compter','décembre','embrasser','ensemble','important','importante','jambe','longtemps','nombre','novembre','ombre','remplir','sembler','septembre'];
const list14={id:'builtin-14',title:'Liste 14',words:'aider baigner bête chaise crème enquête épais épaisse fraise jouet lèvre lièvre mètre paraître remettre rêver saison souhaiter sujet vêtement vinaigre'.split(' ')};
const wordPattern=/^[a-zàâäçéèêëîïôöùûüÿœæ' -]{1,26}$/u;
const canonical=s=>s.normalize('NFC').trim().toLowerCase().replace(/’/g,"'");
function cleanWord(s){const w=typeof s==='string'?canonical(s):'';return wordPattern.test(w)&&/[a-zà-ÿœ]/u.test(w)?w:''}
const fresh=()=>({version:1,builtin14Added:true,lists:[{id:'demo',title:'Ma première liste',words:sample},structuredCopy(list14)],active:'demo',selectedLists:['demo'],look:{...defaults},owned:structuredCopy(starter),practice:Object.create(null),tickets:0,sessions:0,wins:0,difficulty:1,sound:true,music:true,dictation:false});
function structuredCopy(o){return JSON.parse(JSON.stringify(o))}
function integer(n,max=1000000){return Number.isInteger(n)?Math.min(max,Math.max(0,n)):0}
function countFor(k){return legacyCount(k)+additions[k].length}
function validLook(raw){
 return Object.fromEntries(Object.keys(catalog).map(k=>[k,integer(raw?.[k],countFor(k)-1)]));
}
function restore(raw){
 const src=JSON.parse(raw);
 if(!src||src.version!==1||!Array.isArray(src.lists)||!src.lists.length||src.lists.length>100)throw Error();
 const p=fresh(), ids=new Set();
 p.lists=src.lists.map(l=>{
  if(!l||typeof l.id!=='string'||!/^[\w-]{1,64}$/.test(l.id)||ids.has(l.id)||typeof l.title!=='string'||!l.title.trim()||!Array.isArray(l.words)||l.words.length>150)throw Error();
  ids.add(l.id);
  const words=[...new Set(l.words.map(cleanWord).filter(Boolean))];if(words.length<5)throw Error();
  return {id:l.id,title:l.title.trim().slice(0,48),words};
 });
 if(!ids.has(list14.id)&&!src.builtin14Added)p.lists.push(structuredCopy(list14));
 p.builtin14Added=true;
 p.active=ids.has(src.active)?src.active:p.lists[0].id;
 const selected=Array.isArray(src.selectedLists)?[...new Set(src.selectedLists)].filter(id=>p.lists.some(l=>l.id===id)):[p.active];
 p.selectedLists=selected.length?selected:[p.active];
 p.active=p.selectedLists[0];
 p.look=validLook(src.look);
 for(const k in catalog){
  p.owned[k]=[...new Set([...starter[k],...(Array.isArray(src.owned?.[k])?src.owned[k].filter(i=>Number.isInteger(i)&&i>=0&&i<countFor(k)):[])])];
  if(!p.owned[k].includes(p.look[k]))p.look[k]=0;
 }
 const allowed=new Set(p.lists.flatMap(l=>l.words));
 for(const word of allowed){
  const q=src.practice?.[word];
  if(q&&typeof q==='object')p.practice[word]={miss:integer(q.miss,10),seen:integer(q.seen),last:integer(q.last)};
 }
 p.tickets=integer(src.tickets);p.sessions=integer(src.sessions);p.wins=integer(src.wins);
 p.difficulty=integer(src.difficulty,2);p.sound=src.sound!==false;p.music=src.music!==false;p.dictation=src.dictation===true;return p;
}
let profile=fresh();
try{const data=native?native.load():localStorage.getItem('galop-profile');if(data)profile=restore(data)}catch{}
function persist(next=profile){
 try{
  const data=JSON.stringify(next);
  if(native){if(!native.save(data))throw Error()}else localStorage.setItem('galop-profile',data);
  profile=next;return true;
 }catch{notify('Impossible de sauvegarder. Réessaie.');return false}
}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const current=()=>{
 const chosen=profile.lists.filter(l=>profile.selectedLists.includes(l.id));
 return chosen.length===1?chosen[0]:{title:chosen.length+' listes sélectionnées',words:[...new Set(chosen.flatMap(l=>l.words))]};
};
const diffs=['Facile','Moyen','Difficile'];
let accentOpen=false;
let page='home',category='robe',draftId=null,selected=null,game=null,net=null,toastTimer=0;
function notify(msg){
 toast.textContent=msg;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2700);
}
function back(title){return '<header class="top"><button class="back" data-do="back">‹ Retour</button><span class="brand">'+title+'</span><span class="chip">✦ '+profile.tickets+'</span></header>'}
function button(label,action,kind='mini',value=''){return '<button type="button" class="'+kind+'" data-do="'+action+'" data-value="'+esc(value)+'">'+label+'</button>'}
function difficulties(){return '<div class="row split">'+diffs.map((d,i)=>button(d,'difficulty','mini '+(i===profile.difficulty?'active':''),i)).join('')+'</div>'}
function modePicker(){
 return '<div class="row split mode" aria-label="Mode de course">'+button('Écrit','mode','mini '+(!profile.dictation?'active':''),'written')+button('♪ Dictée','mode','mini '+(profile.dictation?'active':''),'voice')+'</div>';
}
function render(){
 let html='';
 if(page==='home'){
  html='<section class="page"><header class="top"><span class="brand">♕ Le club des cavalières</span><span class="audio-controls"><button class="chip" data-do="music" aria-label="Musique" aria-pressed="'+(profile.music?'true':'false')+'">'+(profile.music?'♫':'♫ ×')+'</button><button class="chip" data-do="sound" aria-label="Son">'+(profile.sound?'♪ Son':'♪ Muet')+'</button></span></header>'+
   '<div class="hero"><span class="crest">✦ ♕ ✦</span><h1>Galop Royal</h1><p>Écris tes mots. Fais galoper ton cheval !</p><canvas id="preview"></canvas></div>'+
   '<div class="stack"><div class="card stack" style="margin:0"><div class="row" style="justify-content:space-between"><span class="label">Course solo</span><span class="muted">'+esc(current().title)+'</span></div>'+difficulties()+modePicker()+button('Au galop !  ›','solo','primary')+button('⚔ Horde de trolls','horde','mini wide')+'</div>'+
   '<div class="row split">'+button('✿ Vestiaire<small>Crée ton duo</small>','wardrobe','tile')+button('✦ Boutique<small>'+profile.tickets+' à débloquer</small>','shop','tile')+'</div>'+
   '<div class="row split">'+button('⚑ Duel Wi-Fi','wifi','tile')+button('☷ Espace Parents','parents','tile')+'</div></div></section>';
 }else if(page==='parents'){
  const list=draftId&&profile.lists.find(l=>l.id===draftId);
  html='<section class="page">'+back('Espace Parents')+'<h2>Listes de mots</h2><p class="muted">Choisis une ou plusieurs listes. Chaque partie demande dix mots. Ceux qui posent problème reviennent plus souvent.</p><div class="stack">'+profile.lists.map(l=>'<div class="card row"><div style="flex:1"><h3>'+esc(l.title)+'</h3><p class="muted">'+l.words.length+' mots'+(profile.selectedLists.includes(l.id)?' · Sélectionnée':'')+'</p></div>'+button('Modifier','edit','mini',l.id)+button(profile.selectedLists.includes(l.id)?'✓ Sélectionnée':'Sélectionner','toggleList','mini '+(profile.selectedLists.includes(l.id)?'active':''),l.id)+'</div>').join('')+
   (profile.lists.length<100?button('+ Nouvelle liste','edit','mini','new'):'')+
   (draftId?'<form id="listForm" class="card stack"><h3>'+(list?'Modifier la liste':'Nouvelle liste')+'</h3><label>Nom de la liste<input name="title" required maxlength="48" value="'+esc(list?.title||'')+'"></label><label>Mots, un par ligne<textarea name="words" required maxlength="5000" spellcheck="false">'+esc(list?.words.join('\n')||'')+'</textarea></label><p class="muted">De 5 à 150 mots différents. Les accents comptent.</p><button class="primary">Enregistrer et sélectionner</button>'+button('Annuler','cancelEdit')+(list&&profile.lists.length>1?button('Supprimer cette liste','deleteList','mini danger',list.id):'')+'</form>':'')+
   button('Vérifier les mises à jour','updates')+'<div class="card stack"><h3>Sauvegarde de l’enfant</h3><p class="muted">'+profile.sessions+' séances · '+profile.wins+' victoires · '+profile.tickets+' choix en réserve</p><p class="muted">Le fichier contient les listes, les mots à revoir, la progression et le vestiaire.</p><div class="row split">'+button('Exporter','export')+button('Importer','import')+'</div></div></div></section>';
 }else if(page==='wardrobe'||page==='shop'){
  const shopping=page==='shop', [label]=catalog[category];
  const look={...profile.look};if(selected!==null)look[category]=selected;
  const ids=Array.from({length:countFor(category)},(_,i)=>i).filter(i=>shopping||profile.owned[category].includes(i));
  html='<section class="page">'+back(shopping?'Boutique':'Vestiaire')+'<h2>'+(shopping?'Les trésors du club':'Mon duo royal')+'</h2><div class="stack"><canvas class="preview" id="preview"></canvas>'+
   (shopping?'<p class="notice">'+(profile.tickets?profile.tickets+' choix en réserve. Choisis un trésor !':'Termine dix mots pour gagner un choix.')+'</p>':'<p class="muted">Chaque choix est enregistré sur ton téléphone.</p>')+
   '<div class="tabs" aria-label="Catégories">'+Object.entries(catalog).map(([k,v])=>button(v[0],'category','tab '+(k===category?'active':''),k)).join('')+'</div>'+
   '<h3>'+label+'</h3>'+
   (shopping&&selected!==null&&!profile.owned[category].includes(selected)?button('✦ Débloquer et équiper','unlock','primary'):'')+
   '<div class="choices">'+ids.map(i=>{
    const owned=profile.owned[category].includes(i), active=(selected??profile.look[category])===i;
    const title=itemTitle(category,i);
    const badge=owned?(active?'Équipé':'Acquis'):'À débloquer';
    return '<button type="button" class="treasure '+(active?'chosen':'')+'" data-do="item" data-value="'+i+'" aria-pressed="'+active+'"><canvas aria-hidden="true" data-item="'+i+'"></canvas><span class="treasure-copy"><strong>'+esc(title)+'</strong><small class="'+(owned?'owned':'locked')+'">'+badge+'</small></span></button>';
   }).join('')+'</div></div></section>';
 }else if(page==='wifi'){
  html='<section class="page">'+back('Duel Wi-Fi')+'<h2>Au galop à deux</h2><p class="muted">Connectez les deux téléphones au même Wi-Fi. Les deux cavalières auront les mêmes dix mots des listes sélectionnées par l’hôte.</p><div class="stack">'+
   (!net?'<div class="card stack"><h3>Inviter une amie</h3>'+'<p class="muted">Liste de l’hôte : '+esc(current().title)+'</p>'+modePicker()+button('Créer un duel','host','primary')+'</div><form id="joinForm" class="card stack"><label>Adresse affichée par ton amie<input name="ip" required inputmode="decimal" placeholder="192.168.1.12" maxlength="15"></label><button class="primary">Rejoindre le duel</button></form>':
    '<div class="notice">'+esc(net.status)+'</div>'+(net.host&&net.ready?button('Lancer le duel','launch','primary'):'')+button('Annuler la connexion','disconnect'))+'</div></section>';
 }else if(page==='race'){
  const rows=['qwertyuiop','asdfghjkl','zxcvbnm'], accents=['éèêëàâäçîï','ôöùûüÿœæ'];
  html='<section class="race"><header class="top"><button class="back" data-do="back">‹ Quitter</button><span class="brand">'+(game.horde?'Horde de trolls':'Grand Prix des mots')+'</span><span class="chip" id="lap">1 / 10</span></header>'+
  '<div class="meters">'+['Toi',game.horde?'Troll':game.online?'Ton amie':'Jument Lune'].map((n,i)=>'<div class="meter '+(i?'rival':'')+'"><span>'+n+'</span><div class="trackbar"><i id="bar'+i+'"></i></div><span id="pct'+i+'">0 %</span></div>').join('')+'</div>'+
  '<div class="arena"><canvas id="arena"></canvas><div class="callout" id="callout"></div></div>'+
  '<div class="wordcard" id="wordcard"><div class="wordline"><div class="word" id="word"></div>'+(game.dictation?button('♪ Réécouter','repeat','mini repeat'):'')+'</div><div class="feedback" id="feedback" role="status"></div></div>'+
  '<div class="keys" aria-label="Clavier de course">'+rows.map((row,i)=>'<div class="keyrow alpha alpha'+i+'">'+Array.from(row,k=>button(esc(k),'letter','key',k)).join('')+'</div>').join('')+
  '<div class="accent-panel" id="accentPanel" hidden>'+accents.map(row=>'<div class="keyrow accent">'+Array.from(row,k=>button(k,'letter','key',k)).join('')+'</div>').join('')+'</div>'+
  '<div class="keyrow utility"><button type="button" class="key accents" id="accentToggle" data-do="accents" aria-expanded="false">éàç</button>'+[["'","’"],['-','–'],[' ','Espace']].map(([k,n])=>button(n,'letter','key '+(k===' '?'space':''),k)).join('')+'</div></div></section>';
 }else if(page==='hordeFailed'){
  html='<section class="page result">'+back('Horde de trolls')+'<div class="stack"><h2>Les trolls avancent !</h2><p>Tu as repoussé '+game.index+' troll'+(game.index>1?'s':'')+'. Retente les dix mots pour gagner ton trésor.</p>'+button('Réessayer','horde','primary')+'</div></section>';
 }else if(page==='result'){
  const g=game;
  html='<section class="page result">'+back('Résultats')+'<div class="stack"><canvas class="preview" id="preview"></canvas><div class="medal">'+(g.won?'♛':'✿')+'</div><h2>'+(g.won?'Victoire royale !':'Beau galop !')+'</h2><p class="big">'+g.words.length+' mots terminés</p><p class="muted">'+g.errors+' erreur'+(g.errors===1?'':'s')+' · Meilleure série '+g.best+'</p><div class="notice">✦ Un trésor de ton choix t’attend à la boutique.</div>'+button('Choisir mon trésor','shop','primary')+button(g.online?'Retour aux duels':'Refaire une course','again')+'</div></section>';
 }
 app.innerHTML=html;
 if(page==='race')syncRace();
 if(page==='wardrobe'||page==='shop')paintTreasures();
 if(page==='wardrobe'||page==='shop')document.querySelector('.tab.active')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function navigate(next){
 clearPress();
 if(page==='race'&&next!=='race')stopVoice();
 if(page==='race'&&next!=='result'&&next!=='hordeFailed')game=null;
 if((page==='wifi'||game?.online)&&next!=='race'&&next!=='result'&&next!=='wifi')disconnect();
 if(next==='home'&&net)disconnect();
 page=next;selected=null;if(next==='parents')draftId=null;
 render();window.scrollTo(0,0);
}
function confirmBox(title,message,callback){
 const el=document.createElement('div');el.className='modal';
 el.innerHTML='<div class="card stack" role="dialog" aria-modal="true"><h3>'+esc(title)+'</h3><p>'+esc(message)+'</p><div class="row split"><button class="mini">Annuler</button><button class="primary">Confirmer</button></div></div>';
 const buttons=el.querySelectorAll('button');
 buttons[0].onclick=()=>el.remove();buttons[1].onclick=()=>{el.remove();callback()};document.body.append(el);buttons[0].focus();
}
function goBack(){
 const modal=document.querySelector('.modal');if(modal){modal.remove();return}
 if(page==='race'){confirmBox('Quitter la course ?','Termine les dix mots pour gagner ton trésor.',()=>navigate('home'));return}
 if(page!=='home')navigate('home');
}
window.goBack=goBack;
app.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');if(!b)return;e.preventDefault();
 const value=b.dataset.value;
 switch(b.dataset.do){
  case 'back':goBack();break;
  case 'music':persist({...profile,music:!profile.music});setGameMusic(profile.music);render();break;
  case 'sound':persist({...profile,sound:!profile.sound});render();break;
  case 'mode':persist({...profile,dictation:value==='voice'});render();break;
  case 'repeat':sayWord();break;
  case 'difficulty':persist({...profile,difficulty:+value});render();break;
  case 'horde':startRace(pickWords(),false,false,true);break;
  case 'solo':startRace(pickWords(),false);break;
  case 'again':if(game?.online){disconnect();navigate('wifi')}else startRace(pickWords(),false,game.dictation,game.horde);break;
  case 'wardrobe':case 'shop':case 'parents':case 'wifi':navigate(b.dataset.do);break;
  case 'category':category=value;selected=null;render();break;
  case 'item':{
   const i=+value;selected=i;
   if(profile.owned[category].includes(i))persist({...profile,look:{...profile.look,[category]:i}});
   const y=window.scrollY;render();window.scrollTo(0,y);
   break;
  }
  case 'unlock':{
   if(!profile.tickets){notify('Termine une course pour gagner un choix !');break}
   if(selected===null||profile.owned[category].includes(selected))break;
   const owned={...profile.owned,[category]:[...profile.owned[category],selected]};
   if(persist({...profile,owned,tickets:profile.tickets-1,look:{...profile.look,[category]:selected}})){chime('win');render();notify('Trésor débloqué et équipé !')}
   break;
  }
  case 'edit':draftId=value;render();$('listForm').scrollIntoView({block:'start'});break;
  case 'cancelEdit':draftId=null;render();break;
  case 'toggleList':{
   const chosen=profile.selectedLists.includes(value)?profile.selectedLists.filter(id=>id!==value):[...profile.selectedLists,value];
   if(!chosen.length){notify('Garde au moins une liste sélectionnée.');break}
   persist({...profile,selectedLists:chosen,active:chosen[0]});render();break;
  }
  case 'deleteList':confirmBox('Supprimer cette liste ?','La liste sera retirée du téléphone.',()=>{
   const lists=profile.lists.filter(l=>l.id!==value);
   const selected=profile.selectedLists.filter(id=>id!==value);
   if(!selected.length&&lists.length)selected.push(lists[0].id);
   if(lists.length&&persist({...profile,lists,selectedLists:selected,active:selected[0]})){draftId=null;render()}
  });break;
  case 'updates':if(native?.checkUpdates)native.checkUpdates();break;
  case 'export':if(native)native.exportSave(JSON.stringify(profile,null,2));else{
   const url=URL.createObjectURL(new Blob([JSON.stringify(profile,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='Galop-Royal-sauvegarde.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }break;
  case 'import':if(native)native.importSave();else{const file=document.createElement('input');file.type='file';file.onchange=async()=>{if(file.files[0])receiveSave(await file.files[0].text())};file.click()}break;
  case 'host':connect(true);break;
  case 'disconnect':disconnect();render();break;
  case 'launch':launch();break;
  case 'accents':accentOpen=!accentOpen;syncKeyboard();break;
  case 'letter':if(e.detail===0)tap(value,b);break;
 }
});
app.addEventListener('submit',e=>{
 e.preventDefault();const data=new FormData(e.target);
 if(e.target.id==='joinForm'){connect(false,String(data.get('ip')).trim());return}
 const title=String(data.get('title')).trim();
 const lines=String(data.get('words')).split(/[\n,;]+/).map(s=>s.trim()).filter(Boolean);
 const words=[...new Set(lines.map(cleanWord))];
 if(!title||words.includes('')||words.length<5||words.length>150){notify('Il faut un nom et de 5 à 150 mots valides (26 caractères chacun).');return}
 const id=draftId==='new'?'liste-'+Date.now().toString(36):draftId;
 const list={id,title,words}, lists=draftId==='new'?[...profile.lists,list]:profile.lists.map(l=>l.id===id?list:l);
 if(persist({...profile,lists,active:id,selectedLists:[...new Set([...profile.selectedLists,id])]})){draftId=null;render();notify('Liste enregistrée et sélectionnée.')}
});
function receiveSave(data){
 try{
  const parsed=restore(data);
  confirmBox('Importer la sauvegarde ?','Cette opération remplace les listes et la progression sur ce téléphone.',()=>{
   if(persist(parsed)){draftId=null;render();notify('Sauvegarde restaurée !')}
  });
 }catch{notify('Ce fichier n’est pas une sauvegarde Galop Royal compatible.')}
}
function pickWords(){
 const source=current().words,pool=[...source],picks=[];
 while(picks.length<SESSION_WORDS){
  if(!pool.length)pool.push(...source);
  const weights=pool.map(w=>{if(pool.length>1&&w===picks[picks.length-1])return 0;const q=Object.prototype.hasOwnProperty.call(profile.practice,w)?profile.practice[w]:null;return 1+(q?.miss||0)*.52+(q?.seen?0:.8)+(q?.last===profile.sessions?-.34:0)});
  let r=Math.random()*weights.reduce((a,b)=>a+b,0), i=0;
  while(i<pool.length-1&&(r-=weights[i])>=0)i++;
  picks.push(pool.splice(i,1)[0]);
 }
 return picks;
}
let audioContext;
function chime(kind){
 if(!profile.sound)return;
 try{
  audioContext ||= new AudioContext();audioContext.resume();
  const notes={ok:[440],bad:[180],word:[523,659,784],win:[523,659,784,1046]}[kind];
  notes.forEach((note,i)=>{
   const start=audioContext.currentTime+i*.073;
   const osc=audioContext.createOscillator(), gain=audioContext.createGain();
   osc.type='sine';osc.frequency.value=note;gain.gain.setValueAtTime(.065,start);
   gain.gain.exponentialRampToValueAtTime(.001,start+.16);
   osc.connect(gain).connect(audioContext.destination);osc.start(start);osc.stop(start+.18);
  });
 }catch{}
}
const now=()=>performance.now();
const cap=(v,min,max)=>Math.max(min,Math.min(max,v));
function stopVoice(){
 duckGameMusic(false);
 if(native?.silence)native.silence();
 else window.speechSynthesis?.cancel();
}
function sayWord(){
 const word=game?.words[game.index];
 if(page!=='race'||!game.dictation||!word||now()<game.from)return;
 if(native?.speak){native.speak(word);return}
 if(!window.speechSynthesis){notify('Synthèse vocale indisponible.');return}
 const utterance=new SpeechSynthesisUtterance(word);utterance.lang='fr-CA';utterance.rate=.86;
 utterance.onstart=()=>duckGameMusic(true);utterance.onend=()=>duckGameMusic(false);
 utterance.onerror=e=>{duckGameMusic(false);if(!['interrupted','canceled'].includes(e.error))notify('Voix française indisponible.')};
 stopVoice();window.speechSynthesis.speak(utterance);
}
function startRace(words,online,dictation=profile.dictation,horde=false){
 accentOpen=false;
 const max=words.reduce((a,w)=>a+Array.from(w).length*1.36+2,0);
 game={words,max,online,dictation,horde,hearts:3,trollBorn:0,from:now()+3050,progress:0,rival:0,showA:0,showB:0,index:0,letter:0,combo:0,best:0,errors:0,misses:Object.create(null),timeEnd:0,winAt:null,particles:[],lastBeat:0,hotUntil:0,feedback:'Prépare-toi !',rivalLook:online?net.look:rivalLook};
 navigate('race');
}
function progressBar(i,n){
 const pct=Math.round(100*cap(n,0,1));
 $('bar'+i).style.width=pct+'%';$('pct'+i).textContent=pct+' %';
}
function syncRace(){
 const g=game;if(page!=='race'||!g)return;
 $('lap').textContent=(g.horde?'♡ '+g.hearts+' · ':'')+(g.horde?g.index:Math.min(g.index+1,g.words.length))+' / '+g.words.length;
 const betweenTrolls=g.horde&&g.encounter&&['knockout','gap'].includes(g.encounter.phase);
 const w=betweenTrolls?null:g.words[g.index];
 $('word').innerHTML=w?Array.from(w,(c,i)=>'<span class="'+(i<g.letter?'done':i===g.letter?'next '+(g.bad?'miss':''):'pending')+'">'+(i>=g.letter&&g.dictation?'•':c===' '?'␣':esc(c))+'</span>').join(''):betweenTrolls?'<span class="done">Troll repoussé !</span>':'<span class="done">Tous les mots réussis !</span>';
 $('feedback').textContent=g.feedback;
 progressBar(0,g.index===g.words.length?1:Math.min(.99,g.progress/g.max));
 progressBar(1,g.rival);
 syncKeyboard();
}
function syncKeyboard(){
 const toggle=$('accentToggle'), panel=$('accentPanel');
 if(!toggle||!panel)return;
 const next=Array.from(game.words[game.index]||'')[game.letter]||'';
 const accent=!game.dictation&&next!==''&&'éèêëàâäçîïôöùûüÿœæ'.includes(next);
 panel.hidden=!accentOpen;
 toggle.setAttribute('aria-expanded',String(accentOpen));
 toggle.classList.toggle('hint',accent);
 for(const key of document.querySelectorAll('button[data-do="letter"]'))key.disabled=!!game.timeEnd||!hordeAcceptsInput(game);
}
function paintTreasures(){
 for(const canvas of document.querySelectorAll('canvas[data-item]'))drawTreasure(canvas,category,+canvas.dataset.item);
}
meadow.addEventListener('load',()=>{if(page==='shop'||page==='wardrobe')paintTreasures()});
window.addEventListener('resize',()=>{if(page==='shop'||page==='wardrobe')paintTreasures()});
const alternate={a:'àâäæ',c:'ç',e:'éèêë',i:'îï',o:'ôöœ',u:'ùûü',y:'ÿ'};
const keyLabel=k=>k===' '?'Espace':k==="'"?'’':k;
let keyPress=null,bubbleTimer;
function clearPress(){
 if(keyPress){clearTimeout(keyPress.timer);keyPress=null}
 clearTimeout(bubbleTimer);document.querySelector('.key-popup')?.remove();
}
function keyPopup(b,key,variant,kind){
 document.querySelector('.key-popup')?.remove();
 const node=document.createElement('div'), rect=b.getBoundingClientRect();
 node.className='key-popup '+(variant?'variant-popup':kind||'');
 if(variant){
  const opts=[key,...alternate[key]];
  for(const opt of opts){
   const option=document.createElement('button');option.type='button';option.textContent=opt;
   option.dataset.variant=opt;node.append(option);
  }
 }else node.textContent=(kind==='hit'?'✓ ':kind==='bad'?'✕ ':'')+keyLabel(key);
 document.body.append(node);
 const half=node.offsetWidth/2;
 node.style.left=cap(rect.left+rect.width/2,half+5,innerWidth-half-5)+'px';
 node.style.top=Math.max(6,rect.top-node.offsetHeight-7)+'px';
 return node;
}
function chooseVariant(button,key){
 const result=tap(key,button);clearPress();
 keyPopup(button,key,false,result);bubbleTimer=setTimeout(clearPress,480);
}
app.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.key[data-do="letter"]');
 if(!b||page!=='race'||keyPress||e.button!==0||!hordeAcceptsInput(game)||game.timeEnd)return;
 const key=b.dataset.value;
 clearTimeout(bubbleTimer);keyPopup(b,key);
 b.setPointerCapture(e.pointerId);
 const press={id:e.pointerId,button:b,key,variant:false};
 keyPress=press;
 if(alternate[key])press.timer=setTimeout(()=>{
  if(keyPress!==press)return;
  press.variant=true;keyPopup(b,key,true);
 },380);
});
app.addEventListener('pointermove',e=>{
 const press=keyPress;if(!press?.variant||press.id!==e.pointerId)return;
 const option=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-variant]');
 for(const b of document.querySelectorAll('[data-variant]'))b.classList.toggle('hover',b===option);
});
app.addEventListener('pointerup',e=>{
 const press=keyPress;if(!press||press.id!==e.pointerId)return;
 clearTimeout(press.timer);
 if(press.variant){
  const option=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-variant]');
  keyPress=null;
  if(option)chooseVariant(press.button,option.dataset.variant);
  else{
   const popup=document.querySelector('.variant-popup');
   popup?.addEventListener('click',ev=>{
    const variant=ev.target.closest('[data-variant]');
    if(variant)chooseVariant(press.button,variant.dataset.variant);
   });
   bubbleTimer=setTimeout(clearPress,4000);
  }
 }else chooseVariant(press.button,press.key);
});
app.addEventListener('pointercancel',clearPress);
app.addEventListener('contextmenu',e=>{if(e.target.closest('.keys'))e.preventDefault()});
function tap(key,button){
 const g=game;
 if(page!=='race'||!g||g.timeEnd||now()<g.from||g.index>=g.words.length||!hordeAcceptsInput(g)||document.querySelector('.modal'))return;
 const w=g.words[g.index];
 if(Array.from(w)[g.letter]!==key){
  g.errors++;g.combo=0;g.misses[w]=(g.misses[w]||0)+1;g.bad=true;g.feedback=g.dictation?'✕ Réécoute le mot':'✕ Réessaie : '+keyLabel(Array.from(w)[g.letter]);if(g.dictation)sayWord();else chime('bad');
  flash(button,'bad');syncRace();return 'bad';
 }
 g.bad=false;g.combo++;g.best=Math.max(g.best,g.combo);g.letter++;
 g.progress+=1+Math.min(8,g.combo-1)*.09;
 g.hotUntil=now()+470;g.hitAt=now()+220;
 flash(button,'hit');
 const complete=g.letter===Array.from(w).length;
 g.feedback='✓ '+keyLabel(key)+' · '+(g.combo>1?'Série de '+g.combo+' !':'Bonne lettre !');
 burst(g,complete?24:8);
 if(complete){
  g.progress+=2;g.index++;g.letter=0;g.combo=0;g.trollBorn=0;
  if(g.horde)defeatTroll(g);
  g.feedback=g.horde?(g.index<g.words.length?'Le prochain arrive…':'Bien joué !'):'✓ Mot réussi ! Coup de galop !';if(g.dictation)sayWord();else chime('word');
 }else if(!g.dictation)chime('ok');
 if(g.online)send({type:'progress',ratio:g.index===g.words.length?1:Math.min(.99,g.progress/g.max)});
 if(g.index===g.words.length){g.timeEnd=now();g.won=g.winAt===null;if(g.won)chime('win')}
 syncRace();
 $('word').animate?.([{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:complete?310:155,easing:'ease-out'});
 return 'hit';
}
function flash(b,kind){
 if(!b)return;
 b.classList.remove('hit','bad');b.classList.add(kind);
 clearTimeout(b.flashTimer);b.flashTimer=setTimeout(()=>b.classList.remove(kind),240);
}
function burst(g,n){
 for(let i=0;i<n;i++)g.particles.push({birth:now(),angle:Math.random()*Math.PI*2,speed:24+Math.random()*98,r:2+Math.random()*5,hue:i%3});
}
window.addEventListener('keydown',e=>{
 if(page!=='race'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||document.querySelector('.modal'))return;
 const k=e.key.toLowerCase();if(k.length===1&&wordPattern.test(k)){e.preventDefault();tap(k)}
});
function finish(){
 const g=game,p=structuredCopy(profile), allowed=new Set(p.lists.flatMap(l=>l.words));
 p.sessions++;if(g.won)p.wins++;p.tickets++;
 for(const w of g.words){
  if(!allowed.has(w))continue;
  const q=Object.prototype.hasOwnProperty.call(p.practice,w)?p.practice[w]:{miss:0,seen:0,last:0};
  q.seen++;q.last=p.sessions;q.miss=cap(q.miss+(g.misses[w]?Math.min(4,g.misses[w]):-1),0,10);Object.defineProperty(p.practice,w,{value:q,writable:true,enumerable:true,configurable:true});
 }
 if(persist(p))navigate('result');
 else {g.timeEnd=0;g.feedback='Sauvegarde indisponible.';syncRace()}
}
function send(packet){if(native)native.send(JSON.stringify(packet))}
function disconnect(){if(native)native.leave();net=null}
function connect(host,ip){
 if(!native){notify('Le duel Wi-Fi est disponible dans l’application Android.');return}
 if(!host&&!/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)){notify('Entre une adresse Wi-Fi valide.');return}
 net={host,ready:false,status:host?'Création du duel…':'Connexion en cours…',look:rivalLook};render();
 if(host)native.host();else native.join(ip);
}
function launch(){
 if(!net?.host||!net.ready)return;
 const words=pickWords(),dictation=profile.dictation;
 send({type:'start',words,dictation});startRace(words,true,dictation);
}
window.nativeEvent=(event,value)=>{
 if(event==='voiceError'){if(page==='race'&&game?.dictation)notify(value);return}
 if(event==='notice'){notify(value);return}
 if(event==='import'){receiveSave(value);return}
 if(!net)return;
 if(event==='hosting'){net.status='Adresse à partager  ·  '+value;render();return}
 if(event==='connected'){net.status='Amie connectée !';send({type:'hello',wordsPerSession:SESSION_WORDS,look:profile.look});render();return}
 if(event==='networkError'){
  disconnect();if(page==='wifi')render();
  if(page==='race'&&game?.online){game.connectionLost=true;game.feedback='Connexion perdue. Tu peux finir tes mots.';syncRace()}
  else notify(value);
  return;
 }
 if(event!=='packet')return;
 try{
  const p=JSON.parse(value);
  if(p.type==='hello'&&page==='wifi'){net.look=validLook(p.look);net.ready=p.wordsPerSession===SESSION_WORDS;net.status=net.ready?'Amie connectée !':'Mets les deux téléphones à jour pour jouer avec dix mots.';render()}
  else if(p.type==='start'&&page==='wifi'&&!net.host&&net.ready&&Array.isArray(p.words)&&p.words.length===SESSION_WORDS&&p.words.every(w=>cleanWord(w)===w))startRace(p.words,true,p.dictation===true);
  else if(p.type==='progress'&&page==='race'&&game.online&&Number.isFinite(p.ratio)){
   game.rival=Math.max(game.rival,cap(p.ratio,0,1));
   if(game.rival===1&&game.winAt===null&&!game.timeEnd)game.winAt=now();
   syncRace();
  }
 }catch{}
};
function raceFrame(t){
 const g=game, canvas=$('arena');
 if(!canvas)return;
 const seconds=(t-g.from)/1000;
 const a=g.index===g.words.length?1:Math.min(.99,g.progress/g.max);
 if(seconds>=0&&!g.online&&!g.horde&&!g.timeEnd){
  const pace=[2.65,1.75,1.18][profile.difficulty], letters=g.words.reduce((sum,w)=>sum+w.length,0);
  const duration=(g.dictation?11:3)+letters*pace;
  const previous=g.rival;
  g.rival=cap((seconds+.36*Math.sin(seconds*1.27))/duration,0,1);
  if(g.rival===1&&g.winAt===null){g.winAt=t;g.feedback='Lune a fini ! Continue, ton trésor t’attend.';$('feedback').textContent=g.feedback}
  if(Math.floor(previous*100)!==Math.floor(g.rival*100))progressBar(1,g.rival);
 }
 const msg=seconds<0?String(Math.ceil(-seconds)):seconds<.6?(g.horde?'À toi de jouer !':'Au galop !'):g.timeEnd?(g.failed?'À réessayer':g.horde?'Horde repoussée !':'✦ Bravo !'):'';
 if($('callout').textContent!==msg)$('callout').textContent=msg;
 if(seconds>=0&&g.lastBeat===0){g.lastBeat=1;if(!g.letter&&!g.index){g.feedback=g.dictation?'Écoute le mot et écris-le.':'Écris la lettre surlignée.';syncRace();if(g.dictation)sayWord()}}
 g.showA+=(a-g.showA)*.12;g.showB+=(g.rival-g.showB)*.1;
 g.particles=g.particles.filter(p=>t-p.birth<690);
 paint(canvas,(c,w,h)=>{
  if(g.horde){hordeFrame(c,w,h,g,t);return}
  backdrop(c,w,h,profile.look.decor);
  const high=h*.60, low=h*.91, s=Math.min(w/390,h/225,1.48), sx=(ratio)=>w*.30+ratio*w*.45;
  c.fillStyle='#82507644';c.fillRect(0,high-4,w,3);c.fillRect(0,low-4,w,3);
  for(let i=0;i<9;i++){c.fillStyle=i%2?'#fff4e5':'#774c80';c.fillRect(w*.91+(i%2)*5,high-h*.22+i*h*.038,5,h*.038)}
  const bMotion=seconds>=0&&g.rival<1&&(g.online?g.showB+.002<g.rival:!g.timeEnd)?1:0;
  const motion=cap((g.hotUntil-t)/185,0,1);
  horse(c,sx(g.showB),high,s*.83,g.rivalLook,t/1000,bMotion);
  horse(c,sx(g.showA),low,s,profile.look,t/1000,motion);
  for(const p of g.particles){
   const f=(t-p.birth)/690;if(f<0)continue;c.globalAlpha=1-f;
   star(c,sx(g.showA)-s*35+Math.cos(p.angle)*p.speed*f,low-s*64+Math.sin(p.angle)*p.speed*f-20*f,p.r,['#fff4d1','#ff8cbd','#e2c8ff'][p.hue]);
  }
  c.globalAlpha=1;
 });
 if(g.timeEnd&&t-g.timeEnd>(g.horde?1350:730)){if(g.failed){navigate('hordeFailed')}else finish()}
}
function frame(t){
 if(page==='race')raceFrame(t);
 else{
  const canvas=$('preview');
  if(canvas){
   const look={...profile.look};if(selected!==null)look[category]=selected;
   paint(canvas,(c,w,h)=>{
    if(page!=='home')backdrop(c,w,h,look.decor);
    const s=Math.min(w/250,h/210,1.45), y=h*.92;
    horse(c,w*.49,y,s,look,t/1000,page==='home'?.26:.1);
    for(let i=0;i<8;i++){
     c.globalAlpha=.4+Math.sin(t/340+i)*.28;
     star(c,w*(.12+i*.106),h*(.23+((i*7)%9)*.057),2+(i%3),'#fff4ca');
    }
    c.globalAlpha=1;
   });
  }
 }
 requestAnimationFrame(frame);
}
render();setGameMusic(profile.music);requestAnimationFrame(frame);











