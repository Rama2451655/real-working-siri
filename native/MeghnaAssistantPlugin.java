package com.meghna.all15;

import android.Manifest;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Always-on assistant controls: start/stop the wake service, system settings shortcuts, and the wake hand-over to the web app. */
@CapacitorPlugin(name = "MeghnaAssistant")
public class MeghnaAssistantPlugin extends Plugin {

    @Override
    public void load() {
        BeepMuter.restore(getContext());                       // never leave sounds muted after a crash
        Intent i = getActivity() != null ? getActivity().getIntent() : null;
        if (isWake(i)) WakeState.set(WakeState.text);
    }

    static boolean isWake(Intent i) {
        return i != null && (i.getBooleanExtra("meghna_wake", false) || Intent.ACTION_ASSIST.equals(i.getAction()));
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        if (isWake(intent)) {
            if (!WakeState.pending) WakeState.set("");
            notifyListeners("wake", new JSObject());
        }
    }

    @PluginMethod
    public void startWake(PluginCall call) {
        if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            call.reject("Microphone permission is not granted");
            return;
        }
        SharedPreferences.Editor e = getContext().getSharedPreferences(MeghnaPhonePlugin.PREFS, Context.MODE_PRIVATE).edit();
        e.putString("wake_name", call.getString("wake", "Meghna"));
        e.putString("wake_lang", call.getString("lang", "en-IN"));
        e.apply();
        try {
            Intent i = new Intent(getContext(), MeghnaWakeService.class);
            ContextCompat.startForegroundService(getContext(), i);
            call.resolve();
        } catch (Exception ex) {
            call.reject("Could not start the wake service: " + ex.getMessage());
        }
    }

    @PluginMethod
    public void stopWake(PluginCall call) {
        try {
            getContext().startService(new Intent(getContext(), MeghnaWakeService.class).setAction(MeghnaWakeService.ACTION_STOP));
        } catch (Exception ignored) { }
        WakeState.serviceRunning = false;
        call.resolve();
    }

    /** The web app reports whether it is on screen so the service can free the microphone. */
    @PluginMethod
    public void setForeground(PluginCall call) {
        boolean visible = Boolean.TRUE.equals(call.getBoolean("visible", true));
        WakeState.appVisible = visible;
        if (WakeState.serviceRunning) {
            try {
                getContext().startService(new Intent(getContext(), MeghnaWakeService.class).setAction(MeghnaWakeService.ACTION_FOREGROUND));
            } catch (Exception ignored) { }
        }
        call.resolve();
    }

    /** In-app continuous listening: silence the restart beeps (media is muted only while listening and only when no music plays; the app lifts it while the assistant speaks). */
    @PluginMethod
    public void muteBeeps(PluginCall call) {
        if (Boolean.TRUE.equals(call.getBoolean("on", false))) BeepMuter.mute(getContext(), Boolean.TRUE.equals(call.getBoolean("media", false)));
        else BeepMuter.restore(getContext());
        call.resolve();
    }

    @PluginMethod
    public void openDndSettings(PluginCall call) {
        open(call, new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS));
    }

    @PluginMethod
    public void getLaunch(PluginCall call) {
        JSObject r = new JSObject();
        String t = WakeState.take();
        r.put("wake", t != null);
        r.put("text", t == null ? "" : t);
        call.resolve(r);
    }

    @PluginMethod
    public void status(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        r.put("running", WakeState.serviceRunning);
        r.put("overlay", Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(c));
        PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
        r.put("batteryExempt", Build.VERSION.SDK_INT < 23 || (pm != null && pm.isIgnoringBatteryOptimizations(c.getPackageName())));
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        r.put("notifications", nm == null || nm.areNotificationsEnabled());
        r.put("beepsSilenced", nm != null && Build.VERSION.SDK_INT >= 23 && nm.isNotificationPolicyAccessGranted());
        boolean asst = false;
        try {
            String cur = Settings.Secure.getString(c.getContentResolver(), "assistant");
            asst = cur != null && cur.contains(c.getPackageName());
        } catch (Exception ignored) { }
        r.put("defaultAssistant", asst);
        call.resolve(r);
    }

    private void open(PluginCall call, Intent i) {
        try {
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not open the settings screen: " + e.getMessage());
        }
    }

    @PluginMethod
    public void openOverlaySettings(PluginCall call) {
        open(call, new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName())));
    }

    @PluginMethod
    public void requestBatteryExempt(PluginCall call) {
        open(call, new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getContext().getPackageName())));
    }

    @PluginMethod
    public void openAssistantSettings(PluginCall call) {
        open(call, new Intent(Settings.ACTION_VOICE_INPUT_SETTINGS));
    }

    @PluginMethod
    public void openNotificationSettings(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
        open(call, i);
    }
}
