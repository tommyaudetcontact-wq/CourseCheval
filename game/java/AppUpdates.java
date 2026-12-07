package ca.galoproyal.jeu;

import android.app.*;
import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import org.json.*;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;

final class AppUpdates {
    private static final String BASE = "https://raw.githubusercontent.com/tommyaudetcontact-wq/CourseCheval/main/";
    private final Activity activity;
    private final android.content.SharedPreferences prefs;
    private boolean checking;
    private boolean closed;
    private boolean checked;
    private boolean offered;
    private final Handler handler = new Handler(Looper.getMainLooper());

    AppUpdates(Activity activity) {
        this.activity = activity;
        prefs = activity.getSharedPreferences("galop_updates",0);
    }

    void resume() {
        try {
            long target = prefs.getLong("version",0);
            long current = activity.getPackageManager().getPackageInfo(activity.getPackageName(),0).versionCode;
            if (target > 0 && target <= current) {
                long id = prefs.getLong("download",0);
                if (id > 0) ((DownloadManager)activity.getSystemService(Context.DOWNLOAD_SERVICE)).remove(id);
                clear();
            }
        } catch(Exception ignored) {}
        pollDownload();
        if (!checked) { checked = true; check(false); }
    }

    void check(boolean manual) {
        if (checking) return;
        if(manual){prompting=false;pollDownload();}
        checking = true;
        new Thread(() -> {
            String error = null;
            JSONObject manifest = null;
            try {
                JSONObject ref = readJson("https://api.github.com/repos/tommyaudetcontact-wq/CourseCheval/git/ref/heads/main");
                String commit = ref.getJSONObject("object").getString("sha");
                if (!commit.matches("[a-f0-9]{40}")) throw new IOException();
                String releaseBase = BASE.replace("/main/","/"+commit+"/");
                manifest = readJson(releaseBase+"update.json");
                manifest.put("_base",releaseBase);
            } catch(Exception e) { error = "Vérification impossible. Réessaie avec une connexion Internet."; }
            JSONObject result = manifest;
            String message = error;
            activity.runOnUiThread(() -> {
                checking = false;
                if(closed) return;
                try {
                    if(result == null) { if(manual) tell(message); return; }
                    long current = activity.getPackageManager().getPackageInfo(activity.getPackageName(),0).versionCode;
                    if(result.getLong("versionCode")<=current) { if(manual) tell("Le jeu est à jour."); return; }
                    if(prefs.getLong("download",0)!=0) { if(manual) tell("Mise à jour déjà téléchargée ou en cours."); return; }
                    String path=result.getString("apk");
                    String sha=result.getString("sha256");
                    if(!path.matches("releases/[A-Za-z0-9._-]+\\.apk") || !sha.matches("[a-f0-9]{64}")) throw new IOException();
                    if(offered&&!manual)return;
                    offered=true;
                    download(result.getString("_base"),path,sha,result.getLong("versionCode"));
                } catch(Exception e) { if(manual) tell("Informations de mise à jour invalides."); }
            });
        },"galop-update").start();
    }

    private static JSONObject readJson(String address) throws Exception {
        HttpURLConnection conn=(HttpURLConnection)new URL(address).openConnection();
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(10000);
        conn.setRequestProperty("Cache-Control","no-cache");
        conn.setRequestProperty("User-Agent","GalopRoyal-Android");
        try(InputStream in=conn.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] block=new byte[2048];
            for(int n;(n=in.read(block))!=-1;){
                if(out.size()+n>16000)throw new IOException();
                out.write(block,0,n);
            }
            return new JSONObject(out.toString("UTF-8"));
        }finally{conn.disconnect();}
    }

    private void download(String releaseBase,String path,String sha,long version) {
        try {
            DownloadManager manager=(DownloadManager)activity.getSystemService(Context.DOWNLOAD_SERVICE);
            File target=new File(activity.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS),"galop-update.apk");
            if(target.exists()&&!target.delete()) throw new IOException();
            DownloadManager.Request request=new DownloadManager.Request(Uri.parse(releaseBase+path));
            request.setTitle("Mise à jour Galop Royal");
            request.setMimeType("application/vnd.android.package-archive");
            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationUri(Uri.fromFile(target));
            long id=manager.enqueue(request);
            prefs.edit().putLong("download",id).putString("sha",sha).putLong("version",version).putBoolean("verified",false).apply();
            pollDownload();
        } catch(Exception e) { tell("Téléchargement impossible. Réessaie."); }
    }

    private final Runnable polling=() -> pollDownload();

    private void pollDownload() {
        handler.removeCallbacks(polling);
        if(closed)return;
        prompting=false;
        long id=prefs.getLong("download",0);
        if(id==0)return;
        DownloadManager manager=(DownloadManager)activity.getSystemService(Context.DOWNLOAD_SERVICE);
        try(Cursor cursor=manager.query(new DownloadManager.Query().setFilterById(id))) {
            if(!cursor.moveToFirst()) { clear(); return; }
            int status=cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
            if(status==DownloadManager.STATUS_FAILED) { clear();tell("Échec du téléchargement. Réessaie dans l’espace Parents.");return; }
            if(status!=DownloadManager.STATUS_SUCCESSFUL){handler.postDelayed(polling,2500);return;}
            Uri uri=manager.getUriForDownloadedFile(id);
            if(uri==null) {clear();return;}
            if(!prefs.getBoolean("verified",false)) {
                new Thread(() -> {
                    boolean valid=false;
                    try(InputStream in=activity.getContentResolver().openInputStream(uri)) {
                        MessageDigest digest=MessageDigest.getInstance("SHA-256");
                        byte[] block=new byte[8192];
                        for(int n;(n=in.read(block))!=-1;)digest.update(block,0,n);
                        StringBuilder hex=new StringBuilder();
                        for(byte b:digest.digest())hex.append(String.format("%02x",b&255));
                        valid=hex.toString().equals(prefs.getString("sha",""));
                    }catch(Exception ignored){}
                    boolean ok=valid;
                    activity.runOnUiThread(() -> {
                        if(closed)return;
                        if(!ok){manager.remove(id);clear();tell("Le téléchargement est incomplet. Réessaie.");return;}
                        prefs.edit().putBoolean("verified",true).apply();
                        install(uri);
                    });
                },"galop-verify").start();
            }else install(uri);
        }catch(Exception e){clear();}
    }

    private boolean prompting;
    private void install(Uri uri) {
        if(prompting || closed)return;
        prompting=true;
        new AlertDialog.Builder(activity).setTitle("Mise à jour prête")
            .setMessage("Une nouvelle version de Galop Royal est prête à installer.")
            .setNegativeButton("Plus tard",(d,w)->{})
            .setPositiveButton("Installer",(d,w)->{
                if(!activity.getPackageManager().canRequestPackageInstalls()) {
                    activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+activity.getPackageName())));
                    prompting=false;
                    return;
                }
                Intent intent=new Intent(Intent.ACTION_INSTALL_PACKAGE,uri);
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try { activity.startActivity(intent); clear(); } catch(Exception e){tell("Impossible d’ouvrir l’installation.");}
            }).show();
    }

    private void clear(){prefs.edit().remove("download").remove("sha").remove("verified").remove("version").apply();}
    private void tell(String text){if(!closed)new AlertDialog.Builder(activity).setMessage(text).setPositiveButton("OK",null).show();}
    void close(){closed=true;handler.removeCallbacksAndMessages(null);}
}

