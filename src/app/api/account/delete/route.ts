import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      { ok: true, authDeleted: false, reason: "supabase-not-configured" },
      { status: 200 }
    );
  }

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return NextResponse.json(
      { error: "Token autentikasi tidak ditemukan." },
      { status: 401 }
    );
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  const { data: userData, error: userErr } = await userClient.auth.getUser(token);
  if (userErr || !userData?.user) {
    return NextResponse.json(
      { error: "Sesi pengguna tidak valid atau sudah berakhir." },
      { status: 401 }
    );
  }

  const userId = userData.user.id;

  // Wipe user tables under user context first
  await userClient.rpc("delete_own_qsh_data");

  if (!serviceRoleKey) {
    return NextResponse.json({
      ok: true,
      authDeleted: false,
      message: "Data profil dan ibadah di cloud telah dihapus.",
    });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: deleteErr } = await adminClient.auth.admin.deleteUser(userId);
  if (deleteErr) {
    return NextResponse.json(
      { error: deleteErr.message || "Gagal menghapus akun autentikasi." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, authDeleted: true });
}
