import { NextResponse } from "next/server";

interface AlQuranCloudMatch {
  number?: number;
  text?: string;
  numberInSurah?: number;
  surah?: {
    number?: number;
    name?: string;
    englishName?: string;
  };
}

interface AlQuranCloudSearchResponse {
  code?: number;
  status?: string;
  data?: {
    count?: number;
    matches?: AlQuranCloudMatch[];
  };
}

const MAX_SEARCH_LENGTH = 120;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();

  if (query.length < 2) {
    return NextResponse.json(
      { code: 400, message: "Kata kunci minimal 2 karakter.", count: 0, matches: [] },
      { status: 400 }
    );
  }

  if (query.length > MAX_SEARCH_LENGTH) {
    return NextResponse.json(
      { code: 400, message: `Kata kunci maksimal ${MAX_SEARCH_LENGTH} karakter.`, count: 0, matches: [] },
      { status: 400 }
    );
  }

  try {
    const url = `https://api.alquran.cloud/v1/search/${encodeURIComponent(
      query
    )}/all/id.indonesian`;
    const res = await fetch(url, {
      next: { revalidate: 3600 },
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });

    if (res.status === 404) {
      return NextResponse.json({ code: 200, count: 0, matches: [] });
    }

    if (!res.ok) {
      return NextResponse.json(
        {
          code: res.status,
          message: "Pencarian ayat gagal dimuat dari server.",
          count: 0,
          matches: [],
        },
        { status: res.status }
      );
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { code: 502, message: "Respons server pencarian tidak valid.", count: 0, matches: [] },
        { status: 502 }
      );
    }

    const payload = (await res.json()) as AlQuranCloudSearchResponse;
    const rawMatches = Array.isArray(payload?.data?.matches)
      ? payload.data.matches
      : [];
    const matches = rawMatches
      .filter(
        (m) =>
          Boolean(
            m &&
              typeof m.text === "string" &&
              typeof m.numberInSurah === "number" &&
              m.surah &&
              typeof m.surah.number === "number"
          )
      )
      .slice(0, 40)
      .map((m) => ({
        surahNomor: m.surah!.number!,
        surahNama: m.surah!.englishName ?? `Surah ${m.surah!.number!}`,
        ayahNomor: m.numberInSurah!,
        teksIndonesia: m.text!,
      }));

    return NextResponse.json(
      {
        code: 200,
        count: typeof payload?.data?.count === "number" ? payload.data.count : matches.length,
        matches,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (error) {
    console.error("Search route upstream error:", error);
    return NextResponse.json(
      {
        code: 502,
        message: "Koneksi pencarian ayat gagal.",
        count: 0,
        matches: [],
      },
      { status: 502 }
    );
  }
}
