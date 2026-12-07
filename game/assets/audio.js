const browserMusic=typeof Audio!=='undefined'&&!window.Royal?.setMusicEnabled?new Audio('music/princess-waltz.mp3'):null;
let gameMusicEnabled=true,gameMusicDucked=false;
if(browserMusic){browserMusic.loop=true;browserMusic.preload='metadata';browserMusic.volume=.24}
function setGameMusic(enabled){
 gameMusicEnabled=enabled;
 if(window.Royal?.setMusicEnabled){window.Royal.setMusicEnabled(enabled);return}
 if(!browserMusic)return;
 if(!enabled)browserMusic.pause();
 else if(!document.hidden)browserMusic.play().catch(()=>{});
}
function duckGameMusic(active){
 gameMusicDucked=active;
 if(browserMusic)browserMusic.volume=active?.055:.24;
}
document.addEventListener('pointerdown',()=>{
 if(browserMusic&&gameMusicEnabled&&!document.hidden&&browserMusic.paused)browserMusic.play().catch(()=>{});
},{passive:true});
document.addEventListener('visibilitychange',()=>{
 if(!browserMusic)return;
 if(document.hidden)browserMusic.pause();
 else if(gameMusicEnabled)browserMusic.play().catch(()=>{});
});
