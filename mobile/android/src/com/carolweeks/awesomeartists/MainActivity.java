/*
 * Awesome Blind Artists for Android. Shows the app (assets/www) in a WebView and connects it
 * to Android: TalkBack announcements, the phone's text-to-speech voice, the Back button,
 * saving pictures, the wallpaper, and the screen saver (DrawingDream).
 * Copyright (C) 2026 Carol and Josh (jhdrummer3). GNU AGPL v3 or later.
 */
package com.carolweeks.awesomeartists;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;

public class MainActivity extends Activity implements TextToSpeech.OnInitListener {
    // The app is served from this made-up https address so it can save progress
    // (localStorage) like a normal web page.
    private static final String HOST = "appassets.awesomeartists.local";
    private static final String START = "https://" + HOST + "/www/index.html";

    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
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
        tts = new TextToSpeech(this, this);
        if (state != null) web.restoreState(state);
        else web.loadUrl(START);
    }

    @Override
    public void onInit(int status) {
        if (status == TextToSpeech.SUCCESS) {
            tts.setLanguage(Locale.getDefault());
            // Tell the app when a paragraph has been read, so it can read the next one.
            tts.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { spoken(id); }
                @Override @SuppressWarnings("deprecation") public void onError(String id) { spoken(id); }
            });
            ttsReady = true;
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        super.onPause();
        // The book keeps playing with the screen off or in another app; only the place is saved.
        web.evaluateJavascript("window.appPause && appPause()", null);
    }

    @Override
    protected void onResume() {
        super.onResume();
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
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
            if (path == null || path.contains("..")) return null;
            try {
                InputStream in = getAssets().open(path.substring(1));
                return new WebResourceResponse(mime(path), "utf-8", in);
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

    private void spoken(final String id) {
        if (id == null || !id.matches("p\\d+")) return;
        runOnUiThread(() -> web.evaluateJavascript("window.appSpoken && appSpoken('" + id + "')", null));
    }

    /** Functions the app can call as window.AppNative.*. */
    private class Bridge {
        /** Read one paragraph of a book; appSpoken(id) is called when it is done. */
        @JavascriptInterface
        public synchronized void read(String text, float rate, String name, String id) {
            if (!ttsReady) { spoken(id); return; }
            android.speech.tts.Voice use = tts.getDefaultVoice();
            if (name != null && !name.isEmpty()) {
                for (android.speech.tts.Voice v : english()) if (v.getName().equals(name)) use = v;
            }
            if (use != null) tts.setVoice(use);
            tts.setPitch(1f);
            tts.setSpeechRate(Math.max(0.5f, Math.min(2.5f, rate)));
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id);
        }

        /** Speak with a certain pitch and voice. An empty name is the phone's own voice. */
        @JavascriptInterface
        public synchronized void speakAs(String text, float rate, float pitch, String name, boolean urgent) {
            if (!ttsReady) return;
            android.speech.tts.Voice use = tts.getDefaultVoice();
            if (name != null && !name.isEmpty()) {
                for (android.speech.tts.Voice v : english()) if (v.getName().equals(name)) use = v;
            }
            if (use != null) tts.setVoice(use);
            tts.setPitch(Math.max(0.4f, Math.min(2f, pitch)));
            tts.setSpeechRate(Math.max(0.5f, Math.min(2.5f, rate)));
            tts.speak(text, urgent ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null, "awesomeartists");
        }

        /** The names of the English voices that need no internet, as a JSON list. */
        @JavascriptInterface
        public String voices() {
            org.json.JSONArray out = new org.json.JSONArray();
            if (ttsReady) for (android.speech.tts.Voice v : english()) out.put(v.getName());
            return out.toString();
        }

        private java.util.List<android.speech.tts.Voice> english() {
            java.util.List<android.speech.tts.Voice> out = new java.util.ArrayList<>();
            java.util.Set<android.speech.tts.Voice> all = tts.getVoices();
            if (all == null) return out;
            for (android.speech.tts.Voice v : all) {
                if (v.getLocale().getLanguage().equals("en") && !v.isNetworkConnectionRequired()
                        && !v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) out.add(v);
            }
            out.sort((a, b) -> a.getName().compareTo(b.getName()));
            return out;
        }

        /** Speak with the phone's voice. urgent = interrupt what is being said now. */
        @JavascriptInterface
        public void speak(String text, float rate, boolean urgent) {
            if (!ttsReady) return;
            tts.setSpeechRate(Math.max(0.5f, Math.min(2.5f, rate)));
            tts.speak(text, urgent ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null, "awesomeartists");
        }

        @JavascriptInterface
        public void stop() {
            if (ttsReady) tts.stop();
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
