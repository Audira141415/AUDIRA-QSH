import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!/^\d+$/.test(id)) {
    return NextResponse.json(
      { code: 400, message: "Nomor surah tafsir harus berupa angka antara 1 sampai 114." },
      { status: 400 }
    );
  }
  const surahNum = Number(id);

  if (!Number.isInteger(surahNum) || surahNum < 1 || surahNum > 114) {
    return NextResponse.json(
      { code: 400, message: "Nomor surah tafsir harus antara 1 sampai 114." },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(`https://equran.id/api/v2/tafsir/${surahNum}`, {
      next: { revalidate: 86400 },
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { code: res.status, message: `Gagal memuat tafsir surah ${surahNum}.` },
        { status: res.status }
      );
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { code: 502, message: `Respons tafsir surah ${surahNum} tidak valid.` },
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
    console.error("Tafsir upstream error:", error);
    return NextResponse.json(
      {
        code: 502,
        message: "Koneksi tafsir Al-Qur'an gagal.",
      },
      { status: 502 }
    );
  }
}
