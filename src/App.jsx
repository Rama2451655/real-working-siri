import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic, MicOff, Volume2, VolumeX, Phone, MessageSquare, Send, FileText,
  Trash2, Clock, Calculator, Settings, Sparkles, Box, Plus, Bell,
  MapPin, RotateCcw, Play, Pause, SkipForward, SkipBack, Music, Film,
  CreditCard, ShieldCheck, Flashlight, Wifi, Bluetooth, Camera, Search,
  Download, Upload, Cpu, Layers, Copy, Share2, Dices, Coins, Battery,
  Lock, Unlock, CheckCircle2, AlertTriangle, X
} from 'lucide-react';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import ThreeBackground from './ThreeBackground.jsx';
import { localizeIndic } from './indic.js';

const MeghnaPhone = registerPlugin('MeghnaPhone');
const MeghnaSpeech = registerPlugin('MeghnaSpeech');
const MeghnaAssistant = registerPlugin('MeghnaAssistant');

const ICONS = [
  { id: 'orb', label: '1. Orb', src: './icon-1-orb.svg' },
  { id: 'gyro', label: '2. Gyro', src: './icon-2-gyro.svg' },
  { id: 'hex', label: '3. Hex', src: './icon-3-hex.svg' }
];

const THREE_MODES = [
  { id: 'mesh', label: '3D Sphere' },
  { id: 'knot', label: '3D Torus Knot' },
  { id: 'icosa', label: '3D Icosahedron' }
];

const UI_THEMES = {
  Ocean: 'from-slate-950 via-sky-950/60 to-black',
  Violet: 'from-slate-950 via-violet-950/60 to-black',
  Sunset: 'from-slate-950 via-rose-950/60 to-black',
  Forest: 'from-slate-950 via-emerald-950/60 to-black',
  AMOLED: 'from-black via-black to-black'
};

