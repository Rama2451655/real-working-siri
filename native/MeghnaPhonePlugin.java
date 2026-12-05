package com.meghna.all15;

import android.Manifest;
import android.app.Activity;
import android.app.role.RoleManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.provider.CallLog;
import android.provider.ContactsContract;
import android.telecom.TelecomManager;
import android.telephony.TelephonyManager;
import androidx.activity.result.ActivityResult;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import java.util.HashSet;
import org.json.JSONArray;
import org.json.JSONObject;

@CapacitorPlugin(
    name = "MeghnaPhone",
    permissions = {
        @Permission(alias = "contacts", strings = { Manifest.permission.READ_CONTACTS }),
        @Permission(
            alias = "phone",
            strings = {
                Manifest.permission.CALL_PHONE,
                Manifest.permission.READ_PHONE_STATE,
                Manifest.permission.ANSWER_PHONE_CALLS
            }
        ),
        @Permission(alias = "calllog", strings = { Manifest.permission.READ_CALL_LOG }),
        @Permission(alias = "sms", strings = { Manifest.permission.SEND_SMS })
    }
)
public class MeghnaPhonePlugin extends Plugin {

    static final String PREFS = "meghna_phone";

    private BroadcastReceiver receiver;

    static boolean has(Context c, String perm) {
        return ContextCompat.checkSelfPermission(c, perm) == PackageManager.PERMISSION_GRANTED;
    }

    /** Returns the contact name for a number, or null if unknown or contacts permission is missing. */
    static String lookupName(Context c, String number) {
        if (number == null || number.isEmpty() || !has(c, Manifest.permission.READ_CONTACTS)) return null;
        Cursor cur = null;
        try {
            Uri uri = Uri.withAppendedPath(ContactsContract.PhoneLookup.CONTENT_FILTER_URI, Uri.encode(number));
            cur = c.getContentResolver().query(uri, new String[] { ContactsContract.PhoneLookup.DISPLAY_NAME }, null, null, null);
            if (cur != null && cur.moveToFirst()) return cur.getString(0);
        } catch (Exception ignored) {
        } finally {
            if (cur != null) cur.close();
        }
        return null;
    }

