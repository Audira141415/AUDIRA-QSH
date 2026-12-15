import { db } from "@/lib/db";
import { isStaticMobileBuild } from "@/lib/native-bridge";
import type { DoaItem, EQuranDoaResponse } from "@/types/doa";

const UPSTREAM_DOA_URL = "https://equran.id/api/doa";

async function fetchDoaEndpoint(): Promise<Response> {
  const fetchJson = async (url: string) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12_000);
    try {
      return await fetch(url, {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  if (isStaticMobileBuild()) {
    return fetchJson(UPSTREAM_DOA_URL);
  }
  try {
    const res = await fetchJson("/api/doa");
    if (res.ok || res.status !== 404) {
      return res;
    }
  } catch {
    // Fallback to direct CORS-enabled upstream
  }
  return fetchJson(UPSTREAM_DOA_URL);
}

export async function getAllDoas(): Promise<DoaItem[]> {
  try {
    const cached = await db.doaCatalog.orderBy("id").toArray();
    if (cached.length >= 200) {
      return cached;
    }
  } catch {
    // Ignore IndexedDB errors
  }

  const res = await fetchDoaEndpoint();
  if (!res.ok) {
    throw new Error("Gagal memuat 227 doa harian.");
  }

  const payload = (await res.json()) as EQuranDoaResponse;
  if (!payload?.data?.length) {
    throw new Error("Katalog doa kosong dari server.");
  }

  try {
    await db.doaCatalog.bulkPut(payload.data);
  } catch {
    // Ignore cache write errors
  }

  return payload.data;
}
