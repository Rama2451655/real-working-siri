// Telugu / Hindi understanding for the voice router.
// Turns spoken Telugu or Hindi commands (native script or Hinglish) into the English command forms the router already knows.
//   "వినోద్ కి కాల్ చేయి"  -> "call vinod"      "यूट्यूब खोलो" -> "open YouTube"      "समय क्या हुआ" -> "what time is it"
// English input is returned untouched (fast path), so nothing changes for English speakers.

const INDIC = /[\u0900-\u097F\u0C00-\u0C7F]/;
export const hasIndic = (s = '') => INDIC.test(s);

// ---- transliteration (Telugu shares the Devanagari block layout, offset 0x300) -------------------------------------------
const VOWELS = { 'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ऋ': 'ri', 'ऎ': 'e', 'ए': 'e', 'ऐ': 'ai', 'ऒ': 'o', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o' };
const MATRAS = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'ॆ': 'e', 'े': 'e', 'ै': 'ai', 'ॊ': 'o', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o' };
const CONS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
  'ष': 'sh', 'स': 's', 'ह': 'h', 'ळ': 'l', 'ऱ': 'r', 'ज़': 'z', 'फ़': 'f'
};
const VIRAMA = '्';
const NASAL = { 'ं': 'n', 'ँ': 'n', 'ः': 'h' };

// Telugu code point -> Devanagari equivalent
const toDev = (ch) => {
  const c = ch.codePointAt(0);
  return c >= 0x0C01 && c <= 0x0C4D ? String.fromCodePoint(c - 0x300) : ch;
};

export function transliterate(text = '') {
  const teluguSrc = /[\u0C00-\u0C7F]/.test(String(text));
  const s = Array.from(String(text).replace(/[\u200c\u200d]/g, '').normalize('NFC')).map(toDev);
  const words = [];
  let word = '';
  const endWord = () => { if (word) words.push(word); word = ''; };
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (CONS[ch]) {
      word += CONS[ch];
      const nx = s[i + 1];
      if (nx === VIRAMA) { i += 1; continue; }
      if (nx && MATRAS[nx]) { word += MATRAS[nx]; i += 1; continue; }
      if (nx && NASAL[nx]) { word += `a${NASAL[nx]}`; i += 1; continue; }
      const isLast = !nx || !CONS[nx] && !VOWELS[nx] && !MATRAS[nx];
      if (!isLast || teluguSrc) word += 'a';             // inherent "a" inside the word; dropped at the end ("विनोद" -> vinod)
    } else if (VOWELS[ch]) word += VOWELS[ch];
    else if (MATRAS[ch]) word += MATRAS[ch];
    else if (NASAL[ch]) word += NASAL[ch];
    else if (ch === VIRAMA) { /* ignore */ } else if (/\s/.test(ch)) { endWord(); words.push(' '); } else word += ch;
  }
  endWord();
  return words.join('').replace(/\s+/g, ' ').trim();
}

// ---- vocabulary --------------------------------------------------------------------------------------------------------
const rx = (list) => list.join('|');

