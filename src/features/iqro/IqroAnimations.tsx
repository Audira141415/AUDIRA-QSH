"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Eraser,
  Link2,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import type { HijaiyahLetter, MakhrajGroup } from "@/data/iqro-data";

interface StrokeGlyphSpec {
  mainPaths: string[];
  dots: Array<{ cx: number; cy: number }>;
  hint: string;
}

/**
 * Right-to-left calligraphic stroke guides in a 200x200 viewBox for all 30 Hijaiyah letters.
 */
const LETTER_STROKE_MAP: Record<string, StrokeGlyphSpec> = {
  alif: {
    mainPaths: ["M 102 36 L 102 162"],
    dots: [],
    hint: "Tarik lurus dari atas ke bawah.",
  },
  ba: {
    mainPaths: ["M 156 96 Q 156 134 100 134 Q 44 134 44 96"],
    dots: [{ cx: 100, cy: 158 }],
    hint: "Mulai dari sisi kanan turun membentuk mangkuk ke kiri, lalu 1 titik di bawah.",
  },
  ta: {
    mainPaths: ["M 156 96 Q 156 134 100 134 Q 44 134 44 96"],
    dots: [{ cx: 112, cy: 76 }, { cx: 88, cy: 76 }],
    hint: "Bentuk mangkuk dari kanan ke kiri, lalu 2 titik di atas tengah.",
  },
  tsa: {
    mainPaths: ["M 156 96 Q 156 134 100 134 Q 44 134 44 96"],
    dots: [{ cx: 100, cy: 60 }, { cx: 115, cy: 78 }, { cx: 85, cy: 78 }],
    hint: "Bentuk mangkuk dari kanan ke kiri, lalu 3 titik segitiga di atas.",
  },
  jim: {
    mainPaths: ["M 74 68 L 136 68 Q 92 94 74 126 Q 66 164 114 166 Q 146 166 154 146"],
    dots: [{ cx: 106, cy: 126 }],
    hint: "Tarik garis kepala ke kanan lalu lengkung perut ke bawah, 1 titik di dalam perut.",
  },
  "ha-kecil": {
    mainPaths: ["M 74 68 L 136 68 Q 92 94 74 126 Q 66 164 114 166 Q 146 166 154 146"],
    dots: [],
    hint: "Tarik kepala lalu lengkung perut ke bawah tanpa titik.",
  },
  kha: {
    mainPaths: ["M 74 68 L 136 68 Q 92 94 74 126 Q 66 164 114 166 Q 146 166 154 146"],
    dots: [{ cx: 106, cy: 46 }],
    hint: "Sama seperti Ha, tambahkan 1 titik di atas kepala.",
  },
  dal: {
    mainPaths: ["M 84 62 Q 134 74 136 122 Q 136 142 74 140"],
    dots: [],
    hint: "Lengkung dari atas kanan turun lalu mendatar ke kiri.",
  },
  dzal: {
    mainPaths: ["M 84 62 Q 134 74 136 122 Q 136 142 74 140"],
    dots: [{ cx: 106, cy: 44 }],
    hint: "Lengkung seperti Dal ditambah 1 titik di atas.",
  },
  ra: {
    mainPaths: ["M 122 72 Q 130 124 88 156 L 62 162"],
    dots: [],
    hint: "Meluncur turun dari atas kanan melengkung halus ke kiri bawah.",
  },
  zai: {
    mainPaths: ["M 122 72 Q 130 124 88 156 L 62 162"],
    dots: [{ cx: 112, cy: 50 }],
    hint: "Bentuk seperti Ra ditambah 1 titik di atas.",
  },
  sin: {
    mainPaths: [
      "M 162 88 Q 154 118 142 90 Q 134 118 122 90 Q 112 142 82 146 Q 48 146 46 106",
    ],
    dots: [],
    hint: "Buat 3 lengkung gigi kecil dari kanan ke kiri, lalu mangkuk turun.",
  },
  syin: {
    mainPaths: [
      "M 162 88 Q 154 118 142 90 Q 134 118 122 90 Q 112 142 82 146 Q 48 146 46 106",
    ],
    dots: [{ cx: 140, cy: 56 }, { cx: 154, cy: 72 }, { cx: 126, cy: 72 }],
    hint: "Tiga gigi + mangkuk seperti Sin, ditambah 3 titik di atas gigi.",
  },
  shad: {
    mainPaths: [
      "M 114 110 Q 138 72 164 88 Q 168 112 114 112 Q 108 148 76 150 Q 44 150 44 108",
    ],
    dots: [],
    hint: "Buat lengkung kepala bulat dari kiri ke kanan, tutup ke bawah lalu buat mangkuk kiri.",
  },
  dhad: {
    mainPaths: [
      "M 114 110 Q 138 72 164 88 Q 168 112 114 112 Q 108 148 76 150 Q 44 150 44 108",
    ],
    dots: [{ cx: 140, cy: 58 }],
    hint: "Bentuk seperti Shad ditambah 1 titik di atas kepala kanan.",
  },
  tha: {
    mainPaths: [
      "M 102 116 Q 134 80 158 98 Q 162 120 72 120",
      "M 102 42 L 102 118",
    ],
    dots: [],
    hint: "Buat badan lengkung mendatar dulu, lalu tarik tiang lurus dari atas ke bawah.",
  },
  zha: {
    mainPaths: [
      "M 102 116 Q 134 80 158 98 Q 162 120 72 120",
      "M 102 42 L 102 118",
    ],
    dots: [{ cx: 134, cy: 62 }],
    hint: "Seperti Tha ditambah 1 titik di sisi kanan tiang.",
  },
  ain: {
    mainPaths: ["M 128 62 Q 86 58 84 86 Q 84 104 128 100 Q 74 114 78 152 Q 86 174 142 166"],
    dots: [],
    hint: "Lengkungan C kecil di atas lalu lengkungan besar mengarah ke bawah kanan.",
  },
  ghain: {
    mainPaths: ["M 128 62 Q 86 58 84 86 Q 84 104 128 100 Q 74 114 78 152 Q 86 174 142 166"],
    dots: [{ cx: 106, cy: 42 }],
    hint: "Sama seperti 'Ain ditambah 1 titik di atas kepala.",
  },
  fa: {
    mainPaths: ["M 142 96 Q 124 72 124 96 Q 124 112 146 106 Q 154 134 100 134 Q 48 134 48 102"],
    dots: [{ cx: 136, cy: 56 }],
    hint: "Buat kepala lingkaran kecil di kanan lalu tarik mangkuk ke kiri, 1 titik di atas.",
  },
  qaf: {
    mainPaths: ["M 136 92 Q 118 68 118 92 Q 118 108 140 104 Q 144 152 96 154 Q 54 154 54 110"],
    dots: [{ cx: 140, cy: 52 }, { cx: 114, cy: 52 }],
    hint: "Kepala lingkaran lalu mangkuk lebih dalam ke bawah, 2 titik di atas.",
  },
  kaf: {
    mainPaths: [
      "M 132 46 L 132 132 Q 132 146 58 144 Q 46 144 46 122",
      "M 106 86 Q 90 92 104 104 Q 88 112 106 114",
    ],
    dots: [],
    hint: "Tarik garis tegak dari atas ke kiri mendatar, lalu tulis hamzah kecil di dalam.",
  },
  lam: {
    mainPaths: ["M 132 44 L 132 124 Q 132 160 92 160 Q 58 160 58 122"],
    dots: [],
    hint: "Tarik lurus dari atas kanan turun membentuk kail melengkung ke kiri.",
  },
  mim: {
    mainPaths: ["M 116 96 Q 144 76 144 102 Q 144 116 110 112 L 86 112 L 86 166"],
    dots: [],
    hint: "Buat kepala kecil di kanan, geser ke kiri lalu tarik ekor lurus ke bawah.",
  },
  nun: {
    mainPaths: ["M 144 88 Q 144 152 100 152 Q 56 152 56 96"],
    dots: [{ cx: 100, cy: 84 }],
    hint: "Lengkung mangkuk dalam dari kanan ke kiri, 1 titik di tengah atas.",
  },
  wawu: {
    mainPaths: ["M 118 96 Q 94 74 96 98 Q 98 114 120 108 Q 124 142 86 158 L 68 162"],
    dots: [],
    hint: "Kepala bulat kecil di tengah lalu ekor meluncur turun ke kiri bawah.",
  },
  "ha-besar": {
    mainPaths: ["M 92 122 Q 132 62 146 112 Q 150 140 94 136 Q 66 132 76 104 Q 94 84 116 116"],
    dots: [],
    hint: "Tarik dari tengah melingkar luar membentuk simpul lembut tertutup.",
  },
  "lam-alif": {
    mainPaths: [
      "M 132 48 L 78 148 Q 100 156 124 148",
      "M 76 48 L 128 146",
    ],
    dots: [],
    hint: "Tarik miring dari kanan atas ke kiri bawah, lalu silangkan dari kiri atas ke kanan bawah.",
  },
  hamzah: {
    mainPaths: ["M 122 72 Q 82 70 84 96 Q 86 112 124 108 L 72 136"],
    dots: [],
    hint: "Lengkung C kecil lalu tarik miring singkat ke kiri bawah.",
  },
  ya: {
    mainPaths: ["M 128 74 Q 88 70 92 94 Q 100 110 138 110 Q 146 154 96 158 Q 52 158 52 114"],
    dots: [{ cx: 114, cy: 174 }, { cx: 88, cy: 174 }],
    hint: "Kepala melengkung seperti S ke kanan lalu mangkuk ke kiri, 2 titik di bawah.",
  },
};

