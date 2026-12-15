import { describe, expect, it } from "vitest";
import {
  formatCycleLabel,
  isIqroVolumeFree,
  isMuadzinFree,
  isQariFree,
} from "@/lib/entitlements";

describe("entitlements", () => {
  it("enforces free Qari limits (05 & 03 free, others Pro)", () => {
    expect(isQariFree("05")).toBe(true);
    expect(isQariFree("03")).toBe(true);
    expect(isQariFree("01")).toBe(false);
    expect(isQariFree("06")).toBe(false);
  });

  it("enforces free Muadzin limits (makkah free, others Pro)", () => {
    expect(isMuadzinFree("makkah")).toBe(true);
    expect(isMuadzinFree("madinah")).toBe(false);
    expect(isMuadzinFree("qatami")).toBe(false);
  });

  it("enforces free Iqro volumes 1-2 only", () => {
    expect(isIqroVolumeFree(1)).toBe(true);
    expect(isIqroVolumeFree(2)).toBe(true);
    expect(isIqroVolumeFree(3)).toBe(false);
    expect(isIqroVolumeFree(6)).toBe(false);
  });

  it("formats billing cycle labels cleanly", () => {
    expect(formatCycleLabel("monthly")).toBe("Bulanan");
    expect(formatCycleLabel("yearly")).toBe("Tahunan");
    expect(formatCycleLabel("lifetime")).toBe("Lifetime (Selamanya)");
    expect(formatCycleLabel("trial")).toBe("Uji Coba 7 Hari");
    expect(formatCycleLabel(null)).toBe("Gratis");
  });
});
