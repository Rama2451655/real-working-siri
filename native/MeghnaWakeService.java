package com.meghna.all15;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import java.util.ArrayList;

/**
 * Always-on wake-word listener (foreground service, microphone). It listens for "hey <name>" (offline when the phone can),
 * then brings the app to the front, where the app listens for the real command.
 * It pauses itself while the app is on screen so two recognisers never fight over the microphone.
 */
public class MeghnaWakeService extends Service {

    static final String ACTION_STOP = "com.meghna.all15.WAKE_STOP";
    static final String ACTION_REFRESH = "com.meghna.all15.WAKE_REFRESH";
    static final String ACTION_FOREGROUND = "com.meghna.all15.WAKE_FOREGROUND";
    static final String CHANNEL = "meghna_wake";
    static final String CHANNEL_ALERT = "meghna_wake_alert";
    static final int NOTE_ID = 4101;
    static final int ALERT_ID = 4102;

    private final Handler h = new Handler(Looper.getMainLooper());
    private SpeechRecognizer sr;
    private boolean running = false;
    private long pausedUntil = 0;
    private String wake = "Meghna";
    private boolean english = true;

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : null;
        if (ACTION_STOP.equals(action)) {
            shutdown();
            return START_NOT_STICKY;
        }
        SharedPreferences sp = getSharedPreferences(MeghnaPhonePlugin.PREFS, MODE_PRIVATE);
        wake = sp.getString("wake_name", "Meghna");
        english = sp.getString("wake_lang", "en-IN").toLowerCase().startsWith("en");
        if (ACTION_FOREGROUND.equals(action)) {
            // the web app tells us when it is on screen: stop listening then, resume when it leaves
            if (!WakeState.appVisible) h.postDelayed(this::listen, 300);
            else { destroyRecognizer(); BeepMuter.restore(this); }
            return START_STICKY;
        }
        if (!running) {
            startAsForeground();
            running = true;
            WakeState.serviceRunning = true;
        }
        if (!WakeState.appVisible) h.postDelayed(this::listen, 300);
        return START_STICKY;
    }

    private void startAsForeground() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel c = new NotificationChannel(CHANNEL, "Wake word listening", NotificationManager.IMPORTANCE_LOW);
            c.setShowBadge(false);
            nm.createNotificationChannel(c);
            NotificationChannel a = new NotificationChannel(CHANNEL_ALERT, "Assistant wake-up", NotificationManager.IMPORTANCE_HIGH);
            nm.createNotificationChannel(a);
        }
        Intent open = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Intent stop = new Intent(this, MeghnaWakeService.class).setAction(ACTION_STOP);
        PendingIntent sp = PendingIntent.getService(this, 1, stop, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentTitle(wake + " is listening")
            .setContentText("Say \"Hey " + wake + "\"")
            .setOngoing(true)
            .setContentIntent(pi)
            .addAction(0, "Stop", sp)
            .build();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTE_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
        } else {
            startForeground(NOTE_ID, n);
        }
    }

    private boolean canListen() {
        return running && !WakeState.appVisible && System.currentTimeMillis() >= pausedUntil
            && ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    }

    private void listen() {
        if (!running) return;
        if (!canListen()) {
            long wait = Math.max(1000, pausedUntil - System.currentTimeMillis());
            if (!WakeState.appVisible) h.postDelayed(this::listen, Math.min(wait, 5000));
            return;
        }
        destroyRecognizer();
        BeepMuter.mute(this, true);                              // no start / stop beep
        try {
            if (Build.VERSION.SDK_INT >= 33 && SpeechRecognizer.isOnDeviceRecognitionAvailable(this)) {
                sr = SpeechRecognizer.createOnDeviceSpeechRecognizer(this);
            } else {
                sr = SpeechRecognizer.createSpeechRecognizer(this);
            }
        } catch (Exception e) {
            h.postDelayed(this::listen, 4000);
            return;
        }
        sr.setRecognitionListener(new RecognitionListener() {
            @Override public void onReadyForSpeech(Bundle params) { }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float rmsdB) { }
            @Override public void onBufferReceived(byte[] buffer) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onEvent(int eventType, Bundle params) { }

            @Override
            public void onPartialResults(Bundle b) { check(b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)); }

            @Override
            public void onResults(Bundle b) {
                if (!check(b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION))) h.postDelayed(MeghnaWakeService.this::listen, 150);
            }

            @Override
            public void onError(int error) {
                // 6 = no speech, 7 = no match: normal silence. 8 = busy. 9 = permission missing.
                if (error == 9) { shutdown(); return; }
                h.postDelayed(MeghnaWakeService.this::listen, error == 8 ? 1500 : (error == 6 || error == 7 ? 200 : 800));
            }
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-IN");                 // the wake name is Latin, so English recognises it best
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
        try {
            sr.startListening(i);
        } catch (Exception e) {
            h.postDelayed(this::listen, 3000);
        }
    }

    private boolean check(ArrayList<String> matches) {
        if (matches == null || System.currentTimeMillis() < pausedUntil) return false;
        for (String m : matches) {
            String rest = WakeMatcher.find(m, wake);
            if (rest != null) {
                trigger(english ? rest : "");
                return true;
            }
        }
        return false;
    }

    private void trigger(String command) {
        destroyRecognizer();
        BeepMuter.restore(this);                                 // the app needs normal sound now
        pausedUntil = System.currentTimeMillis() + 20000;       // give the app time to open and take the microphone
        WakeState.set(command);
        Intent open = new Intent(this, MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            .putExtra("meghna_wake", true);
        try {
            startActivity(open);                                    // works when the app has the "display over other apps" permission
        } catch (Exception ignored) { }
        // Fallback for locked / background phones: a full-screen notification opens the app too
        PendingIntent pi = PendingIntent.getActivity(this, 2, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = new NotificationCompat.Builder(this, CHANNEL_ALERT)
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentTitle("Yes?")
            .setContentText(wake + " is ready")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setAutoCancel(true)
            .setFullScreenIntent(pi, true)
            .setContentIntent(pi)
            .build();
        try {
            ((NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE)).notify(ALERT_ID, n);
        } catch (Exception ignored) { }
        h.postDelayed(this::listen, 21000);
    }

    private void destroyRecognizer() {
        if (sr != null) {
            try { sr.cancel(); } catch (Exception ignored) { }
            try { sr.destroy(); } catch (Exception ignored) { }
            sr = null;
        }
    }

    private void shutdown() {
        running = false;
        WakeState.serviceRunning = false;
        h.removeCallbacksAndMessages(null);
        destroyRecognizer();
        BeepMuter.restore(this);
        stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        running = false;
        WakeState.serviceRunning = false;
        h.removeCallbacksAndMessages(null);
        destroyRecognizer();
        BeepMuter.restore(this);
        super.onDestroy();
    }
}
