import { describe, expect, it } from "vitest";
import { TAJWID_RULES, segmentWordTajwid } from "@/lib/tajwid";

describe("tajwid", () => {
  it("detects Ghunnah on Nun/Mim with Shaddah", () => {
    const segs = segmentWordTajwid("إِنَّ");
    expect(segs.some((s) => s.rule === "ghunnah")).toBe(true);
  });

  it("detects Qalqalah on sukun Qalqalah letters", () => {
    const segs = segmentWordTajwid("أَحَدْ");
    expect(segs.some((s) => s.rule === "qalqalah")).toBe(true);
  });

  it("distinguishes Idgham Bighunnah and Idgham Bilaghunnah across words", () => {
    const bighunnah = segmentWordTajwid("مَنْ", "يَقُولُ");
    const bilaghunnah = segmentWordTajwid("مِنْ", "رَبِّكَ");
    expect(bighunnah.some((s) => s.rule === "idgham")).toBe(true);
    expect(bilaghunnah.some((s) => s.rule === "idgham_bila")).toBe(true);
  });

  it("preserves Izhar Mutlaq inside a single word (Ad-Dunya)", () => {
    const segs = segmentWordTajwid("الدُّنْيَا");
    expect(segs.some((s) => s.rule === "idgham")).toBe(false);
  });

  it("detects Mim Sukun rules (Ikhfa Syafawi & Idgham Mimi)", () => {
    const syafawi = segmentWordTajwid("تَرْمِيهِمْ", "بِحِجَارَةٍ");
    const mimi = segmentWordTajwid("لَهُمْ", "مَغْفِرَةٌ");
    expect(syafawi.some((s) => s.rule === "mim_sukun")).toBe(true);
    expect(mimi.some((s) => s.rule === "mim_sukun")).toBe(true);
  });

  it("includes metadata for all 8 Tajwid rules", () => {
    expect(TAJWID_RULES).toHaveLength(8);
  });
});
