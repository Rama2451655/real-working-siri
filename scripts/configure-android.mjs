import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const manifestPath = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let xml = fs.readFileSync(manifestPath, 'utf8');
  let changed = false;

  if (!xml.includes('android.permission.RECORD_AUDIO')) {
    const perms = `
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.ACCESS_NOTIFICATION_POLICY" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.CALL_PHONE" />
    <uses-permission android:name="android.permission.READ_CONTACTS" />
    <uses-permission android:name="android.permission.READ_PHONE_STATE" />
    <uses-permission android:name="android.permission.READ_CALL_LOG" />
    <uses-permission android:name="android.permission.ANSWER_PHONE_CALLS" />
    <uses-permission android:name="android.permission.SEND_SMS" />
  `;
    xml = xml.replace('<application', `${perms}\n    <application`);
    changed = true;
  }

  if (!xml.includes('android.speech.RecognitionService')) {
    const queries = `
    <queries>
      <intent>
        <action android:name="android.speech.RecognitionService" />
      </intent>
    </queries>
  `;
    xml = xml.replace('<application', `${queries}\n    <application`);
    changed = true;
  }

  if (!xml.includes('MeghnaCallScreeningService')) {
    const service = `
        <service
            android:name=".MeghnaCallScreeningService"
            android:permission="android.permission.BIND_SCREENING_SERVICE"
            android:exported="true">
            <intent-filter>
                <action android:name="android.telecom.CallScreeningService" />
            </intent-filter>
        </service>
    `;
    xml = xml.replace('</application>', `${service}\n    </application>`);
    changed = true;
  }


  // --- Always-on assistant: wake service, system-assistant role, lock-screen launch ---
  if (!xml.includes('FOREGROUND_SERVICE_MICROPHONE')) {
    const perms2 = `
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
  `;
    xml = xml.replace('<application', `${perms2}\n    <application`);
    changed = true;
  }

  if (!xml.includes('MeghnaWakeService')) {
    const services = `
        <service android:name=".MeghnaWakeService" android:exported="false" android:foregroundServiceType="microphone" />
        <service
            android:name=".MeghnaInteractionService"
            android:permission="android.permission.BIND_VOICE_INTERACTION"
            android:exported="true">
            <meta-data android:name="android.voice_interaction" android:resource="@xml/meghna_interaction" />
            <intent-filter>
                <action android:name="android.service.voice.VoiceInteractionService" />
            </intent-filter>
        </service>
        <service
            android:name=".MeghnaSessionService"
            android:permission="android.permission.BIND_VOICE_INTERACTION"
            android:exported="true" />
        <service android:name=".MeghnaRecognitionService" android:exported="true">
            <intent-filter>
                <action android:name="android.speech.RecognitionService" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
            <meta-data android:name="android.speech" android:resource="@xml/meghna_recognition" />
        </service>
    `;
    xml = xml.replace('</application>', `${services}\n    </application>`);
    changed = true;
  }

  if (!xml.includes('android.intent.action.ASSIST')) {
    const assist = `
            <intent-filter>
                <action android:name="android.intent.action.ASSIST" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        `;
    xml = xml.replace('</activity>', `${assist}</activity>`);
    changed = true;
  }

  if (!xml.includes('android:showWhenLocked')) {
    xml = xml.replace('android:name=".MainActivity"', 'android:name=".MainActivity" android:showWhenLocked="true" android:turnScreenOn="true"');
    changed = true;
  }

  if (changed) fs.writeFileSync(manifestPath, xml, 'utf8');
}

// XML resources for the system-assistant role
const xmlDir = path.join('android', 'app', 'src', 'main', 'res', 'xml');
if (fs.existsSync(path.join('android', 'app', 'src', 'main', 'res'))) {
  fs.mkdirSync(xmlDir, { recursive: true });
  fs.writeFileSync(path.join(xmlDir, 'meghna_interaction.xml'), `<?xml version="1.0" encoding="utf-8"?>
<voice-interaction-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:sessionService="com.meghna.all15.MeghnaSessionService"
    android:recognitionService="com.meghna.all15.MeghnaRecognitionService"
    android:supportsAssist="true" />
`);
  fs.writeFileSync(path.join(xmlDir, 'meghna_recognition.xml'), `<?xml version="1.0" encoding="utf-8"?>
<recognition-service xmlns:android="http://schemas.android.com/apk/res/android" />
`);
}

// Copy native Java sources (custom phone plugin, call-screening service, MainActivity)
const javaDir = path.join('android', 'app', 'src', 'main', 'java', 'com', 'meghna', 'all15');
if (fs.existsSync('native')) {
  fs.mkdirSync(javaDir, { recursive: true });
  for (const f of fs.readdirSync('native')) {
    if (f.endsWith('.java')) fs.copyFileSync(path.join('native', f), path.join(javaDir, f));
  }
}

const densities = [
  ['mipmap-mdpi', 48],
  ['mipmap-hdpi', 72],
  ['mipmap-xhdpi', 96],
  ['mipmap-xxhdpi', 144],
  ['mipmap-xxxhdpi', 192]
];

try {
  execSync('which rsvg-convert', { stdio: 'ignore' });
  for (const [folder, size] of densities) {
    const outDir = path.join('android', 'app', 'src', 'main', 'res', folder);
    if (fs.existsSync(outDir)) {
      execSync(`rsvg-convert -w ${size} -h ${size} public/icon-1-orb.svg -o ${path.join(outDir, 'ic_launcher.png')}`);
      execSync(`rsvg-convert -w ${size} -h ${size} public/icon-1-orb.svg -o ${path.join(outDir, 'ic_launcher_round.png')}`);
    }
  }
} catch {
  // ignore if rsvg-convert is unavailable
}
