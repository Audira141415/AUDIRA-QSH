export type ZakatFitrahMode = "beras" | "uang";
export type ZakatIncomePeriod = "bulanan" | "tahunan";

export const DEFAULT_GOLD_PRICE_PER_GRAM = 1_500_000;
export const DEFAULT_RICE_PRICE_PER_KG = 16_000;
export const NISHAB_GOLD_GRAMS = 85;
export const ZAKAT_RATE = 0.025;

export interface ZakatFitrahInput {
  peopleCount: number;
  mode: ZakatFitrahMode;
  ricePricePerKg?: number;
  kgPerPerson?: number;
}

export interface ZakatFitrahResult {
  peopleCount: number;
  kgPerPerson: number;
  totalRiceKg: number;
  totalCashIdr: number;
  mode: ZakatFitrahMode;
}

export function calculateZakatFitrah(
  input: ZakatFitrahInput
): ZakatFitrahResult {
  const peopleCount = Math.max(1, Math.trunc(Number.isFinite(input.peopleCount) ? input.peopleCount : 1));
  const kgPerPerson =
    Number.isFinite(input.kgPerPerson) && (input.kgPerPerson ?? 0) > 0
      ? Number(input.kgPerPerson)
      : 2.5;
  const ricePrice =
    Number.isFinite(input.ricePricePerKg) && (input.ricePricePerKg ?? 0) > 0
      ? Number(input.ricePricePerKg)
      : DEFAULT_RICE_PRICE_PER_KG;

  const totalRiceKg = Number((peopleCount * kgPerPerson).toFixed(2));
  const totalCashIdr = Math.round(totalRiceKg * ricePrice);

  return {
    peopleCount,
    kgPerPerson,
    totalRiceKg,
    totalCashIdr,
    mode: input.mode,
  };
}

export interface ZakatPenghasilanInput {
  monthlyIncome: number;
  otherIncome?: number;
  monthlyDebt?: number;
  goldPricePerGram?: number;
  period: ZakatIncomePeriod;
}

export interface ZakatCalculationResult {
  netAmount: number;
  nishabAmount: number;
  isWajib: boolean;
  zakatDue: number;
}

function safeNonNegative(n: number | undefined): number {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;
}

export function calculateZakatPenghasilan(
  input: ZakatPenghasilanInput
): ZakatCalculationResult {
  const goldPrice =
    safeNonNegative(input.goldPricePerGram) || DEFAULT_GOLD_PRICE_PER_GRAM;
  const monthlyNet = Math.max(
    0,
    safeNonNegative(input.monthlyIncome) +
      safeNonNegative(input.otherIncome) -
      safeNonNegative(input.monthlyDebt)
  );

  const multiplier = input.period === "tahunan" ? 12 : 1;
  const netAmount = monthlyNet * multiplier;
  const annualNishab = NISHAB_GOLD_GRAMS * goldPrice;
  const nishabAmount =
    input.period === "tahunan"
      ? annualNishab
      : Math.round(annualNishab / 12);

  const isWajib = netAmount >= nishabAmount && netAmount > 0;
  const zakatDue = isWajib ? Math.round(netAmount * ZAKAT_RATE) : 0;

  return {
    netAmount,
    nishabAmount,
    isWajib,
    zakatDue,
  };
}

export interface ZakatMaalInput {
  savings: number;
  investments?: number;
  receivables?: number;
  shortTermDebt?: number;
  goldPricePerGram?: number;
}

export function calculateZakatMaal(
  input: ZakatMaalInput
): ZakatCalculationResult {
  const goldPrice =
    safeNonNegative(input.goldPricePerGram) || DEFAULT_GOLD_PRICE_PER_GRAM;
  const grossAssets =
    safeNonNegative(input.savings) +
    safeNonNegative(input.investments) +
    safeNonNegative(input.receivables);
  const netAmount = Math.max(0, grossAssets - safeNonNegative(input.shortTermDebt));
  const nishabAmount = Math.round(NISHAB_GOLD_GRAMS * goldPrice);
  const isWajib = netAmount >= nishabAmount && netAmount > 0;
  const zakatDue = isWajib ? Math.round(netAmount * ZAKAT_RATE) : 0;

  return {
    netAmount,
    nishabAmount,
    isWajib,
    zakatDue,
  };
}

export interface ZakatEmasInput {
  goldGrams: number;
  goldPricePerGram?: number;
}

export interface ZakatEmasResult extends ZakatCalculationResult {
  goldGrams: number;
  zakatGrams: number;
}

export function calculateZakatEmas(input: ZakatEmasInput): ZakatEmasResult {
  const goldPrice =
    safeNonNegative(input.goldPricePerGram) || DEFAULT_GOLD_PRICE_PER_GRAM;
  const goldGrams = safeNonNegative(input.goldGrams);
  const netAmount = Math.round(goldGrams * goldPrice);
  const nishabAmount = Math.round(NISHAB_GOLD_GRAMS * goldPrice);
  const isWajib = goldGrams >= NISHAB_GOLD_GRAMS;
  const zakatGrams = isWajib ? Number((goldGrams * ZAKAT_RATE).toFixed(3)) : 0;
  const zakatDue = isWajib ? Math.round(netAmount * ZAKAT_RATE) : 0;

  return {
    goldGrams,
    zakatGrams,
    netAmount,
    nishabAmount,
    isWajib,
    zakatDue,
  };
}
