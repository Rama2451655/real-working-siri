package com.meghna.all15;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.service.voice.VoiceInteractionSession;

/** When the assistant gesture is used, open the app and let it start listening. */
public class MeghnaSession extends VoiceInteractionSession {
    public MeghnaSession(Context context) {
        super(context);
    }

    @Override
    public void onShow(Bundle args, int showFlags) {
        super.onShow(args, showFlags);
        WakeState.set("");
        Intent i = new Intent(getContext(), MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            .putExtra("meghna_wake", true);
        try {
            startAssistantActivity(i);
        } catch (Exception e) {
            try { getContext().startActivity(i); } catch (Exception ignored) { }
        }
        hide();
    }
}
