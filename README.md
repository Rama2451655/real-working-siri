# Meghna AI - GitHub APK Ready

## What is new in 4.11: Siri-style screen + Alexa-style conversation
- **Siri-style full-screen voice screen:** saying "Hey Meghna" (or the assistant gesture, or the new mic button in the header) opens a full-screen animated orb with live transcript and the answer. The orb changes colour for Listening, Thinking and Speaking.
- **Alexa-style conversation:** after each answer the assistant keeps listening for 12 seconds, so you can keep talking without saying the name again. Say "thanks", "bye", "never mind" or "that's all" to end it; it also closes by itself after 12 seconds of silence.
- **No beeps (re-checked):** added the missing `ACCESS_NOTIFICATION_POLICY` permission (without it the Do Not Disturb access screen cannot list the app, so muting failed silently), and in-app listening now also mutes the media stream when no music is playing, lifting it while the assistant speaks. After installing, tap *Silence listening beeps completely* once and allow Do Not Disturb access.
- Both can be switched off in Settings -> Voice and personalization. Not tested on a phone (written without an Android build here); the screen itself was rendered in a browser.

## What is new in 4.10: no listening beeps
- The recogniser's start / stop beep is silenced while the assistant listens, both in the background service and in the app's Wake mode (`BeepMuter.java`). Notification and system sounds are muted; the media stream is muted only when no music is playing, and the assistant's own voice is never muted. Sound is restored when listening stops, when the wake word is heard, and every time the app starts (so a crash cannot leave the phone silent).
- For full effect on phones that guard those streams, tap *Silence listening beeps completely* and allow Do Not Disturb access once. The status grid shows "Beeps silenced".
- Some phones play the beep inside the Google app itself and cannot be muted by any app; if that happens, tell me the phone model.

## What is new in 4.9: a real voice assistant (Alexa / Siri style)
- **Always-on wake word:** Settings -> *Voice assistant* -> tick "Always listen for Hey <name>". A foreground service (`MeghnaWakeService`) listens for the name with the app closed and the screen off (offline when the phone can). It hears "Hey Meghna", "OK Meghna" or the bare name (mis-hearings like "me gna" are accepted), then opens the app, which listens for the command. If you say the command in the same breath ("Hey Meghna, what is the time") the command is carried over and run straight away.
- **Default assistant (like Siri):** tap *Set Meghna as the default assistant*, pick Meghna as the "Digital assistant app", and the home-button long-press / power-button / swipe-from-corner gesture opens it listening.
- **Opens over the lock screen:** Android blocks apps from opening themselves from the background. Tap *Allow display over other apps* once; without it you still get a full-screen "Yes?" notification that opens the app.
- **Stays alive:** tap *Stop battery saver from killing it*. A status grid shows what is ON or OFF (listening, overlay, battery exempt, notifications, default assistant).
- The service stops listening while the app is on screen so the two never fight over the microphone.
- Wake word is recognised in English (the name is Latin); commands afterwards use your chosen language (Telugu / Hindi included).
- **Limits:** it does not restart by itself after a phone reboot (Android 14 forbids starting a microphone service at boot): open the app once. Some phone makers (Xiaomi, Oppo, Vivo, Samsung) need "Autostart / unrestricted battery" set by hand. Written without an Android compiler: all 12 Java files parse and the wake-word matching logic passes its sample checks, but the build and the microphone behaviour must be tested on a phone.

## What is new in 4.8: offline speech and Telugu / Hindi commands
- **Offline listening (no internet):** a new native engine (`MeghnaSpeechPlugin.java`) uses Android's on-device recogniser (Android 13+) or the Google app's offline languages (older Android). Settings -> *Offline speech*: **Auto** (offline only when there is no internet), **Always offline**, **Always online**. Tap **Download language pack** once per language (English India, Telugu, Hindi) and **Check pack** to see what is installed. If a pack is missing and the phone is online, it falls back to the online recogniser by itself.
- **Telugu and Hindi commands now work, in native script and Hinglish:** "వినోద్ కి కాల్ చేయి" -> call vinod, "विनोद को कॉल करो" -> call vinod, "यूट्यूब खोलो" -> open YouTube, "టార్చ్ ఆన్ చేయి" -> flashlight on, "समय क्या हुआ" -> what time is it, "5 मिनट का टाइमर" -> timer for 5 minutes, WhatsApp, play, note, volume, battery, answer / reject call, spoken digits (Hindi and Telugu number words and digits) and "हे मेघना / హే మేఘన" wake words. Contact names in Telugu or Devanagari are transliterated so they match your contact list by sound. Open questions in Telugu or Hindi are left as they are and go to Gemini.
- The language logic is in `src/indic.js` (pure JavaScript). 37 checks of it pass in a test run and the app builds.
- **Not tested on a phone:** the new Java file was written without an Android compiler here, so build the APK and report any error. Android's recogniser still decides the final accuracy, and offline accuracy is lower than online.
- Still not implemented: always-on wake word with the app closed, Vosk, Voice Match / voice training, and the Module 15 services (the checkboxes are still display-only).

## What is new in 4.7: the assistant answers to its name every way
- **"Hey Meghna", "OK Meghna", "Okay Meghna", "Hi Meghna" and just "Meghna"** all wake it, with or without a command after them ("Meghna open YouTube", "ok Meghna what is the time"). Commas and full stops are ignored ("Hey, Meghna!").
- **Mis-heard or split names still work:** "megna", "meghana", "maghna", "meghnaa", "me gna", "hey ri ya" (for Riya) and similar. The bare name without "hey" is matched more strictly so ordinary sentences and other names ("Meghnadh", "hey maya") do not wake it.
- **Say the name first, the command next:** after a lone "Hey Meghna" the next sentence within 15 seconds is accepted without saying the name again (before, Wake mode ignored it).
- **Fixed:** the built-in spelling fixes ("mena", "maina" ...) were also turning words into your name when you had renamed the assistant (for example to Jarvis). They now apply only to the name Meghna.
- Works for any name you set in Settings (checked with Meghna, Riya and Jarvis: 46 wake-word checks pass). Microphone behaviour still needs a real phone, and Wake mode still works only while the app is open on screen.

