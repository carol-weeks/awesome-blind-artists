/*
 * Awesome Blind Artists for Android. Shows the app (assets/www) in a WebView and connects it
 * to Android: TalkBack announcements, the two Piper voices (made on the phone with sherpa-onnx), the Back button,
 * saving pictures, the wallpaper, and the screen saver (DrawingDream).
 * Copyright (C) 2026 Carol and Josh (jhdrummer3). GNU AGPL v3 or later.
 */
package com.carolweeks.awesomeartists;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.k2fsa.sherpa.onnx.GeneratedAudio;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsModelConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    // The app is served from this made-up https address so it can save progress
    // (localStorage) like a normal web page.
    private static final String HOST = "appassets.awesomeartists.local";
    private static final String START = "https://" + HOST + "/www/index.html";

    private WebView web;
    private static final String TAG = "AwesomeBlindArtists";
    private File sounds;
    private Voices voices;
    private volatile boolean gone = false;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        // Each window has a sound folder of its own; folders left from before are emptied.
        File all = new File(getCacheDir(), "voice");
        remove(all);
        sounds = new File(all, Long.toString(System.nanoTime()));
        sounds.mkdirs();
        voices = Voices.get(getApplicationContext());
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        // Follow the text size chosen in the phone's own settings.
        s.setTextZoom(Math.round(getResources().getConfiguration().fontScale * 100));
        web.setWebViewClient(new AssetClient());
        web.setWebChromeClient(new android.webkit.WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "AppNative");
        setContentView(web);
        if (state != null) web.restoreState(state);
        else web.loadUrl(START);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        super.onPause();
        // The picture is saved, and the voice stops.
        web.evaluateJavascript("window.appPause && appPause()", null);
    }

    @Override
    protected void onResume() {
        super.onResume();
    }

    @Override
    protected void onDestroy() {
        gone = true;
        voices.dropAll();
        web.destroy();
        super.onDestroy();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // Let the app go back first.
        web.evaluateJavascript("window.appBack ? appBack() : false", value -> {
            if (!"true".equals(value)) finish();
        });
    }

    /** Serves files from the APK's assets folder. */
    private class AssetClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            String host = req.getUrl().getHost();
            if (!HOST.equals(host)) {
                // Everything is inside the app; nothing comes from the internet.
                return new WebResourceResponse("text/plain", "utf-8", 403, "Blocked", null, null);
            }
            String path = req.getUrl().getPath();
            try {
                if (path != null && path.matches("/voice/\\d+\\.wav")) {
                    File f = new File(sounds, path.substring(7));
                    Map<String, String> head = new HashMap<>();
                    head.put("Content-Length", Long.toString(f.length()));
                    head.put("Cache-Control", "no-store");
                    return new WebResourceResponse("audio/wav", null, 200, "OK", head, new FileInputStream(f));
                }
                if (path == null || path.contains("..") || !path.startsWith("/www/")) throw new IOException();
                return new WebResourceResponse(mime(path), "utf-8", getAssets().open(path.substring(1)));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, null);
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            return !HOST.equals(req.getUrl().getHost());
        }

        private String mime(String p) {
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".js")) return "application/javascript";
            if (p.endsWith(".css")) return "text/css";
            if (p.endsWith(".ogg")) return "audio/ogg";
            if (p.endsWith(".png")) return "image/png";
            return "application/octet-stream";
        }
    }

    private void answer(final int id, final String url, final int ms) {
        runOnUiThread(() -> {
            if (!gone) web.evaluateJavascript("window.appVoice && appVoice(" + id + ",'" + url + "'," + ms + ")", null);
        });
    }

    /** The two voices. They are kept while the app is running, and work one at a time. */
    private static class Voices {
        private static Voices one;
        private final Context app;
        private final ExecutorService line = Executors.newSingleThreadExecutor(r -> {
            Thread t = new Thread(r, "voices");
            t.setPriority(Thread.NORM_PRIORITY - 1);       // never take time from TalkBack
            return t;
        });
        private final Map<String, OfflineTts> made = new HashMap<>();
        private volatile int round = 0;

        static synchronized Voices get(Context app) {
            if (one == null) one = new Voices(app);
            return one;
        }

        private Voices(Context app) {
            this.app = app;
            for (String who : new String[] {"kristin", "joe"}) {
                line.execute(() -> {
                    try { voice(who); } catch (Throwable e) { Log.e(TAG, "voice " + who, e); }
                });
            }
        }

        void dropAll() { round++; }

        /** The rules for saying words must be real files, so they are copied out once. */
        private File wordRules() throws IOException {
            File dir = new File(app.getFilesDir(), "espeak-ng-data-1"), ready = new File(dir, "ready");
            if (!ready.exists()) {
                remove(dir);
                copy("voices/espeak-ng-data", dir);
                if (!ready.createNewFile()) throw new IOException("ready");
            }
            return dir;
        }

        private void copy(String from, File to) throws IOException {
            String[] in = app.getAssets().list(from);
            if (in != null && in.length > 0) {
                if (!to.isDirectory() && !to.mkdirs()) throw new IOException(to.toString());
                for (String n : in) copy(from + "/" + n, new File(to, n));
                return;
            }
            try (InputStream i = app.getAssets().open(from); OutputStream o = new FileOutputStream(to)) {
                byte[] b = new byte[65536];
                for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
            }
        }

        private OfflineTts voice(String who) throws IOException {
            OfflineTts t = made.get(who);
            if (t != null) return t;
            OfflineTtsVitsModelConfig v = new OfflineTtsVitsModelConfig();
            v.setModel("voices/" + who + "/voice.onnx");
            v.setTokens("voices/" + who + "/tokens.txt");
            v.setDataDir(wordRules().getAbsolutePath());
            v.setNoiseScale(0.5f);
            v.setNoiseScaleW(0.333f);
            v.setLengthScale(1f);
            OfflineTtsModelConfig m = new OfflineTtsModelConfig();
            m.setVits(v);
            m.setNumThreads(Math.max(1, Math.min(4, Runtime.getRuntime().availableProcessors() / 2)));
            m.setProvider("cpu");
            m.setDebug(false);
            OfflineTtsConfig c = new OfflineTtsConfig();
            c.setModel(m);
            c.setMaxNumSentences(1);
            c.setSilenceScale(1f);
            t = new OfflineTts(app.getAssets(), c);
            made.put(who, t);
            return t;
        }

        /** 16-bit sound, with a very short silence first, so that the first sound is never clipped. */
        private static void wav(GeneratedAudio a, File to) throws IOException {
            float[] x = a.getSamples();
            int rate = a.getSampleRate(), quiet = Math.round(rate * 0.06f), size = (quiet + x.length) * 2;
            ByteBuffer b = ByteBuffer.allocate(44 + size).order(ByteOrder.LITTLE_ENDIAN);
            b.put("RIFF".getBytes("US-ASCII")).putInt(36 + size).put("WAVEfmt ".getBytes("US-ASCII")).putInt(16)
                .putShort((short) 1).putShort((short) 1).putInt(rate).putInt(rate * 2).putShort((short) 2).putShort((short) 16)
                .put("data".getBytes("US-ASCII")).putInt(size);
            b.position(44 + quiet * 2);
            for (float f : x) b.putShort((short) Math.max(-32768, Math.min(32767, Math.round(f * 32767))));
            try (OutputStream o = new FileOutputStream(to)) { o.write(b.array()); }
        }
    }

    private static void remove(File f) {
        File[] in = f.listFiles();
        if (in != null) for (File x : in) remove(x);
        f.delete();
    }

    /** Functions the app can call as window.AppNative.*. */
    private class Bridge {
        private volatile int dropped = 0;

        /** Make one sentence; window.appVoice(id, address, milliseconds) is called when it is ready. */
        @JavascriptInterface
        public void make(final int id, final String who, final float speed, final String text) {
            final int round = voices.round;
            voices.line.execute(() -> {
                if (id <= dropped || round != voices.round) return;
                try {
                    GeneratedAudio a = voices.voice("joe".equals(who) ? who : "kristin")
                        .generate(text, 0, Math.max(0.3f, Math.min(4f, speed)));
                    if (id <= dropped || gone) return;
                    Voices.wav(a, new File(sounds, id + ".wav"));
                    answer(id, "/voice/" + id + ".wav", (int) (1000L * a.getSamples().length / a.getSampleRate()));
                } catch (Throwable e) {
                    Log.e(TAG, "voice", e);
                    answer(id, "", 0);
                }
            });
        }

        /** Forget everything asked for up to this number. */
        @JavascriptInterface
        public void drop(int id) { dropped = Math.max(dropped, id); }

        /** A sound has been played and is not needed any more. */
        @JavascriptInterface
        public void free(String url) {
            if (url != null && url.matches("/voice/\\d+\\.wav")) new File(sounds, url.substring(7)).delete();
        }

        /** Save a picture (a PNG data address) in the phone's Pictures, in "Awesome Blind Artists". Returns where. */
        @JavascriptInterface
        public String savePicture(String name, String dataUrl) {
            try {
                byte[] png = pngBytes(dataUrl);
                String file = cleanName(name);
                if (Build.VERSION.SDK_INT >= 29) {
                    android.content.ContentValues v = new android.content.ContentValues();
                    v.put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, file);
                    v.put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/png");
                    v.put(android.provider.MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Awesome Blind Artists");
                    android.net.Uri uri = getContentResolver().insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                    if (uri == null) return "";
                    try (java.io.OutputStream out = getContentResolver().openOutputStream(uri)) { out.write(png); }
                } else {
                    java.io.File dir = new java.io.File(android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_PICTURES), "Awesome Blind Artists");
                    if (!dir.isDirectory() && !dir.mkdirs()) return "";
                    try (java.io.FileOutputStream out = new java.io.FileOutputStream(new java.io.File(dir, file))) { out.write(png); }
                }
                return "your Pictures, in the Awesome Blind Artists folder";
            } catch (Exception e) {
                return "";
            }
        }

        /** Make the picture the phone's wallpaper (home and lock screen). */
        @JavascriptInterface
        public boolean setWallpaper(String name, String dataUrl) {
            try {
                byte[] png = pngBytes(dataUrl);
                android.graphics.Bitmap bmp = android.graphics.BitmapFactory.decodeByteArray(png, 0, png.length);
                android.app.WallpaperManager.getInstance(MainActivity.this).setBitmap(bmp);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Add the picture to the Awesome Blind Artists screen saver, and open the screen saver settings. */
        @JavascriptInterface
        public String setScreensaver(String name, String dataUrl) {
            try {
                java.io.File dir = new java.io.File(getFilesDir(), "screensaver");
                if (!dir.isDirectory() && !dir.mkdirs()) return "The screen saver could not be changed.";
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(new java.io.File(dir, cleanName(name)))) { out.write(pngBytes(dataUrl)); }
                runOnUiThread(() -> {
                    try { startActivity(new Intent(android.provider.Settings.ACTION_DREAM_SETTINGS)); }
                    catch (android.content.ActivityNotFoundException e) { /* no screen saver settings on this phone */ }
                });
                return "Your picture is in the Awesome Blind Artists screen saver. In the screen saver settings that open now, choose Awesome Blind Artists.";
            } catch (Exception e) {
                return "The screen saver could not be changed.";
            }
        }

        /** Send a picture: kind is "email" or "text". Saves it in Pictures, then opens the phone's
         *  email app or messages app with the picture attached. Returns words to say. */
        @JavascriptInterface
        public String sendPicture(String kind, String to, String subject, String body, String name, String dataUrl) {
            try {
                byte[] png = pngBytes(dataUrl);
                android.net.Uri uri;
                if (Build.VERSION.SDK_INT >= 29) {
                    android.content.ContentValues v = new android.content.ContentValues();
                    v.put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, cleanName(name));
                    v.put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/png");
                    v.put(android.provider.MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Awesome Blind Artists");
                    uri = getContentResolver().insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                    if (uri == null) return "The picture could not be saved for sending.";
                    try (java.io.OutputStream out = getContentResolver().openOutputStream(uri)) { out.write(png); }
                } else {
                    android.graphics.Bitmap bmp = android.graphics.BitmapFactory.decodeByteArray(png, 0, png.length);
                    @SuppressWarnings("deprecation") String u = android.provider.MediaStore.Images.Media.insertImage(getContentResolver(), bmp, cleanName(name), subject);
                    if (u == null) return "The picture could not be saved for sending.";
                    uri = android.net.Uri.parse(u);
                }
                final Intent send = new Intent(Intent.ACTION_SEND);
                send.setType("image/png");
                send.putExtra(Intent.EXTRA_STREAM, uri);
                send.putExtra(Intent.EXTRA_TEXT, body);
                send.putExtra(Intent.EXTRA_SUBJECT, subject);
                send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                String what;
                if ("text".equals(kind)) {
                    send.putExtra("sms_body", body);
                    if (to != null && !to.isEmpty()) send.putExtra("address", to);
                    String sms = android.provider.Telephony.Sms.getDefaultSmsPackage(MainActivity.this);
                    if (sms != null) send.setPackage(sms);
                    what = "Your messages app is opening with the picture. Choose who to send it to if needed, then press Send.";
                } else {
                    if (to != null && !to.isEmpty()) send.putExtra(Intent.EXTRA_EMAIL, new String[] { to });
                    send.setSelector(new Intent(Intent.ACTION_SENDTO, android.net.Uri.parse("mailto:")));
                    what = "Your email app is opening with the picture attached. Check it, then press Send.";
                }
                runOnUiThread(() -> {
                    try { startActivity(send); }
                    catch (android.content.ActivityNotFoundException e) {
                        // no such app: let the person choose any app that can share a picture
                        send.setSelector(null); send.setPackage(null);
                        try { startActivity(Intent.createChooser(send, "Send your picture")); } catch (Exception e2) { /* nothing can share */ }
                    }
                });
                return what;
            } catch (Exception e) {
                return "The picture could not be sent.";
            }
        }

        private byte[] pngBytes(String dataUrl) {
            return android.util.Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), android.util.Base64.DEFAULT);
        }

        private String cleanName(String name) {
            String n = name == null ? "Drawing.png" : name.replaceAll("[^A-Za-z0-9 ._-]", "");
            return n.endsWith(".png") ? n : n + ".png";
        }

        /** Have TalkBack read a message right away. */
        @JavascriptInterface
        public void announce(final String text) {
            runOnUiThread(() -> web.announceForAccessibility(text));
        }

        @JavascriptInterface
        public boolean isScreenReaderOn() {
            AccessibilityManager am = (AccessibilityManager) getSystemService(Context.ACCESSIBILITY_SERVICE);
            return am != null && am.isEnabled() && am.isTouchExplorationEnabled();
        }

        /** Keep the screen on. */
        @JavascriptInterface
        public void keepAwake(final boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }
}