// app / thing names written in Telugu or Devanagari -> the English word the router knows
const WORDS = [
  [['యూట్యూబ్', 'యూట్యూబ్', 'यूट्यूब', 'यू ट्यूब'], 'YouTube'],
  [['వాట్సాప్', 'వాట్సప్', 'వాట్స్ యాప్', 'व्हाट्सएप', 'व्हाट्सऐप', 'वॉट्सऐप', 'वाट्सएप', 'व्हाट्स ऐप', 'वॉट्सएप'], 'WhatsApp'],
  [['ఇన్స్టాగ్రామ్', 'ఇన్స్టా', 'इंस्टाग्राम', 'इंस्टा'], 'Instagram'],
  [['స్పాటిఫై', 'स्पॉटिफाई', 'स्पोटिफाई', 'स्पॉटिफ़ाई'], 'Spotify'],
  [['మ్యాప్స్', 'మ్యాప్', 'मैप्स', 'मैप', 'नक्शा', 'గూగుల్ మ్యాప్స్', 'गूगल मैप्स'], 'Maps'],
  [['గ్యాలరీ', 'गैलरी'], 'Gallery'],
  [['కెమెరా', 'कैमरा'], 'Camera'],
  [['సెట్టింగ్స్', 'సెట్టింగ్', 'सेटिंग्स', 'सेटिंग'], 'Settings'],
  [['క్రోమ్', 'क्रोम'], 'Chrome'],
  [['జీమెయిల్', 'जीमेल'], 'Gmail'],
  [['ఫేస్బుక్', 'फेसबुक'], 'Facebook'],
  [['టెలిగ్రామ్', 'टेलीग्राम', 'टेलीग्रैम'], 'Telegram'],
  [['కాలిక్యులేటర్', 'कैलकुलेटर', 'कैल्कुलेटर'], 'Calculator'],
  [['ఫోన్పే', 'फोनपे', 'फोन पे'], 'PhonePe'],
  [['గూగుల్ పే', 'गूगल पे'], 'Google Pay'],
  [['పేటీఎం', 'पेटीएम'], 'Paytm'],
  [['నెట్ఫ్లిక్స్', 'नेटफ्लिक्स'], 'Netflix'],
  [['హాట్స్టార్', 'हॉटस्टार', 'हॉट स्टार'], 'Hotstar'],
  [['అమెజాన్', 'अमेज़न', 'अमेजन'], 'Amazon'],
  [['ఫ్లిప్కార్ట్', 'फ्लिपकार्ट'], 'Flipkart'],
  [['టార్చ్', 'ఫ్లాష్లైట్', 'ఫ్లాష్ లైట్', 'टॉर्च', 'टार्च', 'फ्लैशलाइट', 'फ्लैश लाइट'], 'flashlight'],
  [['బ్యాటరీ', 'बैटरी'], 'battery'],
  [['వాల్యూమ్', 'वॉल्यूम', 'वोल्यूम', 'आवाज़', 'आवाज'], 'volume'],
  [['నోట్', 'नोट'], 'note'],
  [['టైమర్', 'टाइमर'], 'timer'],
  [['అలారం', 'अलार्म'], 'alarm'],
  [['రిమైండర్', 'रिमाइंडर'], 'reminder'],
  [['వాట్సాప్ మెసేజ్'], 'WhatsApp']
];
const WORD_RX = WORDS.map(([list, en]) => [new RegExp(`(?<![\\p{L}\\p{M}])(?:${rx(list.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))})(?![\\p{L}\\p{M}])`, 'giu'), en]);

const DIGITS = { '०': 0, '१': 1, '२': 2, '३': 3, '४': 4, '५': 5, '६': 6, '७': 7, '८': 8, '९': 9, '౦': 0, '౧': 1, '౨': 2, '౩': 3, '౪': 4, '౫': 5, '౬': 6, '౭': 7, '౮': 8, '౯': 9 };
const NUMBER_WORDS = [
  [['शून्य', 'సున్నా', 'సున్న'], '0'], [['एक', 'ఒకటి', 'ఒక్కటి'], '1'], [['दो', 'రెండు'], '2'], [['तीन', 'మూడు'], '3'],
  [['चार', 'నాలుగు'], '4'], [['पांच', 'पाँच', 'ఐదు', 'అయిదు'], '5'], [['छह', 'छः', 'छे', 'ఆరు'], '6'], [['सात', 'ఏడు'], '7'],
  [['आठ', 'ఎనిమిది'], '8'], [['नौ', 'తొమ్మిది'], '9']
];
const NUM_RX = NUMBER_WORDS.map(([list, d]) => [new RegExp(`(?<![\\p{L}\\p{M}])(?:${rx(list)})(?![\\p{L}\\p{M}])`, 'gu'), d]);

const UNIT = (u) => {
  if (/सेक|సెక/.test(u)) return 'seconds';
  if (/घंट|గంట/.test(u)) return 'hours';
  return 'minutes';
};
const UNIT_RX = 'मिनट|मिनिट|घंटे|घंटा|सेकंड|सेकेंड|నిమిషాల|నిమిషం|నిమిషాలు|గంటలు|గంట|సెకండ్లు|సెకండ్';

