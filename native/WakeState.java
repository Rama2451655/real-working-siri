package com.meghna.all15;

/** Hand-over between the wake service / assistant session and the web app. */
final class WakeState {
    static volatile boolean pending = false;
    static volatile String text = "";
    static volatile boolean serviceRunning = false;
    static volatile boolean appVisible = false;

    private WakeState() { }

    static synchronized void set(String t) {
        pending = true;
        text = t == null ? "" : t;
    }

    static synchronized String take() {
        if (!pending) return null;
        pending = false;
        String t = text;
        text = "";
        return t;
    }
}
