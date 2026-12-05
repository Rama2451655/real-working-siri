package com.meghna.all15;

import android.content.Context;
import android.content.SharedPreferences;
import android.media.AudioManager;
import java.util.HashSet;
import java.util.Set;

/**
 * The speech recogniser plays a start / stop beep every time listening restarts. While we listen continuously we silence the
 * streams that beep (notification, system and, only when no music is playing, media) and put them back afterwards.
 * What was muted is remembered on disk, so a crash can never leave the phone silent: the next start restores it.
 */
final class BeepMuter {
    private static final String KEY = "beep_muted";

    private BeepMuter() { }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(MeghnaPhonePlugin.PREFS, Context.MODE_PRIVATE);
    }

    private static Set<Integer> load(Context c) {
        Set<Integer> out = new HashSet<>();
        String s = prefs(c).getString(KEY, "");
        if (s != null && !s.isEmpty()) {
            for (String p : s.split(",")) {
                try { out.add(Integer.parseInt(p.trim())); } catch (Exception ignored) { }
            }
        }
        return out;
    }

    private static void save(Context c, Set<Integer> set) {
        StringBuilder sb = new StringBuilder();
        for (int v : set) { if (sb.length() > 0) sb.append(','); sb.append(v); }
        prefs(c).edit().putString(KEY, sb.toString()).apply();
    }

    private static void unmute(AudioManager am, int stream) {
        try { am.adjustStreamVolume(stream, AudioManager.ADJUST_UNMUTE, 0); } catch (Exception ignored) { }
    }

    /** includeMedia: also silence the media stream, but only while nothing is playing (never mute the user's music). */
    static synchronized void mute(Context c, boolean includeMedia) {
        AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return;
        Set<Integer> mine = load(c);
        boolean musicNow = am.isMusicActive();
        if (musicNow && mine.contains(AudioManager.STREAM_MUSIC)) {        // music started while we had it muted: give the sound back
            unmute(am, AudioManager.STREAM_MUSIC);
            mine.remove(AudioManager.STREAM_MUSIC);
        }
        int[] streams = includeMedia && !musicNow
            ? new int[] { AudioManager.STREAM_NOTIFICATION, AudioManager.STREAM_SYSTEM, AudioManager.STREAM_MUSIC }
            : new int[] { AudioManager.STREAM_NOTIFICATION, AudioManager.STREAM_SYSTEM };
        for (int s : streams) {
            try {
                if (!am.isStreamMute(s)) {
                    am.adjustStreamVolume(s, AudioManager.ADJUST_MUTE, 0);
                    mine.add(s);
                }
            } catch (Exception ignored) {
                // Do Not Disturb access is needed for some streams on some phones; the others still work
            }
        }
        save(c, mine);
    }

    static synchronized void restore(Context c) {
        AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return;
        for (int s : load(c)) unmute(am, s);
        save(c, new HashSet<>());
    }
}