## What is new in 4.6: bug check and fixes
Checked: the app code (no undefined names), the native Android files (no compile problems found by reading), the build script and the voice commands.
- **Fixed: "call <number>"** said "No contact found". It now dials the number directly (spoken digits are joined first: "call nine eight four eight ...").
- **Fixed: "whatsapp vinod kumar hello"** used only the first word of the name, so the message became "kumar hello". It now tries the longest name first (up to 3 words) and also accepts a typed or spoken number.
- **Fixed: "pay five hundred to rahul at oksbi"** was not understood. Spoken amounts and "name at upi" now work (known UPI handles only: okaxis, oksbi, okhdfcbank, okicici, ybl, ibl, axl, paytm, upi, sbi, hdfcbank, icici, apl).
- **Fixed: timers and reminders with spoken numbers** ("timer for five minutes", "remind me to ... at 5 30 pm") did not match.
- **Fixed: calculator** now understands "two hundred and fifty plus ten" and "three point five plus one point five".
- **Fixed: a silenced call showed twice** in Missed calls (once from the phone's call log, once as "(silenced)"). It is now shown once.
- Tested without a phone: 41 checks of the word-catching logic, the calculator, pay, timer, reminder and WhatsApp parsing pass, and the file builds as valid JSX. Microphone, calling and screening need a real phone.

## What is new in 4.5: catching the words correctly
- **Best of several hearings:** Android returns up to 5 possible hearings of every sentence. The app used to take only the first one. It now picks the most likely one: the one that really starts with "hey <name>" in Wake mode, that is a known command, that names a real contact (a closer name match scores more) or a real app.
- **Sounds-alike matching:** contact names and the wake name are matched by sound as well as spelling (Vinoth = Vinod, "rama krishna" = Ramakrishna, Sreenivas = Srinivas, "hey me gna" = "hey Meghna"). v/w, ph/f, c/k, t/d and doubled letters are treated as the same.
- **App names:** "open you tube", "open whatsup", "open insta gram", "open gallary" are repaired to YouTube, WhatsApp, Instagram, Gallery. Everyday words such as "open the door" are left alone.
- **Spoken numbers:** "call nine eight four eight zero one two three four five" and "98480 double five 3 2 1" become digits before dialling. Short number words like "one plus two" are not changed.
- **Fewer lost words:** listening restarts after 120 ms instead of 250 ms, so the first words of the next sentence are clipped less; it only slows down while nothing is heard. Dictation still uses the recogniser's first (best) hearing.
- Written without a phone: the 41 checks of the new logic pass in a test run and the file builds as valid JSX, but microphone behaviour on the phone is not tested. Android's recogniser, the Google app and the room noise still decide most of the accuracy.

## What is new in 4.4
- **Real 3D background (three.js):** flowing nebula shader, a 1,400-particle spiral galaxy, a glowing core (Sphere / Torus Knot / Icosahedron, chosen in Settings) with a breathing fresnel-rim surface, three gyroscope rings and twelve drifting gold and cyan crystals. The camera drifts with your finger or the phone's tilt. The scene reacts to the assistant: Idle = calm indigo, Listening = cyan and rose with big breathing, Thinking = violet and gold with fast spin, Speaking = emerald and sky with pulsing waves. It pauses when the app is hidden, is capped near 45 fps, honours "reduce motion", frees all memory on exit and falls back to an animated CSS aurora when WebGL is missing.
- **UI animations:** messages fade up, tabs slide in, shimmering title, mic ripple while listening, press feedback on every button.
- **New voice commands that need no internet:** "what time is it", "what is the date", "calculate 25 times 4", "15 percent of 800", "square root of 144", "twenty five plus ten", "take a note ...", "note down ...", "open youtube / whatsapp / instagram / spotify / maps ...", "go to tools / settings / phone", "go back".
- **Wake word:** "hey" must be said, the name may be mis-spelled or split ("hey megna", "hay meghana", "hey me gna"). Words that only look similar are rejected ("hey maya").
- **Crash guard:** an error inside a screen shows a Try again button instead of a black page.
- Fixed: "note down ..." saved the word "down" in the note.

1. Extract this ZIP and upload **all files and folders** (including the hidden `.github/workflows/build-apk.yml`) to the root of a GitHub repository (`main` or `master` branch).
2. Open **Actions -> Build Meghna AI All-15 APK** and download **`Meghna-AI-All15-APK`** (`app-debug.apk`) from **Artifacts**.
3. After installing, open Tools -> Reminders and tap **Allow Alerts** so reminders can notify you.

Voice: the mic, Wake switch and Dictate use Android's native speech recognizer (needs the Google app or another speech service, and the mic permission). Listening works only while the app is open on screen. Android may beep each time listening restarts.

Known limits: Module 15 toggles are display-only; call handling, Accessibility automation and background wake are not implemented.

Calling (Android only): open Settings -> Calling and tap **Grant call permissions**. This enables device-contact name matching, direct calling, caller announcements, Answer/Reject/End by button or voice, and missed-call history from the phone's call log. Call screening also needs **Enable screening role**.
