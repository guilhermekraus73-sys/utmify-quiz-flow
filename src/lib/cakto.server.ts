// Server-only Cakto API client. Never import from components.
const BASE = "https://api.cakto.com.br/public_api";

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const clientId = process.env["CAKTO_CLIENT_ID"];
  const clientSecret = process.env["CAKTO_CLIENT_SECRET"];
  if (!clientId || !clientSecret) throw new Error("Cakto is not configured");
  const res = await fetch(`${BASE}/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Cakto token failed [${res.status}]: ${await res.text()}`);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 };
  return json.access_token;
}

export class CaktoError extends Error {
  constructor(public status: number, public body: string) {
    super(`Cakto request failed [${status}]: ${body}`);
  }
}

export async function cakto<T>(path: string, init: { method?: string; body?: unknown; idempotencyKey?: string } = {}): Promise<T> {
  const token = await getAccessToken();
  const res = await fetch(`${BASE}${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.idempotencyKey ? { "X-Idempotency-Key": init.idempotencyKey } : {}),
    },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
    signal: AbortSignal.timeout(30_000),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`Cakto ${path} failed [${res.status}]: ${text}`);
    throw new CaktoError(res.status, text);
  }
  return JSON.parse(text) as T;
}

export type CaktoPaymentResponse = {
  id: string;
  status: string;
  amount: string;
  pix?: { qrCode: string; expirationDate: string };
};

export type CaktoOrder = { id: string; status: string; amount: number | null; offer?: { id: string } | null };

/** Maps a Cakto order status to ours; null keeps the order pending. */
export function mapCaktoStatus(status: string): "paid" | "declined" | "refunded" | "canceled" | null {
  if (status === "paid") return "paid";
  if (status === "declined" || status === "refused") return "declined";
  if (status === "refunded" || status === "chargedback") return "refunded";
  if (status === "canceled") return "canceled";
  return null;
}

/** Applies a Cakto order state to br_orders, guarded so a paid order is marked once. */
export async function applyCaktoOrder(order: { id: string; status: string; amount: number | null }) {
  const r = await applyCaktoOrderInner(order);
  if (r.changed && r.rowId) { const { sendBrOrderToUtmify } = await import("./utmify-br.server"); await sendBrOrderToUtmify(r.rowId); }
  return { changed: r.changed };
}

async function applyCaktoOrderInner(order: { id: string; status: string; amount: number | null }) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const next = mapCaktoStatus(order.status);
  if (!next) return { changed: false };
  const { data: row, error } = await supabaseAdmin
    .from("br_orders").select("id, amount, status").eq("cakto_order_id", order.id).maybeSingle();
  if (error) throw error;
  if (!row) return { changed: false };
  if (next === "paid") {
    if (order.amount === null || Math.abs(Number(order.amount) - Number(row.amount)) > 0.009) {
      console.error(`Cakto amount mismatch for order ${row.id}`);
      return { changed: false };
    }
    const { data, error: upErr } = await supabaseAdmin.from("br_orders")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", row.id).in("status", ["pending", "declined"]).select("id");
    if (upErr) throw upErr;
    return { changed: (data ?? []).length > 0, rowId: row.id };
  }
  if (next === "refunded") {
    const { error: upErr } = await supabaseAdmin.from("br_orders").update({ status: "refunded" }).eq("id", row.id);
    if (upErr) throw upErr;
    return { changed: true, rowId: row.id };
  }
  const { data, error: upErr } = await supabaseAdmin.from("br_orders")
    .update({ status: next }).eq("id", row.id).eq("status", "pending").select("id");
  if (upErr) throw upErr;
  return { changed: (data ?? []).length > 0, rowId: row.id };
}
