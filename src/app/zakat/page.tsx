"use client";

import { useState } from "react";
import Link from "next/link";
import { Calculator, CheckCircle2, Coins, Info, Scale, Users } from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import {
  DEFAULT_GOLD_PRICE_PER_GRAM,
  DEFAULT_RICE_PRICE_PER_KG,
  NISHAB_GOLD_GRAMS,
  calculateZakatEmas,
  calculateZakatFitrah,
  calculateZakatMaal,
  calculateZakatPenghasilan,
  type ZakatFitrahMode,
  type ZakatIncomePeriod,
} from "@/lib/zakat-calc";

type ZakatTab = "fitrah" | "penghasilan" | "maal" | "emas";

function formatRupiah(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

function parseNum(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const val = Number.parseFloat(cleaned);
  return Number.isFinite(val) ? val : 0;
}

const NIAT_ZAKAT_FITRAH = {
  id: "zakat-niat-fitrah",
  label: "Niat Zakat Fitrah (Diri Sendiri)",
  arabicText:
    "نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ نَفْسِيْ فَرْضًا لِلّٰهِ تَعَالَى",
  latinText:
    "Nawaitu an ukhrija zakaatal fithri 'an nafsii fardhan lillaahi ta'aalaa.",
  translationText:
    "Aku niat mengeluarkan zakat fitrah untuk diriku sendiri fardhu karena Allah Ta'ala.",
};

const NIAT_ZAKAT_MAAL = {
  id: "zakat-niat-maal",
  label: "Niat Zakat Maal / Penghasilan",
  arabicText:
    "نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ مَالِيْ فَرْضًا لِلّٰهِ تَعَالَى",
  latinText: "Nawaitu an ukhrija zakaata maalii fardhan lillaahi ta'aalaa.",
  translationText:
    "Aku niat mengeluarkan zakat hartaku fardhu karena Allah Ta'ala.",
};

export default function ZakatPage() {
  const [tab, setTab] = useState<ZakatTab>("fitrah");

  // Reference rates
  const [goldPrice, setGoldPrice] = useState(String(DEFAULT_GOLD_PRICE_PER_GRAM));
  const [ricePrice, setRicePrice] = useState(String(DEFAULT_RICE_PRICE_PER_KG));

  // Fitrah
  const [peopleCount, setPeopleCount] = useState("1");
  const [fitrahMode, setFitrahMode] = useState<ZakatFitrahMode>("uang");
  const [kgPerPerson, setKgPerPerson] = useState<"2.5" | "2.7">("2.5");

  // Penghasilan
  const [incomePeriod, setIncomePeriod] = useState<ZakatIncomePeriod>("bulanan");
  const [monthlyIncome, setMonthlyIncome] = useState("10000000");
  const [otherIncome, setOtherIncome] = useState("0");
  const [monthlyDebt, setMonthlyDebt] = useState("0");

  // Maal
  const [savings, setSavings] = useState("150000000");
  const [investments, setInvestments] = useState("0");
  const [receivables, setReceivables] = useState("0");
  const [shortTermDebt, setShortTermDebt] = useState("0");

  // Emas
  const [goldGrams, setGoldGrams] = useState("90");

  const activeGoldPrice = parseNum(goldPrice) || DEFAULT_GOLD_PRICE_PER_GRAM;
  const activeRicePrice = parseNum(ricePrice) || DEFAULT_RICE_PRICE_PER_KG;

  const fitrahRes = calculateZakatFitrah({
    peopleCount: parseNum(peopleCount) || 1,
    mode: fitrahMode,
    ricePricePerKg: activeRicePrice,
    kgPerPerson: Number(kgPerPerson),
  });

  const penghasilanRes = calculateZakatPenghasilan({
    monthlyIncome: parseNum(monthlyIncome),
    otherIncome: parseNum(otherIncome),
    monthlyDebt: parseNum(monthlyDebt),
    goldPricePerGram: activeGoldPrice,
    period: incomePeriod,
  });

  const maalRes = calculateZakatMaal({
    savings: parseNum(savings),
    investments: parseNum(investments),
    receivables: parseNum(receivables),
    shortTermDebt: parseNum(shortTermDebt),
    goldPricePerGram: activeGoldPrice,
  });

  const emasRes = calculateZakatEmas({
    goldGrams: parseNum(goldGrams),
    goldPricePerGram: activeGoldPrice,
  });

  const activeNiat = tab === "fitrah" ? NIAT_ZAKAT_FITRAH : NIAT_ZAKAT_MAAL;

  return (
    <div className="space-y-6">
      <header>
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
          <Calculator className="h-3.5 w-3.5" />
          <span>Kalkulator Zakat</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Hitung Zakat Fitrah, Penghasilan &amp; Maal
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Perhitungan nishab 85 gram emas (2,5%) serta panduan zakat fitrah 2,5–2,7 kg beras per jiwa.
        </p>
      </header>

      {/* Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-3">
        {[
          { id: "fitrah" as const, label: "Zakat Fitrah", icon: Users },
          { id: "penghasilan" as const, label: "Penghasilan", icon: Coins },
          { id: "maal" as const, label: "Zakat Maal", icon: Scale },
          { id: "emas" as const, label: "Zakat Emas", icon: Calculator },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                active
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Reference Price Settings */}
      <section className="surface-card grid gap-3 rounded-2xl p-4 sm:grid-cols-2">
        {tab === "fitrah" ? (
          <>
            <div>
              <label
                htmlFor="zakat-rice-price"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Harga Beras / kg (Rp)
              </label>
              <input
                id="zakat-rice-price"
                type="number"
                min={1000}
                step={500}
                value={ricePrice}
                onChange={(e) => setRicePrice(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <span className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                Takaran Beras per Jiwa
              </span>
              <div className="flex gap-2">
                {(["2.5", "2.7"] as const).map((kg) => (
                  <button
                    key={kg}
                    type="button"
                    onClick={() => setKgPerPerson(kg)}
                    className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      kgPerPerson === kg
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                    }`}
                  >
                    {kg} kg (Baznas)
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <div>
              <label
                htmlFor="zakat-gold-price"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Harga Emas Antam / gram (Rp)
              </label>
              <input
                id="zakat-gold-price"
                type="number"
                min={100000}
                step={10000}
                value={goldPrice}
                onChange={(e) => setGoldPrice(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div className="flex flex-col justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                Nishab Tahunan ({NISHAB_GOLD_GRAMS}g Emas)
              </p>
              <p className="tabular-nums text-sm font-bold text-[var(--gold)]">
                {formatRupiah(NISHAB_GOLD_GRAMS * activeGoldPrice)}
              </p>
            </div>
          </>
        )}
      </section>

      {/* Calculator Form & Result */}
      {tab === "fitrah" && (
        <section className="surface-card space-y-4 rounded-3xl p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fitrah-people"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Jumlah Jiwa (Tanggungan Keluarga)
              </label>
              <input
                id="fitrah-people"
                type="number"
                min={1}
                value={peopleCount}
                onChange={(e) => setPeopleCount(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm font-semibold focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <span className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                Bentuk Penyaluran
              </span>
              <div className="flex gap-2">
                {(
                  [
                    { id: "uang", label: "Uang Tunai" },
                    { id: "beras", label: "Beras Pokok" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setFitrahMode(m.id)}
                    className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      fitrahMode === m.id
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              Total Zakat Fitrah ({fitrahRes.peopleCount} Jiwa)
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[var(--text)]">
              {fitrahRes.mode === "beras"
                ? `${fitrahRes.totalRiceKg} kg Beras`
                : formatRupiah(fitrahRes.totalCashIdr)}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Setara {fitrahRes.totalRiceKg} kg beras atau {formatRupiah(fitrahRes.totalCashIdr)} ({fitrahRes.kgPerPerson} kg × {fitrahRes.peopleCount} jiwa).
            </p>
          </div>
        </section>
      )}

      {tab === "penghasilan" && (
        <section className="surface-card space-y-4 rounded-3xl p-5">
          <div className="flex gap-2">
            {(
              [
                { id: "bulanan", label: "Hitung Bulanan" },
                { id: "tahunan", label: "Hitung Tahunan (×12)" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setIncomePeriod(p.id)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  incomePeriod === p.id
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="inc-main"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Gaji / Penghasilan per Bulan (Rp)
              </label>
              <input
                id="inc-main"
                type="number"
                min={0}
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label
                htmlFor="inc-other"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Bonus / Penghasilan Lain per Bulan
              </label>
              <input
                id="inc-other"
                type="number"
                min={0}
                value={otherIncome}
                onChange={(e) => setOtherIncome(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label
                htmlFor="inc-debt"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Cicilan / Kebutuhan Pokok Jatuh Tempo
              </label>
              <input
                id="inc-debt"
                type="number"
                min={0}
                value={monthlyDebt}
                onChange={(e) => setMonthlyDebt(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold"
              />
            </div>
          </div>

          <ZakatResultCard
            title={`Zakat Penghasilan (${incomePeriod === "tahunan" ? "Tahunan" : "Bulanan"})`}
            netAmount={penghasilanRes.netAmount}
            nishabAmount={penghasilanRes.nishabAmount}
            isWajib={penghasilanRes.isWajib}
            zakatDue={penghasilanRes.zakatDue}
          />
        </section>
      )}

      {tab === "maal" && (
        <section className="surface-card space-y-4 rounded-3xl p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="maal-savings"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Tabungan / Deposito / Uang Tunai (Rp)
              </label>
              <input
                id="maal-savings"
                type="number"
                min={0}
                value={savings}
                onChange={(e) => setSavings(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label
                htmlFor="maal-inv"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Saham / Reksa Dana / Aset Dagang (Rp)
              </label>
              <input
                id="maal-inv"
                type="number"
                min={0}
                value={investments}
                onChange={(e) => setInvestments(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label
                htmlFor="maal-rec"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Piutang Lancar yang Diharap Kembali (Rp)
              </label>
              <input
                id="maal-rec"
                type="number"
                min={0}
                value={receivables}
                onChange={(e) => setReceivables(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label
                htmlFor="maal-debt"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Utang Jangka Pendek Jatuh Tempo (Rp)
              </label>
              <input
                id="maal-debt"
                type="number"
                min={0}
                value={shortTermDebt}
                onChange={(e) => setShortTermDebt(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold"
              />
            </div>
          </div>

          <ZakatResultCard
            title="Zakat Maal (Harta Tersimpan ≥ 1 Haul)"
            netAmount={maalRes.netAmount}
            nishabAmount={maalRes.nishabAmount}
            isWajib={maalRes.isWajib}
            zakatDue={maalRes.zakatDue}
          />
        </section>
      )}

      {tab === "emas" && (
        <section className="surface-card space-y-4 rounded-3xl p-5">
          <div>
            <label
              htmlFor="emas-grams"
              className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
            >
              Total Berat Emas Milik Sendiri (gram, ≥ 1 tahun haul)
            </label>
            <input
              id="emas-grams"
              type="number"
              min={0}
              step={0.5}
              value={goldGrams}
              onChange={(e) => setGoldGrams(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>

          <ZakatResultCard
            title={`Zakat Emas (${emasRes.goldGrams}g · ${
              emasRes.isWajib ? `${emasRes.zakatGrams}g zakat` : "Di bawah 85g"
            })`}
            netAmount={emasRes.netAmount}
            nishabAmount={emasRes.nishabAmount}
            isWajib={emasRes.isWajib}
            zakatDue={emasRes.zakatDue}
          />
        </section>
      )}

      {/* Niat Zakat */}
      <section className="surface-card space-y-3 rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
              Bacaan Niat
            </p>
            <h2 className="text-base font-bold text-[var(--text)]">
              {activeNiat.label}
            </h2>
          </div>
          <SpeakButton item={activeNiat} label="Dengar Arab" />
        </div>

        <p className="font-arabic text-right text-2xl leading-loose text-[var(--text)]">
          {activeNiat.arabicText}
        </p>
        <p className="text-xs italic text-[var(--accent)]">
          {activeNiat.latinText}
        </p>
        <p className="text-xs leading-relaxed text-[var(--text-muted)]">
          &ldquo;{activeNiat.translationText}&rdquo;
        </p>
      </section>

      <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-4 py-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
        Catatan: Hasil kalkulator ini merupakan estimasi alat bantu berdasarkan harga acuan yang Anda masukkan, bukan ketetapan resmi pajak/amil. Untuk kasus harta kompleks, rujuk BAZNAS, LAZ resmi, atau ulama setempat.{" "}
        <Link href="/penafian" className="font-semibold text-[var(--accent)] hover:underline">
          Baca Penafian Lengkap
        </Link>
      </p>
    </div>
  );
}

function ZakatResultCard({
  title,
  netAmount,
  nishabAmount,
  isWajib,
  zakatDue,
}: {
  title: string;
  netAmount: number;
  nishabAmount: number;
  isWajib: boolean;
  zakatDue: number;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        isWajib
          ? "border-[var(--accent)]/40 bg-[var(--accent-soft)]"
          : "border-[var(--border)] bg-[var(--bg)]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {title}
        </p>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            isWajib
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--surface-muted)] text-[var(--text-muted)]"
          }`}
        >
          {isWajib ? (
            <>
              <CheckCircle2 className="h-3 w-3" />
              <span>Wajib Zakat</span>
            </>
          ) : (
            <>
              <Info className="h-3 w-3" />
              <span>Belum Mencapai Nishab</span>
            </>
          )}
        </span>
      </div>

      <p className="tabular-nums mt-2 text-2xl font-extrabold text-[var(--text)]">
        {formatRupiah(zakatDue)}
      </p>

      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[var(--text-muted)]">
        <span>Harta/Penghasilan Bersih: {formatRupiah(netAmount)}</span>
        <span>Nishab: {formatRupiah(nishabAmount)}</span>
      </div>
    </div>
  );
}
