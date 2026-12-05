package com.meghna.all15;

import android.Manifest;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.telecom.Call;
import android.telecom.CallScreeningService;
import android.telephony.SmsManager;
import org.json.JSONArray;
import org.json.JSONObject;

public class MeghnaCallScreeningService extends CallScreeningService {

    @Override
    public void onScreenCall(Call.Details details) {
        CallResponse.Builder b = new CallResponse.Builder();
        try {
            SharedPreferences sp = getSharedPreferences(MeghnaPhonePlugin.PREFS, MODE_PRIVATE);
            String mode = sp.getString("screen_mode", "off");

            boolean incoming = true;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                incoming = details.getCallDirection() == Call.Details.DIRECTION_INCOMING;
            }

            Uri handle = details.getHandle();
            String number = handle != null ? handle.getSchemeSpecificPart() : null;

            // Fail open: never block anything unless we can actually check contacts.
            boolean canCheck = MeghnaPhonePlugin.has(this, Manifest.permission.READ_CONTACTS);

            if (incoming && !"off".equals(mode) && number != null && !number.isEmpty() && canCheck
                    && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                String name = MeghnaPhonePlugin.lookupName(this, number);
                if (name == null) {
                    if ("reject".equals(mode)) {
                        b.setDisallowCall(true).setRejectCall(true).setSkipCallLog(false).setSkipNotification(false);
                        appendLog(sp, number, "rejected");
                    } else {
                        b.setSilenceCall(true);
                        appendLog(sp, number, "silenced");
                    }
                    maybeSms(sp, number);
                }
            }
        } catch (Exception ignored) {
            b = new CallResponse.Builder();
        }
        respondToCall(details, b.build());
    }

    private void appendLog(SharedPreferences sp, String number, String action) {
        try {
            JSONArray arr = new JSONArray(sp.getString("screened_log", "[]"));
            JSONObject o = new JSONObject();
            o.put("number", number);
            o.put("action", action);
            o.put("at", System.currentTimeMillis());
            arr.put(o);
            JSONArray trimmed = new JSONArray();
            int start = Math.max(0, arr.length() - 50);
            for (int i = start; i < arr.length(); i++) trimmed.put(arr.get(i));
            sp.edit().putString("screened_log", trimmed.toString()).apply();
        } catch (Exception ignored) {
        }
    }

    private void maybeSms(SharedPreferences sp, String number) {
        if (!sp.getBoolean("sms_busy", false)) return;
        if (!MeghnaPhonePlugin.has(this, Manifest.permission.SEND_SMS)) return;
        String key = "sms_" + number.replaceAll("[^0-9+]", "");
        long last = sp.getLong(key, 0L);
        long now = System.currentTimeMillis();
        if (now - last < 6L * 3600L * 1000L) return; // at most one busy SMS per number per 6 hours
        try {
            String msg = sp.getString("busy_message", "Hi, I am currently busy. I will call you back shortly.");
            SmsManager sm = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                ? getSystemService(SmsManager.class)
                : SmsManager.getDefault();
            sm.sendTextMessage(number, null, msg, null, null);
            sp.edit().putLong(key, now).apply();
        } catch (Exception ignored) {
        }
    }
}