// Fixed greetings at the start of a sentence
const GREET = [
  [/^(?:हे|हेय|हेलो|हैलो|हेल्लो|हाय|హే|హేయ్|హలో|హాయ్)\s+/u, 'hey '],
  [/^(?:ओके|ओ\s?के|ఓకే|ఓ\s?కే)\s+/u, 'ok ']
];

// Phrase rules (applied to the text after the word swaps above). First match wins. $1 etc. are captured pieces.
const NAME = '([^\\s].*?)';
const RULES = [
  // answer / reject a call
  [/(?:कॉल|फोन|కాల్)?\s*(?:उठाओ|उठा लो|उठाइए|रिसीव|ఎత్తు|లిఫ్ట్ చేయి|ఆన్సర్ చేయి|ఆన్సర్)$/u, () => 'answer call'],
  [/(?:कॉल|फोन)?\s*(?:काट दो|कट करो|रिजेक्ट|रिजेक्ट करो|కాల్ కట్|కట్ చేయి|రిజెక్ట్|కట్ చెయ్యి)$/u, () => 'reject call'],
  // flashlight
  [/^(?=.*flashlight)(?=.*(?:बंद|ऑफ|बुझा|ఆఫ్|ఆపు|ఆర్పు|ఆర్పివేయి)).*$/u, () => 'flashlight off'],
  [/^(?=.*flashlight).*$/u, () => 'flashlight on'],
  // volume
  [/^(?=.*volume)(?=.*(?:म्यूट|మ్యూట్)).*$/u, () => 'volume mute'],
  [/^(?=.*volume)(?=.*(?:कम|घटा|తగ్గించు|తగ్గు|తక్కువ)).*$/u, () => 'volume down'],
  [/^(?=.*volume)(?=.*(?:बढ़|बढ|ज्यादा|ज़्यादा|పెంచు|ఎక్కువ)).*$/u, () => 'volume up'],
  // timer: "5 मिनट का टाइमर", "టైమర్ 5 నిమిషాలు"
  [new RegExp(`(\\d+)\\s*(${UNIT_RX}).*\\btimer\\b|\\btimer\\b.*?(\\d+)\\s*(${UNIT_RX})`, 'u'), (m) => `timer for ${m[1] || m[3]} ${UNIT(m[2] || m[4])}`],
  // WhatsApp: "विनोद को व्हाट्सएप पर हैलो भेजो", "వినోద్ కి వాట్సాప్ లో హలో పంపు"
  [new RegExp(`^${NAME}\\s*(?:को|కి|కు)\\s+WhatsApp\\s*(?:पर\\s*|లో\\s*)?(?:मैसेज\\s*|మెసేజ్\\s*)?(.+?)(?:\\s+(?:भेजो|भेज दो|लिखो|करो|పంపు|పంపండి|చేయి))?$`, 'u'), (m) => `whatsapp ${m[1]} ${m[2]}`],
  // call: "विनोद को कॉल करो", "फोन लगाओ विनोद", "వినోద్ కి కాల్ చేయి"
  [new RegExp(`^${NAME}\\s*(?:को|కి|కు)\\s+(?:कॉल|फोन|फ़ोन|కాల్|ఫోన్)\\s*(?:करो|कर दो|कीजिए|लगाओ|कर|చేయి|చెయ్యి|చేయండి|చేయ్|కొట్టు)$`, 'u'), (m) => `call ${m[1]}`],
  [new RegExp(`^(?:कॉल|फोन|फ़ोन)\\s*(?:करो|लगाओ|कर दो)\\s+${NAME}$`, 'u'), (m) => `call ${m[1].replace(/\s*को$/u, '')}`],
  [new RegExp(`^${NAME}\\s+(?:कॉल|फोन|కాల్|ఫోన్)\\s*(?:करो|लगाओ|చేయి|చెయ్యి|చేయండి|చేయ్)$`, 'u'), (m) => `call ${m[1]}`],
  // open
  [new RegExp(`^${NAME}\\s+(?:खोलो|खोल दो|खोलिए|खोलें|चालू करो|ओपन करो|ఓపెన్ చేయి|ఓపెన్ చెయ్యి|ఓపెన్ చేయండి|తెరువు|తెరవండి)$`, 'u'), (m) => `open ${m[1]}`],
  [/^(?:ओपन|ఓపెన్)\s+(.+)$/u, (m) => `open ${m[1]}`],
  // play (the title stays in its own script so a search finds it)
  [new RegExp(`^${NAME}\\s+(?:बजाओ|चलाओ|सुनाओ|लगाओ|प्ले करो|प्ले|ప్లే చేయి|ప్లే చెయ్యి|ప్లే చేయండి|వేయి|వినిపించు|ప్లే)$`, 'u'), (m) => `play ${m[1]}`],
  [/^(?:प्ले|ప్లే)\s+(.+)$/u, (m) => `play ${m[1]}`],
  // note
  [/^note\s+(.+)$/u, (m) => `note ${m[1]}`],
  [new RegExp(`^${NAME}\\s+(?:note|नोट)\\s*(?:करो|कर लो|कर दो|చేయి|చేసుకో|చెయ్యి)$`, 'u'), (m) => `note ${m[1]}`],
  [new RegExp(`^${NAME}\\s+(?:लिख लो|लिखो|రాయి|రాసుకో)$`, 'u'), (m) => `note ${m[1]}`],
  // battery
  [/^(?=.*battery).*$/u, () => 'battery'],
  // time and date (short sentences only, so "ఈ రోజు వాతావరణం ఎలా ఉంది" still goes to the AI)
  [/^(?=(?:\S+\s*){1,6}$).*(?:समय|टाइम|कितने बजे|कितना बजा|बजे हैं|సమయం|టైమ్|టైం|ఎన్ని గంటలు|ఎంత టైం|ఎంత సమయం).*$/u, () => 'what time is it'],
  [/^(?=(?:\S+\s*){1,6}$).*(?:तारीख|तिथि|कौन सा दिन|తేదీ|డేట్|ఏ రోజు|ఈరోజు తేదీ).*$/u, () => 'what is the date']
];

