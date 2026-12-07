package ca.galoproyal.jeu;

import android.app.Activity;
import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.media.*;
import android.os.*;

final class GameMusic {
    private final Activity activity;
    private final AudioManager audio;
    private final AudioFocusRequest focusRequest;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private MediaPlayer player;
    private boolean enabled;
    private boolean foreground;
    private boolean prepared;
    private boolean focused;
    private boolean interrupted;
    private boolean ducked;
    private boolean systemDucked;
    private boolean closed;
    private float volume=.24f;

    GameMusic(Activity activity) {
        this.activity=activity;
        audio=(AudioManager)activity.getSystemService(Context.AUDIO_SERVICE);
        AudioAttributes attributes=new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
        focusRequest=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(attributes)
            .setOnAudioFocusChangeListener(change -> {
                if(closed)return;
                if(change==AudioManager.AUDIOFOCUS_GAIN){focused=true;interrupted=false;systemDucked=false;}
                else if(change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK){systemDucked=true;}
                else{interrupted=true;focused=false;}
                refresh();
            },handler).build();
    }

    void setEnabled(boolean value) {
        enabled=value;
        if(value)interrupted=false;
        refresh();
    }

    void setDucked(boolean value) {
        ducked=value;
        if(value){volume=.055f;if(player!=null)player.setVolume(volume,volume);}
        fadeVolume();
    }
    void resume() { foreground=true;interrupted=false;refresh(); }
    void pause() { foreground=false;refresh(); }

    private void refresh() {
        if(closed)return;
        if(!enabled||!foreground||interrupted){
            if(prepared&&player.isPlaying())player.pause();
            if(!enabled||!foreground){audio.abandonAudioFocusRequest(focusRequest);focused=false;}
            return;
        }
        if(!focused)focused=audio.requestAudioFocus(focusRequest)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        if(!focused)return;
        if(player==null){
            try(AssetFileDescriptor file=activity.getAssets().openFd("music/princess-waltz.mp3")){
                player=new MediaPlayer();
                player.setAudioAttributes(focusRequest.getAudioAttributes());
                player.setDataSource(file.getFileDescriptor(),file.getStartOffset(),file.getLength());
                player.setLooping(true);
                player.setVolume(volume,volume);
                player.setOnPreparedListener(media -> {if(!closed){prepared=true;refresh();}});
                player.setOnErrorListener((media,what,extra) -> {prepared=false;return true;});
                player.prepareAsync();
            }catch(Exception e){
                if(player!=null)player.release();
                player=null;prepared=false;
            }
        }
        if(prepared&&!player.isPlaying())player.start();
        fadeVolume();
    }

    private final Runnable fading=new Runnable() {
        @Override public void run(){
            if(closed)return;
            float target=ducked||systemDucked?.055f:.24f;
            volume+=(target-volume)*.27f;
            if(Math.abs(target-volume)<.002f)volume=target;
            if(player!=null)player.setVolume(volume,volume);
            if(volume!=target)handler.postDelayed(this,30);
        }
    };

    private void fadeVolume() {handler.removeCallbacks(fading);handler.post(fading);}
    void close(){
        closed=true;handler.removeCallbacksAndMessages(null);
        audio.abandonAudioFocusRequest(focusRequest);
        if(player!=null){player.release();player=null;}
    }
}

