import { describe, expect, it } from "vitest";
import {
  calculateZakatEmas,
  calculateZakatFitrah,
  calculateZakatMaal,
  calculateZakatPenghasilan,
} from "@/lib/zakat-calc";

describe("zakat-calc", () => {
  it("calculates Zakat Fitrah for multiple family members", () => {
    const res = calculateZakatFitrah({
      peopleCount: 4,
      mode: "uang",
      ricePricePerKg: 16_000,
      kgPerPerson: 2.5,
    });
    expect(res.totalRiceKg).toBe(10);
    expect(res.totalCashIdr).toBe(160_000);
  });

  it("evaluates Zakat Penghasilan against monthly and annual nishab", () => {
    const below = calculateZakatPenghasilan({
      monthlyIncome: 5_000_000,
      goldPricePerGram: 1_500_000,
      period: "bulanan",
    });
    expect(below.isWajib).toBe(false);
    expect(below.zakatDue).toBe(0);

    const above = calculateZakatPenghasilan({
      monthlyIncome: 15_000_000,
      goldPricePerGram: 1_500_000,
      period: "bulanan",
    });
    expect(above.isWajib).toBe(true);
    expect(above.zakatDue).toBe(375_000);
  });

  it("evaluates Zakat Maal deducting short-term debt", () => {
    const res = calculateZakatMaal({
      savings: 150_000_000,
      investments: 20_000_000,
      shortTermDebt: 30_000_000,
      goldPricePerGram: 1_500_000, // nishab 85 * 1.5M = 127.5M
    });
    expect(res.netAmount).toBe(140_000_000);
    expect(res.isWajib).toBe(true);
    expect(res.zakatDue).toBe(3_500_000);
  });

  it("evaluates Zakat Emas at 85g threshold", () => {
    const below = calculateZakatEmas({ goldGrams: 84, goldPricePerGram: 1_500_000 });
    expect(below.isWajib).toBe(false);

    const exact = calculateZakatEmas({ goldGrams: 100, goldPricePerGram: 1_500_000 });
    expect(exact.isWajib).toBe(true);
    expect(exact.zakatGrams).toBe(2.5);
    expect(exact.zakatDue).toBe(3_750_000);
  });
});
