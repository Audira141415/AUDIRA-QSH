export type ArabicSpeechVoiceId = "tariq" | "youssef";

export interface CartesiaVoiceOption {
  id: string;
  cartesiaVoiceId: string;
  label: string;
  shortLabel: string;
  description: string;
  lang: "ar";
  speed: number;
}

export const ARABIC_SPEECH_VOICES: CartesiaVoiceOption[] = [
  {
    id: "tariq",
    cartesiaVoiceId: "db873303-3a70-4d9d-867a-0d70a6377195",
    label: "Tariq — Tenang & Fasih (Pria)",
    shortLabel: "Tariq",
    description: "Suara pria Arab yang tenang, terukur, dan jelas makhrajnya.",
    lang: "ar",
    speed: 0.88,
  },
  {
    id: "youssef",
    cartesiaVoiceId: "9cbad5f7-fbf6-4416-a22f-1ecc75ad40a2",
    label: "Youssef — Artikulasi Jelas (Pria)",
    shortLabel: "Youssef",
    description: "Suara pria Arab dengan artikulasi edukatif.",
    lang: "ar",
    speed: 0.9,
  },
];

export function resolveCartesiaVoice(
  voiceKey?: string | null
): CartesiaVoiceOption {
  const normalized = (voiceKey || "").trim().toLowerCase();
  const matched = ARABIC_SPEECH_VOICES.find((v) => v.id === normalized);
  return matched ?? ARABIC_SPEECH_VOICES[0];
}

const FEMALE_VOICE_HINTS = [
  "female",
  "woman",
  "hoda",
  "laila",
  "salma",
  "zariyah",
];

const MALE_VOICE_HINTS = [
  "male",
  "man",
  "hamed",
  "shakir",
  "tariq",
  "naayf",
  "maged",
];

/**
 * Memilih suara Web Speech API Arab pria jika perangkat memilikinya sebagai fallback offline.
 */
export function pickPreferredMaleSpeechVoice(
  langPrefix: "ar" = "ar"
): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  if (voices.length === 0) return null;

  const explicitMale = voices.find((v) => {
    const n = v.name.toLowerCase();
    return (
      MALE_VOICE_HINTS.some((h) => n.includes(h)) &&
      !FEMALE_VOICE_HINTS.some((h) => n.includes(h))
    );
  });
  if (explicitMale) return explicitMale;

  const nonFemale = voices.find(
    (v) => !FEMALE_VOICE_HINTS.some((h) => v.name.toLowerCase().includes(h))
  );
  return nonFemale ?? voices[0];
}
