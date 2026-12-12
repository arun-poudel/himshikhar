const COMMON_WORDS: Record<string, string[]> = {
  nepali: ["नेपाली", "नेपलि", "नेफलि"],
  nepal: ["नेपाल"],
  namaste: ["नमस्ते", "नमश्ते"],
  namaskar: ["नमस्कार"],
  ghar: ["घर"],
  bhawan: ["भवन"],
  nirman: ["निर्माण"],
  samjhauta: ["सम्झौता"],
  grahak: ["ग्राहक"],
  company: ["कम्पनी"],
  kampani: ["कम्पनी"],
  thekedar: ["ठेकेदार"],
  butwal: ["बुटवल"],
  kathmandu: ["काठमाडौँ", "काठमाडौं"],
  rupandehi: ["रुपन्देही"],
  pokhara: ["पोखरा"],
  lalitpur: ["ललितपुर"],
  bhaktapur: ["भक्तपुर"],
  jilla: ["जिल्ला"],
  pradesh: ["प्रदेश"],
  miti: ["मिति"],
  rupiya: ["रुपियाँ", "रुपैया"],
  kattha: ["कट्ठा"],
  dhur: ["धुर"],
  bigha: ["बिघा"],
  ropani: ["रोपनी"],
  aana: ["आना"],
  paisa: ["पैसा"],
  daam: ["दाम"],
  dhanyabad: ["धन्यवाद"],
  shri: ["श्री"],
  shriman: ["श्रीमान्"],
  rakam: ["रकम"],
  bhuktani: ["भुक्तानी"],
  samaya: ["समय"],
  kaam: ["काम"],
  simant: ["सिमेन्ट"],
  cement: ["सिमेन्ट"],
  baluwa: ["बालुवा"],
  gitti: ["गिट्टी"],
  inta: ["इँटा"],
  chhad: ["छड"],
  dandi: ["डण्डी"],
};

const CONSONANTS: Array<[string, string]> = [
  ["ksh", "क्ष"],
  ["gya", "ज्ञ"],
  ["tra", "त्र"],
  ["kh", "ख"],
  ["gh", "घ"],
  ["ng", "ङ"],
  ["chh", "छ"],
  ["ch", "च"],
  ["jh", "झ"],
  ["th", "थ"],
  ["dh", "ध"],
  ["ph", "फ"],
  ["bh", "भ"],
  ["sh", "श"],
  ["k", "क"],
  ["g", "ग"],
  ["j", "ज"],
  ["t", "त"],
  ["d", "द"],
  ["n", "न"],
  ["p", "प"],
  ["f", "फ"],
  ["b", "ब"],
  ["m", "म"],
  ["y", "य"],
  ["r", "र"],
  ["l", "ल"],
  ["w", "व"],
  ["v", "व"],
  ["s", "स"],
  ["h", "ह"],
];

const VOWELS_STANDALONE: Array<[string, string]> = [
  ["aa", "आ"],
  ["ee", "ई"],
  ["ii", "ई"],
  ["oo", "ऊ"],
  ["uu", "ऊ"],
  ["ai", "ऐ"],
  ["au", "औ"],
  ["a", "अ"],
  ["i", "इ"],
  ["u", "उ"],
  ["e", "ए"],
  ["o", "ओ"],
];

const MATRAS: Array<[string, string]> = [
  ["aa", "ा"],
  ["ee", "ी"],
  ["ii", "ी"],
  ["oo", "ू"],
  ["uu", "ू"],
  ["ai", "ै"],
  ["au", "ौ"],
  ["a", ""],
  ["i", "ि"],
  ["u", "ु"],
  ["e", "े"],
  ["o", "ो"],
];

/** Phonetic offline fallback for Romanized Nepali -> Devanagari. */
export function offlineTransliterate(input: string): string[] {
  const lower = input.toLowerCase().trim();
  if (!lower) return [];
  if (COMMON_WORDS[lower]) return COMMON_WORDS[lower];

  let out = "";
  let i = 0;

  while (i < lower.length) {
    const rest = lower.slice(i);

    const cons = CONSONANTS.find(([rom]) => rest.startsWith(rom));
    if (cons) {
      out += cons[1];
      i += cons[0].length;
      const after = lower.slice(i);
      const matra = MATRAS.find(([rom]) => after.startsWith(rom));
      if (matra) {
        out += matra[1];
        i += matra[0].length;
      } else if (i < lower.length && /[a-z]/.test(lower[i])) {
        out += "्";
      }
      continue;
    }

    const vowel = VOWELS_STANDALONE.find(([rom]) => rest.startsWith(rom));
    if (vowel) {
      out += vowel[1];
      i += vowel[0].length;
      continue;
    }

    const digitMap: Record<string, string> = {
      "0": "०",
      "1": "१",
      "2": "२",
      "3": "३",
      "4": "४",
      "5": "५",
      "6": "६",
      "7": "७",
      "8": "८",
      "9": "९",
    };
    out += digitMap[lower[i]] ?? lower[i];
    i += 1;
  }

  return out ? [out] : [];
}

/**
 * Fetch Nepali transliteration candidates from /api/transliterate when online,
 * falling back to offline phonetic transliteration when offline or on error.
 */
export async function fetchNepaliCandidates(
  word: string,
  isOnline = typeof navigator !== "undefined" ? navigator.onLine : true,
): Promise<string[]> {
  const clean = word.trim();
  if (!clean || !/^[a-zA-Z0-9]+$/.test(clean)) return [];

  const offline = offlineTransliterate(clean);
  if (!isOnline) {
    return offline;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);

  try {
    const res = await fetch(
      `/api/transliterate?text=${encodeURIComponent(clean)}&num=5`,
      { signal: controller.signal },
    );
    if (!res.ok) return offline;
    const data = (await res.json()) as { ok?: boolean; candidates?: string[] };
    if (data.ok && Array.isArray(data.candidates) && data.candidates.length > 0) {
      return data.candidates;
    }
    return offline;
  } catch {
    return offline;
  } finally {
    clearTimeout(timer);
  }
}
