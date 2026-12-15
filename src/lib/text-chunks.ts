const ARABIC_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

/**
 * Checks whether the given string contains Arabic script characters.
 */
export function hasArabicChars(text: string): boolean {
  return ARABIC_SCRIPT_RE.test(text);
}

/**
 * Normalizes Uthmani marks, kashida, editorial notes, and repetition markers
 * into clean Arabic text optimized for TTS pronunciation (never for display).
 */
export function cleanArabicForSpeech(raw: string): string {
  return raw
    .replace(/\r?\n+/g, "، ")
    .replace(/۝/g, "، ")
    .replace(/\(\s*[\d٠-٩]+\s*[×xX]?\s*\)/g, " ")
    .replace(/\(\s*بِاسْمِهِ\s*\)/g, " ")
    .replace(/\(([^)]+)\)/g, " $1 ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\s*\/\s*/g, "، أَوْ ")
    .replace(/\u0640/g, "")
    .replace(/\u0627\u0670/g, "آ")
    .replace(/(الل[\u064E\u0651]{0,2})\u0670(ه)/g, "$1$2")
    .replace(/(لِل[\u064E\u0651]{0,2})\u0670(ه)/g, "$1$2")
    .replace(/إِلٰه/g, "إِلَاه")
    .replace(/(ر[\u064E\u0651]{0,2}حْم)\u0670(ن)/g, "$1ا$2")
    .replace(/(ه\u064E?)\u0670(ذَا|ذِهِ)/g, "$1$2")
    .replace(/ذٰلِكَ/g, "ذَلِكَ")
    .replace(/السَّمٰوٰت/g, "السَّمَاوَات")
    .replace(/السَّمٰوَات/g, "السَّمَاوَات")
    .replace(/سَمٰوٰت/g, "سَمَاوَات")
    .replace(/[·←→]/g, "، ")
    .replace(/\u0670/g, "")
    .replace(/[\u06D6-\u06ED]/g, "")
    .replace(/\.{2,}/g, " ")
    .replace(/\s*،\s*(?:،\s*)+/g, "، ")
    .replace(/\s+/g, " ")
    .replace(/^[،\s]+|[،\s]+$/g, "")
    .trim();
}

const HARAKAT_MARKS_RE = /[\u064B-\u065F\u0670]/g;
const SHORT_ARABIC_SYLLABLE_RE = /^[\u0621-\u064A]{1,2}$/;

/**
 * Normalizes Arabic text for TTS and inserts short Arabic pauses between
 * standalone 1-2 letter Iqro syllables so harakat pronunciation stays distinct.
 */
export function formatArabicForTts(raw: string): string {
  const cleaned = cleanArabicForSpeech(raw);
  if (!cleaned || /[،؛.!?:]/.test(cleaned)) {
    return cleaned;
  }

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length < 2 || tokens.length > 8) {
    return cleaned;
  }

  const allShortSyllables = tokens.every((token) =>
    SHORT_ARABIC_SYLLABLE_RE.test(token.replace(HARAKAT_MARKS_RE, ""))
  );

  return allShortSyllables ? tokens.join("، ") : cleaned;
}

export function splitTextChunks(
  cleaned: string,
  maxLen = 170
): string[] {
  const text = cleaned.trim();
  if (!text) return [];
  if (text.length <= maxLen) return [text];

  const chunks: string[] = [];
  const sentences = text.split(/(?<=[.!?،؛:])\s+/);

  let current = "";
  for (const sentence of sentences) {
    const piece = sentence.trim();
    if (!piece) continue;
    if ((current + " " + piece).trim().length <= maxLen) {
      current = current ? `${current} ${piece}` : piece;
    } else {
      if (current) {
        chunks.push(current.trim());
        current = "";
      }
      if (piece.length <= maxLen) {
        current = piece;
      } else {
        const words = piece.split(/\s+/);
        for (const word of words) {
          if (word.length > maxLen) {
            if (current) {
              chunks.push(current.trim());
              current = "";
            }
            for (let i = 0; i < word.length; i += maxLen) {
              chunks.push(word.slice(i, i + maxLen));
            }
            continue;
          }
          if ((current + " " + word).trim().length <= maxLen) {
            current = current ? `${current} ${word}` : word;
          } else {
            if (current) chunks.push(current.trim());
            current = word;
          }
        }
      }
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}