    @Override
    public void load() {
        receiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                String state = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
                if (state == null) return;
                JSObject o = new JSObject();
                if (TelephonyManager.EXTRA_STATE_RINGING.equals(state)) o.put("state", "RINGING");
                else if (TelephonyManager.EXTRA_STATE_OFFHOOK.equals(state)) o.put("state", "OFFHOOK");
                else o.put("state", "IDLE");
                String number = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);
                if (number != null && !number.isEmpty()) {
                    o.put("number", number);
                    String name = lookupName(getContext(), number);
                    if (name != null) o.put("name", name);
                }
                notifyListeners("callState", o);
            }
        };
        try {
            IntentFilter f = new IntentFilter(TelephonyManager.ACTION_PHONE_STATE_CHANGED);
            ContextCompat.registerReceiver(getContext(), receiver, f, ContextCompat.RECEIVER_EXPORTED);
        } catch (Exception ignored) {
        }
    }

    @Override
    protected void handleOnDestroy() {
        try {
            if (receiver != null) getContext().unregisterReceiver(receiver);
        } catch (Exception ignored) {
        }
    }

    @PluginMethod
    public void call(PluginCall call) {
        String number = call.getString("number");
        if (number == null || number.trim().isEmpty()) {
            call.reject("number is required");
            return;
        }
        boolean direct = has(getContext(), Manifest.permission.CALL_PHONE);
        Intent i = new Intent(direct ? Intent.ACTION_CALL : Intent.ACTION_DIAL, Uri.fromParts("tel", number.trim(), null));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            getContext().startActivity(i);
            JSObject r = new JSObject();
            r.put("direct", direct);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void answer(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            call.reject("Answering calls needs Android 8 or newer");
            return;
        }
        if (!has(getContext(), Manifest.permission.ANSWER_PHONE_CALLS)) {
            call.reject("Phone permission not granted");
            return;
        }
        try {
            TelecomManager tm = (TelecomManager) getContext().getSystemService(Context.TELECOM_SERVICE);
            tm.acceptRingingCall();
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void hangup(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            call.reject("Ending or rejecting calls needs Android 9 or newer");
            return;
        }
        if (!has(getContext(), Manifest.permission.ANSWER_PHONE_CALLS)) {
            call.reject("Phone permission not granted");
            return;
        }
        try {
            TelecomManager tm = (TelecomManager) getContext().getSystemService(Context.TELECOM_SERVICE);
            boolean ok = tm.endCall();
            JSObject r = new JSObject();
            r.put("ok", ok);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void speaker(PluginCall call) {
        boolean on = !Boolean.FALSE.equals(call.getBoolean("on", true));
        try {
            AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            am.setSpeakerphoneOn(on);
            JSObject r = new JSObject();
            r.put("on", am.isSpeakerphoneOn());
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void listContacts(PluginCall call) {
        if (!has(getContext(), Manifest.permission.READ_CONTACTS)) {
            call.reject("Contacts permission not granted");
            return;
        }
        JSArray arr = new JSArray();
        HashSet<String> seen = new HashSet<>();
        Cursor cur = null;
        try {
            cur = getContext().getContentResolver().query(
                ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                new String[] {
                    ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                    ContactsContract.CommonDataKinds.Phone.NUMBER
                },
                null,
                null,
                ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " ASC"
            );
            int count = 0;
            while (cur != null && cur.moveToNext() && count < 4000) {
                String name = cur.getString(0);
                String num = cur.getString(1);
                if (name == null || num == null) continue;
                String key = name.toLowerCase() + "|" + num.replaceAll("[^0-9+]", "");
                if (!seen.add(key)) continue;
                JSObject o = new JSObject();
                o.put("name", name);
                o.put("phone", num);
                arr.put(o);
                count++;
            }
            JSObject r = new JSObject();
            r.put("contacts", arr);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        } finally {
            if (cur != null) cur.close();
        }
    }

    @PluginMethod
    public void getMissedCalls(PluginCall call) {
        if (!has(getContext(), Manifest.permission.READ_CALL_LOG)) {
            call.reject("Call log permission not granted");
            return;
        }
        long since = call.getData().optLong("sinceMs", 0L);
        JSArray arr = new JSArray();
        Cursor cur = null;
        try {
            cur = getContext().getContentResolver().query(
                CallLog.Calls.CONTENT_URI,
                new String[] {
                    CallLog.Calls._ID,
                    CallLog.Calls.NUMBER,
                    CallLog.Calls.CACHED_NAME,
                    CallLog.Calls.DATE
                },
                CallLog.Calls.TYPE + "=? AND " + CallLog.Calls.DATE + ">?",
                new String[] { String.valueOf(CallLog.Calls.MISSED_TYPE), String.valueOf(since) },
                CallLog.Calls.DATE + " DESC"
            );
            int count = 0;
            while (cur != null && cur.moveToNext() && count < 50) {
                JSObject o = new JSObject();
                o.put("id", cur.getLong(0));
                o.put("number", cur.getString(1));
                o.put("name", cur.getString(2));
                o.put("date", cur.getLong(3));
                arr.put(o);
                count++;
            }
            JSObject r = new JSObject();
            r.put("calls", arr);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        } finally {
            if (cur != null) cur.close();
        }
    }

    @PluginMethod
    public void setScreening(PluginCall call) {
        SharedPreferences sp = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        sp.edit()
            .putString("screen_mode", call.getString("mode", "off"))
            .putBoolean("sms_busy", Boolean.TRUE.equals(call.getBoolean("smsBusy", false)))
            .putString("busy_message", call.getString("busyMessage", "Hi, I am currently busy. I will call you back shortly."))
            .apply();
        call.resolve();
    }

    @PluginMethod
    public void screeningStatus(PluginCall call) {
        boolean available = false;
        boolean held = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            RoleManager rm = (RoleManager) getContext().getSystemService(Context.ROLE_SERVICE);
            if (rm != null && rm.isRoleAvailable(RoleManager.ROLE_CALL_SCREENING)) {
                available = true;
                held = rm.isRoleHeld(RoleManager.ROLE_CALL_SCREENING);
            }
        }
        JSObject r = new JSObject();
        r.put("available", available);
        r.put("held", held);
        call.resolve(r);
    }

    @PluginMethod
    public void requestScreeningRole(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.reject("Call screening needs Android 10 or newer");
            return;
        }
        RoleManager rm = (RoleManager) getContext().getSystemService(Context.ROLE_SERVICE);
        if (rm == null || !rm.isRoleAvailable(RoleManager.ROLE_CALL_SCREENING)) {
            call.reject("Call screening role is not available on this phone");
            return;
        }
        if (rm.isRoleHeld(RoleManager.ROLE_CALL_SCREENING)) {
            JSObject r = new JSObject();
            r.put("granted", true);
            call.resolve(r);
            return;
        }
        Intent i = rm.createRequestRoleIntent(RoleManager.ROLE_CALL_SCREENING);
        startActivityForResult(call, i, "roleResult");
    }

    @ActivityCallback
    private void roleResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSObject r = new JSObject();
        r.put("granted", result.getResultCode() == Activity.RESULT_OK);
        call.resolve(r);
    }

    @PluginMethod
    public void getScreenedLog(PluginCall call) {
        SharedPreferences sp = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSArray arr = new JSArray();
        try {
            JSONArray stored = new JSONArray(sp.getString("screened_log", "[]"));
            for (int i = 0; i < stored.length(); i++) {
                JSONObject o = stored.getJSONObject(i);
                JSObject e = new JSObject();
                e.put("number", o.optString("number", ""));
                e.put("name", o.optString("name", ""));
                e.put("action", o.optString("action", ""));
                e.put("at", o.optLong("at", 0L));
                arr.put(e);
            }
        } catch (Exception ignored) {
        }
        JSObject r = new JSObject();
        r.put("entries", arr);
        call.resolve(r);
    }

    @PluginMethod
    public void clearScreenedLog(PluginCall call) {
        getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove("screened_log").apply();
        call.resolve();
    }
}
