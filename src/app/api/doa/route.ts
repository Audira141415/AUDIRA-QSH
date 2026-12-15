import { NextResponse } from "next/server";

const UPSTREAM = "https://equran.id/api/doa";

export async function GET() {
  try {
    const res = await fetch(UPSTREAM, {
      next: { revalidate: 86400 },
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { status: "error", total: 0, data: [], message: "Gagal memuat katalog doa." },
        { status: res.status }
      );
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { status: "error", total: 0, data: [], message: "Respons katalog doa tidak valid." },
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
    console.error("Doa upstream error:", error);
    return NextResponse.json(
      {
        status: "error",
        total: 0,
        data: [],
        message: "Koneksi katalog doa gagal.",
      },
      { status: 502 }
    );
  }
}
