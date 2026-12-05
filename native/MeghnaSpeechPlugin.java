package com.meghna.all15;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognitionSupport;
import android.speech.RecognitionSupportCallback;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import androidx.annotation.RequiresApi;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;

/**
 * Speech recognition that can run fully offline (on-device model) for English, Telugu and Hindi.
 * Uses the Android on-device recognizer on Android 13+, and EXTRA_PREFER_OFFLINE with the Google app's
 * downloaded offline languages on older versions.
 */
@CapacitorPlugin(name = "MeghnaSpeech")
public class MeghnaSpeechPlugin extends Plugin {

    private SpeechRecognizer recognizer;
    private PluginCall pending;

    private Intent buildIntent(String language, boolean offline, int maxResults) {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, language);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, language);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, maxResults);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, offline);
        i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName());
        return i;
    }

    private boolean onDeviceAvailable() {
        return Build.VERSION.SDK_INT >= 33 && SpeechRecognizer.isOnDeviceRecognitionAvailable(getContext());
    }

    private SpeechRecognizer newRecognizer(boolean offline) {
        if (offline && onDeviceAvailable()) return createOnDevice();
        return SpeechRecognizer.createSpeechRecognizer(getContext());
    }

    @RequiresApi(33)
    private SpeechRecognizer createOnDevice() {
        return SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext());
    }

    private void destroyRecognizer() {
        if (recognizer != null) {
            try { recognizer.cancel(); } catch (Exception ignored) { }
            try { recognizer.destroy(); } catch (Exception ignored) { }
            recognizer = null;
        }
    }

    private static JSArray toArray(List<String> list) {
        JSArray a = new JSArray();
        if (list != null) for (String s : list) a.put(s);
        return a;
    }

    private void finish(JSObject result) {
        PluginCall c = pending;
        pending = null;
        if (c != null) {
            c.resolve(result);
            getBridge().releaseCall(c);
        }
        destroyRecognizer();
    }

    @PluginMethod
    public void status(PluginCall call) {
        final String language = call.getString("language", "en-IN");
        JSObject r = new JSObject();
        r.put("sdk", Build.VERSION.SDK_INT);
        r.put("available", SpeechRecognizer.isRecognitionAvailable(getContext()));
        r.put("onDevice", onDeviceAvailable());
        r.put("micGranted", ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED);
        if (!onDeviceAvailable()) {
            // older Android: cannot be queried; the Google app's offline language list decides
            r.put("installed", new JSArray());
            r.put("known", false);
            call.resolve(r);
            return;
        }
        getActivity().runOnUiThread(() -> querySupport(call, r, language));
    }

    @RequiresApi(33)
    private void querySupport(PluginCall call, JSObject r, String language) {
        final SpeechRecognizer probe = createOnDevice();
        try {
            probe.checkRecognitionSupport(buildIntent(language, true, 1), ContextCompat.getMainExecutor(getContext()), new RecognitionSupportCallback() {
                @Override
                public void onSupportResult(RecognitionSupport s) {
                    r.put("known", true);
                    r.put("installed", toArray(s.getInstalledOnDeviceLanguages()));
                    r.put("pending", toArray(s.getPendingOnDeviceLanguages()));
                    r.put("supported", toArray(s.getSupportedOnDeviceLanguages()));
                    boolean has = false;
                    for (String l : s.getInstalledOnDeviceLanguages()) if (l.equalsIgnoreCase(language)) has = true;
                    r.put("languageInstalled", has);
                    try { probe.destroy(); } catch (Exception ignored) { }
                    call.resolve(r);
                }

                @Override
                public void onError(int error) {
                    r.put("known", false);
                    r.put("installed", new JSArray());
                    r.put("error", error);
                    try { probe.destroy(); } catch (Exception ignored) { }
                    call.resolve(r);
                }
            });
        } catch (Exception e) {
            try { probe.destroy(); } catch (Exception ignored) { }
            r.put("known", false);
            r.put("installed", new JSArray());
            call.resolve(r);
        }
    }

    /** Ask Android to download the offline language pack (Android 13+); older versions open the voice settings screen. */
    @PluginMethod
    public void downloadPack(PluginCall call) {
        final String language = call.getString("language", "en-IN");
        if (onDeviceAvailable()) {
            getActivity().runOnUiThread(() -> {
                try {
                    triggerDownload(language);
                    JSObject r = new JSObject();
                    r.put("started", true);
                    call.resolve(r);
                } catch (Exception e) {
                    openVoiceSettings(call);
                }
            });
        } else {
            openVoiceSettings(call);
        }
    }

    @RequiresApi(33)
    private void triggerDownload(String language) {
        final SpeechRecognizer r = createOnDevice();
        r.triggerModelDownload(buildIntent(language, true, 1));
        getActivity().getWindow().getDecorView().postDelayed(() -> {
            try { r.destroy(); } catch (Exception ignored) { }
        }, 4000);
    }

    @PluginMethod
    public void openVoiceSettings(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_VOICE_INPUT_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            JSObject r = new JSObject();
            r.put("opened", true);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Could not open voice settings: " + e.getMessage());
        }
    }

    /**
     * Listen for one utterance. Resolves { matches: [...], error?: code }.
     * Emits "partialResults" { matches } while the person is speaking.
     */
    @PluginMethod
    public void start(PluginCall call) {
        if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            call.reject("Microphone permission is not granted");
            return;
        }
        final String language = call.getString("language", "en-IN");
        final boolean offline = Boolean.TRUE.equals(call.getBoolean("offline", true));
        final int max = call.getInt("maxResults", 5);
        getBridge().saveCall(call);
        getActivity().runOnUiThread(() -> {
            if (pending != null) {
                PluginCall old = pending;
                pending = null;
                JSObject r = new JSObject();
                r.put("matches", new JSArray());
                old.resolve(r);
                getBridge().releaseCall(old);
            }
            destroyRecognizer();
            pending = call;
            try {
                recognizer = newRecognizer(offline);
            } catch (Exception e) {
                JSObject r = new JSObject();
                r.put("matches", new JSArray());
                r.put("error", -1);
                finish(r);
                return;
            }
            recognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) { }
                @Override public void onBeginningOfSpeech() { }
                @Override public void onRmsChanged(float rmsdB) { }
                @Override public void onBufferReceived(byte[] buffer) { }
                @Override public void onEndOfSpeech() { }
                @Override public void onEvent(int eventType, Bundle params) { }

                @Override
                public void onPartialResults(Bundle partial) {
                    ArrayList<String> m = partial.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (m != null && !m.isEmpty()) {
                        JSObject o = new JSObject();
                        o.put("matches", toArray(m));
                        notifyListeners("partialResults", o);
                    }
                }

                @Override
                public void onResults(Bundle results) {
                    ArrayList<String> m = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    JSObject o = new JSObject();
                    o.put("matches", toArray(m));
                    finish(o);
                }

                @Override
                public void onError(int error) {
                    // 7 = no match, 6 = no speech: normal silence. 12/13 = language not supported / pack missing. 2/3/5/8/9 = other failures.
                    JSObject o = new JSObject();
                    o.put("matches", new JSArray());
                    o.put("error", error);
                    finish(o);
                }
            });
            try {
                recognizer.startListening(buildIntent(language, offline, max));
            } catch (Exception e) {
                JSObject o = new JSObject();
                o.put("matches", new JSArray());
                o.put("error", -2);
                finish(o);
            }
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (recognizer != null) {
                try { recognizer.stopListening(); } catch (Exception ignored) { }
            }
            call.resolve();
        });
    }

    @Override
    protected void handleOnDestroy() {
        destroyRecognizer();
        super.handleOnDestroy();
    }
}