// Hinglish (Hindi written in English letters, which recognisers often return)
const HINGLISH = [
  [/^(.+?)\s+ko\s+(?:call|phone|fone)\s+(?:karo|kar do|kar|lagao|kijiye)$/i, (m) => `call ${m[1]}`],
  [/^(?:call|phone)\s+(?:karo|lagao)\s+(.+)$/i, (m) => `call ${m[1].replace(/\s+ko$/i, '')}`],
  [/^(.+?)\s+ko\s+whats\s?app\s+(?:par\s+|pe\s+)?(.+?)(?:\s+(?:bhejo|bhej do|likho))?$/i, (m) => `whatsapp ${m[1]} ${m[2]}`],
  [/^(.+?)\s+(?:kholo|khol do|kholiye|chalu karo)$/i, (m) => `open ${m[1]}`],
  [/^(.+?)\s+(?:bajao|chalao|sunao)$/i, (m) => `play ${m[1]}`],
  [/^(?:samay|time|waqt)\s+(?:kya|kitna)\b.*$|^kitne\s+baje\b.*$/i, () => 'what time is it'],
  [/^(?:aaj\s+)?(?:ki\s+)?(?:tareekh|tarikh|date)\s+(?:kya|batao)\b.*$|^aaj\s+kya\s+(?:tareekh|tarikh)\b.*$/i, () => 'what is the date'],
  [/^(?:torch|flashlight)\s+(?:on|chalu|jalao)(?:\s+karo)?$/i, () => 'flashlight on'],
  [/^(?:torch|flashlight)\s+(?:off|band|bujhao)(?:\s+karo)?$/i, () => 'flashlight off'],
  [/^(?:call\s+)?(?:utha(?:o| lo)|receive\s+karo)$/i, () => 'answer call'],
  [/^(?:call\s+)?(?:kaat\s+do|cut\s+karo|reject\s+karo)$/i, () => 'reject call']
];

