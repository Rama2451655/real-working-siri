package com.meghna.all15;

import android.content.Intent;
import android.speech.RecognitionService;
import android.speech.SpeechRecognizer;

/** Required stub: Android only lists an app as an assistant when it declares a recognition service. The app listens through its own recogniser. */
public class MeghnaRecognitionService extends RecognitionService {
    @Override
    protected void onStartListening(Intent recognizerIntent, Callback listener) {
        try { listener.error(SpeechRecognizer.ERROR_CLIENT); } catch (Exception ignored) { }
    }

    @Override
    protected void onCancel(Callback listener) { }

    @Override
    protected void onStopListening(Callback listener) { }
}
