import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { resolveCartesiaVoice } from "@/data/tts-voices";
import { hasArabicChars, splitTextChunks } from "@/lib/text-chunks";

export const runtime = "nodejs";

const MAX_TTS_LENGTH = 650;
const MEMORY_CACHE_LIMIT = 200;
const DISK_CACHE_MAX_FILES = 400;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQ = 60;
const CACHE_DIR = path.join(process.cwd(), ".cache", "tts");

const memoryCache = new Map<string, Buffer>();
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(request: Request): boolean {
  const fwd = request.headers.get("x-forwarded-for");
  const ip =
    (fwd ? fwd.split(",")[0]?.trim() : "") ||
    request.headers.get("x-real-ip") ||
    "local";
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    if (rateLimitMap.size > 500) {
      for (const [k, v] of rateLimitMap.entries()) {
        if (now > v.resetAt) rateLimitMap.delete(k);
      }
    }
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQ) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getAllowedCorsOrigin(request: Request): {
  allowed: boolean;
  corsOrigin: string | null;
} {
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  const allowedExternalOrigins = new Set<string>([
    "https://localhost",
    "http://localhost",
    "capacitor://localhost",
  ]);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) {
    try {
      allowedExternalOrigins.add(new URL(appUrl).origin);
    } catch {
      // Ignore invalid configured app URL
    }
  }

  if (origin) {
    try {
      const parsedOrigin = new URL(origin);
      if (host && parsedOrigin.host === host) {
        return { allowed: true, corsOrigin: null };
      }
      if (allowedExternalOrigins.has(parsedOrigin.origin)) {
        return { allowed: true, corsOrigin: parsedOrigin.origin };
      }
      return { allowed: false, corsOrigin: null };
    } catch {
      return { allowed: false, corsOrigin: null };
    }
  }

  if (referer && host) {
    try {
      const parsedReferer = new URL(referer);
      if (
        parsedReferer.host !== host &&
        !allowedExternalOrigins.has(parsedReferer.origin)
      ) {
        return { allowed: false, corsOrigin: null };
      }
    } catch {
      return { allowed: false, corsOrigin: null };
    }
  }

  return { allowed: true, corsOrigin: null };
}

function buildCorsHeaders(corsOrigin: string | null): Record<string, string> {
  if (!corsOrigin) {
    return { Vary: "Origin" };
  }
  return {
    "Access-Control-Allow-Origin": corsOrigin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

export async function OPTIONS(request: Request) {
  const { allowed, corsOrigin } = getAllowedCorsOrigin(request);
  if (!allowed) {
    return NextResponse.json(
      { error: "Origin permintaan tidak diizinkan." },
      { status: 403 }
    );
  }
  return new NextResponse(null, {
    status: 204,
    headers: buildCorsHeaders(corsOrigin),
  });
}

function getCacheKey(lang: string, voiceKey: string, text: string): string {
  return crypto
    .createHash("sha256")
    .update(`sonic3:${lang}:${voiceKey}:${text}`)
    .digest("hex");
}

function setMemoryCache(key: string, buf: Buffer): void {
  if (memoryCache.size >= MEMORY_CACHE_LIMIT) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) memoryCache.delete(oldestKey);
  }
  memoryCache.set(key, buf);
}

async function readDiskCache(key: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(path.join(CACHE_DIR, `${key}.mp3`));
  } catch {
    return null;
  }
}

async function writeDiskCache(key: string, buf: Buffer): Promise<void> {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(path.join(CACHE_DIR, `${key}.mp3`), buf);

    const entries = await fs.readdir(CACHE_DIR);
    if (entries.length > DISK_CACHE_MAX_FILES) {
      const stats = await Promise.all(
        entries
          .filter((name) => name.endsWith(".mp3"))
          .map(async (name) => {
            const p = path.join(CACHE_DIR, name);
            const st = await fs.stat(p).catch(() => null);
            return st ? { path: p, mtimeMs: st.mtimeMs } : null;
          })
      );
      const sorted = stats
        .filter((s): s is { path: string; mtimeMs: number } => Boolean(s))
        .sort((a, b) => a.mtimeMs - b.mtimeMs);
      const excess = sorted.length - DISK_CACHE_MAX_FILES;
      for (let i = 0; i < excess; i++) {
        await fs.unlink(sorted[i].path).catch(() => {});
      }
    }
  } catch {
    // Ignore disk cache write errors in read-only environments
  }
}

