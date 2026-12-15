import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

interface MidtransWebhookBody {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
  transaction_status?: string;
  fraud_status?: string;
  payment_type?: string;
  custom_field1?: string; // userId (UUID)
  custom_field2?: string; // cycle ("monthly" | "yearly" | "lifetime")
}

function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string,
  serverKey: string
): boolean {
  const expected = crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex");

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signatureKey.trim().toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function mapPaymentMethod(paymentType?: string): "qris" | "ewallet" | "google_play" {
  const t = (paymentType || "").toLowerCase();
  if (t.includes("qris") || t.includes("gopay") || t.includes("shopeepay")) {
    return "qris";
  }
  if (t.includes("google_play")) {
    return "google_play";
  }
  return "ewallet";
}

function formatRupiahLabel(grossAmount: string, cycle: string): string {
  const numeric = Number.parseFloat(grossAmount);
  if (Number.isFinite(numeric) && numeric > 0) {
    return `Rp ${Math.round(numeric).toLocaleString("id-ID")}`;
  }
  if (cycle === "lifetime") return "Rp 179.000";
  if (cycle === "yearly") return "Rp 99.000";
  return "Rp 15.000";
}

export async function POST(request: Request) {
  const serverKey = (process.env.MIDTRANS_SERVER_KEY ?? "").trim();
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

  if (!serverKey || !supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: "Konfigurasi webhook pembayaran atau Supabase service role belum lengkap." },
      { status: 503 }
    );
  }

  let body: MidtransWebhookBody;
  try {
    body = (await request.json()) as MidtransWebhookBody;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const orderId = String(body.order_id ?? "");
  const statusCode = String(body.status_code ?? "");
  const grossAmount = String(body.gross_amount ?? "");
  const signatureKey = String(body.signature_key ?? "");

  if (!orderId || !statusCode || !grossAmount || !signatureKey) {
    return NextResponse.json(
      { error: "Parameter verifikasi transaksi tidak lengkap." },
      { status: 400 }
    );
  }

  if (
    !verifyMidtransSignature(
      orderId,
      statusCode,
      grossAmount,
      signatureKey,
      serverKey
    )
  ) {
    return NextResponse.json({ error: "Signature tidak valid." }, { status: 403 });
  }

  const txStatus = String(body.transaction_status ?? "").toLowerCase();
  const fraudStatus = String(body.fraud_status ?? "").toLowerCase();
  const isSettled =
    txStatus === "settlement" ||
    (txStatus === "capture" && (!fraudStatus || fraudStatus === "accept"));

  if (!isSettled) {
    return NextResponse.json({ ok: true, ignored: true, status: txStatus });
  }

  const userId = String(body.custom_field1 ?? "").trim();
  const cycleRaw = String(body.custom_field2 ?? "yearly").trim().toLowerCase();
  const cycle =
    cycleRaw === "monthly" || cycleRaw === "yearly" || cycleRaw === "lifetime"
      ? cycleRaw
      : "yearly";

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    return NextResponse.json(
      { error: "User ID pada custom_field1 tidak valid." },
      { status: 400 }
    );
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const method = mapPaymentMethod(body.payment_type);
  const amountLabel = formatRupiahLabel(grossAmount, cycle);

  const { data, error } = await adminClient.rpc(
    "apply_verified_subscription_payment",
    {
      p_user_id: userId,
      p_cycle: cycle,
      p_method: method,
      p_amount_label: amountLabel,
      p_note: `Pembayaran terverifikasi (${orderId})`,
    }
  );

  if (error) {
    return NextResponse.json(
      { error: error.message || "Gagal mengaktifkan langganan." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, result: data });
}
