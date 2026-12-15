"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Compass, MapPin, Smartphone } from "lucide-react";
import { getQiblaInfo } from "@/lib/prayer-calc";
import { useHydrated } from "@/lib/use-hydrated";
import { useLocationStore } from "@/stores/locationStore";

interface DeviceOrientationWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function unwrapAngle(prev: number | null, nextNormalized: number): number {
  if (prev === null) return nextNormalized;
  const prevMod = normalizeDeg(prev);
  let delta = nextNormalized - prevMod;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return prev + delta;
}

function getScreenOrientationOffset(): number {
  if (typeof window === "undefined") return 0;
  const angle = window.screen?.orientation?.angle;
  return typeof angle === "number" && Number.isFinite(angle) ? angle : 0;
}

export default function QiblaPage() {
  const hydrated = useHydrated();
  const { cityName, lat, lng } = useLocationStore();
  const activeCityName = hydrated ? cityName : "Jakarta Pusat";
  const activeLat = hydrated ? lat : -6.1754;
  const activeLng = hydrated ? lng : 106.8272;
  const qibla = getQiblaInfo(activeLat, activeLng);

  const [heading, setHeading] = useState<number | null>(null);
  const [unwrappedHeading, setUnwrappedHeading] = useState<number | null>(null);
  const [sensorActive, setSensorActive] = useState(false);
  const [relativeOnlyWarning, setRelativeOnlyWarning] = useState(false);
  const [tiltWarning, setTiltWarning] = useState(false);
  const [needsIosPermission, setNeedsIosPermission] = useState(false);
  const [sensorError, setSensorError] = useState<string | null>(null);
  const hasAbsoluteRef = useRef(false);
  const unwrappedRef = useRef<number | null>(null);
  const iosListenerRef = useRef<((event: Event) => void) | null>(null);

  const applyHeading = useCallback((rawHeading: number) => {
    const compensated = normalizeDeg(rawHeading + getScreenOrientationOffset());
    const nextUnwrapped = unwrapAngle(unwrappedRef.current, compensated);
    unwrappedRef.current = nextUnwrapped;
    setHeading(compensated);
    setUnwrappedHeading(nextUnwrapped);
    setSensorActive(true);
    setRelativeOnlyWarning(false);
  }, []);

  const updateTiltState = useCallback((event: DeviceOrientationWithWebkit) => {
    if (
      typeof event.beta === "number" &&
      Number.isFinite(event.beta) &&
      typeof event.gamma === "number" &&
      Number.isFinite(event.gamma)
    ) {
      setTiltWarning(Math.abs(event.beta) > 45 || Math.abs(event.gamma) > 45);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const DOE = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };

    if (DOE && typeof DOE.requestPermission === "function") {
      setNeedsIosPermission(true);
      return () => {
        if (iosListenerRef.current) {
          window.removeEventListener("deviceorientation", iosListenerRef.current, true);
          iosListenerRef.current = null;
        }
      };
    }

    const handleAbsolute = (event: Event) => {
      const e = event as DeviceOrientationWithWebkit;
      updateTiltState(e);
      if (typeof e.webkitCompassHeading === "number") {
        hasAbsoluteRef.current = true;
        applyHeading(e.webkitCompassHeading);
      } else if (typeof e.alpha === "number") {
        hasAbsoluteRef.current = true;
        applyHeading(360 - e.alpha);
      }
    };

    const handleRelative = (event: Event) => {
      const e = event as DeviceOrientationWithWebkit;
      updateTiltState(e);
      if (e.absolute) {
        handleAbsolute(event);
        return;
      }
      if (hasAbsoluteRef.current) return;
      if (typeof e.webkitCompassHeading === "number") {
        hasAbsoluteRef.current = true;
        applyHeading(e.webkitCompassHeading);
      } else if (typeof e.alpha === "number") {
        setRelativeOnlyWarning(true);
      }
    };

    window.addEventListener("deviceorientationabsolute", handleAbsolute, true);
    window.addEventListener("deviceorientation", handleRelative, true);

    return () => {
      window.removeEventListener("deviceorientationabsolute", handleAbsolute, true);
      window.removeEventListener("deviceorientation", handleRelative, true);
      if (iosListenerRef.current) {
        window.removeEventListener("deviceorientation", iosListenerRef.current, true);
        iosListenerRef.current = null;
      }
    };
  }, [applyHeading, updateTiltState]);

  const requestIosCompass = async () => {
    try {
      const DOE = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (DOE?.requestPermission) {
        const res = await DOE.requestPermission();
        if (res === "granted") {
          setNeedsIosPermission(false);
          if (iosListenerRef.current) {
            window.removeEventListener("deviceorientation", iosListenerRef.current, true);
          }
          const listener = (event: Event) => {
            const e = event as DeviceOrientationWithWebkit;
            updateTiltState(e);
            if (typeof e.webkitCompassHeading === "number") {
              applyHeading(e.webkitCompassHeading);
            }
          };
          iosListenerRef.current = listener;
          window.addEventListener("deviceorientation", listener, true);
        } else {
          setSensorError("Izin sensor kompas ditolak.");
        }
      }
    } catch {
      setSensorError("Sensor kompas tidak tersedia di perangkat ini.");
    }
  };

  // Use continuous unwrapped angle for smooth rotation without 359°->0° spin jump
  const dialRotation = unwrappedHeading !== null ? -unwrappedHeading : 0;
  const needleRotation =
    unwrappedHeading !== null ? qibla.bearing - unwrappedHeading : qibla.bearing;

  const angleDiff =
    heading !== null
      ? Math.min(
          Math.abs(qibla.bearing - heading),
          360 - Math.abs(qibla.bearing - heading)
        )
      : null;

  const isAligned = angleDiff !== null && angleDiff <= 3 && !tiltWarning;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/sholat"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Jadwal Sholat</span>
        </Link>
        <Link
          href="/sholat"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]"
        >
          <MapPin className="h-3.5 w-3.5" />
          <span>{activeCityName}</span>
        </Link>
      </div>

      <header className="text-center">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Arah Kiblat
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Menghadap Masjidil Haram, Makkah Al-Mukarramah
        </p>
      </header>

      {/* Main Compass Card */}
      <section className="surface-card flex flex-col items-center rounded-3xl p-6 sm:p-8">
        {isAligned && (
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-4 py-1.5 text-xs font-bold text-[var(--accent)]">
            <CheckCircle2 className="h-4 w-4" />
            <span>Sejajar dengan Arah Kiblat</span>
          </div>
        )}

        {tiltWarning && sensorActive && (
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--gold-soft)] px-4 py-1.5 text-xs font-bold text-[var(--gold)]">
            <Smartphone className="h-4 w-4" />
            <span>Posisikan perangkat lebih datar agar kompas akurat</span>
          </div>
        )}

        <div className="relative flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
          <svg
            viewBox="0 0 280 280"
            className="h-full w-full"
            aria-label="Kompas Arah Kiblat"
          >
            {/* Outer dial */}
            <circle
              cx="140"
              cy="140"
              r="128"
              fill="var(--surface-muted)"
              stroke={isAligned ? "var(--accent)" : "var(--border)"}
              strokeWidth="3"
            />
            <circle
              cx="140"
              cy="140"
              r="102"
              fill="var(--surface)"
              stroke="var(--border)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Dial rotated with device heading when sensor active */}
            <g
              style={{
                transform: `rotate(${dialRotation}deg)`,
                transformOrigin: "140px 140px",
                transition: "transform 120ms linear",
              }}
            >
              <text
                x="140"
                y="26"
                textAnchor="middle"
                fill="var(--accent)"
                fontSize="13"
                fontWeight="700"
              >
                U
              </text>
              <text
                x="255"
                y="145"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="12"
                fontWeight="600"
              >
                T
              </text>
              <text
                x="140"
                y="264"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="12"
                fontWeight="600"
              >
                S
              </text>
              <text
                x="25"
                y="145"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="12"
                fontWeight="600"
              >
                B
              </text>
            </g>

            {/* Qibla Needle */}
            <g
              style={{
                transform: `rotate(${needleRotation}deg)`,
                transformOrigin: "140px 140px",
                transition: "transform 120ms linear",
              }}
            >
              <polygon points="140,34 152,140 128,140" fill="var(--gold)" />
              <polygon
                points="140,224 148,140 132,140"
                fill="var(--border)"
              />
              {/* Ka'bah marker at tip */}
              <rect
                x="131"
                y="26"
                width="18"
                height="18"
                rx="4"
                fill="var(--accent)"
                stroke="var(--gold)"
                strokeWidth="2"
              />
            </g>

            {/* Center hub */}
            <circle cx="140" cy="140" r="10" fill="var(--accent)" />
            <circle cx="140" cy="140" r="4" fill="var(--surface)" />
          </svg>
        </div>

        {/* Telemetry */}
        <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              Sudut Kiblat
            </p>
            <p className="tabular-nums mt-1 text-lg font-bold text-[var(--accent)]">
              {qibla.bearing}°
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              Arah
            </p>
            <p className="mt-1 text-sm font-bold text-[var(--text)]">
              {qibla.cardinal}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              Jarak Ka&apos;bah
            </p>
            <p className="tabular-nums mt-1 text-sm font-bold text-[var(--text)]">
              {qibla.distanceKm.toLocaleString("id-ID")} km
            </p>
          </div>
        </div>

        {needsIosPermission && (
          <button
            type="button"
            onClick={requestIosCompass}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)]"
          >
            <Smartphone className="h-4 w-4" />
            <span>Aktifkan Sensor Kompas</span>
          </button>
        )}

        {sensorError && (
          <p className="mt-4 text-xs text-red-600">{sensorError}</p>
        )}

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4 text-xs leading-relaxed text-[var(--text-muted)]">
          <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
          <div className="space-y-1.5">
            <p>
              {sensorActive
                ? "Sensor kompas aktif. Putar perangkat Anda secara mendatar hingga penanda Ka'bah berada tepat di atas dan sejajar."
                : relativeOnlyWarning
                ? `Perangkat hanya menyediakan orientasi relatif tanpa magnetometer Utara sejati, sehingga kompas otomatis dinonaktifkan untuk mencegah arah keliru. Gunakan panduan statis: dari Utara sejati (0°), arahkan ${qibla.bearing}° searah jarum jam (${qibla.cardinal}).`
                : `Perangkat tanpa sensor kompas (seperti desktop/laptop) menampilkan panduan statis: dari arah Utara sejati (0°), arahkan ${qibla.bearing}° searah jarum jam (${qibla.cardinal}).`}
            </p>
            <p className="text-[11px]">
              Kalibrasi sensor kompas dengan gerakan angka 8 dan jauhkan dari casing magnetik atau logam.{" "}
              <Link href="/penafian" className="font-semibold text-[var(--accent)] hover:underline">
                Penafian Akurasi Sensor
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