async function synthesizeWithCartesia(
  text: string,
  voiceId: string,
  speed: number
): Promise<Buffer | null> {
  const apiKey = process.env.CARTESIA_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch("https://api.cartesia.ai/tts/bytes", {
      method: "POST",
      headers: {
        "X-API-Key": apiKey,
        "Cartesia-Version": "2025-04-16",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model_id: "sonic-3",
        transcript: text,
        voice: { mode: "id", id: voiceId },
        language: "ar",
        output_format: {
          container: "mp3",
          bit_rate: 128000,
          sample_rate: 44100,
        },
        generation_config: { speed },
      }),
      signal: AbortSignal.timeout(12_000),
    });

    if (!res.ok) return null;
    const arrayBuf = await res.arrayBuffer();
    return arrayBuf.byteLength > 0 ? Buffer.from(arrayBuf) : null;
  } catch {
    return null;
  }
}

async function synthesizeFallbackGoogle(text: string): Promise<Buffer | null> {
  try {
    const chunks = splitTextChunks(text, 180);
    if (chunks.length === 0) return null;

    const totalSignal = AbortSignal.timeout(15_000);
    const buffers: Buffer[] = [];
    for (const chunk of chunks) {
      const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${encodeURIComponent(
        chunk
      )}`;
      const res = await fetch(upstreamUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          Referer: "https://translate.google.com/",
        },
        signal: totalSignal,
      });
      if (!res.ok) return null;
      buffers.push(Buffer.from(await res.arrayBuffer()));
    }
    return Buffer.concat(buffers);
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { allowed, corsOrigin } = getAllowedCorsOrigin(request);
  const corsHeaders = buildCorsHeaders(corsOrigin);

  if (!allowed) {
    return NextResponse.json(
      { error: "Origin permintaan tidak diizinkan." },
      { status: 403, headers: corsHeaders }
    );
  }

  if (!checkRateLimit(request)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan audio. Coba lagi sebentar." },
      { status: 429, headers: corsHeaders }
    );
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  const voiceParam = searchParams.get("v");

  if (!q) {
    return NextResponse.json(
      { error: "Teks pelafalan tidak boleh kosong." },
      { status: 400, headers: corsHeaders }
    );
  }

  if (q.length > MAX_TTS_LENGTH) {
    return NextResponse.json(
      { error: `Teks per segmen maksimal ${MAX_TTS_LENGTH} karakter.` },
      { status: 400, headers: corsHeaders }
    );
  }

  if (!hasArabicChars(q)) {
    return NextResponse.json(
      { error: "Endpoint pelafalan hanya mendukung teks berbahasa Arab." },
      { status: 400, headers: corsHeaders }
    );
  }

  const voice = resolveCartesiaVoice(voiceParam);
  const cacheKey = getCacheKey("ar", voice.id, q);

  const memHit = memoryCache.get(cacheKey);
  if (memHit) {
    return new NextResponse(new Uint8Array(memHit), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=604800",
        "X-TTS-Engine": "cartesia-sonic-3",
        "X-TTS-Voice": voice.id,
        "X-TTS-Cache": "HIT",
      },
    });
  }

  const diskHit = await readDiskCache(cacheKey);
  if (diskHit) {
    setMemoryCache(cacheKey, diskHit);
    return new NextResponse(new Uint8Array(diskHit), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=604800",
        "X-TTS-Engine": "cartesia-sonic-3",
        "X-TTS-Voice": voice.id,
        "X-TTS-Cache": "HIT",
      },
    });
  }

  const cartesiaBuf = await synthesizeWithCartesia(
    q,
    voice.cartesiaVoiceId,
    voice.speed
  );

  if (cartesiaBuf) {
    setMemoryCache(cacheKey, cartesiaBuf);
    await writeDiskCache(cacheKey, cartesiaBuf);
    return new NextResponse(new Uint8Array(cartesiaBuf), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=604800",
        "X-TTS-Engine": "cartesia-sonic-3",
        "X-TTS-Voice": voice.id,
        "X-TTS-Cache": "MISS",
      },
    });
  }

  const fallbackBuf = await synthesizeFallbackGoogle(q);
  if (fallbackBuf) {
    return new NextResponse(new Uint8Array(fallbackBuf), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=3600",
        "X-TTS-Engine": "google-fallback",
        "X-TTS-Cache": "MISS",
      },
    });
  }

  return NextResponse.json(
    { error: "Gagal mengambil audio pelafalan." },
    { status: 502, headers: corsHeaders }
  );
}
