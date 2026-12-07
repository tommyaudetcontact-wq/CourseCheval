package ca.galoproyal.jeu;

import android.app.*;
import android.content.*;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class MainActivity extends Activity {
    private WebView web;
    private AppUpdates updates;
    private GameMusic music;
    private String speechId;
    private int speechSequence;
    private TextToSpeech voice;
    private boolean voiceReady;
    private String pendingSpeech;
    private boolean voiceInitialized;
    private String exportData;
    private volatile Link active;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(67,31,82));
        getWindow().setNavigationBarColor(Color.rgb(67,31,82));
        updates = new AppUpdates(this);
        music = new GameMusic(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(67,31,82));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request) {
                Uri uri=request.getUrl();
                if (!"https".equals(uri.getScheme()) || !"appassets.androidplatform.net".equals(uri.getHost())) {
                    return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",null,new ByteArrayInputStream(new byte[0]));
                }
                String path=uri.getPath();
                if (path == null || !path.startsWith("/assets/") || path.contains("..")) {
                    return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,new ByteArrayInputStream(new byte[0]));
                }
                try {
                    String asset=path.substring("/assets/".length());
                    String extension=MimeTypeMap.getFileExtensionFromUrl(path);
                    String type=MimeTypeMap.getSingleton().getMimeTypeFromExtension(extension);
                    if(type==null)type="application/octet-stream";
                    return new WebResourceResponse(type,null,getAssets().open(asset));
                }catch(IOException e){
                    return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,new ByteArrayInputStream(new byte[0]));
                }
            }

            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request) {
                return !"appassets.androidplatform.net".equals(request.getUrl().getHost());
            }
        });
        web.addJavascriptInterface(new Bridge(), "Royal");
        setContentView(web);
        web.loadUrl("https://appassets.androidplatform.net/assets/index.html");
        voice = new TextToSpeech(this,status -> getWindow().getDecorView().post(() -> {
            if (voice == null || isDestroyed()) return;
            voiceInitialized = true;
            if (status == TextToSpeech.SUCCESS) {
                Locale language = Locale.CANADA_FRENCH;
                if (voice.isLanguageAvailable(language) < TextToSpeech.LANG_AVAILABLE) language = Locale.FRENCH;
                voiceReady = voice.setLanguage(language) >= TextToSpeech.LANG_AVAILABLE;
                voice.setSpeechRate(.86f);
                voice.setOnUtteranceProgressListener(new UtteranceProgressListener(){
                    @Override public void onStart(String id){activitySpeech(id,true);}
                    @Override public void onDone(String id){activitySpeech(id,false);}
                    @Override public void onError(String id){activitySpeech(id,false);}
                    @Override public void onStop(String id,boolean interrupted){activitySpeech(id,false);}
                });
            }
            if (pendingSpeech != null) {
                String text = pendingSpeech;
                pendingSpeech = null;
                speakWord(text);
            }
        }));
    }

    @Override protected void onResume() {
        super.onResume();
        if (updates != null) updates.resume();
        if (music != null && hasWindowFocus()) music.resume();
    }
    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if(music!=null){if(hasFocus)music.resume();else music.pause();}
    }

    private void activitySpeech(String id,boolean active){
        runOnUiThread(() -> {
            if(music==null||!id.equals(speechId))return;
            music.setDucked(active);
            if(!active)speechId=null;
        });
    }

    private void speakWord(String text) {
        speechId="galop-mot-"+(++speechSequence);
        if (!voiceReady || voice.speak(text,TextToSpeech.QUEUE_FLUSH,null,speechId) == TextToSpeech.ERROR) {
            speechId=null;
            music.setDucked(false);
            emit("voiceError","Voix française indisponible. Vérifie la synthèse vocale dans les paramètres Android.");
        }
    }

    private void stopSpeech() {
        pendingSpeech = null;
        speechId=null;
        if (music != null) music.setDucked(false);
        if (voice != null) voice.stop();
    }

    @Override protected void onPause() {
        stopSpeech();
        if (music != null) music.pause();
        super.onPause();
    }

    private void emit(String event, String value) {
        runOnUiThread(() -> web.evaluateJavascript("window.nativeEvent("+JSONObject.quote(event)+","+JSONObject.quote(value)+")",null));
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.goBack()",null);
    }

    @Override protected void onDestroy() {
        stopLink();
        if (voice != null) { voice.shutdown(); voice = null; }
        if (updates != null) updates.close();
        if (music != null) { music.close(); music=null; }
        web.destroy();
        super.onDestroy();
    }

    private synchronized void stopLink() {
        Link old = active;
        active = null;
        if (old != null) old.close();
    }

    private synchronized void openLink(String address) {
        stopLink();
        Link link = new Link(address);
        active = link;
        new Thread(link,"galop-wifi").start();
    }

    public final class Bridge {
        @JavascriptInterface public void setMusicEnabled(boolean enabled) {runOnUiThread(() -> {if(music!=null)music.setEnabled(enabled);});}
        @JavascriptInterface public void checkUpdates() { runOnUiThread(() -> updates.check(true)); }
        @JavascriptInterface public void speak(String text) {
            if (text == null || text.isEmpty() || text.length() > 26) return;
            runOnUiThread(() -> {
                if (!voiceInitialized) pendingSpeech = text;
                else speakWord(text);
            });
        }
        @JavascriptInterface public void silence() { runOnUiThread(() -> stopSpeech()); }
        @JavascriptInterface public String load() {
            return getSharedPreferences("galop_save", MODE_PRIVATE).getString("profile", "");
        }
        @JavascriptInterface public boolean save(String value) {
            return value.length() < 200000 && getSharedPreferences("galop_save",MODE_PRIVATE)
                .edit().putString("profile",value).commit();
        }
        @JavascriptInterface public void exportSave(String data) {
            runOnUiThread(() -> {
                exportData = data;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("application/json");
                intent.putExtra(Intent.EXTRA_TITLE,"Galop-Royal-sauvegarde.json");
                startActivityForResult(intent, 1);
            });
        }
        @JavascriptInterface public void importSave() {
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                startActivityForResult(intent,2);
            });
        }
        @JavascriptInterface public void host() { openLink(null); }
        @JavascriptInterface public void join(String ip) { openLink(ip); }
        @JavascriptInterface public void leave() { stopLink(); }
        @JavascriptInterface public void send(String data) {
            Link link = active;
            if(link != null && data.length() < 65000) link.send(data);
        }
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code,result,data);
        if(result != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        try {
            if(code == 1 && exportData != null) {
                try(OutputStream out = getContentResolver().openOutputStream(uri,"wt")) {
                    if(out == null) throw new IOException();
                    out.write(exportData.getBytes(StandardCharsets.UTF_8));
                }
                exportData = null;
                emit("notice","Sauvegarde exportée !");
            } else if(code == 2) {
                try(InputStream in = getContentResolver().openInputStream(uri);
                    ByteArrayOutputStream buf = new ByteArrayOutputStream()) {
                    if(in == null) throw new IOException();
                    byte[] block = new byte[4096];
                    for(int n; (n = in.read(block)) != -1;) {
                        if(buf.size()+n > 400000) throw new IOException();
                        buf.write(block,0,n);
                    }
                    emit("import",buf.toString("UTF-8"));
                }
            }
        } catch(IOException e) { emit("notice","Impossible de lire ou d’écrire cette sauvegarde."); }
    }

    private static String addresses() throws SocketException {
        ArrayList<String> ips = new ArrayList<>();
        for(NetworkInterface adapter : Collections.list(NetworkInterface.getNetworkInterfaces())) {
            if(!adapter.isUp() || adapter.isLoopback()) continue;
            for(InetAddress ip : Collections.list(adapter.getInetAddresses())) {
                if(ip instanceof Inet4Address && ip.isSiteLocalAddress()) {
                    if(adapter.getName().startsWith("wlan")) ips.add(0,ip.getHostAddress());
                    else ips.add(ip.getHostAddress());
                }
            }
        }
        return String.join("  /  ",ips);
    }

    private final class Link implements Runnable {
        final String address;
        volatile ServerSocket server;
        volatile Socket socket;
        volatile boolean closed;
        final java.util.concurrent.ArrayBlockingQueue<String> messages = new java.util.concurrent.ArrayBlockingQueue<>(256);
        Link(String address) { this.address = address; }

        void signal(String event,String value) {
            runOnUiThread(() -> {
                if(active == this) web.evaluateJavascript("window.nativeEvent("+JSONObject.quote(event)+","+JSONObject.quote(value)+")",null);
            });
        }

        @Override public void run() {
            try {
                if(address == null) {
                    String ips = addresses();
                    if(ips.isEmpty()) throw new IOException();
                    ServerSocket listener = new ServerSocket();
                    server = listener;
                    if(closed) return;
                    listener.setReuseAddress(true);
                    listener.bind(new InetSocketAddress(43729));
                    signal("hosting",ips);
                    socket = listener.accept();
                    listener.close();
                } else {
                    if(!address.matches("[0-9]{1,3}(\\.[0-9]{1,3}){3}")) throw new IOException();
                    InetAddress ip = InetAddress.getByName(address);
                    if(!ip.isSiteLocalAddress()) throw new IOException();
                    socket = new Socket();
                    if(closed) return;
                    socket.connect(new InetSocketAddress(ip,43729),5500);
                }
                if(closed) return;
                socket.setTcpNoDelay(true);
                DataOutputStream out = new DataOutputStream(new BufferedOutputStream(socket.getOutputStream()));
                Thread writer = new Thread(() -> {
                    try {
                        while(!closed) {
                            String message = messages.poll(1,java.util.concurrent.TimeUnit.SECONDS);
                            if(message == null) continue;
                            byte[] bytes = message.getBytes(StandardCharsets.UTF_8);
                            out.writeInt(bytes.length);
                            out.write(bytes);
                            out.flush();
                        }
                    } catch(Exception ignored) { close(); }
                },"galop-envoi");
                writer.start();
                signal("connected","");
                DataInputStream in = new DataInputStream(new BufferedInputStream(socket.getInputStream()));
                while(!closed) {
                    int length = in.readInt();
                    if(length < 1 || length > 180000) throw new IOException();
                    byte[] bytes = new byte[length];
                    in.readFully(bytes);
                    signal("packet",new String(bytes,StandardCharsets.UTF_8));
                }
            } catch(IOException e) {
                signal("networkError","Connexion Wi-Fi interrompue ou inaccessible.");
            } finally { close(); }
        }

        void send(String message) {
            if(!closed && !messages.offer(message)) close();
        }
        void close() {
            closed = true;
            try { if(server != null) server.close(); } catch(IOException ignored) {}
            try { if(socket != null) socket.close(); } catch(IOException ignored) {}
        }
    }
}

