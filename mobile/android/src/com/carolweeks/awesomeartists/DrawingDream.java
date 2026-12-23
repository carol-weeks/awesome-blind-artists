/*
 * Awesome Blind Artists for Android: the screen saver ("daydream"). Shows the drawings you chose with
 * Use in my screen saver, one after another, every 12 seconds.
 * Copyright (C) 2026 Carol and Josh (jhdrummer3). GNU AGPL v3 or later.
 */
package com.carolweeks.awesomeartists;

import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.os.Handler;
import android.os.Looper;
import android.service.dreams.DreamService;
import android.widget.ImageView;

import java.io.File;
import java.util.Arrays;

public class DrawingDream extends DreamService {
    private ImageView view;
    private File[] files = new File[0];
    private int at = 0;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable next = new Runnable() {
        @Override public void run() { show(); handler.postDelayed(this, 12000); }
    };

    @Override
    public void onAttachedToWindow() {
        super.onAttachedToWindow();
        setInteractive(false);
        setFullscreen(true);
        view = new ImageView(this);
        view.setBackgroundColor(Color.BLACK);
        view.setScaleType(ImageView.ScaleType.FIT_CENTER);
        view.setContentDescription("Awesome Blind Artists: your drawings");
        setContentView(view);
    }

    @Override
    public void onDreamingStarted() {
        super.onDreamingStarted();
        File dir = new File(getFilesDir(), "screensaver");
        File[] found = dir.listFiles((d, n) -> n.endsWith(".png"));
        files = found == null ? new File[0] : found;
        Arrays.sort(files);
        at = 0;
        handler.post(next);
    }

    @Override
    public void onDreamingStopped() {
        handler.removeCallbacks(next);
        super.onDreamingStopped();
    }

    private void show() {
        if (files.length == 0) return;
        File f = files[at % files.length];
        at++;
        view.setImageBitmap(BitmapFactory.decodeFile(f.getAbsolutePath()));
    }
}
