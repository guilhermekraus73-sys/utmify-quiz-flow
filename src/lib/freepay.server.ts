// Server-only FreePay client (Pix for the BR checkout). Never import from components.
const BASE = "https://api.freepaybrasil.com";

export async function freepay<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  // The saved values are in swapped fields: FREEPAY_SECRET_KEY holds the public key and vice versa.
  const pub = process.env["FREEPAY_SECRET_KEY"], sec = process.env["FREEPAY_PUBLIC_KEY"];
  if (!pub || !sec) throw new Error("FreePay is not configured");
  const res = await fetch(`${BASE}${path}`, {
    method: init.method ?? "GET",
    headers: { authorization: `Basic ${Buffer.from(`${pub}:${sec}`).toString("base64")}`, "Content-Type": "application/json" },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
    signal: AbortSignal.timeout(30_000),
  });
  const text = await res.text();
  if (!res.ok) { console.error(`FreePay ${path} failed [${res.status}]: ${text.slice(0, 500)}`); throw new Error(`FreePay ${path} failed [${res.status}]`); }
  return JSON.parse(text) as T;
}

export type FreepayTx = { id: string; amount: number; status: string; payment_method?: string; pix?: Record<string, unknown> | null };

export function freepayPostbackUrl() {
  const base = process.env["NODE_ENV"] === "production"
    ? "https://project--016b8767-9c9c-4191-b061-40b3672a1e98.lovable.app"
    : "https://project--016b8767-9c9c-4191-b061-40b3672a1e98-dev.lovable.app";
  return `${base}/api/public/freepay-webhook`;
}

/** Finds the Pix copy-and-paste code in the create response, whatever the field is called. */
export function pixCodeOf(pix: Record<string, unknown> | null | undefined): string | undefined {
  if (!pix) return undefined;
  for (const k of ["qr_code", "qrcode", "qrCode", "copy_paste", "copia_e_cola", "emv", "payload", "code"]) {
    const v = pix[k]; if (typeof v === "string" && v.startsWith("000201")) return v;
  }
  return Object.values(pix).find((v): v is string => typeof v === "string" && v.startsWith("000201"));
}

/** FreePay reports amounts in reais on lookup (39.9); also accept cents in case it sends them. */
export function freepayAmountMatches(orderBrl: number, txAmount: number): boolean {
  const cents = Math.round(orderBrl * 100);
  return Math.round(txAmount * 100) === cents || Math.round(txAmount) === cents;
}

/** Maps a FreePay status to ours; null keeps the order pending. */
export function mapFreepayStatus(s: string): "paid" | "declined" | "refunded" | "canceled" | null {
  if (s === "PAID") return "paid";
  if (s === "REFUNDED" || s === "CHARGEBACK") return "refunded";
  if (s === "REFUSED" || s === "FAILED" || s === "ERROR") return "declined";
  if (s === "EXPIRED") return "canceled";
  return null;
}

/** Re-fetches a FreePay transaction and applies it to br_orders; guarded so a paid order is marked once. */
export async function syncFreepayTransaction(txId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const raw = await freepay<FreepayTx | { data: FreepayTx }>(`/v1/payment-transaction/info/${encodeURIComponent(txId)}`);
  const tx = "data" in raw && raw.data ? raw.data : (raw as FreepayTx);
  const next = mapFreepayStatus(tx.status);
  if (!next) return;
  const { data: row } = await supabaseAdmin.from("br_orders").select("id, amount, status").eq("freepay_transaction_id", tx.id).maybeSingle();
  if (!row) return;
  let changed: { id: string }[] | null = null;
  if (next === "paid") {
    if (!freepayAmountMatches(Number(row.amount), Number(tx.amount))) { console.error(`FreePay amount mismatch for order ${row.id}`); return; }
    ({ data: changed } = await supabaseAdmin.from("br_orders").update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", row.id).in("status", ["pending", "declined", "canceled"]).select("id"));
  } else if (next === "refunded") {
    ({ data: changed } = await supabaseAdmin.from("br_orders").update({ status: "refunded" }).eq("id", row.id).neq("status", "refunded").select("id"));
  } else {
    ({ data: changed } = await supabaseAdmin.from("br_orders").update({ status: next }).eq("id", row.id).eq("status", "pending").select("id"));
  }
  if ((changed ?? []).length > 0) { const { sendBrOrderToUtmify } = await import("./utmify-br.server"); await sendBrOrderToUtmify(row.id); }
}
