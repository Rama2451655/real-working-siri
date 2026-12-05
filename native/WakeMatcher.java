package com.meghna.all15;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/** Finds "hey <name>", "ok <name>" or just "<name>" in a hearing (tolerant of mis-hearings) and returns the words after it. */
final class WakeMatcher {
    private static final Set<String> GREET = new HashSet<>(Arrays.asList(
        "hey", "hay", "hi", "hii", "hello", "ok", "okay", "okey", "he", "hai", "ay", "a", "yo"));

    private WakeMatcher() { }

    static String key(String w) {
        String s = w.toLowerCase(Locale.ROOT).replaceAll("[^a-z]", "");
        if (s.isEmpty()) return "";
        s = s.replace("ph", "f").replace("ck", "k").replace("kh", "k").replace("gh", "g").replace("th", "t")
            .replace("dh", "d").replace("sh", "x").replace("ch", "x").replace("q", "k").replace("c", "k")
            .replace("z", "s").replace("w", "v").replace("y", "i").replace("h", "").replace("t", "d");
        s = s.replaceAll("(.)\\1+", "$1");
        return s.charAt(0) + s.substring(1).replaceAll("[aeiou]+", "");
    }

    static int dist(String a, String b) {
        int[] prev = new int[b.length() + 1];
        int[] cur = new int[b.length() + 1];
        for (int j = 0; j <= b.length(); j++) prev[j] = j;
        for (int i = 1; i <= a.length(); i++) {
            cur[0] = i;
            for (int j = 1; j <= b.length(); j++) {
                int c = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                cur[j] = Math.min(Math.min(cur[j - 1] + 1, prev[j] + 1), prev[j - 1] + c);
            }
            int[] t = prev; prev = cur; cur = t;
        }
        return prev[b.length()];
    }

    static boolean close(String heard, String wake, boolean strict) {
        String a = heard.toLowerCase(Locale.ROOT).replaceAll("[^a-z]", "");
        String b = wake.toLowerCase(Locale.ROOT).replaceAll("[^a-z]", "");
        if (a.isEmpty() || b.isEmpty()) return false;
        if (a.equals(b)) return true;
        String ka = key(a), kb = key(b);
        if (!ka.isEmpty() && ka.equals(kb) && ka.length() >= 2) return true;
        if (a.charAt(0) != b.charAt(0)) return false;
        int limit = strict ? 1 : (b.length() <= 4 ? 1 : Math.max(2, Math.round(b.length() * 0.34f)));
        return dist(a, b) <= limit;
    }

    /** Returns null when the wake word is not heard, otherwise the (possibly empty) command that follows it. */
    static String find(String heard, String wake) {
        if (heard == null || wake == null || wake.trim().isEmpty()) return null;
        String[] t = heard.toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}\\s]", " ").trim().split("\\s+");
        if (t.length == 0 || t[0].isEmpty()) return null;
        for (int start = 0; start <= 1 && start < t.length; start++) {
            boolean greeted = start == 1;
            if (greeted && !GREET.contains(t[0])) break;
            boolean strict = !greeted;
            int n = 0;
            if (close(t[start], wake, strict)) n = 1;
            else if (start + 1 < t.length && close(t[start] + t[start + 1], wake, strict)) n = 2;
            if (n > 0) {
                StringBuilder sb = new StringBuilder();
                for (int i = start + n; i < t.length; i++) sb.append(t[i]).append(' ');
                return sb.toString().trim();
            }
        }
        return null;
    }
}