const NAME_COMMANDS = /^(?:call|whatsapp)\s+(.+)$/i;

/**
 * Make a spoken Telugu/Hindi sentence understandable to the English command router.
 * Returns the text unchanged when it is plain English or when no command is recognised
 * (general questions in Telugu/Hindi therefore still reach the AI in their own language).
 */
export function localizeIndic(text = '', wakeName = 'Meghna') {
  let s = String(text || '');
  const latinHinglish = !hasIndic(s);
  if (latinHinglish) {
    const t = s.trim().replace(/[.,!?]+$/g, '');
    // keep a leading wake word: "hey meghna vinod ko call karo"
    const wm = t.match(/^((?:hey|hay|hi|ok|okay)\s+\S+\s+)?(.*)$/i);
    const lead = wm?.[1] || '';
    const body = wm?.[2] || t;
    for (const [re, fn] of HINGLISH) {
      const m = body.match(re);
      if (m) return (lead + fn(m)).trim();
    }
    return s;
  }

  s = s.replace(/[\u200c\u200d]/g, '').replace(/[।॥]/g, ' ').replace(/[.,!?]+/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/[०-९౦-౯]/g, (d) => String(DIGITS[d]));
  for (const [re, en] of WORD_RX) s = s.replace(re, en);
  // number words become digits only inside a run of 4+ (a phone number), so "एक गाना" (one song) stays a word
  const isNum = new RegExp(`^(?:${NUMBER_WORDS.flatMap(([l]) => l).join('|')})$`, 'u');
  const toks = s.split(' ');
  const outT = [];
  for (let i = 0; i < toks.length;) {
    let j = i;
    while (j < toks.length && (isNum.test(toks[j]) || /^\d+$/.test(toks[j]))) j += 1;
    if (j - i >= 4) {
      outT.push(toks.slice(i, j).map((t) => { const hit = NUM_RX.find(([re]) => { re.lastIndex = 0; return re.test(t); }); return hit ? hit[1] : t; }).join(''));
      i = j;
    } else { outT.push(toks[i]); i += 1; }
  }
  s = outT.join(' ');

  // greeting + the assistant's name written in native script ("हे मेघना ..." -> "hey meghana ...")
  let lead = '';
  for (const [re, en] of GREET) {
    if (re.test(s)) { lead = en; s = s.replace(re, ''); break; }
  }
  if (lead) {
    const m = s.match(/^(\S+)\s*(.*)$/u);
    if (m && hasIndic(m[1])) { lead += `${transliterate(m[1])} `; s = m[2]; }
  } else if (/^(?:మేఘన|మేఘ్న|మేఘ్నా|మేఘనా|मेघना|मेघ्ना|मेघा)(?=\s|$)/u.test(s)) {
    lead = `${wakeName} `;
    s = s.replace(/^\S+\s*/u, '');
  }
  let rest = s;
  let hit = null;
  for (const [re, fn] of RULES) {
    const m = rest.match(re);
    if (m) { hit = fn(m); break; }
  }
  if (hit === null) return lead ? (lead + rest).trim() : text;
  // names in native script -> Latin so they can be matched with the contact list
  const nm = hit.match(NAME_COMMANDS);
  if (nm && hasIndic(nm[2] !== undefined ? nm[2] : nm[1])) {
    const verb = hit.split(' ')[0];
    const arg = hit.slice(verb.length + 1);
    if (verb.toLowerCase() === 'whatsapp') {
      // "whatsapp <name> <message>": transliterate the name part only (first word, or first two if the second is still Indic and short)
      const w = arg.split(' ');
      const nameWords = Math.min(w.length, 1);
      hit = `${verb} ${transliterate(w.slice(0, nameWords).join(' '))} ${w.slice(nameWords).join(' ')}`.trim();
    } else {
      hit = `${verb} ${transliterate(arg)}`;
    }
  }
  return (lead + hit).trim();
}
