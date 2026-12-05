package com.meghna.all15;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MeghnaPhonePlugin.class);
        registerPlugin(MeghnaSpeechPlugin.class);
        registerPlugin(MeghnaAssistantPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
