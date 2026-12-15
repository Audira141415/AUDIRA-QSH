import { NextResponse } from "next/server";

const UPSTREAM = "https://equran.id/api/v2/surat";

export async function GET() {
  try {
    const res = await fetch(UPSTREAM, {
      next: { revalidate: 86400 },
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { code: res.status, message: "Gagal memuat daftar surah dari server EQuran." },
        { status: res.status }
      );
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { code: 502, message: "Respons daftar surah tidak valid." },
        { status: 502 }
      );
    }

    const payload = await res.json();
    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch (error) {
    console.error("Surah list upstream error:", error);
    return NextResponse.json(
      {
        code: 502,
        message: "Koneksi ke layanan Al-Qur'an gagal.",
      },
      { status: 502 }
    );
  }
}