// Full 15-Module Directory (All 248 sub-features searchable & categorized)
const ALL_15_MODULES = [
  {
    id: 1,
    name: '1. AI Assistant Features',
    items: [
      'AI voice assistant', 'Wake-word activation', 'Custom assistant name', 'Natural voice conversations',
      'Google Gemini integration', 'Gemini Live voice chat', 'Online AI responses', 'Offline speech recognition',
      'Automatic network-quality detection', 'Streaming AI responses', 'Conversation history',
      'General knowledge answers', 'Small-talk conversations', 'Online web search', 'Wikipedia information retrieval',
      'Weather information', 'Live information queries', 'Context-aware voice responses'
    ]
  },
  {
    id: 2,
    name: '2. Voice Recognition Features',
    items: [
      'Always-on wake-word listening', 'Vosk offline speech recognition', 'Google/Gemini online speech transcription',
      'Voice Match', 'Owner voice recognition', 'Voice training', 'Voice retraining',
      'Voice recognition accuracy settings', 'Background voice detection', 'Distant voice recognition',
      'Noise filtering', 'Speech recognition correction', 'Mispronounced-word correction',
      'Multilingual speech recognition', 'Telugu speech recognition', 'Hindi speech recognition',
      'English speech recognition', 'Mixed-language speech recognition', 'Custom wake-word pronunciation recognition'
    ]
  },
  {
    id: 3,
    name: '3. Phone Control Features',
    items: [
      'Open installed applications', 'Lock phone using voice', 'Unlock phone using voice and saved PIN',
      'Test phone unlock functionality', 'Flashlight ON/OFF', 'Volume increase', 'Volume decrease',
      'Volume mute', 'Set specific volume percentage', 'Open camera', 'Go to home screen', 'Go back',
      'Open recent applications', 'Clear recent applications', 'Open notification panel',
      'Take screenshot', 'Wi-Fi Quick Settings control', 'Bluetooth Quick Settings control'
    ]
  },
  {
    id: 4,
    name: '4. Calling Features',
    items: [
      'Voice-based phone calling', 'Contact name recognition', 'Multiple-contact matching',
      'Fuzzy contact name matching', 'Incoming caller-name announcement', 'Incoming number announcement',
      'Answer incoming calls', 'Reject incoming calls', 'End calls using voice', 'Speakerphone control',
      'Call handling through Accessibility', 'Automatic call screening', 'Human caller identification',
      'Polite busy message', 'Automatic missed-call recording', 'Missed-call notifications',
      'Missed-call reminders', 'Missed-call history', 'Clear missed-call history'
    ]
  },
  {
    id: 5,
    name: '5. WhatsApp Features',
    items: [
      'Open WhatsApp', 'Open WhatsApp Business', 'Find WhatsApp contacts',
      'Send WhatsApp messages through voice automation', 'Dictate WhatsApp messages',
      'WhatsApp voice calling', 'WhatsApp video calling', 'Select the correct recipient',
      'Send messages using Accessibility automation'
    ]
  },
  {
    id: 6,
    name: '6. Payment Features',
    items: [
      'PhonePe integration', 'Google Pay integration', 'Paytm integration', 'BHIM integration',
      'Voice-based payment initiation', 'Payment recipient recognition', 'Payment amount recognition',
      'Payment confirmation', 'Payment application monitoring', 'Payment app opening notifications',
      'Payment app closing notifications', 'Payment security guard'
    ]
  },
  {
    id: 7,
    name: '7. Music Features',
    items: [
      'Play music', 'Pause music', 'Resume music', 'Stop music', 'Next song', 'Previous song',
      'Select default music application', 'Spotify control', 'YouTube Music control',
      'JioSaavn control', 'Gaana control', 'Wynk control', 'Amazon Music control',
      'Samsung Music control', 'PLAYit control', 'Music Guard', 'Voice-based media control'
    ]
  },
  {
    id: 8,
    name: '8. Reels and Video Features',
    items: [
      'Instagram Reels control', 'YouTube Shorts control', 'Facebook Reels control', 'TikTok control',
      'Snapchat video control', 'Facebook Lite video control', 'ShareChat video control', 'Moj video control',
      'Josh video control', 'Roposo video control', 'X video control', 'Pinterest video control',
      'Next reel', 'Previous reel', 'Pause video', 'Play video', 'Mute video', 'Unmute video',
      'Swipe-based video navigation', 'Hands-free media command recognition', 'Stay quiet while videos play'
    ]
  },
  {
    id: 9,
    name: '9. Voice Typing Features',
    items: [
      'Voice-to-text conversion', 'Start voice typing', 'Stop voice typing', 'Type in WhatsApp',
      'Type in other applications', 'Automatic punctuation', 'Insert new line', 'Delete last dictated text',
      'Clear text', 'Send dictated message', 'Spelling correction', 'Grammar correction',
      'Exact-word typing mode', 'AI-based speech correction'
    ]
  },
  {
    id: 10,
    name: '10. Notes Features',
    items: [
      'Create notes using voice', 'Save notes locally', 'Read all notes', 'Read the last note',
      'Count saved notes', 'Delete the last note', 'Delete all notes', 'Copy notes',
      'Share notes', 'Notes history', 'Notes Quick Settings tile'
    ]
  },
  {
    id: 11,
    name: '11. Reminder and Productivity Features',
    items: [
      'Create reminders', 'Set time-based reminders', 'Set duration-based reminders',
      'Create recurring reminders', 'List reminders', 'Cancel reminders', 'Reminder notifications',
      'Restore reminders after reboot', 'Set alarms', 'Set timers', 'Calculator',
      'Mathematical calculations', 'Percentage calculations', 'Unit conversion',
      'Random number generation', 'Coin toss', 'Dice rolling', 'Battery percentage information',
      'Find my phone/ring functionality', 'Daily briefing'
    ]
  },
  {
    id: 12,
    name: '12. Voice and Audio Settings',
    items: [
      'Select assistant voice', 'Preview available voices', 'Automatic voice selection',
      'Speaking speed adjustment', 'Speaking pitch adjustment', 'Reply language selection',
      'Telugu voice output', 'Hindi voice output', 'English voice output',
      'Earbud microphone selection', 'Phone microphone selection', 'Silent listening mode',
      'Instant wake-word acknowledgement', 'Vibration feedback', 'Hands-free listening',
      'Call-time silent operation'
    ]
  },
  {
    id: 13,
    name: '13. User Interface Features',
    items: [
      'Animated AI orb', 'Animated sound waveform', 'Listening animation', 'Thinking animation',
      'Speaking animation', 'Floating voice panel', 'Voice conversation panel', 'Live speech transcript',
      'Live AI response display', 'Full voice interface', 'Compact voice interface',
      'Multiple UI themes', 'Ocean theme', 'Violet theme', 'Sunset theme', 'Forest theme',
      'AMOLED theme', 'Aurora Shimmer animation', 'Neon Pulse animation',
      'Golden Glow animation', 'Holographic Prism animation'
    ]
  },
  {
    id: 14,
    name: '14. Settings and Personalization',
    items: [
      'Change assistant name', 'Change owner name', 'Change wake word', 'Select preferred language',
      'Select preferred voice', 'Configure Voice Match', 'Configure voice recognition',
      'Configure media listening', 'Configure call protection', 'Configure payment app guard',
      'Configure unlock settings', 'Configure background operation', 'Configure notifications',
      'Export settings', 'Import settings', 'Profile management', 'Activity statistics',
      'User activity levels', 'Feature setup status', 'Searchable feature directory'
    ]
  },
  {
    id: 15,
    name: '15. Android System Integration',
    items: [
      'Android Accessibility Service', 'Android Device Administration', 'Android Call Screening Service',
      'Android Text-to-Speech', 'Android AlarmManager', 'Android Notification Service',
      'Android Foreground Service', 'Android AudioManager', 'Android MediaSession integration',
      'Android Quick Settings tiles', 'Android Keystore PIN encryption',
      'Network connectivity monitoring', 'Background microphone management', 'Battery optimization handling'
    ]
  }
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function normalizeSpeech(text = '', customName = 'Meghna') {
  const escaped = customName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let out = String(text).trim();
  if (String(customName).toLowerCase() === 'meghna') {
    out = out.replace(/\b(meghana|megna|megana|maghna|meghnaa|meghnah|meghnaah|mekna|meeghna|megnaa|mena|maina)\b/gi, customName);
  }
  return out
    .replace(new RegExp(`\\b(${escaped})\\b`, 'gi'), customName)
    .replace(/\b(vinodh|vinoth|binod)\b/gi, 'Vinod')
    .replace(/\b(phone pay|fone pe|phone pe)\b/gi, 'PhonePe');
}

// normalizeSpeech + app-name repair + spoken numbers ("nine eight four eight ..." -> 9848...)
function cleanHeard(text = '', customName = 'Meghna') {
  return fixSpokenDigits(fixAppNames(normalizeSpeech(localizeIndic(text, customName), customName)));      // Telugu / Hindi commands become the English forms the router knows
}

// Is this spoken word a (mis)spelling of the assistant's name? Same first letter and a small edit distance.
function nameLike(word = '', wakeWord = 'Meghna', strict = false) {
  const a = String(word).toLowerCase().replace(/[^\p{L}]/gu, '');
  const b = String(wakeWord).toLowerCase().replace(/[^\p{L}]/gu, '');
  if (!a || !b) return false;
  if (a === b) return true;
  if (strict) {                                                // name alone, no "hey": stricter, so normal sentences and other names do not wake it
    return phoneticKey(a) === phoneticKey(b) || (a[0] === b[0] && editDistance(a, b) <= 1);
  }
  if (soundsLike(a, b)) return true;
  if (a[0] !== b[0]) return false;
  const limit = b.length <= 4 ? 2 : Math.max(2, Math.round(b.length * 0.34));
  return editDistance(a, b) <= limit;
}

// "hey <name>", "ok <name>", "okay <name>", "hi <name>" and just "<name>" all wake the assistant. The name may be mis-spelled or split by the recogniser.
const WAKE_GREETING = '(?:hey|hay|hi|hii|hello|ok|okay|okey|o\\.?\\s?k|he|hai|ay|a|yo)';
function stripWakePrefix(text = '', wakeWord = 'Meghna') {
  const clean = normalizeSpeech(text, wakeWord).replace(/^[\s,.!?-]+/, '');
  const w = wakeWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const done = (rest) => ({ triggered: true, query: String(rest || '').replace(/^[,.!?\s-]+/, '').trim() });
  // 1) the exact name, with or without a greeting
  const m = clean.match(new RegExp(`^(?:${WAKE_GREETING}[,\\s]+)?${w}(?![\\p{L}])[,\\s.!?-]*(.*)$`, 'iu'));
  if (m) return done(m[1]);
  // 2) a greeting + a mis-heard or split name ("hey me gna", "ok meghnaa", "hay reeya")
  // how many leading words are the name: 1, 2 ("me gna", "ri ya") or 0
  const nameWords = (ws, strict) => {
    const one = nameLike(ws[0], wakeWord, strict);
    const pair = ws.length > 1 && nameLike(ws[0] + ws[1], wakeWord, strict);
    if (pair && !soundsLike(ws[0], wakeWord)) return 2;
    return one ? 1 : 0;
  };
  const gm = clean.match(new RegExp(`^${WAKE_GREETING}[,\\s]+(.+)$`, 'i'));
  if (gm) {
    const ws = gm[1].split(/\s+/);
    const n = nameWords(ws, false);
    if (n) return done(ws.slice(n).join(' '));
  }
  // 3) the name alone at the start, mis-heard (checked more strictly)
  const words = clean.split(/\s+/);
  const n0 = nameWords(words, true);
  if (n0) return done(words.slice(n0).join(' '));
  return { triggered: false, query: clean };
}

// Offline voice calculator: "25 times 4", "15 percent of 800", "square root of 144", "twenty five plus ten"
function wordsToDigits(s) {
  const U = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
  const T = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  const out = [];
  let total = 0;
  let cur = 0;
  let active = false;
  let lastUnit = false;
  const flush = () => { if (active) { out.push(String(total + cur)); total = 0; cur = 0; active = false; } };
  for (const t of s.split(/\s+/)) {
    const u = U[t];
    const tn = T[t];
    if ((u !== undefined || tn !== undefined) && lastUnit) flush();
    lastUnit = u !== undefined;
    if (u !== undefined) { cur += u; active = true; }
    else if (tn !== undefined) { cur += tn; active = true; }
    else if (t === 'hundred' && active) cur = (cur || 1) * 100;
    else if (t === 'thousand' && active) { total += (cur || 1) * 1000; cur = 0; }
    else if (t === 'lakh' && active) { total += (cur || 1) * 100000; cur = 0; }
    else if (t === 'million' && active) { total += (cur || 1) * 1000000; cur = 0; }
    else { flush(); out.push(t); }
  }
  flush();
  return out.join(' ');
}

function voiceCalc(text = '') {
  let s = wordsToDigits(String(text).toLowerCase().replace(/[?!,]/g, ' ').replace(/\b(hundred|thousand|lakh|million) and\b/g, '$1').replace(/\s+/g, ' ').trim());
  s = s.replace(/(\d+) point (\d+)/g, '$1.$2');      // "three point five" -> 3.5
  let m = s.match(/^(\d+(?:\.\d+)?)\s*(?:percent|%)\s*of\s*(\d+(?:\.\d+)?)$/);
  if (m) return (Number(m[1]) * Number(m[2])) / 100;
  m = s.match(/^(?:the )?square root of (\d+(?:\.\d+)?)$/);
  if (m) return Math.sqrt(Number(m[1]));
  m = s.match(/^(\d+(?:\.\d+)?) squared$/);
  if (m) return Number(m[1]) ** 2;
  s = ` ${s} `
    .replace(/ multiplied by | times | into | x /g, ' * ')
    .replace(/ divided by | over /g, ' / ')
    .replace(/ plus /g, ' + ')
    .replace(/ minus /g, ' - ')
    .replace(/ to the power of | power /g, ' ^ ')
    .replace(/\s+/g, '');
  if (!/^[0-9+\-*/().^]+$/.test(s) || !/[0-9][+\-*/^][0-9(]/.test(s)) return null;
  let i = 0;
  const peek = () => s[i];
  const num = () => {
    if (peek() === '-') { i += 1; return -num(); }
    if (peek() === '(') { i += 1; const v = expr(); if (peek() !== ')') throw new Error('x'); i += 1; return v; }
    const st = i;
    while (i < s.length && /[0-9.]/.test(s[i])) i += 1;
    if (st === i) throw new Error('x');
    return Number(s.slice(st, i));
  };
  const pow = () => { const b = num(); if (peek() === '^') { i += 1; return b ** pow(); } return b; };
  const term = () => { let v = pow(); while (peek() === '*' || peek() === '/') { const op = s[i]; i += 1; const r = pow(); v = op === '*' ? v * r : v / r; } return v; };
  const expr = () => { let v = term(); while (peek() === '+' || peek() === '-') { const op = s[i]; i += 1; const r = term(); v = op === '+' ? v + r : v - r; } return v; };
  try {
    const v = expr();
    if (i !== s.length || !Number.isFinite(v)) return null;
    return Math.round(v * 10000) / 10000;
  } catch {
    return null;
  }
}

function formatDictation(text = '') {
  return text
    .replace(/\s*\bcomma\b\s*/gi, ', ')
    .replace(/\s*\b(?:full stop|period)\b\s*/gi, '. ')
    .replace(/\s*\bquestion mark\b\s*/gi, '? ')
    .replace(/\s*\bexclamation (?:mark|point)\b\s*/gi, '! ')
    .replace(/\s*\bnew line\b\s*/gi, '\n')
    .replace(/[ \t]+$/, '')
    .replace(/^[a-z]/, (c) => c.toUpperCase())
    .replace(/([.?!]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
}

function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

// ---------------------------------------------------------------------------------------------
// Better word catching: sound-alike keys, spoken numbers, app-name repair and best-alternative choice
// ---------------------------------------------------------------------------------------------
// Rough "how it sounds" key (Indian English friendly): v/w, ph/f, c/k, th/t, z/s, double letters and vowels after the first letter are ignored.
function phoneticKey(word = '') {
  let s = String(word).toLowerCase().replace(/[^\p{L}]/gu, '');
  if (!s) return '';
  s = s.replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/kh/g, 'k').replace(/gh/g, 'g').replace(/th/g, 't').replace(/dh/g, 'd')
    .replace(/sh|ch/g, 'x').replace(/q/g, 'k').replace(/c(?![ei])/g, 'k').replace(/c/g, 's').replace(/z/g, 's').replace(/w/g, 'v')
    .replace(/y/g, 'i').replace(/h/g, '').replace(/x/g, 'sh').replace(/t/g, 'd');      // t and d are often swapped (Vinoth / Vinod)
  s = s.replace(/(.)\1+/g, '$1');
  return s[0] + s.slice(1).replace(/[aeiou]+/g, '');
}

function soundsLike(a = '', b = '') {
  const x = String(a).toLowerCase().replace(/[^\p{L}]/gu, '');
  const y = String(b).toLowerCase().replace(/[^\p{L}]/gu, '');
  if (!x || !y) return false;
  if (x === y) return true;
  const kx = phoneticKey(x);
  const ky = phoneticKey(y);
  if (kx && kx === ky && kx.length >= 2) return true;
  const longer = Math.max(kx.length, ky.length);
  return longer >= 4 && editDistance(kx, ky) <= 1 && kx[0] === ky[0];
}

const SPOKEN_DIGITS = { zero: '0', oh: '0', o: '0', one: '1', two: '2', to: '2', too: '2', three: '3', four: '4', for: '4', five: '5', six: '6', seven: '7', eight: '8', ate: '8', nine: '9' };
const MULTIPLIER = { double: 2, triple: 3, treble: 3 };

// "nine eight four eight" -> 9848, "double five" -> 55, "triple zero" -> 000 (only when it really is a run of digits)
function fixSpokenDigits(text = '') {
  const words = String(text).split(/\s+/);
  const out = [];
  let run = [];
  const flush = () => {
    const joined = run.join('');
    // join only when it really is a phone-number-like run: 4+ digits in 2+ pieces, or a "double / triple" group
    if ((run.length >= 2 && joined.length >= 4) || (run.length === 1 && run[0].mult && joined.length >= 2 && false)) out.push(joined);
    else run.forEach((r) => out.push(r.src));
    run = [];
  };
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    const lw = w.toLowerCase().replace(/[.,!?]/g, '');
    if (MULTIPLIER[lw] && SPOKEN_DIGITS[words[i + 1]?.toLowerCase().replace(/[.,!?]/g, '')] !== undefined) {
      const d = SPOKEN_DIGITS[words[i + 1].toLowerCase().replace(/[.,!?]/g, '')];
      run.push({ toString: () => d.repeat(MULTIPLIER[lw]), src: `${w} ${words[i + 1]}`, mult: true });
      i += 1;
    } else if (/^\d+$/.test(lw)) {
      run.push({ toString: () => lw, src: w });
    } else if (SPOKEN_DIGITS[lw] !== undefined && !['to', 'too', 'for', 'ate', 'o'].includes(lw)) {
      run.push({ toString: () => SPOKEN_DIGITS[lw], src: w });
    } else if (['to', 'too', 'for', 'ate', 'o'].includes(lw) && run.length >= 2) {
      run.push({ toString: () => SPOKEN_DIGITS[lw], src: w });      // "9 8 for 8": only inside a digit run
    } else {
      flush();
      out.push(w);
    }
  }
  flush();
  return out.join(' ');
}

const APP_NAMES = ['YouTube', 'WhatsApp', 'Instagram', 'Spotify', 'Maps', 'Facebook', 'Telegram', 'Gmail', 'Chrome', 'Camera', 'Gallery', 'Settings', 'Calculator', 'Clock', 'Twitter', 'Snapchat', 'PhonePe', 'Google Pay', 'Paytm', 'Netflix', 'Hotstar', 'Amazon', 'Flipkart', 'Contacts'];
const APP_ALIASES = { 'you tube': 'YouTube', 'u tube': 'YouTube', 'utube': 'YouTube', 'whats app': 'WhatsApp', "what's app": 'WhatsApp', 'what sap': 'WhatsApp', 'watsapp': 'WhatsApp', 'insta gram': 'Instagram', 'insta': 'Instagram', 'google maps': 'Maps', 'face book': 'Facebook', 'g mail': 'Gmail', 'phone pay': 'PhonePe', 'phone pe': 'PhonePe', 'fone pe': 'PhonePe', 'pay tm': 'Paytm', 'g pay': 'Google Pay', 'gpay': 'Google Pay', 'hot star': 'Hotstar', 'net flix': 'Netflix', 'tele gram': 'Telegram', 'snap chat': 'Snapchat' };

// After "open / launch / start / go to", repair a mis-heard app name ("open you tube" -> "open YouTube", "open whatsup" -> "open WhatsApp")
function fixAppNames(text = '') {
  return String(text).replace(/\b(open|launch|start|run|go to|play on)\s+([\p{L}']+(?:\s+[\p{L}']+)?)/giu, (m, verb, rest) => {
    const lower = rest.toLowerCase();
    for (const [k, v] of Object.entries(APP_ALIASES)) {
      if (lower === k || lower.startsWith(k + ' ')) return `${verb} ${v}${rest.slice(k.length)}`;
    }
    const w = rest.split(/\s+/);
    const same = (a, c, strict = false) => {
      const x = a.toLowerCase().replace(/\s/g, '');
      const y = c.toLowerCase().replace(/[^\p{L}]/gu, '');
      if (y.length < 4) return false;                                  // short everyday words ("the", "my") are never app names
      if (x === y) return true;
      const tol = strict ? 1 : (x.length >= 7 ? 2 : 1);                // two spoken words glued together must match more closely
      if (Math.abs(x.length - y.length) <= tol && editDistance(x, y) <= tol) return true;
      const kx = phoneticKey(x);
      return kx.length >= 4 && kx === phoneticKey(y);
    };
    const tryOne = (cand, strict = false) => APP_NAMES.find((a) => same(a, cand, strict));
    const two = w.length > 1 ? tryOne(w[0] + w[1], true) : null;
    if (two) return `${verb} ${two}`;
    const one = tryOne(w[0]);
    if (one) return `${verb} ${one}${w.length > 1 ? ' ' + w.slice(1).join(' ') : ''}`;
    return m;
  });
}

// Words the assistant understands. A hearing that contains them is more likely to be what the person really said.
const COMMAND_WORDS = ['call', 'dial', 'whatsapp', 'message', 'text', 'send', 'open', 'launch', 'play', 'pause', 'stop', 'next', 'previous', 'volume', 'up', 'down', 'flashlight', 'torch', 'lock', 'note', 'remind', 'reminder', 'alarm', 'timer', 'time', 'date', 'calculate', 'percent', 'plus', 'minus', 'times', 'divided', 'root', 'answer', 'reject', 'decline', 'hang', 'speaker', 'pay', 'search', 'weather', 'settings', 'tools', 'phone', 'back', 'yes', 'no', 'cancel', 'what', 'who', 'how', 'why', 'tell', 'read'];

// Given several hearings of the same sentence, choose the one most likely to be right.
// opts: { wakeWord, needsWake, contacts, dictate }
function pickBest(alts = [], opts = {}) {
  const list = [...new Set((alts || []).map((a) => String(a || '').trim()).filter(Boolean))];
  if (!list.length) return '';
  if (opts.dictate || list.length === 1) return list[0];
  const wake = opts.wakeWord || 'Meghna';
  let best = list[0];
  let bestScore = -1e9;
  list.forEach((raw, rank) => {
    const t = normalizeSpeech(localizeIndic(raw, wake), wake);
    let score = -rank * 1.5;                                        // the recogniser's own order still counts
    const w = stripWakePrefix(t, wake);
    if (opts.needsWake) score += w.triggered ? 12 : -4;             // wake mode: the hearing that really starts with "hey <name>" wins
    else if (w.triggered) score += 2;
    const body = (w.triggered ? w.query : t).toLowerCase();
    const words = body.split(/[^\p{L}\p{N}']+/u).filter(Boolean);
    score += words.filter((x) => COMMAND_WORDS.includes(x)).length * 2;
    if (/^(call|dial|whatsapp|message|text)\s+\S+/.test(body)) {
      const who = body.replace(/^(call|dial|whatsapp|message|text)\s+/, '').split(/\s+(?:on|and|saying|that)\s+/)[0];
      if (/\d{6,}/.test(who.replace(/\s/g, ''))) score += 6;
      else if (opts.contacts && opts.contacts.length) {
        const m = findContacts(who, opts.contacts)[0];                      // a name that really is in the contacts; a closer match scores more
        if (m) score += [12, 8, 6, 4][m.score] || 4;
      }
    }
    if (/^(open|launch|start)\s+(YouTube|WhatsApp|Instagram|Spotify|Maps|Facebook|Telegram|Gmail|Chrome|Camera|Gallery|Settings|Calculator|Clock|PhonePe|Paytm|Netflix|Hotstar|Contacts)\b/i.test(body)) score += 8;
    if (/\d/.test(body)) score += 1;
    if (score > bestScore) { bestScore = score; best = raw; }
  });
  return best;
}

// Fuzzy contact search: exact (0), substring (1), prefix/near-spelling match per word (2), sounds alike (3)
function findContacts(query = '', list = []) {
  const clean = (t) => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').trim();
  const q = clean(query);
  if (!q) return [];
  const qt = q.split(/\s+/);
  const seen = new Set();
  const out = [];
  list.forEach((c) => {
    const name = clean(c.name);
    if (!name) return;
    let score = null;
    if (name === q) score = 0;
    else if (name.includes(q) || name.replace(/\s/g, '') === q.replace(/\s/g, '')) score = 1;      // "rama krishna" = "Ramakrishna"
    else {
      const nt = name.split(/\s+/);
      const ok = qt.every((t) => nt.some((n) => {
        const tol = t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0;
        return n.startsWith(t) || editDistance(n, t) <= tol;
      }));
      if (ok) score = 2;
      else if (qt.every((t) => nt.some((n) => soundsLike(n, t))) || soundsLike(name.replace(/\s/g, ''), q.replace(/\s/g, ''))) score = 3;
    }
    if (score === null) return;
    const key = String(c.phone || '').replace(/\D/g, '').slice(-10) || name;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ ...c, score });
  });
  return out.sort((x, y) => x.score - y.score || x.name.localeCompare(y.name)).slice(0, 8);
}

function cleanDigits(phone = '') {
  return phone.replace(/[^\d]/g, '');
}

export default function App() {
  // Navigation across all 15 modules:
  // chat (Modules 1, 2, 13) | phone (Modules 3, 4, 5, 6) | media (Modules 7, 8, 9) | tools (Modules 10, 11) | settings (Modules 12, 13, 14, 15)
  const [tab, setTab] = useState('chat');

  // Module 13 & 14: Personalization, 3 Icons, 3D Background, 5 Themes
  const [assistantName, setAssistantName] = useState(() => localStorage.getItem('m_name') || 'Meghna');
  const [ownerName, setOwnerName] = useState(() => localStorage.getItem('m_owner') || 'RK');
  const [wakeWord, setWakeWord] = useState(() => localStorage.getItem('m_wake') || 'Meghna');
  const [iconId, setIconId] = useState(() => localStorage.getItem('m_icon') || 'orb');
  const [threeMode, setThreeMode] = useState(() => localStorage.getItem('m_3d') || 'mesh');
  const [themeName, setThemeName] = useState(() => localStorage.getItem('m_theme') || 'Violet');
  const [compactUI, setCompactUI] = useState(false);

  // Module 1 & 12: Gemini API, Network Detection, Voice & Audio Settings
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('m_apikey') || '');
  const [onlineStatus, setOnlineStatus] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [lang, setLang] = useState(() => localStorage.getItem('m_lang') || 'en-IN');
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [speechRate, setSpeechRate] = useState(() => Number(localStorage.getItem('m_rate') || 1.0));
  const [speechPitch, setSpeechPitch] = useState(() => Number(localStorage.getItem('m_pitch') || 1.0));
  const [offlineMode, setOfflineMode] = useState(() => localStorage.getItem('m_offline') || 'auto');      // auto | on | off
  const [wakeSvc, setWakeSvc] = useState(() => localStorage.getItem('m_wakesvc') === '1');      // always-on wake word (foreground service)
  const [asstInfo, setAsstInfo] = useState(null);
  const [asstMsg, setAsstMsg] = useState('');
  const [offlineInfo, setOfflineInfo] = useState(null);
  const [offlineMsg, setOfflineMsg] = useState('');
  const [silentListening, setSilentListening] = useState(false);
  const [vibrationOn, setVibrationOn] = useState(true);
  const [alwaysOnWake, setAlwaysOnWake] = useState(false);
  const [micSource, setMicSource] = useState('Phone Mic');

  // Module 1 & 2: Voice Recognition & Conversation
  const [orbState, setOrbState] = useState('Idle'); // Idle | Listening | Thinking | Speaking
  // Siri-style full-screen voice screen + Alexa-style conversation (no need to repeat the wake word between turns)
  const CONVO_MS = 12000;
  const [voiceScreenOn, setVoiceScreenOn] = useState(() => localStorage.getItem('m_vscreen') !== 'off');
  const [convoOn, setConvoOn] = useState(() => localStorage.getItem('m_convo') !== 'off');
  const [voiceOpen, setVoiceOpen] = useState(false);
  const orbStateRef = useRef('Idle');
  const voiceOpenRef = useRef(false);
  const voiceScreenRef = useRef(true);
  const convoRef = useRef(true);
  const voiceClosedAt = useRef(0);
  const closeVoiceRef = useRef(() => {});
  orbStateRef.current = orbState;
  voiceOpenRef.current = voiceOpen;
  voiceScreenRef.current = voiceScreenOn;
  convoRef.current = convoOn;
  const [interim, setInterim] = useState('');
  const [input, setInput] = useState('');
  const [commandCount, setCommandCount] = useState(() => Number(localStorage.getItem('m_stats') || 0));
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('m_history');
      return saved ? JSON.parse(saved) : [
        { role: 'assistant', text: 'Meghna AI ready across all 15 modules. Say "Meghna", "Hey Meghna", or "Ok Meghna" followed by any command or question.' }
      ];
    } catch {
      return [];
    }
  });

  // Module 3: Phone Controls (Real Torch API via MediaDevices when supported + PIN Lock + Volume)
  const [torchOn, setTorchOn] = useState(false);
  const [torchStatus, setTorchStatus] = useState('');
  const torchTrackRef = useRef(null);
  const [appVolume, setAppVolume] = useState(80);
  const [wifiOn, setWifiOn] = useState(true);
  const [btOn, setBtOn] = useState(true);
  const [savedPin, setSavedPin] = useState(() => localStorage.getItem('m_pin') || '2580');
  const [pinEntry, setPinEntry] = useState('');
  const [pinLocked, setPinLocked] = useState(false);
  const [cameraStream, setCameraStream] = useState(false);
  const videoRef = useRef(null);

  // Module 4: Contacts & Calling (Multi-match + Missed Call Log + Call Screening Guard)
  const [contacts, setContacts] = useState(() => {
    try {
      const saved = localStorage.getItem('m_contacts');
      return saved ? JSON.parse(saved) : [
        { id: '1', name: 'Vinod Kumar', phone: '+919848011223' },
        { id: '2', name: 'Vinod Reddy', phone: '+919912344556' }
      ];
    } catch {
      return [];
    }
  });
  const [contactMatches, setContactMatches] = useState([]);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [callScreeningOn, setCallScreeningOn] = useState(true);
  const [busyMsg, setBusyMsg] = useState(() => localStorage.getItem('m_busymsg') || 'Hi, I am currently busy. I will call you back shortly.');
  const [missedCalls, setMissedCalls] = useState(() => {
    try {
      const saved = localStorage.getItem('m_missed');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Module 5 & 6: WhatsApp & UPI Payment Intents + Payment Guard
  const [waText, setWaText] = useState('');
  const [upiApp, setUpiApp] = useState('PhonePe');
  const [upiPa, setUpiPa] = useState('');
  const [upiName, setUpiName] = useState('');
  const [upiAmount, setUpiAmount] = useState('');
  const [paymentGuardOn, setPaymentGuardOn] = useState(true);
  const [pendingPayment, setPendingPayment] = useState(null);

  // Module 7 & 8: Music & Reels / Video Hub
  const [defaultMusicApp, setDefaultMusicApp] = useState('Spotify');
  const [mediaQuery, setMediaQuery] = useState('');
  const [mediaPlaying, setMediaPlaying] = useState(false);
  const [mediaMuted, setMediaMuted] = useState(false);
  const [stayQuietVideo, setStayQuietVideo] = useState(true);
  const [reelsPlatform, setReelsPlatform] = useState('YouTube Shorts');
  const [reelStep, setReelStep] = useState(1);

  // Module 9: Voice Typing Pad (Punctuation, New Line, Delete Last, Clear, Grammar Cleanup)
  const [typingPad, setTypingPad] = useState('');
  const [exactMode, setExactMode] = useState(false);

  // Module 10 & 11: Notes, Reminders, Timers, Alarms, Calculator, Unit Converter, Random/Coin/Dice, Battery & Briefing
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem('m_notes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [noteInput, setNoteInput] = useState('');

  const [reminders, setReminders] = useState(() => {
    try {
      const saved = localStorage.getItem('m_reminders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [remText, setRemText] = useState('');
  const [remTime, setRemTime] = useState('18:00');
  const [remRecurring, setRemRecurring] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  const [expr, setExpr] = useState('');
  const [calcOut, setCalcOut] = useState('');
  const [unitVal, setUnitVal] = useState('10');
  const [unitType, setUnitType] = useState('km_mi');
  const [funResult, setFunResult] = useState('');
  const [batteryLevel, setBatteryLevel] = useState(null);

  // Module 14 & 15: Directory Search & Android System Integration Flags
  const [dirSearch, setDirSearch] = useState('');
  const [sysFlags, setSysFlags] = useState({
    accessibility: true,
    deviceAdmin: true,
    callScreening: true,
    ttsEngine: true,
    alarmManager: true,
    notificationService: true,
    foregroundService: true,
    audioManager: true,
    mediaSession: true,
    quickTiles: true,
    keystorePin: true,
    networkMonitor: true,
    bgMic: true,
    batteryOptExempt: true
  });

  const recRef = useRef(null);
  const speakingRef = useRef(false);
  const speakRef = useRef(() => {});
  const handleCommandRef = useRef(() => {});
  const remindersRef = useRef([]);
  const firedRef = useRef({});
  const chatEndRef = useRef(null);
  const lastAddedRef = useRef('');
  const nativeRef = useRef({ wanted: false, running: false });
  const cfgRef = useRef({});
  cfgRef.current = { lang, wakeWord, offlineMode };
  const [padStatus, setPadStatus] = useState('');
  const [alertsStatus, setAlertsStatus] = useState('');
  const [backupText, setBackupText] = useState('');
  const [backupStatus, setBackupStatus] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinStatus, setPinStatus] = useState('');
  const [deviceContacts, setDeviceContacts] = useState([]);
  cfgRef.current.contacts = [...contacts, ...deviceContacts];      // lets the listener prefer hearings that match a real contact
  const [phonePerms, setPhonePerms] = useState(null);
  const [incoming, setIncoming] = useState(null);
  const [announceCalls, setAnnounceCalls] = useState(() => localStorage.getItem('m_announce') !== 'off');
  const [screenMode, setScreenMode] = useState(() => localStorage.getItem('m_screen') || 'off');
  const [smsBusy, setSmsBusy] = useState(() => localStorage.getItem('m_smsbusy') === 'on');
  const [roleStatus, setRoleStatus] = useState('');
  const [phoneMsg, setPhoneMsg] = useState('');
  const announcedRef = useRef(false);
  const incomingRef = useRef(null);
  const announceCallsRef = useRef(true);
  const missedIdsRef = useRef(new Set());
  const alwaysOnRef = useRef(alwaysOnWake);
  alwaysOnRef.current = alwaysOnWake;

  // Persist user preferences & data
  useEffect(() => { localStorage.setItem('m_name', assistantName); }, [assistantName]);
  useEffect(() => { localStorage.setItem('m_owner', ownerName); }, [ownerName]);
  useEffect(() => { localStorage.setItem('m_wake', wakeWord); }, [wakeWord]);
  useEffect(() => { localStorage.setItem('m_icon', iconId); }, [iconId]);
  useEffect(() => { localStorage.setItem('m_3d', threeMode); }, [threeMode]);
  useEffect(() => { localStorage.setItem('m_theme', themeName); }, [themeName]);
  useEffect(() => { localStorage.setItem('m_apikey', apiKey); }, [apiKey]);
  useEffect(() => { localStorage.setItem('m_offline', offlineMode); }, [offlineMode]);
  useEffect(() => { localStorage.setItem('m_lang', lang); }, [lang]);
  useEffect(() => { localStorage.setItem('m_rate', String(speechRate)); }, [speechRate]);
  useEffect(() => { localStorage.setItem('m_pitch', String(speechPitch)); }, [speechPitch]);
  useEffect(() => { localStorage.setItem('m_pin', savedPin); }, [savedPin]);
  useEffect(() => { localStorage.setItem('m_stats', String(commandCount)); }, [commandCount]);
  useEffect(() => { localStorage.setItem('m_history', JSON.stringify(messages.slice(-40))); }, [messages]);
  useEffect(() => { localStorage.setItem('m_contacts', JSON.stringify(contacts)); }, [contacts]);
  useEffect(() => { localStorage.setItem('m_missed', JSON.stringify(missedCalls)); }, [missedCalls]);
  useEffect(() => { localStorage.setItem('m_notes', JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem('m_reminders', JSON.stringify(reminders)); }, [reminders]);

  // Keep newest chat message in view
  useEffect(() => { chatEndRef.current?.scrollIntoView({ block: 'end' }); }, [messages, interim, tab]);

  // Calling: persisted settings + push screening config to the native service
  useEffect(() => { missedIdsRef.current = new Set(missedCalls.map((m) => m.id)); }, [missedCalls]);
  useEffect(() => { localStorage.setItem('m_announce', announceCalls ? 'on' : 'off'); announceCallsRef.current = announceCalls; }, [announceCalls]);
  useEffect(() => { localStorage.setItem('m_screen', screenMode); }, [screenMode]);
  useEffect(() => { localStorage.setItem('m_smsbusy', smsBusy ? 'on' : 'off'); }, [smsBusy]);
  useEffect(() => { localStorage.setItem('m_busymsg', busyMsg); }, [busyMsg]);
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    MeghnaPhone.setScreening({ mode: screenMode, smsBusy, busyMessage: busyMsg }).catch(() => {});
  }, [screenMode, smsBusy, busyMsg]);

  // Calling: incoming-call events, device contacts, missed-call sync
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    let handle = null;
    let timer = null;
    let cancelled = false;
    (async () => {
      const perms = await refreshPhonePerms();
      if (perms?.contacts === 'granted') loadDeviceContacts();
      syncMissedCalls();
      try {
        handle = await MeghnaPhone.addListener('callState', (ev) => {
          if (ev.state === 'RINGING') {
            const prev = incomingRef.current || {};
            const next = { number: ev.number || prev.number || '', name: ev.name || prev.name || '' };
            incomingRef.current = next;
            setIncoming(next);
            clearTimeout(timer);
            timer = setTimeout(() => {
              if (announcedRef.current || !incomingRef.current) return;
              announcedRef.current = true;
              if (announceCallsRef.current) {
                const n = incomingRef.current;
                const who = n.name || (n.number ? n.number.split('').join(' ') : 'an unknown number');
                speakRef.current(`Incoming call from ${who}.`);
              }
              if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
            }, 900);
          } else {
            clearTimeout(timer);
            incomingRef.current = null;
            announcedRef.current = false;
            setIncoming(null);
            if (ev.state === 'IDLE') setTimeout(syncMissedCalls, 2500);
          }
        });
        if (cancelled) handle.remove();
      } catch {}
    })();
    const onVisible = () => { if (document.visibilityState === 'visible') syncMissedCalls(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      if (handle) handle.remove();
    };
  }, []);

  // Reminders: in-app checker (fires while the app is open)
  useEffect(() => { remindersRef.current = reminders; }, [reminders]);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const today = now.toDateString();
      const finished = [];
      remindersRef.current.forEach((r) => {
        let due = false;
        if (r.recurring) {
          due = r.time === hhmm && firedRef.current[r.id] !== today;
          if (due) firedRef.current[r.id] = today;
        } else if (r.fireAt) {
          const late = Date.now() - r.fireAt;
          if (late >= 0) {
            finished.push(r.id);
            due = late < 120000 && !firedRef.current[r.id];
            firedRef.current[r.id] = true;
          }
        }
        if (due) {
          const text = `Reminder: ${r.text}`;
          setMessages((m) => [...m, { role: 'assistant', text }]);
          speakRef.current(text);
          if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
          if (!Capacitor.isNativePlatform() && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try { new Notification('Reminder', { body: r.text }); } catch {}
          }
        }
      });
      if (finished.length) setReminders((prev) => prev.filter((x) => !finished.includes(x.id)));
    };
    const id = setInterval(tick, 15000);
    document.addEventListener('visibilitychange', tick);
    tick();
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);

  // Reminders: schedule real Android notifications so they fire when the app is closed
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    (async () => {
      try {
        const pending = await LocalNotifications.getPending();
        const mine = pending.notifications.filter((n) => n.id <= 2000000000);
        if (mine.length) await LocalNotifications.cancel({ notifications: mine });
        const list = [];
        reminders.forEach((r) => {
          const id = (Number(String(r.id).slice(-9)) % 2000000000) + 1;
          const base = { id, title: `${assistantName} reminder`, body: r.text };
          if (r.recurring) {
            const [h, mi] = String(r.time).split(':').map(Number);
            list.push({ ...base, schedule: { on: { hour: h, minute: mi }, allowWhileIdle: true } });
          } else if (r.fireAt && r.fireAt > Date.now()) {
            list.push({ ...base, schedule: { at: new Date(r.fireAt), allowWhileIdle: true } });
          }
        });
        if (list.length) await LocalNotifications.schedule({ notifications: list });
      } catch {}
    })();
  }, [reminders, assistantName]);

  // Network & Battery APIs (Modules 1 & 11)
  useEffect(() => {
    const onOnline = () => setOnlineStatus(true);
    const onOffline = () => setOnlineStatus(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    if (navigator.getBattery) {
      navigator.getBattery().then((bat) => {
        setBatteryLevel(Math.round(bat.level * 100));
        bat.addEventListener('levelchange', () => setBatteryLevel(Math.round(bat.level * 100)));
      }).catch(() => {});
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Load TTS voices (Module 12)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  // Countdown timer tick (Module 11)
  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          if (!silentListening && 'speechSynthesis' in window) {
            window.speechSynthesis.speak(new SpeechSynthesisUtterance('Timer complete.'));
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, secondsLeft, silentListening]);

  // Real Flashlight Toggle via Camera Torch Constraint (Module 3)
  const toggleRealFlashlight = async (forceState) => {
    const target = typeof forceState === 'boolean' ? forceState : !torchOn;
    try {
      if (target) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        const track = stream.getVideoTracks()[0];
        const caps = track.getCapabilities ? track.getCapabilities() : {};
        if (caps.torch) {
          await track.applyConstraints({ advanced: [{ torch: true }] });
          torchTrackRef.current = track;
          setTorchOn(true);
          setTorchStatus('Hardware LED Torch ON');
          return true;
        } else {
          track.stop();
          setTorchOn(false);
          setTorchStatus('Device browser did not expose camera torch capability.');
          return false;
        }
      } else {
        if (torchTrackRef.current) {
          torchTrackRef.current.stop();
          torchTrackRef.current = null;
        }
        setTorchOn(false);
        setTorchStatus('Torch OFF');
        return true;
      }
    } catch (e) {
      setTorchOn(false);
      setTorchStatus(`Torch unavailable: ${e.message}`);
      return false;
    }
  };

  // Real Camera Preview Toggle (Module 3)
  const toggleCameraPreview = async () => {
    if (cameraStream) {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = null;
      }
      setCameraStream(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setCameraStream(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 60);
    } catch (e) {
      setMessages((m) => [...m, { role: 'assistant', text: `Camera permission error: ${e.message}` }]);
    }
  };

  // Module 12: TTS Speak with Acoustic Echo Protection
  const speak = useCallback((text) => {
    if (silentListening || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setOrbState(alwaysOnRef.current ? 'Listening' : 'Idle');
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = speechRate;
    u.pitch = speechPitch;
    u.volume = Math.max(0, Math.min(1, appVolume / 100));
    if (selectedVoiceURI) {
      const match = voices.find((v) => v.voiceURI === selectedVoiceURI);
      if (match) u.voice = match;
    }
    u.onstart = () => {
      speakingRef.current = true;
      setOrbState('Speaking');
      if (Capacitor.isNativePlatform() && nativeRef.current.running) MeghnaAssistant.muteBeeps({ on: false }).catch(() => {});      // the assistant's voice must be heard
      if (recRef.current) {
        try { recRef.current.stop(); } catch {}
      }
    };
    u.onend = () => {
      speakingRef.current = false;
      // Alexa-style: keep listening for the next sentence without the wake word
      if ((convoRef.current || voiceOpenRef.current) && Date.now() - voiceClosedAt.current > 1500) {
        nativeRef.current.followUpUntil = Date.now() + (convoRef.current ? CONVO_MS : 2000);
      }
      if (Capacitor.isNativePlatform() && nativeRef.current.running) MeghnaAssistant.muteBeeps({ on: true, media: true }).catch(() => {});      // silent again before listening restarts
      const keepOn = alwaysOnRef.current || Date.now() < (nativeRef.current.followUpUntil || 0);
      setOrbState(keepOn ? 'Listening' : 'Idle');
      if (keepOn && recRef.current) {
        try { recRef.current.start(); } catch {}
      }
    };
    u.onerror = () => {
      speakingRef.current = false;
      setOrbState('Idle');
    };
    window.speechSynthesis.speak(u);
  }, [silentListening, lang, speechRate, speechPitch, selectedVoiceURI, voices, appVolume]);
  speakRef.current = speak;

  // Real Intents: Call, WhatsApp, UPI Deep Link, Music/Video Search, Wikipedia
  const dialContact = (c) => {
    setContactMatches([]);
    const msg = `Dialing ${c.name} (${c.phone})`;
    setMessages((m) => [...m, { role: 'assistant', text: msg }]);
    speak(msg);
    if (Capacitor.isNativePlatform()) {
      MeghnaPhone.call({ number: c.phone }).catch(() => { window.location.href = `tel:${c.phone}`; });
    } else {
      window.location.href = `tel:${c.phone}`;
    }
  };

  const openWhatsApp = (phone, text) => {
    const d = cleanDigits(phone);
    const url = d ? `https://wa.me/${d}?text=${encodeURIComponent(text || '')}` : `https://wa.me/?text=${encodeURIComponent(text || '')}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const launchUpiIntent = (app, pa, name, amount) => {
    const uri = `upi://pay?pa=${encodeURIComponent(pa)}&pn=${encodeURIComponent(name || 'Recipient')}&am=${encodeURIComponent(amount)}&cu=INR`;
    setPendingPayment(null);
    window.location.href = uri;
  };

  const openMediaSearch = (app, query) => {
    const q = encodeURIComponent(query || 'trending music');
    const urls = {
      Spotify: `https://open.spotify.com/search/${q}`,
      'YouTube Music': `https://music.youtube.com/search?q=${q}`,
      JioSaavn: `https://www.jiosaavn.com/search/song/${q}`,
      Gaana: `https://gaana.com/search/${q}`,
      Wynk: `https://wynk.in/music/search?q=${q}`,
      'Amazon Music': `https://music.amazon.in/search/${q}`,
      'YouTube Shorts': `https://www.youtube.com/results?search_query=${q}+shorts`,
      'Instagram Reels': `https://www.instagram.com/explore/tags/${q.replace(/%20/g, '')}/`,
      'Facebook Reels': `https://www.facebook.com/watch/?q=${q}`
    };
    window.open(urls[app] || `https://www.google.com/search?q=${q}`, '_blank', 'noopener,noreferrer');
  };

  // Module 1: Real Wikipedia Summary API + Gemini 2.5 Flash
  const fetchWikipedia = async (topic) => {
    const resp = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);
    if (!resp.ok) return null;
    const data = await resp.json();
    return data?.extract || null;
  };

  const askGemini = async (promptText) => {
    if (!apiKey.trim()) {
      const wiki = await fetchWikipedia(promptText);
      if (wiki) return wiki;
      return `Offline/No-Key Mode: Add your Gemini API key in Settings for full AI answers. You can still run voice commands like "call Vinod", "whatsapp Vinod hello", "pay 500 to rahul@upi", "flashlight on", "note buy resin", "wikipedia Hyderabad", or "daily briefing".`;
    }
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: `You are ${assistantName}, a helpful voice assistant for ${ownerName}. Give accurate, clear answers.` }]
          },
          contents: [{ parts: [{ text: promptText }] }]
        })
      }
    );
    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.error?.message || 'Gemini API error');
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response returned.';
  };

  // Calling helpers (native Android only)
  const callMsg = (text) => setMessages((m) => [...m, { role: 'assistant', text }]);

  const refreshPhonePerms = async () => {
    if (!Capacitor.isNativePlatform()) return null;
    try {
      const p = await MeghnaPhone.checkPermissions();
      setPhonePerms(p);
      return p;
    } catch {
      return null;
    }
  };

  const loadDeviceContacts = async () => {
    if (!Capacitor.isNativePlatform()) return;
    try {
      const r = await MeghnaPhone.listContacts();
      setDeviceContacts((r.contacts || []).map((c, i) => ({ id: `d${i}`, name: c.name, phone: c.phone })));
    } catch {}
  };

  const syncMissedCalls = async () => {
    if (!Capacitor.isNativePlatform()) return;
    const firstRun = !localStorage.getItem('m_missed_sync');
    const found = [];
    const last10 = (n) => String(n || '').replace(/\D/g, '').slice(-10);
    let logCalls = [];
    let screened = [];
    try {
      const since = Number(localStorage.getItem('m_missed_sync') || 0) || Date.now() - 7 * 24 * 3600 * 1000;
      const r = await MeghnaPhone.getMissedCalls({ sinceMs: since });
      logCalls = r.calls || [];
      localStorage.setItem('m_missed_sync', String(Date.now()));
    } catch {}
    try {
      const r = await MeghnaPhone.getScreenedLog();
      screened = r.entries || [];
      if (screened.length) await MeghnaPhone.clearScreenedLog();
    } catch {}
    logCalls.forEach((c) => {
      // a silenced call also shows up in the call log as missed: keep only the "(silenced)" entry
      const dup = screened.some((e) => last10(e.number) && last10(e.number) === last10(c.number) && Math.abs(Number(e.at) - Number(c.date)) < 180000);
      if (dup) return;
      found.push({
        id: `cl-${c.id}`, name: c.name || c.number || 'Unknown', phone: c.number || '',
        at: new Date(c.date).toLocaleString(), callId: Number(c.id) || 0
      });
    });
    screened.forEach((e, i) => found.push({
      id: `sc-${e.at}-${i}`, name: `${e.name || e.number || 'Unknown'} (${e.action})`, phone: e.number || '',
      at: new Date(e.at).toLocaleString(), callId: Math.floor(e.at / 1000)
    }));
    const fresh = found.filter((f) => !missedIdsRef.current.has(f.id));
    if (!fresh.length) return;
    fresh.forEach((f) => missedIdsRef.current.add(f.id));
    setMissedCalls((prev) => [...fresh, ...prev].slice(0, 100));
    if (firstRun) return;
    try {
      const list = [];
      fresh.slice(0, 5).forEach((f) => {
        const base = f.callId % 90000000;
        list.push({ id: 2000000001 + base, title: 'Missed call', body: f.name, schedule: { at: new Date(Date.now() + 1000) } });
        list.push({ id: 2090000001 + (f.callId % 40000000), title: 'Missed call reminder', body: `${f.name} called earlier`, schedule: { at: new Date(Date.now() + 15 * 60000), allowWhileIdle: true } });
      });
      await LocalNotifications.schedule({ notifications: list });
    } catch {}
  };

  const clearMissed = async () => {
    setMissedCalls([]);
    missedIdsRef.current = new Set();
    if (!Capacitor.isNativePlatform()) return;
    try {
      const pending = await LocalNotifications.getPending();
      const mine = pending.notifications.filter((n) => n.id > 2000000000);
      if (mine.length) await LocalNotifications.cancel({ notifications: mine });
    } catch {}
  };

  const grantPhonePerms = async () => {
    try {
      const p = await MeghnaPhone.requestPermissions();
      setPhonePerms(p);
      setPhoneMsg('');
      await loadDeviceContacts();
      await syncMissedCalls();
    } catch (e) {
      setPhoneMsg(`Could not request permissions: ${e.message}`);
    }
  };

  const nativeOnly = () => {
    callMsg('Call control works only in the installed Android app.');
  };

  const answerCall = async () => {
    if (!Capacitor.isNativePlatform()) return nativeOnly();
    try { await MeghnaPhone.answer(); } catch (e) { callMsg(`Could not answer: ${e.message}`); }
    return undefined;
  };

  const endOrRejectCall = async () => {
    if (!Capacitor.isNativePlatform()) return nativeOnly();
    try { await MeghnaPhone.hangup(); } catch (e) { callMsg(`Could not end the call: ${e.message}`); }
    return undefined;
  };

  const setSpeaker = async (on) => {
    if (!Capacitor.isNativePlatform()) return nativeOnly();
    try {
      const r = await MeghnaPhone.speaker({ on });
      callMsg(`Speakerphone ${r.on ? 'ON' : 'OFF'} (Android may ignore this for calls made by the phone app).`);
    } catch (e) {
      callMsg(`Speakerphone error: ${e.message}`);
    }
    return undefined;
  };

  const addReminder = useCallback((text, time, recurring) => {
    const [h, mi] = time.split(':').map(Number);
    const at = new Date();
    at.setHours(h, mi, 0, 0);
    if (at.getTime() <= Date.now()) at.setDate(at.getDate() + 1);
    setReminders((r) => [{ id: Date.now(), text, time, recurring, fireAt: recurring ? null : at.getTime() }, ...r]);
    if (Capacitor.isNativePlatform()) LocalNotifications.requestPermissions().catch(() => {});
  }, []);

  const enableAlerts = async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        const res = await LocalNotifications.requestPermissions();
        setAlertsStatus(res.display === 'granted' ? 'Alerts enabled' : 'Blocked: allow notifications in Android settings');
      } else if (typeof Notification !== 'undefined') {
        const perm = await Notification.requestPermission();
        setAlertsStatus(perm === 'granted' ? 'Alerts enabled' : 'Alerts blocked');
      }
    } catch (e) {
      setAlertsStatus(`Could not enable alerts: ${e.message}`);
    }
  };

  // Central Voice & Text Command Router covering all 15 modules
  const handleCommand = useCallback(async (raw) => {
    const cleaned = cleanHeard(raw, wakeWord);
    if (!cleaned) return;
    if (vibrationOn && navigator.vibrate) navigator.vibrate(35);

    const { triggered, query } = stripWakePrefix(cleaned, wakeWord);
    const cmd = triggered ? (query || '') : cleaned;

    setMessages((m) => [...m, { role: 'user', text: cleaned }]);
    setCommandCount((c) => c + 1);

    // Siri-style: the wake word brings up the full-screen voice screen
    if (triggered && voiceScreenRef.current) setVoiceOpen(true);

    // "thanks" / "bye" / "never mind" ends the conversation like Alexa
    const endBare = (cmd || '').toLowerCase().replace(/[.,!?']/g, '').trim();
    if ((voiceOpenRef.current || Date.now() < (nativeRef.current.followUpUntil || 0)) &&
        /^(thanks|thank you|ok thanks|okay thanks|bye|goodbye|good bye|thats all|that is all|never mind|nevermind|stop listening|go to sleep|dismiss)$/.test(endBare)) {
      setMessages((m) => [...m, { role: 'assistant', text: 'Okay.' }]);
      closeVoiceRef.current();
      return;
    }
    if (convoRef.current || voiceOpenRef.current) {
      nativeRef.current.followUpUntil = Date.now() + (convoRef.current ? CONVO_MS : 2000);
    }

    if (triggered && !cmd) {
      nativeRef.current.followUpUntil = Date.now() + 15000;      // the next sentence within 15 s needs no wake word
      const greet = `Yes ${ownerName}, I am listening.`;
      setMessages((m) => [...m, { role: 'assistant', text: greet }]);
      speak(greet);
      return;
    }

    const lower = cmd.toLowerCase();

    // Module 4: call control by voice
    const bare = lower.replace(/[.,!?]/g, '').trim();
    if (/^(answer|pick up|accept)( the)?( phone| incoming)?( call)?$/.test(bare)) {
      await answerCall();
      return;
    }
    if (/^(reject|decline|ignore)( the)?( incoming)?( call)?$/.test(bare) || /^(end|disconnect)( the)?( call)?$/.test(bare) || /^hang up( the call)?$/.test(bare)) {
      await endOrRejectCall();
      return;
    }
    if (/^(?:turn |switch |put )?(?:the )?(?:call )?(?:on |off )?speaker(?:phone)?(?: on| off)?$/.test(bare)) {
      await setSpeaker(!/\boff\b/.test(bare));
      return;
    }

    // Module 3: Flashlight, Lock, Volume
    if (/\b(flashlight|torch)\b/.test(lower)) {
      const on = !/\boff\b/.test(lower);
      const ok = await toggleRealFlashlight(on);
      const reply = ok ? `Flashlight turned ${on ? 'ON' : 'OFF'}.` : 'Camera torch is not supported in this browser.';
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
      speak(reply);
      return;
    }

    if (lower.includes('lock phone') || lower.includes('lock screen')) {
      setPinLocked(true);
      const reply = 'App PIN lock enabled.';
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
      speak(reply);
      return;
    }

    if (/\bvolume\b/.test(lower)) {
      const mPct = lower.match(/(\d+)/);
      const next = lower.includes('mute') ? 0 : mPct ? Math.min(100, Number(mPct[1])) : lower.includes('down') ? Math.max(0, appVolume - 20) : Math.min(100, appVolume + 20);
      setAppVolume(next);
      const reply = `Assistant volume set to ${next}%.`;
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
      speak(reply);
      return;
    }

    // Module 4: Multi-contact Calling ("call vinod")
    if (lower.startsWith('call ')) {
      const q = cmd.slice(5).trim();
      const rawNum = q.replace(/[\s\-().]/g, '');
      if (/^\+?\d{6,15}$/.test(rawNum)) {            // "call 9848012345" / "call nine eight four ..." (digits are joined by cleanHeard)
        dialContact({ name: rawNum, phone: rawNum });
        return;
      }
      const all = findContacts(q, [...contacts, ...deviceContacts]);
      const best = all.length ? all[0].score : 0;
      const hits = all.filter((h) => h.score === best);
      if (hits.length > 1) {
        setContactMatches(hits);
        const list = hits.map((h, i) => `${i + 1}. ${h.name} (${h.phone})`).join(', ');
        const reply = `Found ${hits.length} contacts: ${list}. Tap one to dial.`;
        setMessages((m) => [...m, { role: 'assistant', text: reply }]);
        speak(reply);
        return;
      }
      if (hits.length === 1) {
        dialContact(hits[0]);
        return;
      }
      const reply = `No contact found matching "${cmd.slice(5).trim()}".`;
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
      speak(reply);
      return;
    }

    // Module 5: WhatsApp ("whatsapp vinod hello")
    if (lower.startsWith('whatsapp ')) {
      const rest = cmd.slice(9).trim();
      const parts = rest.split(/\s+/);
      const everyone = [...contacts, ...deviceContacts];
      let hit = null;
      let used = 0;
      for (let n = Math.min(3, parts.length); n >= 1 && !hit; n -= 1) {       // "whatsapp vinod kumar hello": try the longest name first
        const cand = findContacts(parts.slice(0, n).join(' '), everyone)[0];
        if (cand && (n === 1 || cand.score <= 2)) { hit = cand; used = n; }
      }
      const numPart = (parts[0] || '').replace(/[\s\-().]/g, '');
      const typedNumber = !hit && /^\+?\d{6,15}$/.test(numPart);
      const msg = hit ? parts.slice(used).join(' ') : typedNumber ? parts.slice(1).join(' ') : rest;
      const phone = hit ? hit.phone : typedNumber ? numPart : '';
      const reply = `Opening WhatsApp${hit ? ` for ${hit.name}` : ''}.`;
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
      speak(reply);
      openWhatsApp(phone, msg);
      return;
    }

    // Module 6: UPI Payment ("pay 500 to rahul@upi")
    if (lower.startsWith('pay ')) {
      const payText = cmd.replace(/\b([a-z0-9._-]+)\s+(?:at|@)\s+(?:the\s+rate\s+)?(okaxis|oksbi|okhdfcbank|okicici|ybl|ibl|axl|paytm|upi|sbi|hdfcbank|icici|apl)\b/gi, '$1@$2');      // "rahul at upi" -> rahul@upi
      const paMatch = payText.match(/([a-zA-Z0-9.\-_]+@[a-zA-Z]+)/);
      const pa = paMatch ? paMatch[1] : upiPa;
      const withoutPa = paMatch ? payText.replace(paMatch[1], ' ') : payText;
      const amt = (wordsToDigits(withoutPa.toLowerCase()).match(/(\d+(?:\.\d+)?)/) || [])[1] || upiAmount;      // "pay five hundred to ..." works too
      if (paymentGuardOn) {
        setPendingPayment({ app: upiApp, pa, name: upiName || 'UPI Recipient', amount: amt });
        setTab('phone');
        const reply = `Payment Guard: Confirm ₹${amt} to ${pa || 'UPI ID'} via ${upiApp} in the Phone/Pay tab.`;
        setMessages((m) => [...m, { role: 'assistant', text: reply }]);
        speak(reply);
      } else if (pa && amt) {
        launchUpiIntent(upiApp, pa, upiName, amt);
      }
      return;
    }

    // Module 7: Play Music ("play <song>")
    if (lower.startsWith('play ')) {
      const song = cmd.slice(5).trim();
      setMediaQuery(song);
      setMediaPlaying(true);
      const reply = `Searching "${song}" on ${defaultMusicApp}.`;
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
      speak(reply);
      openMediaSearch(defaultMusicApp, song);
      return;
    }

    // Module 10: Notes ("note ...", "read all notes", "count notes", "delete all notes")
    if (lower.startsWith('note ')) {
      const body = cmd.slice(5).trim().replace(/^(?:down|that)\s+/i, '');
      if (body) {
        setNotes((prev) => [{ id: Date.now(), text: body, at: new Date().toLocaleTimeString() }, ...prev]);
        const reply = `Saved note: ${body}`;
        setMessages((m) => [...m, { role: 'assistant', text: reply }]);
        speak(reply);
        return;
      }
    }
    if (lower.includes('read all notes')) {
      const reply = notes.length ? notes.map((n, i) => `Note ${i + 1}: ${n.text}`).join('. ') : 'You have no saved notes.';
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
      speak(reply);
      return;
    }
    if (lower.includes('count') && lower.includes('notes')) {
      const reply = `You have ${notes.length} saved notes.`;
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
      speak(reply);
      return;
    }

    // Module 11: Daily Briefing, Battery, Coin Toss, Dice Roll
    if (lower.includes('daily briefing')) {
      const reply = `Good day ${ownerName}. Time is ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. You have ${notes.length} notes and ${reminders.length} reminders${batteryLevel !== null ? `, and battery is ${batteryLevel}%` : ''}.`;
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
      speak(reply);
      return;
    }
    if (/\bcoin\b/.test(lower)) {
      const res = Math.random() < 0.5 ? 'Heads' : 'Tails';
      setFunResult(res);
      setMessages((m) => [...m, { role: 'assistant', text: `Coin toss: ${res}.` }]);
      speak(res);
      return;
    }
    if (/\bdice\b/.test(lower)) {
      const res = String(Math.floor(Math.random() * 6) + 1);
      setFunResult(`Dice: ${res}`);
      setMessages((m) => [...m, { role: 'assistant', text: `Rolled ${res}.` }]);
      speak(`Rolled ${res}`);
      return;
    }

    // Timers, note shortcuts, battery and reminders by voice
    const say = (reply) => {
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
      speak(reply);
    };
    const lowerN = wordsToDigits(lower).replace(/\b(\d{1,2})\s+(\d{2})\s*(a\.?m\.?|p\.?m\.?)/g, '$1:$2 $3');      // "five minutes" -> 5 minutes, "5 30 pm" -> 5:30 pm
    const tm = lowerN.match(/timer(?:\s+for)?\s+(\d+)\s*(hours?|hrs?|minutes?|mins?|seconds?|secs?)/);
    if (tm) {
      const n = Number(tm[1]);
      const secs = tm[2].startsWith('h') ? n * 3600 : tm[2].startsWith('m') ? n * 60 : n;
      setSecondsLeft(secs);
      setTimerRunning(true);
      say(`Timer started for ${n} ${tm[2]}.`);
      return;
    }
    if (/\bread (the )?last note\b/.test(lower)) {
      say(notes.length ? `Last note: ${notes[0].text}` : 'You have no saved notes.');
      return;
    }
    if (/\bdelete (the )?last note\b/.test(lower)) {
      if (notes.length) setNotes((p) => p.slice(1));
      say(notes.length ? 'Deleted the last note.' : 'You have no saved notes.');
      return;
    }
    if (/\bdelete all notes\b/.test(lower)) {
      setNotes([]);
      say('Deleted all notes.');
      return;
    }
    if (/\bbattery\b/.test(lower)) {
      say(batteryLevel !== null ? `Battery is at ${batteryLevel} percent.` : 'Battery information is not available on this device.');
      return;
    }
    const rm = lowerN.match(/remind(?:er)?(?:\s+me)?(?:\s+to)?\s+(.+?)\s+at\s+(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/);
    if (rm) {
      let h = Number(rm[2]);
      const mi = Number(rm[3] || 0);
      const ap = (rm[4] || '').replace(/\./g, '');
      if (ap === 'pm' && h < 12) h += 12;
      if (ap === 'am' && h === 12) h = 0;
      if (h > 23 || mi > 59) {
        say('I could not understand that reminder time.');
        return;
      }
      const hhmm = `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
      addReminder(rm[1].trim(), hhmm, false);
      say(`Reminder set for ${hhmm}: ${rm[1].trim()}.`);
      return;
    }

    // ---- works without internet: time / date, calculator, "take a note", open an app, go to a tab ----
    const bareCmd = lower.replace(/[.,!?]/g, '').trim();
    if (/\b(what('?s| is) (the )?(time|date|day)|what time is it|current time|today'?s date|what day is (it|today))\b/.test(lower)) {
      const d = new Date();
      const tm = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const dt = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
      say(/\b(date|day)\b/.test(lower) && !/time/.test(lower) ? `Today is ${dt}.` : `It is ${tm}, ${dt}.`);
      return;
    }
    if (/^(?:calculate|compute|what is|what's|whats|how much is|solve)\s+.+\b(?:divided by|over|\/)\s*(?:0|zero)$/.test(bareCmd)) {
      say('I cannot divide by zero.');
      return;
    }
    const calcQ = bareCmd.match(/^(?:calculate|compute|what is|what's|whats|how much is|solve)\s+(.+)$/);
    if (calcQ) {
      const val = voiceCalc(calcQ[1]);
      if (val !== null) {
        say(`${calcQ[1]} equals ${val}.`);
        return;
      }
    }
    const noteQ = bareCmd.match(/^(?:take|make|add|save|write)(?: me)?(?: a| another)? note(?: that| to| saying| of)?\s+(.+)$/) || bareCmd.match(/^(?:note down|note that|write down|remember that)\s+(.+)$/);
    if (noteQ) {
      setNotes((prev) => [{ id: Date.now(), text: noteQ[1], at: new Date().toLocaleTimeString() }, ...prev]);
      say(`Saved note: ${noteQ[1]}`);
      return;
    }
    const tabQ = bareCmd.match(/^(?:go|take me|switch|navigate|open|show)(?: back)?(?: to)?(?: the)? (home|chat|assistant|phone|calls?|pay|media|music|type|tools|settings)(?: tab| page| screen)?$/);
    if (tabQ) {
      const map = { home: 'chat', chat: 'chat', assistant: 'chat', phone: 'phone', call: 'phone', calls: 'phone', pay: 'phone', media: 'media', music: 'media', type: 'media', tools: 'tools', settings: 'settings' };
      setTab(map[tabQ[1]] || 'chat');
      say(`Opening ${tabQ[1]}.`);
      return;
    }
    if (/^(?:go back|back)$/.test(bareCmd)) {
      setTab(prevTabRef.current || 'chat');
      say('Going back.');
      return;
    }
    const openQ = bareCmd.match(/^(?:open|launch|start)\s+(?:the\s+)?(.+?)(?:\s+app)?$/);
    if (openQ) {
      const target = openQ[1].trim();
      const web = {
        youtube: 'https://www.youtube.com', whatsapp: 'https://wa.me/', instagram: 'https://www.instagram.com', facebook: 'https://www.facebook.com',
        spotify: 'https://open.spotify.com', maps: 'https://maps.google.com', 'google maps': 'https://maps.google.com', gmail: 'https://mail.google.com',
        google: 'https://www.google.com', chrome: 'https://www.google.com', 'play store': 'https://play.google.com/store', telegram: 'https://web.telegram.org',
        twitter: 'https://x.com', amazon: 'https://www.amazon.in', flipkart: 'https://www.flipkart.com', netflix: 'https://www.netflix.com'
      };
      if (web[target]) {
        say(`Opening ${target}.`);
        window.open(web[target], '_blank', 'noopener,noreferrer');
      } else {
        say(`I can only open common apps from here. I could not open ${target}.`);
      }
      return;
    }

    // Module 1: Wikipedia / Gemini AI
    setOrbState('Thinking');
    try {
      const ans = lower.startsWith('wikipedia ')
        ? (await fetchWikipedia(cmd.slice(10).trim())) || 'No Wikipedia summary found.'
        : await askGemini(cmd);
      setMessages((m) => [...m, { role: 'assistant', text: ans }]);
      speak(String(ans).replace(/[*#_]/g, ''));
    } catch (e) {
      setOrbState('Idle');
      setMessages((m) => [...m, { role: 'assistant', text: `Error: ${e.message}` }]);
    }
  }, [wakeWord, vibrationOn, ownerName, speak, appVolume, contacts, paymentGuardOn, upiPa, upiApp, upiName, defaultMusicApp, notes, reminders.length, batteryLevel, apiKey, assistantName, addReminder, upiAmount, deviceContacts]);

  handleCommandRef.current = handleCommand;

  // remembers the tab you came from, for the voice command "go back"
  const lastTabRef = useRef('chat');
  const prevTabRef = useRef('chat');
  useEffect(() => {
    if (lastTabRef.current !== tab) {
      prevTabRef.current = lastTabRef.current;
      lastTabRef.current = tab;
    }
  }, [tab]);

  // Native speech recognition (Android SpeechRecognizer via Capacitor plugin; the WebView has no Web Speech API)
  const botSay = (text) => setMessages((m) => [...m, { role: 'assistant', text }]);

  const ensureNativeStt = async (report) => {
    try {
      const av = await SpeechRecognition.available();
      if (!av.available) {
        report('No speech recognition service found. Install or enable the Google app (or another speech service) on this phone.');
        return false;
      }
      const st = await SpeechRecognition.checkPermissions();
      if (st.speechRecognition !== 'granted') {
        const rq = await SpeechRecognition.requestPermissions();
        if (rq.speechRecognition !== 'granted') {
          report('Microphone permission was denied. Allow it in Android settings.');
          return false;
        }
      }
      return true;
    } catch (e) {
      report(`Speech recognition error: ${e.message}`);
      return false;
    }
  };

  // Listen for one utterance. Android gives several possible hearings of the same sentence; pickBest() chooses the most likely one
  // (starts with the wake word, is a known command, names a real contact or app) instead of always taking the first.
  const listenOnce = (onInterim, opts = {}) => new Promise((resolve) => {
    let last = '';
    let lastAlts = [];
    let finalAlts = [];
    let finished = false;
    const handles = [];
    let guard = null;
    const choose = () => {
      const alts = finalAlts.length ? finalAlts : (lastAlts.length ? lastAlts : (last ? [last] : []));
      return pickBest(alts, {
        wakeWord: cfgRef.current.wakeWord,
        needsWake: alwaysOnRef.current && Date.now() > (nativeRef.current.followUpUntil || 0),
        contacts: cfgRef.current.contacts,
        dictate: !!opts.dictate
      });
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(guard);
      handles.forEach((h) => { try { h.remove(); } catch {} });
      resolve(String(choose() || '').trim());
    };
    const onPartial = (d) => {
      const m = Array.isArray(d?.matches) ? d.matches.filter(Boolean) : [];
      if (m.length) {
        lastAlts = m;
        last = m[0];
        if (onInterim) onInterim(last);
      }
    };
    const runOnline = async () => {
      try {
        handles.push(await SpeechRecognition.addListener('partialResults', onPartial));
        handles.push(await SpeechRecognition.addListener('listeningState', (d) => {
          if (d?.status === 'stopped') setTimeout(() => finish(), 700);
        }));
        guard = setTimeout(() => {
          SpeechRecognition.stop().catch(() => {});
          setTimeout(() => finish(), 700);
        }, 15000);
        const res = await SpeechRecognition.start({
          language: cfgRef.current.lang,
          maxResults: 5,
          partialResults: true,
          popup: false
        });
        if (res?.matches?.length) { finalAlts = res.matches; finish(); }
      } catch {
        finish();
      }
    };
    // Offline (on-device) recognition: used when the phone is offline (Auto) or when forced On. If the language pack is missing
    // and there is internet, it quietly falls back to the online recogniser.
    const mode = cfgRef.current.offlineMode || 'auto';
    const wantOffline = Capacitor.isNativePlatform() && (mode === 'on' || (mode === 'auto' && typeof navigator !== 'undefined' && !navigator.onLine));
    if (!wantOffline) { runOnline(); return; }
    (async () => {
      try {
        handles.push(await MeghnaSpeech.addListener('partialResults', onPartial));
        guard = setTimeout(() => { MeghnaSpeech.stop().catch(() => {}); setTimeout(() => finish(), 1500); }, 15000);
        const res = await MeghnaSpeech.start({ language: cfgRef.current.lang, offline: true, maxResults: 5 });
        if (res?.matches?.length) { finalAlts = res.matches; finish(); return; }
        if ((res?.error === 12 || res?.error === 13) && !nativeRef.current.packWarned) {
          nativeRef.current.packWarned = true;
          botSay('The offline language pack for this language is not installed. Open Settings, then Offline speech, and tap Download language pack.');
        }
        if ((res?.error === 12 || res?.error === 13 || res?.error === 2 || res?.error === 3) && navigator.onLine && !finished) { clearTimeout(guard); await runOnline(); return; }
        finish();
      } catch {
        if (!finished && navigator.onLine) { clearTimeout(guard); await runOnline(); } else finish();
      }
    })();
  });

  const checkOffline = async () => {
    if (!Capacitor.isNativePlatform()) { setOfflineMsg('Offline speech works only in the installed Android app.'); return; }
    try {
      const r = await MeghnaSpeech.status({ language: lang });
      setOfflineInfo(r);
      if (!r.available) setOfflineMsg('No speech service found. Install or enable the Google app.');
      else if (r.known && r.languageInstalled) setOfflineMsg(`Offline pack for ${lang} is installed. Offline listening is ready.`);
      else if (r.known) setOfflineMsg(`Offline pack for ${lang} is not installed yet. Tap Download language pack.`);
      else setOfflineMsg('This Android version cannot report installed packs. In the Google app: Settings, Voice, Offline speech recognition, download your language.');
    } catch (e) {
      setOfflineMsg(`Could not check: ${e.message || e}`);
    }
  };
  const downloadOfflinePack = async () => {
    if (!Capacitor.isNativePlatform()) return;
    try {
      const r = await MeghnaSpeech.downloadPack({ language: lang });
      setOfflineMsg(r?.started ? 'Download requested. Keep Wi-Fi on for a minute, then tap Check again.' : 'Voice settings opened. Download your language under Offline speech recognition, then come back.');
    } catch (e) {
      setOfflineMsg(`Could not start download: ${e.message || e}`);
    }
  };

  const stopNative = async () => {
    nativeRef.current.wanted = false;
    try { await SpeechRecognition.stop(); } catch {}
    try { await MeghnaSpeech.stop(); } catch {}
    setInterim('');
    if (!speakingRef.current) setOrbState('Idle');
  };

  const nativeLoop = async () => {
    if (nativeRef.current.running) return;
    nativeRef.current.running = true;
    let empties = 0;
    if (Capacitor.isNativePlatform()) MeghnaAssistant.muteBeeps({ on: true, media: true }).catch(() => {});      // no restart beeps (media too; lifted while the assistant speaks)
    while (nativeRef.current.wanted) {
      setOrbState('Listening');
      const text = await listenOnce((t) => setInterim(t));
      setInterim('');
      if (!text) empties += 1;
      if (text) {
        empties = 0;
        const heard = cleanHeard(text, cfgRef.current.wakeWord);
        const needsWake = alwaysOnRef.current && Date.now() > (nativeRef.current.followUpUntil || 0);
        if (!needsWake || stripWakePrefix(heard, cfgRef.current.wakeWord).triggered) {
          await handleCommandRef.current(heard);
          await sleep(400);
          while (window.speechSynthesis?.speaking || speakingRef.current) await sleep(200);
        }
      }
      if (!alwaysOnRef.current && Date.now() >= (nativeRef.current.followUpUntil || 0)) nativeRef.current.wanted = false;
      // restart quickly so the first words of the next sentence are not lost; slow down only while nothing is heard
      await sleep(empties > 2 ? Math.min(1500, 200 * empties) : 120);
    }
    nativeRef.current.running = false;
    if (Capacitor.isNativePlatform()) MeghnaAssistant.muteBeeps({ on: false }).catch(() => {});
    if (!speakingRef.current) setOrbState('Idle');
  };

  // Header "Wake" switch starts/stops continuous native listening
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    if (alwaysOnWake) {
      (async () => {
        if (await ensureNativeStt(botSay)) {
          nativeRef.current.wanted = true;
          nativeLoop();
        } else {
          setAlwaysOnWake(false);
        }
      })();
    } else if (nativeRef.current.running) {
      stopNative();
    }
    return undefined;
  }, [alwaysOnWake]);

  // ---- Always-on assistant (Android foreground service + system-assistant role) ----
  const refreshAsst = async () => {
    if (!Capacitor.isNativePlatform()) return;
    try { setAsstInfo(await MeghnaAssistant.status()); } catch { /* plugin missing in a browser build */ }
  };

  // The wake service (or the assistant gesture) opened the app: start listening, or run the command that followed the wake word
  const consumeLaunch = async () => {
    if (!Capacitor.isNativePlatform()) return;
    try {
      const r = await MeghnaAssistant.getLaunch();
      if (!r?.wake) return;
      setTab('chat');
      if (voiceScreenRef.current) setVoiceOpen(true);
      if (convoRef.current) nativeRef.current.followUpUntil = Date.now() + CONVO_MS;
      const text = String(r.text || '').trim();
      if (text) {
        await handleCommandRef.current(text);
      } else if (!nativeRef.current.running && (await ensureNativeStt(botSay))) {
        nativeRef.current.wanted = true;          // one command, then it stops (the Wake switch is not on)
        nativeLoop();
      }
    } catch { /* ignore */ }
  };

  const startWakeService = async () => {
    if (!(await ensureNativeStt(botSay))) return false;
    try { await LocalNotifications.requestPermissions(); } catch { /* optional */ }
    try {
      await MeghnaAssistant.startWake({ wake: cfgRef.current.wakeWord, lang: cfgRef.current.lang });
      setAsstMsg(`Listening in the background for "Hey ${cfgRef.current.wakeWord}". A small notification stays on while it listens.`);
      refreshAsst();
      return true;
    } catch (e) {
      setAsstMsg(`Could not start: ${e.message || e}`);
      return false;
    }
  };
  const toggleWakeService = async (on) => {
    if (on) {
      const ok = await startWakeService();
      setWakeSvc(ok);
    } else {
      setWakeSvc(false);
      try { await MeghnaAssistant.stopWake(); } catch { /* ignore */ }
      setAsstMsg('Background listening stopped.');
      refreshAsst();
    }
  };
  useEffect(() => { localStorage.setItem('m_wakesvc', wakeSvc ? '1' : '0'); }, [wakeSvc]);

  // keep the service in step with the name / language, and restart it after the app is reopened
  useEffect(() => {
    if (!Capacitor.isNativePlatform() || !wakeSvc) return;
    const t = setTimeout(() => { MeghnaAssistant.startWake({ wake: wakeWord, lang }).then(refreshAsst).catch(() => {}); }, 600);
    return () => clearTimeout(t);
  }, [wakeSvc, wakeWord, lang]);

  // tell the service when the app is on screen (it frees the microphone), and pick up wake-ups
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    let handle = null;
    const onVis = () => {
      MeghnaAssistant.setForeground({ visible: !document.hidden }).catch(() => {});
      if (!document.hidden) { consumeLaunch(); refreshAsst(); }
    };
    document.addEventListener('visibilitychange', onVis);
    onVis();
    MeghnaAssistant.addListener('wake', () => consumeLaunch()).then((h) => { handle = h; }).catch(() => {});
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      try { handle?.remove(); } catch { /* ignore */ }
    };
  }, []);

  useEffect(() => () => {
    nativeRef.current.wanted = false;
    if (Capacitor.isNativePlatform()) SpeechRecognition.stop().catch(() => {});
  }, []);

  // Module 2: Live Web Speech Recognition
  const toggleMic = async () => {
    if (Capacitor.isNativePlatform()) {
      if (nativeRef.current.running) {
        setAlwaysOnWake(false);
        await stopNative();
        return;
      }
      if (!(await ensureNativeStt(botSay))) return;
      nativeRef.current.wanted = true;
      nativeLoop();
      return;
    }
    const SpeechRec = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRec) {
      setMessages((m) => [...m, { role: 'assistant', text: 'SpeechRecognition API is not supported in this browser/WebView.' }]);
      return;
    }
    if (orbState === 'Listening' && recRef.current) {
      try { recRef.current.stop(); } catch {}
      setOrbState('Idle');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = lang;
    rec.continuous = alwaysOnWake;
    rec.interimResults = true;
    rec.maxAlternatives = 5;

    rec.onstart = () => {
      setOrbState('Listening');
      setInterim('');
    };
    rec.onresult = (ev) => {
      const res = ev.results[ev.results.length - 1];
      const alts = Array.from({ length: res.length }, (_, k) => res[k]?.transcript || '');
      const heard = res.isFinal
        ? pickBest(alts, { wakeWord: cfgRef.current.wakeWord, needsWake: alwaysOnRef.current && Date.now() > (nativeRef.current.followUpUntil || 0), contacts: cfgRef.current.contacts })
        : alts[0];
      const txt = cleanHeard(heard || '', wakeWord);
      setInterim(txt);
      if (res.isFinal) {
        setInterim('');
        if (!alwaysOnRef.current || Date.now() <= (nativeRef.current.followUpUntil || 0) || stripWakePrefix(txt, cfgRef.current.wakeWord).triggered) handleCommandRef.current(txt);
      }
    };
    rec.onerror = () => {
      if (!alwaysOnRef.current) setOrbState('Idle');
    };
    rec.onend = () => {
      if ((alwaysOnRef.current || Date.now() < (nativeRef.current.followUpUntil || 0)) && !speakingRef.current) {
        try { rec.start(); } catch {}
      } else if (!speakingRef.current) {
        setOrbState('Idle');
      }
    };
    recRef.current = rec;
    rec.start();
  };

  // Siri-style voice screen: open it and start listening / close it and stop
  const openVoice = async () => {
    setVoiceOpen(true);
    setTab('chat');
    nativeRef.current.followUpUntil = Date.now() + CONVO_MS;
    if (Capacitor.isNativePlatform()) {
      if (!nativeRef.current.running && (await ensureNativeStt(botSay))) {
        nativeRef.current.wanted = true;
        nativeLoop();
      }
    } else if (orbStateRef.current !== 'Listening') {
      toggleMic();
    }
  };
  const closeVoice = () => {
    voiceClosedAt.current = Date.now();
    setVoiceOpen(false);
    nativeRef.current.followUpUntil = 0;
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch { /* ignore */ }
    speakingRef.current = false;
    if (!alwaysOnRef.current) {
      if (Capacitor.isNativePlatform()) stopNative();
      else if (recRef.current) { try { recRef.current.stop(); } catch { /* ignore */ } }
    }
  };
  closeVoiceRef.current = closeVoice;

  useEffect(() => {
    try {
      localStorage.setItem('m_vscreen', voiceScreenOn ? 'on' : 'off');
      localStorage.setItem('m_convo', convoOn ? 'on' : 'off');
    } catch { /* ignore */ }
  }, [voiceScreenOn, convoOn]);

  // Close the voice screen once the conversation has been quiet for a while
  useEffect(() => {
    if (!voiceOpen) return undefined;
    const id = setInterval(() => {
      if (speakingRef.current || orbStateRef.current === 'Thinking' || orbStateRef.current === 'Speaking') return;
      if (Date.now() > (nativeRef.current.followUpUntil || 0) + 1500) closeVoiceRef.current();
    }, 1000);
    return () => clearInterval(id);
  }, [voiceOpen]);

  // Module 9: Voice Typing Pad Dictation
  const appendDictation = (raw) => {
    let chunk = raw.trim();
    if (!chunk) return;
    if (!exactMode) chunk = formatDictation(chunk);
    setTypingPad((prev) => {
      const joiner = !prev || prev.endsWith('\n') || chunk.startsWith('\n') ? '' : ' ';
      lastAddedRef.current = joiner + chunk;
      return prev + joiner + chunk;
    });
  };

  const dictateToPad = async () => {
    if (Capacitor.isNativePlatform()) {
      if (nativeRef.current.running) {
        setAlwaysOnWake(false);
        await stopNative();
        await sleep(500);
      }
      if (!(await ensureNativeStt(setPadStatus))) return;
      setPadStatus('Listening...');
      const text = await listenOnce((t) => setPadStatus(`Listening... ${t}`), { dictate: true });
      setPadStatus(text ? '' : 'Did not catch that. Tap Dictate and try again.');
      appendDictation(text);
      return;
    }
    const SpeechRec = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRec) {
      setPadStatus('Speech recognition is not available in this browser.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = lang;
    rec.interimResults = false;
    rec.onstart = () => setPadStatus('Listening...');
    rec.onend = () => setPadStatus((t) => (t === 'Listening...' ? '' : t));
    rec.onerror = (e) => setPadStatus(`Dictation error: ${e.error || 'unknown'}`);
    rec.onresult = (ev) => appendDictation(ev.results[0][0].transcript);
    rec.start();
  };

  const deleteLastDictation = () => {
    setTypingPad((t) => {
      const last = lastAddedRef.current;
      if (last && t.endsWith(last)) {
        lastAddedRef.current = '';
        return t.slice(0, -last.length);
      }
      return t.trim().split(/\s+/).slice(0, -1).join(' ');
    });
  };

  // Module 11: Safe Math & Unit Conversion
  const evalCalc = () => {
    if (!/^[0-9+\-*/().\s%]+$/.test(expr)) {
      setCalcOut('Invalid');
      return;
    }
    try {
      const parsed = expr.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
      // eslint-disable-next-line no-new-func
      const v = Function(`"use strict"; return (${parsed})`)();
      setCalcOut(String(v));
    } catch {
      setCalcOut('Error');
    }
  };

  const convertUnit = () => {
    const n = parseFloat(unitVal);
    if (Number.isNaN(n)) return '0';
    if (unitType === 'km_mi') return `${(n * 0.621371).toFixed(3)} mi`;
    if (unitType === 'kg_lb') return `${(n * 2.20462).toFixed(3)} lb`;
    if (unitType === 'c_f') return `${((n * 9) / 5 + 32).toFixed(2)} °F`;
    return String(n);
  };

  // Module 14: Export / Import (clipboard + paste box, because blob downloads don't work in Android WebView)
  const exportJson = async () => {
    const json = JSON.stringify({ assistantName, ownerName, wakeWord, iconId, threeMode, themeName, lang, speechRate, speechPitch, contacts, notes, reminders, sysFlags }, null, 2);
    setBackupText(json);
    let copied = false;
    try { await navigator.clipboard.writeText(json); copied = true; } catch {}
    if (!Capacitor.isNativePlatform()) {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'meghna-15-modules-backup.json';
      a.click();
      URL.revokeObjectURL(url);
    }
    setBackupStatus(copied ? 'Backup copied to clipboard and shown in the box. Paste it somewhere safe.' : 'Backup shown in the box. Select all and copy it to keep it.');
  };

  const applyBackup = (text) => {
    try {
      const d = JSON.parse(text);
      if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('not a backup');
      if (typeof d.assistantName === 'string' && d.assistantName) setAssistantName(d.assistantName);
      if (typeof d.ownerName === 'string' && d.ownerName) setOwnerName(d.ownerName);
      if (typeof d.wakeWord === 'string' && d.wakeWord) setWakeWord(d.wakeWord);
      if (ICONS.some((i) => i.id === d.iconId)) setIconId(d.iconId);
      if (THREE_MODES.some((m) => m.id === d.threeMode)) setThreeMode(d.threeMode);
      if (UI_THEMES[d.themeName]) setThemeName(d.themeName);
      if (['en-IN', 'te-IN', 'hi-IN'].includes(d.lang)) setLang(d.lang);
      if (typeof d.speechRate === 'number' && d.speechRate >= 0.7 && d.speechRate <= 1.4) setSpeechRate(d.speechRate);
      if (typeof d.speechPitch === 'number' && d.speechPitch >= 0.7 && d.speechPitch <= 1.4) setSpeechPitch(d.speechPitch);
      if (Array.isArray(d.contacts)) setContacts(d.contacts);
      if (Array.isArray(d.notes)) setNotes(d.notes);
      if (Array.isArray(d.reminders)) setReminders(d.reminders);
      if (d.sysFlags && typeof d.sysFlags === 'object') {
        setSysFlags((prev) => {
          const next = { ...prev };
          Object.keys(prev).forEach((k) => { if (typeof d.sysFlags[k] === 'boolean') next[k] = d.sysFlags[k]; });
          return next;
        });
      }
      setBackupStatus('Backup imported.');
    } catch {
      setBackupStatus('Import failed: that is not a valid backup.');
    }
  };

  const importJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => applyBackup(String(reader.result));
    reader.readAsText(file);
    e.target.value = '';
  };

  const screenModeLabel = { off: 'Off', silence: 'Silence unknown callers', reject: 'Reject unknown callers' }[screenMode] || 'Off';
  const activeIcon = ICONS.find((i) => i.id === iconId) || ICONS[0];
  const bgGradient = UI_THEMES[themeName] || UI_THEMES.Violet;
  const filteredModules = ALL_15_MODULES.map((m) => ({
    ...m,
    items: m.items.filter((it) => it.toLowerCase().includes(dirSearch.toLowerCase()) || m.name.toLowerCase().includes(dirSearch.toLowerCase()))
  })).filter((m) => m.items.length > 0);

  // Module 3 & 15: PIN Lock Screen Gate
  if (pinLocked) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6">
        <Lock className="w-8 h-8 text-indigo-400 mb-3" />
        <div className="text-base font-semibold mb-1">{assistantName} Locked</div>
        <div className="text-xs text-zinc-400 mb-4">Enter your PIN</div>
        <input
          type="password"
          maxLength={6}
          value={pinEntry}
          onChange={(e) => {
            setPinEntry(e.target.value);
            if (e.target.value === savedPin) {
              setPinLocked(false);
              setPinEntry('');
            }
          }}
          placeholder="PIN"
          className="w-40 text-center tracking-widest text-lg bg-zinc-900 border border-white/15 rounded-xl py-2 outline-none"
        />
      </div>
    );
  }

  return (
    <div className={`relative h-dvh w-full bg-gradient-to-b ${bgGradient} text-white flex flex-col overflow-hidden`}>
      {/* Real Three.js WebGL 3D Background */}
      <ThreeBackground mode={threeMode} active={orbState !== 'Idle'} state={orbState} />

      {/* Siri / Alexa style full-screen voice screen */}
      {voiceOpen && (
        <div className="voice-screen fixed inset-0 z-50 flex flex-col items-center justify-between px-6 py-8 text-center" role="dialog" aria-label="Voice assistant">
          <div className="w-full flex items-center justify-between">
            <div className="text-xs text-zinc-300">{assistantName}</div>
            <button onClick={closeVoice} className="p-2 rounded-full bg-white/10" aria-label="Close voice screen">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-6 w-full">
            <div className={`vo-orb vo-${orbState.toLowerCase()}`} aria-hidden="true">
              <span /><span /><span />
            </div>
            <div className="text-sm tracking-wide text-zinc-300">
              {orbState === 'Listening' ? 'Listening…' : orbState === 'Thinking' ? 'Thinking…' : orbState === 'Speaking' ? 'Speaking…' : 'Tap the mic to talk'}
            </div>
            <div className="min-h-[3.5rem] max-w-sm text-xl font-medium text-white">
              {interim || [...messages].reverse().find((m) => m.role === 'user')?.text || ''}
            </div>
            <div className="max-h-40 overflow-y-auto no-scrollbar max-w-sm text-sm text-zinc-300 leading-relaxed">
              {[...messages].reverse().find((m) => m.role === 'assistant')?.text || ''}
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <button
              onClick={toggleMic}
              className={`p-4 rounded-full ${orbState === 'Listening' ? 'bg-rose-600 mic-ripple' : 'bg-indigo-600'}`}
              aria-label="Mic"
            >
              {orbState === 'Listening' ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>
            <div className="text-[11px] text-zinc-400">
              {convoOn ? 'Keep talking, no need to say the name again. Say "thanks" or "bye" to close.' : 'Say a command. It closes after the answer.'}
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="relative z-10 shrink-0 flex items-center justify-between px-4 py-2.5 bg-black/65 backdrop-blur border-b border-white/10">
        <div className="flex items-center gap-2">
          <img src={activeIcon.src} alt="Icon" className="w-7 h-7 rounded-lg" />
          <div>
            <div className="text-xs font-semibold title-shimmer">{assistantName} AI</div>
            <div className="text-[10px] text-zinc-400">
              {onlineStatus ? 'Online' : 'Offline'} • {orbState} • {commandCount} cmds
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={openVoice}
            className="p-1.5 rounded-lg bg-indigo-600/70"
            aria-label="Voice screen"
          >
            <Mic className="w-4 h-4" />
          </button>
          <button
            onClick={() => setAlwaysOnWake((v) => !v)}
            className={`px-2 py-1 rounded-lg text-[11px] border ${alwaysOnWake ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300' : 'border-white/10 bg-white/5 text-zinc-300'}`}
          >
            Wake: {alwaysOnWake ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setSilentListening((s) => !s)}
            className="p-1.5 rounded-lg bg-white/10"
            aria-label="Mute TTS"
          >
            {silentListening ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main key={tab} className="tab-in relative z-10 flex-1 min-h-0 overflow-y-auto p-3.5 max-w-2xl w-full mx-auto flex flex-col">
        {incoming && (
          <div className="mb-2.5 shrink-0 bg-emerald-950/90 border border-emerald-400/50 rounded-2xl p-3 flex items-center justify-between gap-2">
            <div className="text-xs">
              <div className="font-semibold text-emerald-300">Incoming call</div>
              <div>{incoming.name || incoming.number || 'Unknown number'}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={answerCall} className="px-3 py-1.5 rounded-lg bg-emerald-600 font-semibold text-xs">Answer</button>
              <button onClick={endOrRejectCall} className="px-3 py-1.5 rounded-lg bg-rose-600 font-semibold text-xs">Reject</button>
            </div>
          </div>
        )}

        {/* TAB 1: AI ASSISTANT & VOICE (Modules 1, 2, 13) */}
        {tab === 'chat' && (
          <div className="flex-1 min-h-0 flex flex-col gap-2.5">
            {contactMatches.length > 0 && (
              <div className="bg-zinc-900/95 border border-indigo-400/40 rounded-2xl p-3 space-y-1.5">
                <div className="text-xs font-semibold text-indigo-300">Multiple contacts matched — tap to call:</div>
                {contactMatches.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => dialContact(c)}
                    className="w-full flex items-center justify-between bg-white/10 rounded-xl px-3 py-2 text-xs"
                  >
                    <span><strong>{c.name}</strong> ({c.phone})</span>
                    <Phone className="w-4 h-4 text-emerald-400" />
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`msg-in max-w-[85%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'ml-auto bg-indigo-600 text-white'
                      : 'mr-auto bg-zinc-900/85 border border-white/10 text-zinc-100'
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {interim && <div className="text-xs text-sky-300">Transcript: {interim}</div>}
              <div ref={chatEndRef} />
            </div>

            {!compactUI && (
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-1">
                {[`Hey ${wakeWord}`, `Ok ${wakeWord}`, `${wakeWord} call Vinod`, `${wakeWord} daily briefing`, `${wakeWord} coin toss`].map((chip, i) => (
                  <button
                    key={i}
                    onClick={() => handleCommand(chip)}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] text-zinc-200"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!input.trim()) return;
                handleCommand(input);
                setInput('');
              }}
              className="flex items-center gap-2 bg-zinc-900/90 border border-white/15 rounded-full px-3 py-1.5"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Say or type "${wakeWord} ..."`}
                className="flex-1 bg-transparent text-sm outline-none px-1"
              />
              <button
                type="button"
                onClick={toggleMic}
                className={`p-2 rounded-full ${orbState === 'Listening' ? 'bg-rose-600 mic-ripple' : 'bg-white/10'}`}
                aria-label="Mic"
              >
                {orbState === 'Listening' ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-sky-300" />}
              </button>
              <button type="submit" className="p-2 rounded-full bg-indigo-600" aria-label="Send">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: PHONE CONTROLS, CALLING, WHATSAPP & UPI PAYMENTS (Modules 3, 4, 5, 6) */}
        {tab === 'phone' && (
          <div className="space-y-3 text-xs">
            {/* Module 3: Hardware & Quick Controls */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2.5">
              <div className="font-semibold text-sm">Module 3: Phone & Hardware Controls</div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => toggleRealFlashlight()}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 ${torchOn ? 'border-amber-400 bg-amber-500/25' : 'border-white/10 bg-black/40'}`}
                >
                  <Flashlight className="w-4 h-4 text-amber-300" />
                  <span>Torch: {torchOn ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  onClick={toggleCameraPreview}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 ${cameraStream ? 'border-sky-400 bg-sky-500/25' : 'border-white/10 bg-black/40'}`}
                >
                  <Camera className="w-4 h-4 text-sky-300" />
                  <span>{cameraStream ? 'Close Cam' : 'Open Cam'}</span>
                </button>
                <button
                  onClick={() => setPinLocked(true)}
                  className="p-2.5 rounded-xl border border-white/10 bg-black/40 flex flex-col items-center gap-1"
                >
                  <Lock className="w-4 h-4 text-violet-300" />
                  <span>PIN Lock</span>
                </button>
                <button
                  onClick={() => setWifiOn((v) => !v)}
                  className={`p-2 rounded-xl border flex items-center justify-center gap-1.5 ${wifiOn ? 'border-sky-400/50 bg-sky-500/15' : 'border-white/10 bg-black/40'}`}
                >
                  <Wifi className="w-3.5 h-3.5" /> Wi-Fi
                </button>
                <button
                  onClick={() => setBtOn((v) => !v)}
                  className={`p-2 rounded-xl border flex items-center justify-center gap-1.5 ${btOn ? 'border-indigo-400/50 bg-indigo-500/15' : 'border-white/10 bg-black/40'}`}
                >
                  <Bluetooth className="w-3.5 h-3.5" /> Bluetooth
                </button>
                <div className="p-2 rounded-xl border border-white/10 bg-black/40 flex items-center justify-center">
                  Vol: {appVolume}%
                </div>
              </div>
              {torchStatus && <div className="text-[11px] text-amber-300">{torchStatus}</div>}
              {cameraStream && (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-40 object-cover rounded-xl border border-white/15" />
              )}
            </div>

            {/* Module 4 & 5: Contacts, Calling & WhatsApp */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2.5">
              <div className="font-semibold text-sm">Modules 4 & 5: Contacts, Calling & WhatsApp</div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newName.trim() || !newPhone.trim()) return;
                  setContacts((c) => [...c, { id: String(Date.now()), name: newName.trim(), phone: newPhone.trim() }]);
                  setNewName('');
                  setNewPhone('');
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Name (e.g. Vinod)"
                  className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
                />
                <input
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+91..."
                  className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
                />
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-indigo-600 font-medium">Add</button>
              </form>
              <input
                value={waText}
                onChange={(e) => setWaText(e.target.value)}
                placeholder="WhatsApp message text..."
                className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
              />
              <div className="space-y-1.5">
                {contacts.map((c) => (
                  <div key={c.id} className="flex items-center justify-between bg-black/45 border border-white/10 rounded-xl p-2.5">
                    <div>
                      <div className="font-semibold text-white">{c.name}</div>
                      <div className="text-[11px] text-zinc-400">{c.phone}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => dialContact(c)} className="p-2 rounded-lg bg-emerald-600"><Phone className="w-3.5 h-3.5" /></button>
                      <button onClick={() => openWhatsApp(c.phone, waText)} className="px-2.5 py-2 rounded-lg bg-green-700 font-semibold">WA</button>
                      <button
                        onClick={() => {
                          setMissedCalls((prev) => [{ id: String(Date.now()), name: c.name, phone: c.phone, at: new Date().toLocaleTimeString() }, ...prev]);
                        }}
                        className="px-2 py-2 rounded-lg bg-white/10 text-[10px]"
                        title="Log Missed Call"
                      >
                        Log Miss
                      </button>
                      <button onClick={() => setContacts((prev) => prev.filter((x) => x.id !== c.id))} className="p-2 rounded-lg bg-white/10 text-rose-400">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-white/10">
                <span>Call screening: {screenModeLabel}</span>
                <button onClick={() => setTab('settings')} className="px-2.5 py-1 rounded bg-white/10">Configure</button>
              </div>
              {missedCalls.length > 0 && (
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-zinc-400">
                    <span>Missed Calls ({missedCalls.length})</span>
                    <button onClick={clearMissed} className="text-rose-400">Clear</button>
                  </div>
                  {missedCalls.map((mc) => (
                    <div key={mc.id} className="flex justify-between bg-black/40 px-2.5 py-1.5 rounded-lg">
                      <span>{mc.name} ({mc.at})</span>
                      <a href={`sms:${mc.phone}?body=${encodeURIComponent(busyMsg)}`} className="text-sky-300">Send Busy SMS</a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Module 6: UPI Payment Intent & Security Guard */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm flex items-center gap-1.5"><CreditCard className="w-4 h-4 text-purple-400" /> Module 6: UPI Payments</span>
                <button
                  onClick={() => setPaymentGuardOn((g) => !g)}
                  className={`px-2 py-0.5 rounded text-[11px] flex items-center gap-1 ${paymentGuardOn ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-zinc-400'}`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Guard {paymentGuardOn ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={upiApp} onChange={(e) => setUpiApp(e.target.value)} className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5">
                  <option>PhonePe</option>
                  <option>Google Pay</option>
                  <option>Paytm</option>
                  <option>BHIM</option>
                </select>
                <input
                  value={upiAmount}
                  onChange={(e) => setUpiAmount(e.target.value)}
                  placeholder="Amount (INR)"
                  className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={upiPa}
                  onChange={(e) => setUpiPa(e.target.value)}
                  placeholder="UPI ID (e.g. name@upi)"
                  className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
                />
                <input
                  value={upiName}
                  onChange={(e) => setUpiName(e.target.value)}
                  placeholder="Recipient Name"
                  className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
                />
              </div>
              <button
                onClick={() => {
                  if (!upiPa || !upiAmount) return;
                  if (paymentGuardOn) {
                    setPendingPayment({ app: upiApp, pa: upiPa, name: upiName, amount: upiAmount });
                  } else {
                    launchUpiIntent(upiApp, upiPa, upiName, upiAmount);
                  }
                }}
                className="w-full py-2 rounded-lg bg-purple-600 font-semibold"
              >
                Initiate {upiApp} UPI Intent
              </button>
              {pendingPayment && (
                <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 space-y-2">
                  <div>Confirm paying <strong>₹{pendingPayment.amount}</strong> to <strong>{pendingPayment.pa}</strong> via {pendingPayment.app}?</div>
                  <div className="flex gap-2">
                    <button onClick={() => launchUpiIntent(pendingPayment.app, pendingPayment.pa, pendingPayment.name, pendingPayment.amount)} className="px-3 py-1 rounded bg-emerald-600 font-semibold">
                      Confirm & Launch UPI
                    </button>
                    <button onClick={() => setPendingPayment(null)} className="px-3 py-1 rounded bg-white/10">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: MUSIC, REELS & VOICE TYPING (Modules 7, 8, 9) */}
        {tab === 'media' && (
          <div className="space-y-3 text-xs">
            {/* Module 7: Music Control */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm flex items-center gap-1.5"><Music className="w-4 h-4 text-rose-400" /> Module 7: Music Launch & Control</span>
                <select value={defaultMusicApp} onChange={(e) => setDefaultMusicApp(e.target.value)} className="bg-black/50 border border-white/10 rounded px-2 py-1">
                  {['Spotify', 'YouTube Music', 'JioSaavn', 'Gaana', 'Wynk', 'Amazon Music'].map((app) => (
                    <option key={app}>{app}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  value={mediaQuery}
                  onChange={(e) => setMediaQuery(e.target.value)}
                  placeholder="Song, artist, or playlist..."
                  className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
                />
                <button onClick={() => openMediaSearch(defaultMusicApp, mediaQuery)} className="px-3 py-1.5 rounded-lg bg-rose-600 font-semibold">
                  Open
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setMediaPlaying((p) => !p)} className="px-3 py-1.5 rounded-lg bg-white/10 flex items-center gap-1">
                  {mediaPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {mediaPlaying ? 'Pause' : 'Play'}
                </button>
                <button onClick={() => setMediaMuted((m) => !m)} className="px-3 py-1.5 rounded-lg bg-white/10">
                  {mediaMuted ? 'Unmute' : 'Mute'}
                </button>
              </div>
            </div>

            {/* Module 8: Reels & Video Platforms */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm flex items-center gap-1.5"><Film className="w-4 h-4 text-sky-400" /> Module 8: Reels & Short Videos</span>
                <select value={reelsPlatform} onChange={(e) => setReelsPlatform(e.target.value)} className="bg-black/50 border border-white/10 rounded px-2 py-1">
                  {['YouTube Shorts', 'Instagram Reels', 'Facebook Reels'].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setReelStep((s) => Math.max(1, s - 1))} className="px-2.5 py-1.5 rounded-lg bg-white/10 flex items-center gap-1">
                  <SkipBack className="w-3.5 h-3.5" /> Previous
                </button>
                <button onClick={() => setReelStep((s) => s + 1)} className="px-2.5 py-1.5 rounded-lg bg-sky-600 flex items-center gap-1 font-semibold">
                  <SkipForward className="w-3.5 h-3.5" /> Next (#{reelStep})
                </button>
                <button onClick={() => openMediaSearch(reelsPlatform, mediaQuery)} className="px-2.5 py-1.5 rounded-lg bg-white/10">
                  Launch {reelsPlatform}
                </button>
              </div>
              <label className="flex items-center gap-2 text-zinc-300">
                <input type="checkbox" checked={stayQuietVideo} onChange={(e) => setStayQuietVideo(e.target.checked)} />
                Stay quiet while videos play
              </label>
            </div>

            {/* Module 9: Voice Typing Pad */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">Module 9: Voice Typing Pad</span>
                <label className="flex items-center gap-1.5 text-[11px] text-zinc-300">
                  <input type="checkbox" checked={exactMode} onChange={(e) => setExactMode(e.target.checked)} />
                  Exact-word mode
                </label>
              </div>
              <textarea
                rows={4}
                value={typingPad}
                onChange={(e) => setTypingPad(e.target.value)}
                placeholder="Tap Dictate to speak with automatic punctuation..."
                className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-sm outline-none"
              />
              {padStatus && <div className="text-[11px] text-amber-300">{padStatus}</div>}
              <div className="flex flex-wrap gap-1.5">
                <button onClick={dictateToPad} className="px-3 py-1.5 rounded-lg bg-indigo-600 font-semibold flex items-center gap-1">
                  <Mic className="w-3.5 h-3.5" /> Dictate
                </button>
                <button onClick={() => setTypingPad((t) => `${t}\n`)} className="px-2.5 py-1.5 rounded-lg bg-white/10">New Line</button>
                <button onClick={deleteLastDictation} className="px-2.5 py-1.5 rounded-lg bg-white/10">
                  Delete Last
                </button>
                <button onClick={() => setTypingPad('')} className="px-2.5 py-1.5 rounded-lg bg-white/10 text-rose-400">Clear</button>
                <button onClick={() => openWhatsApp('', typingPad)} className="px-2.5 py-1.5 rounded-lg bg-green-700 font-semibold">
                  Send to WhatsApp
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: NOTES, REMINDERS & PRODUCTIVITY (Modules 10, 11) */}
        {tab === 'tools' && (
          <div className="space-y-3 text-xs">
            {/* Module 10: Notes */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm flex items-center gap-1.5"><FileText className="w-4 h-4 text-amber-400" /> Module 10: Notes ({notes.length})</span>
                <div className="flex gap-2">
                  <button onClick={() => speak(notes.map((n) => n.text).join('. ') || 'No notes')} className="text-sky-300">Read All</button>
                  <button onClick={() => setNotes([])} className="text-rose-400">Delete All</button>
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteInput.trim()) return;
                  setNotes((n) => [{ id: Date.now(), text: noteInput.trim(), at: new Date().toLocaleTimeString() }, ...n]);
                  setNoteInput('');
                }}
                className="flex gap-2"
              >
                <input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Write a note..."
                  className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
                />
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-indigo-600 font-semibold">Save</button>
              </form>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {notes.map((n) => (
                  <div key={n.id} className="flex items-center justify-between bg-black/45 rounded-lg px-2.5 py-2">
                    <span className="flex-1 pr-2">{n.text}</span>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => navigator.clipboard?.writeText(n.text)} title="Copy"><Copy className="w-3.5 h-3.5 text-zinc-300" /></button>
                      <button onClick={() => navigator.share?.({ text: n.text })} title="Share"><Share2 className="w-3.5 h-3.5 text-sky-300" /></button>
                      <button onClick={() => setNotes((p) => p.filter((x) => x.id !== n.id))} title="Delete"><Trash2 className="w-3.5 h-3.5 text-rose-400" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Module 11: Reminders */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm flex items-center gap-1.5"><Bell className="w-4 h-4 text-sky-400" /> Module 11: Reminders</span>
                <div className="flex items-center gap-2">
                  {alertsStatus && <span className="text-[10px] text-zinc-400">{alertsStatus}</span>}
                  {(Capacitor.isNativePlatform() || (typeof Notification !== 'undefined' && Notification.permission !== 'granted')) && (
                    <button onClick={enableAlerts} className="px-2 py-0.5 rounded bg-white/10 text-sky-300">Allow Alerts</button>
                  )}
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!remText.trim()) return;
                  addReminder(remText.trim(), remTime, remRecurring);
                  setRemText('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  value={remText}
                  onChange={(e) => setRemText(e.target.value)}
                  placeholder="Reminder..."
                  className="flex-1 min-w-[120px] bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
                />
                <input type="time" value={remTime} onChange={(e) => setRemTime(e.target.value)} className="bg-black/50 border border-white/10 rounded-lg px-2 py-1.5" />
                <label className="flex items-center gap-1 text-zinc-300">
                  <input type="checkbox" checked={remRecurring} onChange={(e) => setRemRecurring(e.target.checked)} /> Daily
                </label>
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-indigo-600 font-semibold">Add</button>
              </form>
              <div className="space-y-1.5">
                {reminders.map((r) => (
                  <div key={r.id} className="flex items-center justify-between bg-black/45 rounded-lg px-2.5 py-1.5">
                    <span><strong>{r.time}</strong> {r.recurring ? '(Daily)' : ''} — {r.text}</span>
                    <button onClick={() => setReminders((p) => p.filter((x) => x.id !== r.id))} className="text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>

            {/* Timer, Calculator, Unit Converter, Coin/Dice & Battery */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
                <div className="font-semibold flex items-center gap-1.5"><Clock className="w-4 h-4 text-emerald-400" /> Countdown Timer</div>
                <div className="text-2xl font-mono">{String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:{String(secondsLeft % 60).padStart(2, '0')}</div>
                <div className="flex gap-1.5">
                  <button onClick={() => setSecondsLeft((s) => s + 60)} className="px-2.5 py-1 rounded bg-white/10">+1m</button>
                  <button onClick={() => setTimerRunning((r) => !r)} className="px-2.5 py-1 rounded bg-emerald-600 font-semibold">{timerRunning ? 'Pause' : 'Start'}</button>
                  <button onClick={() => { setTimerRunning(false); setSecondsLeft(0); }} className="px-2.5 py-1 rounded bg-white/10">Reset</button>
                </div>
              </div>

              <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
                <div className="font-semibold flex items-center gap-1.5"><Calculator className="w-4 h-4 text-violet-400" /> Math & Percentage</div>
                <div className="flex gap-1.5">
                  <input value={expr} onChange={(e) => setExpr(e.target.value)} placeholder="e.g. 4500 * 18%" className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none" />
                  <button onClick={evalCalc} className="px-3 py-1.5 rounded-lg bg-indigo-600 font-semibold">=</button>
                </div>
                {calcOut && <div className="font-mono text-emerald-300 text-sm">= {calcOut}</div>}
              </div>

              <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
                <div className="font-semibold">Unit Converter</div>
                <div className="flex gap-1.5">
                  <input value={unitVal} onChange={(e) => setUnitVal(e.target.value)} className="w-20 bg-black/50 border border-white/10 rounded-lg px-2 py-1 outline-none" />
                  <select value={unitType} onChange={(e) => setUnitType(e.target.value)} className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2 py-1">
                    <option value="km_mi">km → miles</option>
                    <option value="kg_lb">kg → lb</option>
                    <option value="c_f">°C → °F</option>
                  </select>
                </div>
                <div className="font-mono text-sky-300">{convertUnit()}</div>
              </div>

              <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
                <div className="font-semibold flex items-center justify-between">
                  <span>Utilities</span>
                  {batteryLevel !== null && <span className="flex items-center gap-1 text-emerald-300"><Battery className="w-3.5 h-3.5" />{batteryLevel}%</span>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => setFunResult(Math.random() < 0.5 ? 'Heads' : 'Tails')} className="px-2.5 py-1 rounded bg-white/10 flex items-center gap-1"><Coins className="w-3.5 h-3.5" /> Coin</button>
                  <button onClick={() => setFunResult(`Dice: ${Math.floor(Math.random() * 6) + 1}`)} className="px-2.5 py-1 rounded bg-white/10 flex items-center gap-1"><Dices className="w-3.5 h-3.5" /> Dice</button>
                  <button onClick={() => setFunResult(`Random: ${Math.floor(Math.random() * 100) + 1}`)} className="px-2.5 py-1 rounded bg-white/10">1-100</button>
                </div>
                {funResult && <div className="text-amber-300 font-semibold">{funResult}</div>}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS, 3 ICONS, 3D BACKGROUND, AUDIO, ANDROID & DIRECTORY (Modules 12, 13, 14, 15) */}
        {tab === 'settings' && (
          <div className="space-y-3 text-xs">
            {/* 3 App Icons */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-sm flex items-center gap-1.5"><Box className="w-4 h-4 text-sky-400" /> 3 App Icons</div>
              <div className="grid grid-cols-3 gap-2">
                {ICONS.map((ic) => (
                  <button
                    key={ic.id}
                    onClick={() => setIconId(ic.id)}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1 ${iconId === ic.id ? 'border-indigo-400 bg-indigo-600/25' : 'border-white/10 bg-black/40'}`}
                  >
                    <img src={ic.src} alt={ic.label} className="w-11 h-11 rounded-lg" />
                    <span>{ic.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Real Three.js 3D Background + 5 Themes */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-sm">Module 13: 3D WebGL Background & 5 Themes</div>
              <div className="flex flex-wrap gap-1.5">
                {THREE_MODES.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setThreeMode(m.id)}
                    className={`px-2.5 py-1 rounded-lg border ${threeMode === m.id ? 'border-sky-400 bg-sky-600/25' : 'border-white/10 bg-black/40'}`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.keys(UI_THEMES).map((t) => (
                  <button
                    key={t}
                    onClick={() => setThemeName(t)}
                    className={`px-2.5 py-1 rounded-lg border ${themeName === t ? 'border-violet-400 bg-violet-600/30' : 'border-white/10 bg-black/40'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-zinc-300 pt-1">
                <input type="checkbox" checked={compactUI} onChange={(e) => setCompactUI(e.target.checked)} />
                Compact chat interface
              </label>
              <label className="flex items-center gap-2 text-zinc-300">
                <input type="checkbox" checked={voiceScreenOn} onChange={(e) => setVoiceScreenOn(e.target.checked)} />
                Siri-style full-screen voice screen on "Hey {wakeWord}"
              </label>
              <label className="flex items-center gap-2 text-zinc-300">
                <input type="checkbox" checked={convoOn} onChange={(e) => setConvoOn(e.target.checked)} />
                Alexa-style conversation (no need to repeat the name; say "thanks" or "bye" to end)
              </label>
            </div>

            {/* Module 12 & 14: Voice, Audio, Identity & Backup */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-sm">Modules 12 & 14: Voice, Audio & Personalization</div>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste Google Gemini API key"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
              />
              <div className="grid grid-cols-3 gap-2">
                <input value={assistantName} onChange={(e) => setAssistantName(e.target.value)} placeholder="Assistant Name" className="bg-black/50 border border-white/10 rounded-lg px-2 py-1.5" />
                <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Owner Name" className="bg-black/50 border border-white/10 rounded-lg px-2 py-1.5" />
                <input value={wakeWord} onChange={(e) => setWakeWord(e.target.value)} placeholder="Wake Word" className="bg-black/50 border border-white/10 rounded-lg px-2 py-1.5" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={lang} onChange={(e) => setLang(e.target.value)} className="bg-black/50 border border-white/10 rounded-lg px-2 py-1.5">
                  <option value="en-IN">English (India)</option>
                  <option value="te-IN">Telugu (తెలుగు)</option>
                  <option value="hi-IN">Hindi (हिन्दी)</option>
                </select>
                <select value={selectedVoiceURI} onChange={(e) => setSelectedVoiceURI(e.target.value)} className="bg-black/50 border border-white/10 rounded-lg px-2 py-1.5">
                  <option value="">Automatic Voice</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>
                  ))}
                </select>
              </div>
              <div className="bg-black/40 rounded-lg p-2 space-y-1.5">
                <div className="font-semibold">Offline speech (no internet)</div>
                <select value={offlineMode} onChange={(e) => setOfflineMode(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-2 py-1.5">
                  <option value="auto">Auto: use offline when there is no internet</option>
                  <option value="on">Always offline (private, no internet used)</option>
                  <option value="off">Always online</option>
                </select>
                <div className="flex gap-2">
                  <button onClick={checkOffline} className="px-3 py-1.5 rounded-lg bg-white/10">Check pack</button>
                  <button onClick={downloadOfflinePack} className="px-3 py-1.5 rounded-lg bg-sky-600 font-semibold">Download language pack</button>
                </div>
                {offlineMsg && <div className="text-[11px] text-zinc-300">{offlineMsg}</div>}
                {offlineInfo?.installed?.length > 0 && <div className="text-[11px] text-zinc-500">Installed: {offlineInfo.installed.join(', ')}</div>}
                <div className="text-[11px] text-zinc-500">Telugu and Hindi commands (for example "వినోద్ కి కాల్ చేయి", "यूट्यूब खोलो") are understood in all modes.</div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-zinc-400">Speed: {speechRate.toFixed(2)}x</div>
                  <input type="range" min="0.7" max="1.4" step="0.05" value={speechRate} onChange={(e) => setSpeechRate(Number(e.target.value))} className="w-full" />
                </div>
                <div>
                  <div className="text-zinc-400">Pitch: {speechPitch.toFixed(2)}x</div>
                  <input type="range" min="0.7" max="1.4" step="0.05" value={speechPitch} onChange={(e) => setSpeechPitch(Number(e.target.value))} className="w-full" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button onClick={() => speak(`Hello ${ownerName}, this is a preview of ${assistantName}'s voice.`)} className="px-3 py-1.5 rounded-lg bg-sky-600 font-semibold">
                  Preview Voice
                </button>
                <button onClick={exportJson} className="px-3 py-1.5 rounded-lg bg-white/10 flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> Export JSON
                </button>
                <label className="px-3 py-1.5 rounded-lg bg-white/10 flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Import JSON
                  <input type="file" accept="application/json" onChange={importJson} className="hidden" />
                </label>
              </div>
            </div>

            {/* Calling (native) */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-sm flex items-center gap-1.5"><Phone className="w-4 h-4 text-emerald-400" /> Calling (native Android)</div>
              {!Capacitor.isNativePlatform() ? (
                <div className="text-zinc-400">Available only in the installed Android app.</div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {['contacts', 'phone', 'calllog', 'sms'].map((k) => (
                      <span key={k} className={`px-2 py-0.5 rounded text-[10px] ${phonePerms?.[k] === 'granted' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-zinc-300'}`}>
                        {k}: {phonePerms?.[k] || '?'}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={grantPhonePerms} className="px-3 py-1.5 rounded-lg bg-emerald-600 font-semibold">Grant call permissions</button>
                    <button onClick={loadDeviceContacts} className="px-3 py-1.5 rounded-lg bg-white/10">Refresh contacts ({deviceContacts.length})</button>
                  </div>
                  <label className="flex items-center gap-2 text-zinc-300">
                    <input type="checkbox" checked={announceCalls} onChange={(e) => setAnnounceCalls(e.target.checked)} />
                    Announce caller name/number aloud
                  </label>
                  <div className="space-y-1.5 pt-1 border-t border-white/10">
                    <div className="text-zinc-300">Call screening (callers not in your contacts)</div>
                    <select value={screenMode} onChange={(e) => setScreenMode(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-2 py-1.5">
                      <option value="off">Off</option>
                      <option value="silence">Silence unknown callers</option>
                      <option value="reject">Reject unknown callers</option>
                    </select>
                    <button
                      onClick={async () => {
                        try {
                          const r = await MeghnaPhone.requestScreeningRole();
                          setRoleStatus(r.granted ? 'Screening role granted' : 'Screening role not granted');
                        } catch (e) {
                          setRoleStatus(e.message);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white/10"
                    >
                      Enable screening role
                    </button>
                    {roleStatus && <div className="text-[11px] text-zinc-400">{roleStatus}</div>}
                    <label className="flex items-center gap-2 text-zinc-300">
                      <input type="checkbox" checked={smsBusy} onChange={(e) => setSmsBusy(e.target.checked)} />
                      Text the busy message to screened callers (max once per 6 hours each)
                    </label>
                    <textarea
                      rows={2}
                      value={busyMsg}
                      onChange={(e) => setBusyMsg(e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-lg p-2 outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1 border-t border-white/10">
                    <button onClick={() => setSpeaker(true)} className="px-3 py-1.5 rounded-lg bg-white/10">Speaker on</button>
                    <button onClick={() => setSpeaker(false)} className="px-3 py-1.5 rounded-lg bg-white/10">Speaker off</button>
                    <button onClick={endOrRejectCall} className="px-3 py-1.5 rounded-lg bg-rose-600/80">End call</button>
                  </div>
                  {phoneMsg && <div className="text-[11px] text-amber-300">{phoneMsg}</div>}
                </>
              )}
            </div>

            {/* PIN lock & backup */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-sm flex items-center gap-1.5"><Lock className="w-4 h-4 text-violet-300" /> App PIN & Backup</div>
              <div className="flex gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="New PIN (4-6 digits)"
                  className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 outline-none"
                />
                <button
                  onClick={() => {
                    if (!/^\d{4,6}$/.test(newPin)) { setPinStatus('PIN must be 4 to 6 digits.'); return; }
                    setSavedPin(newPin);
                    setNewPin('');
                    setPinStatus('PIN updated.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 font-semibold"
                >
                  Set PIN
                </button>
              </div>
              {pinStatus && <div className="text-[11px] text-zinc-400">{pinStatus}</div>}
              <textarea
                rows={4}
                value={backupText}
                onChange={(e) => setBackupText(e.target.value)}
                placeholder="Tap Export JSON to fill this box. To restore, paste a backup here and tap Import pasted backup."
                className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-[11px] font-mono outline-none"
              />
              <button onClick={() => applyBackup(backupText)} className="px-3 py-1.5 rounded-lg bg-white/10">Import pasted backup</button>
              {backupStatus && <div className="text-[11px] text-zinc-400">{backupStatus}</div>}
            </div>

            {/* Voice assistant: always-on wake word + default assistant */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-sm flex items-center gap-1.5"><Mic className="w-4 h-4 text-rose-400" /> Voice assistant (Alexa / Siri style)</div>
              <label className="flex items-center gap-2 bg-black/40 px-2 py-2 rounded-lg">
                <input type="checkbox" checked={wakeSvc} onChange={(e) => toggleWakeService(e.target.checked)} />
                <span>Always listen for "Hey {wakeWord}" (works with the app closed and the screen off)</span>
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                <button onClick={async () => { try { await MeghnaAssistant.openAssistantSettings(); } catch (e) { setAsstMsg(String(e.message || e)); } }} className="px-3 py-1.5 rounded-lg bg-sky-600 font-semibold text-left">
                  Set {assistantName} as the default assistant (home / power button)
                </button>
                <button onClick={async () => { try { await MeghnaAssistant.openOverlaySettings(); } catch (e) { setAsstMsg(String(e.message || e)); } }} className="px-3 py-1.5 rounded-lg bg-white/10 text-left">
                  Allow display over other apps (opens the app when you say the wake word)
                </button>
                <button onClick={async () => { try { await MeghnaAssistant.requestBatteryExempt(); } catch (e) { setAsstMsg(String(e.message || e)); } }} className="px-3 py-1.5 rounded-lg bg-white/10 text-left">
                  Stop battery saver from killing it
                </button>
                <button onClick={async () => { try { await MeghnaAssistant.openDndSettings(); } catch (e) { setAsstMsg(String(e.message || e)); } }} className="px-3 py-1.5 rounded-lg bg-white/10 text-left">
                  Silence listening beeps completely (allow Do Not Disturb access)
                </button>
                <button onClick={refreshAsst} className="px-3 py-1.5 rounded-lg bg-white/10 text-left">Check status</button>
              </div>
              {asstInfo && (
                <div className="grid grid-cols-2 gap-1.5">
                  {[['Background listening', asstInfo.running], ['Display over apps', asstInfo.overlay], ['Battery exempt', asstInfo.batteryExempt], ['Notifications', asstInfo.notifications], ['Default assistant', asstInfo.defaultAssistant], ['Beeps silenced', asstInfo.beepsSilenced]].map(([k, v]) => (
                    <div key={k} className="flex items-center gap-1.5 bg-black/40 px-2 py-1.5 rounded-lg">
                      <span className={v ? 'text-emerald-400' : 'text-rose-400'}>{v ? 'ON' : 'OFF'}</span>
                      <span className="truncate">{k}</span>
                    </div>
                  ))}
                </div>
              )}
              {asstMsg && <div className="text-[11px] text-zinc-300">{asstMsg}</div>}
              <div className="text-[11px] text-zinc-500">
                The wake word is always recognised in English. Listening beeps are muted while it listens and sound is restored afterwards. It does not start by itself after a phone restart: open the app once. Say the wake word, then the command ("Hey {wakeWord}, what is the time").
              </div>
            </div>

            {/* Module 15: Android System Services */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-sm flex items-center gap-1.5"><Cpu className="w-4 h-4 text-emerald-400" /> Module 15: Android System Services (these boxes are notes only; the real status is in the card above)</div>
              <div className="grid grid-cols-2 gap-1.5">
                {Object.entries(sysFlags).map(([k, val]) => (
                  <label key={k} className="flex items-center gap-1.5 bg-black/40 px-2 py-1.5 rounded-lg">
                    <input type="checkbox" checked={val} onChange={(e) => setSysFlags((s) => ({ ...s, [k]: e.target.checked }))} />
                    <span className="truncate">{k}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Searchable All-15-Modules Directory */}
            <div className="bg-zinc-900/85 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-sm">All 15 Feature Modules Directory</div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-zinc-400" />
                <input
                  value={dirSearch}
                  onChange={(e) => setDirSearch(e.target.value)}
                  placeholder="Search any of the 15 modules or features..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-black/50 border border-white/10 outline-none"
                />
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {filteredModules.map((mod) => (
                  <div key={mod.id} className="p-2.5 rounded-lg bg-black/45 border border-white/10">
                    <div className="font-semibold text-indigo-300 mb-1">{mod.name} ({mod.items.length})</div>
                    <div className="flex flex-wrap gap-1">
                      {mod.items.map((it, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-zinc-300">{it}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="relative z-10 shrink-0 flex items-center justify-around py-2 bg-black/75 backdrop-blur border-t border-white/10 text-xs">
        <button onClick={() => setTab('chat')} className={`flex flex-col items-center gap-0.5 px-2.5 py-1 ${tab === 'chat' ? 'text-indigo-400 font-semibold' : 'text-zinc-400'}`}>
          <Sparkles className="w-4 h-4" />
          <span>Assistant</span>
        </button>
        <button onClick={() => setTab('phone')} className={`flex flex-col items-center gap-0.5 px-2.5 py-1 ${tab === 'phone' ? 'text-indigo-400 font-semibold' : 'text-zinc-400'}`}>
          <Phone className="w-4 h-4" />
          <span>Phone/Pay</span>
        </button>
        <button onClick={() => setTab('media')} className={`flex flex-col items-center gap-0.5 px-2.5 py-1 ${tab === 'media' ? 'text-indigo-400 font-semibold' : 'text-zinc-400'}`}>
          <Layers className="w-4 h-4" />
          <span>Media/Type</span>
        </button>
        <button onClick={() => setTab('tools')} className={`flex flex-col items-center gap-0.5 px-2.5 py-1 ${tab === 'tools' ? 'text-indigo-400 font-semibold' : 'text-zinc-400'}`}>
          <FileText className="w-4 h-4" />
          <span>Tools</span>
        </button>
        <button onClick={() => setTab('settings')} className={`flex flex-col items-center gap-0.5 px-2.5 py-1 ${tab === 'settings' ? 'text-indigo-400 font-semibold' : 'text-zinc-400'}`}>
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
      </nav>
    </div>
  );
}