export function HijaiyahWritingBoard({
  letter,
  arabicClass,
}: {
  letter: HijaiyahLetter;
  arabicClass: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const sizeRef = useRef(220);
  const [animKey, setAnimKey] = useState(0);
  const [traceCount, setTraceCount] = useState(0);

  const spec = LETTER_STROKE_MAP[letter.id] ?? {
    mainPaths: ["M 130 60 Q 100 120 70 140"],
    dots: [],
    hint: "Ikuti garis panduan huruf dari kanan ke kiri.",
  };

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    activePointerIdRef.current = null;
    lastPointRef.current = null;
    isDrawingRef.current = false;
    setTraceCount(0);
  }, []);

  // Reset board & replay stroke animation whenever active letter changes
  useEffect(() => {
    setAnimKey((k) => k + 1);
    clearCanvas();
  }, [letter.id, clearCanvas]);

  // Keep canvas scaled cleanly to layout & device pixel ratio via ResizeObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.max(180, Math.round(rect.width || 220));
      sizeRef.current = size;
      if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 8;
      }
    };

    syncSize();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => syncSize());
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scale = sizeRef.current / Math.max(1, rect.width);
    return {
      x: (e.clientX - rect.left) * scale,
      y: (e.clientY - rect.top) * scale,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    activePointerIdRef.current = e.pointerId;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore environments that do not support pointer capture
    }
    const accentColor =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--accent")
        .trim() || "#1b5e4b";
    ctx.strokeStyle = accentColor;
    ctx.fillStyle = accentColor;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 8;

    const { x, y } = getLocalCoords(e);
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    lastPointRef.current = { x, y };
    isDrawingRef.current = true;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (
      !isDrawingRef.current ||
      e.pointerId !== activePointerIdRef.current ||
      !lastPointRef.current
    ) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getLocalCoords(e);
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    lastPointRef.current = { x, y };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (
      !isDrawingRef.current ||
      e.pointerId !== activePointerIdRef.current
    ) {
      return;
    }
    activePointerIdRef.current = null;
    lastPointRef.current = null;
    isDrawingRef.current = false;
    setTraceCount((c) => c + 1);
  };

  return (
    <div className="surface-card flex flex-col justify-between rounded-3xl p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
              <PenTool className="h-3.5 w-3.5" />
              <span>Animasi &amp; Latihan Menulis</span>
            </span>
            <h3 className="mt-0.5 text-base font-bold text-[var(--text)]">
              Cara Tulis Huruf {letter.name}
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAnimKey((k) => k + 1)}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent)] hover:opacity-90"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulang Animasi</span>
            </button>
            <button
              type="button"
              onClick={clearCanvas}
              aria-label="Hapus coretan latihan"
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Hapus</span>
            </button>
          </div>
        </div>

        <p className="mt-1.5 text-xs text-[var(--text-muted)]">{spec.hint}</p>
      </div>

      {/* Interactive Drawing + Animated Stroke Guide */}
      <div className="my-4 flex justify-center">
        <div className="relative aspect-square w-52 overflow-hidden rounded-3xl border border-dashed border-[var(--border)] bg-[var(--bg)] sm:w-56">
          {/* Grid lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[var(--border)]/70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-[var(--border)]/70"
          />

          {/* Faint glyph watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-15"
          >
            <span className={`${arabicClass} text-[116px] leading-none text-[var(--text)]`}>
              {letter.letter}
            </span>
          </div>

          {/* Animated SVG stroke-draw guide */}
          <svg
            key={`${letter.id}-${animKey}`}
            viewBox="0 0 200 200"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {spec.mainPaths.map((d, idx) => (
              <path
                key={idx}
                d={d}
                pathLength={100}
                fill="none"
                stroke="var(--gold)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-stroke-draw"
                style={{
                  animationDelay: `${idx * 450}ms`,
                }}
              />
            ))}
            {spec.dots.map((dot, idx) => (
              <circle
                key={idx}
                cx={dot.cx}
                cy={dot.cy}
                r="7.5"
                fill="var(--gold)"
                className="animate-dot-pop"
                style={{
                  animationDelay: `${spec.mainPaths.length * 950 + idx * 180}ms`,
                }}
              />
            ))}
          </svg>

          {/* Finger / Mouse Tracing Canvas */}
          <canvas
            ref={canvasRef}
            aria-label={`Papan latihan menulis huruf ${letter.name}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative z-10 h-full w-full cursor-crosshair touch-none"
          />
        </div>
      </div>

      <p className="text-center text-[11px] font-medium text-[var(--text-muted)]">
        {traceCount > 0
          ? `Bagus! (${traceCount} goresan) — Ikuti garis emas dengan jari atau mouse.`
          : "Sentuh & tebalkan di kotak di atas mengikuti animasi garis emas (kanan → kiri)."}
      </p>
    </div>
  );
}

const MAKHRAJ_ZONES: Array<{
  group: MakhrajGroup;
  shortLabel: string;
  cx: number;
  cy: number;
}> = [
  { group: "Asy-Syafatan (Dua Bibir)", shortLabel: "Dua Bibir", cx: 66, cy: 108 },
  { group: "Al-Lisan (Lidah)", shortLabel: "Lidah", cx: 112, cy: 104 },
  { group: "Al-Jauf (Rongga Mulut)", shortLabel: "Rongga Mulut", cx: 130, cy: 84 },
  { group: "Al-Halq (Tenggorokan)", shortLabel: "Tenggorokan", cx: 158, cy: 146 },
];

export function MakhrajDiagramCard({ letter }: { letter: HijaiyahLetter }) {
  const activeZone =
    MAKHRAJ_ZONES.find((z) => z.group === letter.makhrajGroup) ??
    MAKHRAJ_ZONES[2];

  return (
    <div className="surface-card flex flex-col justify-between rounded-3xl p-5">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
          <Volume2 className="h-3.5 w-3.5" />
          <span>Animasi Titik Makhraj</span>
        </span>
        <h3 className="mt-0.5 text-base font-bold text-[var(--text)]">
          Tempat Keluar Suara: {activeZone.shortLabel}
        </h3>
      </div>

      {/* Schematic Vocal Tract SVG */}
      <div className="my-3 flex justify-center">
        <svg
          viewBox="0 0 240 190"
          role="img"
          aria-label={`Diagram makhraj huruf ${letter.name}: ${letter.makhrajGroup}`}
          className="h-44 w-full max-w-[260px]"
        >
          {/* Head & Vocal Tract Silhouette */}
          <path
            d="M 54 114 Q 44 108 56 96 Q 46 84 64 74 Q 68 38 118 28 Q 186 24 202 84 Q 210 124 186 164 L 186 180 L 136 180 L 136 154 Q 100 156 80 144 Q 64 134 62 122 Z"
            fill="var(--surface-muted)"
            stroke="var(--border)"
            strokeWidth="2"
          />

          {/* Oral cavity & Palate */}
          <path
            d="M 66 96 Q 112 72 152 94 Q 164 106 164 176 L 146 176 L 146 126 Q 108 128 70 118 Z"
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth="1.5"
          />

          {/* Tongue shape */}
          <path
            d="M 80 118 Q 112 96 142 114 Q 146 126 122 128 Q 92 128 80 118 Z"
            fill="var(--accent-soft)"
            stroke="var(--accent)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />

          {/* Upper & Lower Lips */}
          <circle cx="64" cy="98" r="5" fill="var(--gold-soft)" stroke="var(--gold)" strokeWidth="1.2" />
          <circle cx="64" cy="116" r="5" fill="var(--gold-soft)" stroke="var(--gold)" strokeWidth="1.2" />

          {/* Inactive zone dots */}
          {MAKHRAJ_ZONES.map((z) => {
            const isActive = z.group === letter.makhrajGroup;
            if (isActive) return null;
            return (
              <circle
                key={z.group}
                cx={z.cx}
                cy={z.cy}
                r="4.5"
                fill="var(--border)"
              />
            );
          })}

          {/* Active animated pulse ripple */}
          <circle
            key={`ripple-${letter.id}`}
            cx={activeZone.cx}
            cy={activeZone.cy}
            r="14"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.5"
            className="animate-makhraj-ripple"
          />
          <circle
            cx={activeZone.cx}
            cy={activeZone.cy}
            r="7.5"
            fill="var(--accent)"
            stroke="var(--surface)"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Zone Pills & Tip */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-1.5">
          {MAKHRAJ_ZONES.map((z) => {
            const isActive = z.group === letter.makhrajGroup;
            return (
              <span
                key={z.group}
                className={`rounded-xl border px-2.5 py-1 text-center text-[11px] font-semibold transition ${
                  isActive
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                }`}
              >
                {z.shortLabel}
              </span>
            );
          })}
        </div>

        <p className="rounded-xl bg-[var(--bg)] px-3 py-2 text-xs leading-relaxed text-[var(--text-muted)]">
          {letter.makhrajTip}
        </p>
      </div>
    </div>
  );
}

export function LetterJoinAnimator({
  letter,
  arabicClass,
}: {
  letter: HijaiyahLetter;
  arabicClass: string;
}) {
  const [joined, setJoined] = useState(true);

  useEffect(() => {
    setJoined(true);
  }, [letter.id]);

  const joinedWord =
    letter.id === "alif"
      ? "بَابٌ"
      : letter.id === "lam-alif"
      ? "سَلَامٌ"
      : letter.id === "hamzah"
      ? "سَأَلَ"
      : `بَ${letter.letter}َبَ`;

  const pieces =
    letter.id === "alif"
      ? ["بَ", "ا", "بٌ"]
      : letter.id === "lam-alif"
      ? ["سَ", "لَا", "مٌ"]
      : letter.id === "hamzah"
      ? ["سَ", "أَ", "لَ"]
      : ["بَ", `${letter.letter}َ`, "بَ"];

  return (
    <div className="surface-card rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            <Link2 className="h-3.5 w-3.5" />
            <span>Animasi Penyambungan Huruf</span>
          </span>
          <h3 className="mt-0.5 text-base font-bold text-[var(--text)]">
            Saat {letter.name} Berada di Tengah Kata
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setJoined((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:bg-[var(--accent-hover)]"
        >
          <span>{joined ? "Lihat Lepas (Terpisah)" : "Sambungkan Huruf"}</span>
        </button>
      </div>

      <div className="mt-4 flex min-h-24 flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
        {joined ? (
          <div className="animate-panel-enter text-center">
            <p className={`${arabicClass} text-4xl font-bold text-[var(--accent)] sm:text-5xl`}>
              {joinedWord}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-[var(--text-muted)]">
              {letter.forms.canConnectLeft
                ? `Huruf ${letter.name} menyambung dengan huruf kanan dan kirinya.`
                : `Huruf ${letter.name} menyambung dari kanan saja, lalu PUTUS di sebelah kiri.`}
            </p>
          </div>
        ) : (
          <div dir="rtl" className="animate-panel-enter flex items-center gap-3">
            {pieces.map((p, idx) => (
              <span
                key={idx}
                className={`${arabicClass} flex h-14 min-w-14 items-center justify-center rounded-2xl border px-3 text-3xl font-bold transition-transform duration-300 ${
                  idx === 1
                    ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                {p}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const MAD_PRESETS = [
  { id: "1h", beats: 1, label: "1 Harakat", title: "Pendek", sample: "بَ", latin: "ba (1 ketuk)" },
  { id: "2h", beats: 2, label: "2 Harakat", title: "Mad Thabi'i", sample: "بَا", latin: "bā (2 ketuk)" },
  { id: "4h", beats: 4, label: "4 Harakat", title: "Mad Wajib/Jaiz", sample: "جَآءَ", latin: "jā-a (4 ketuk)" },
  { id: "6h", beats: 6, label: "6 Harakat", title: "Mad Lazim", sample: "الٓمٓ", latin: "Alif · Lām · Mīm (6 ketuk)" },
] as const;

export function MadMetronomeWidget({ arabicClass }: { arabicClass: string }) {
  const [presetIdx, setPresetIdx] = useState(1);
  const [running, setRunning] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [tickNonce, setTickNonce] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const activePreset = MAD_PRESETS[presetIdx];

  const getOrCreateAudioCtx = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new AudioCtx();
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const playBeatTick = useCallback(
    async (isFirstBeat: boolean) => {
      const ctx = getOrCreateAudioCtx();
      if (!ctx) return;
      try {
        if (ctx.state === "suspended") {
          await ctx.resume();
        }
        if (ctx.state !== "running") return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(isFirstBeat ? 760 : 520, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.085);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
        osc.start();
        osc.stop(ctx.currentTime + 0.095);
      } catch {
        // Ignore Web Audio restriction
      }
    },
    [getOrCreateAudioCtx]
  );

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close().catch(() => {});
      }
      audioCtxRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!running) {
      setCurrentBeat(0);
      return;
    }

    let beat = 1;
    setCurrentBeat(1);
    setTickNonce((n) => n + 1);
    void playBeatTick(true);

    const timer = setInterval(() => {
      beat = (beat % activePreset.beats) + 1;
      setCurrentBeat(beat);
      setTickNonce((n) => n + 1);
      void playBeatTick(beat === 1);
    }, 560);

    return () => clearInterval(timer);
  }, [running, activePreset.beats, playBeatTick]);

  return (
    <section className="surface-card space-y-4 rounded-3xl p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Animasi Ketukan Panjang Bacaan (Mad)</span>
          </span>
          <h2 className="mt-0.5 text-base font-bold text-[var(--text)] sm:text-lg">
            Metronom Harakat Interaktif
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Latih ketukan panjang-pendek bacaan Al-Qur&apos;an secara teratur (1 harakat ≈ 1 ayunan jari).
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!running) {
              const ctx = getOrCreateAudioCtx();
              if (ctx && ctx.state === "suspended") {
                void ctx.resume().catch(() => {});
              }
            }
            setRunning((v) => !v);
          }}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] sm:self-center"
        >
          {running ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              <span>Hentikan Ketukan</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span>Mulai Ketukan</span>
            </>
          )}
        </button>
      </div>

      {/* Preset Chips */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {MAD_PRESETS.map((preset, idx) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => setPresetIdx(idx)}
            className={`rounded-xl border px-3 py-2 text-left transition ${
              presetIdx === idx
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--accent)]"
            }`}
          >
            <p className="text-xs font-bold">{preset.label}</p>
            <p className="text-[11px] opacity-85">{preset.title}</p>
          </button>
        ))}
      </div>

      {/* Live Beat Orbs */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center">
        <p className={`${arabicClass} text-4xl font-bold text-[var(--text)]`}>
          {activePreset.sample}
        </p>
        <p className="mt-1 text-xs font-semibold text-[var(--accent)]">
          {activePreset.latin}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {Array.from({ length: activePreset.beats }, (_, i) => {
            const beatNum = i + 1;
            const isLit = running && currentBeat === beatNum;
            const isPassed = running && currentBeat > beatNum;
            return (
              <div
                key={`${beatNum}-${isLit ? tickNonce : 0}`}
                className={`tabular-nums flex h-11 w-11 items-center justify-center rounded-full border text-sm font-bold transition-all ${
                  isLit
                    ? "animate-beat-pulse border-[var(--gold)] bg-[var(--gold)] text-[#0b1512] shadow-md"
                    : isPassed
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
                }`}
              >
                {beatNum}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const BURST_PARTICLES = [
  { tx: "0px", ty: "-44px", color: "bg-[var(--gold)]" },
  { tx: "32px", ty: "-32px", color: "bg-[var(--accent)]" },
  { tx: "44px", ty: "0px", color: "bg-[var(--gold)]" },
  { tx: "30px", ty: "30px", color: "bg-[var(--accent)]" },
  { tx: "0px", ty: "42px", color: "bg-[var(--gold)]" },
  { tx: "-30px", ty: "30px", color: "bg-[var(--accent)]" },
  { tx: "-44px", ty: "0px", color: "bg-[var(--gold)]" },
  { tx: "-32px", ty: "-32px", color: "bg-[var(--accent)]" },
];

export function CelebrationBurst({
  burstKey,
  label,
}: {
  burstKey: number;
  label: string;
}) {
  const [dismissedKey, setDismissedKey] = useState(0);

  useEffect(() => {
    if (burstKey <= 0) return;
    const timer = setTimeout(() => setDismissedKey(burstKey), 1600);
    return () => clearTimeout(timer);
  }, [burstKey]);

  if (burstKey <= 0 || dismissedKey === burstKey) return null;

  return (
    <div
      key={burstKey}
      aria-live="polite"
      className="pointer-events-none relative mx-auto flex h-0 w-fit items-center justify-center overflow-visible"
    >
      {BURST_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          style={
            {
              "--tx": p.tx,
              "--ty": p.ty,
            } as CSSProperties
          }
          className={`animate-sparkle-burst absolute h-2.5 w-2.5 rounded-full ${p.color}`}
        />
      ))}
      <span className="animate-panel-enter relative -top-3 rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-bold text-[var(--accent-foreground)] shadow-md">
        {label}
      </span>
    </div>
  );
}
