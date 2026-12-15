import { describe, expect, it } from "vitest";
import {
  cleanArabicForSpeech,
  formatArabicForTts,
  hasArabicChars,
  splitTextChunks,
} from "@/lib/text-chunks";

describe("text-chunks", () => {
  it("detects Arabic script characters accurately", () => {
    expect(hasArabicChars("بِسْمِ اللّٰهِ")).toBe(true);
    expect(hasArabicChars("Bismillah")).toBe(false);
    expect(hasArabicChars("12345")).toBe(false);
  });

  it("cleans editorial markers and kashida for TTS", () => {
    const cleaned = cleanArabicForSpeech("سُبْحَانَ اللّٰهِ (3×) ـ أَوْ [catatan]");
    expect(cleaned).not.toContain("(3×)");
    expect(cleaned).not.toContain("ـ");
    expect(cleaned).not.toContain("[catatan]");
  });

  it("splits long text within maxLen boundaries", () => {
    const sample = Array.from({ length: 12 }, () => "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ.").join(" ");
    const chunks = splitTextChunks(sample, 100);
    expect(chunks.length).toBeGreaterThan(1);
    for (const c of chunks) {
      expect(c.length).toBeLessThanOrEqual(100);
    }
  });

  it("inserts pauses between standalone Iqro harakat syllables while keeping normal sentences intact", () => {
    expect(formatArabicForTts("أَ بَ تَ")).toBe("أَ، بَ، تَ");
    expect(formatArabicForTts("أَ تَ جَ خَ")).toBe("أَ، تَ، جَ، خَ");
    const sentence = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ";
    expect(formatArabicForTts(sentence)).toBe(cleanArabicForSpeech(sentence));
    expect(formatArabicForTts(sentence)).not.toContain("،");
  });
});
