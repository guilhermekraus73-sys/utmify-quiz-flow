// Server-only XPag client (OXXO, SPEI, Chile, SEPA and USD transfer for /local). Never import from components.
import { localMethodById, localMethods, type LocalMethodId } from "./local-methods";
import { convertPackage, currencyScale } from "./local-currency";
import type { RechargeKey } from "./recharge-packages";

const BASE = "https://api.xpag.global";

export async function xpag<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const id = process.env["XPAG_CLIENT_ID"], secret = process.env["XPAG_CLIENT_SECRET"];
  if (!id || !secret) throw new Error("XPag is not configured");
  const res = await fetch(`${BASE}${path}`, {
    method: init.method ?? "GET",
    headers: { "X-Client-Id": id, "X-Client-Secret": secret, "Content-Type": "application/json", Accept: "application/json" },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
    signal: AbortSignal.timeout(30_000),
  });
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try { json = JSON.parse(text); } catch { /* non-JSON */ }
  if (!res.ok || json["ok"] === false) {
    console.error(`XPag ${path} failed [${res.status}]: ${text.slice(0, 500)}`);
    const err = new Error(`XPag ${path} failed [${res.status}]`) as Error & { code?: string };
    if (typeof json["error_code"] === "string") err.code = json["error_code"];
    throw err;
  }
  return json as T;
}

export function xpagWebhookUrl() {
  const base = process.env["NODE_ENV"] === "production"
    ? "https://project--016b8767-9c9c-4191-b061-40b3672a1e98.lovable.app"
    : "https://project--016b8767-9c9c-4191-b061-40b3672a1e98-dev.lovable.app";
  return `${base}/api/public/xpag-webhook`;
}

let fx: { at: number; rates: Record<string, number> } | undefined;
async function usdRates() {
  if (fx && Date.now() - fx.at < 3_600_000) return fx.rates;
  const r = await fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(10_000) });
  const j = await r.json();
  if (!r.ok || j.result !== "success" || !j.rates) throw new Error("Exchange rates unavailable");
  fx = { at: Date.now(), rates: j.rates };
  return fx.rates;
}

/** Price the server charges for a package in the method's currency (major units). */
export async function xpagPrice(key: RechargeKey, methodId: LocalMethodId) {
  const m = localMethodById(methodId) ?? localMethods.find((x) => x.id === methodId)!;
  const rate = m.currency === "USD" ? 1 : (await usdRates())[m.currency] ?? 0;
  const { amount } = convertPackage(key, m.currency, rate);
  return { currency: m.currency, amount: amount / currencyScale(m.currency), minor: amount };
}

export type XpagInstructions = Record<string, string | number | undefined>;

/** Picks the payer-facing details out of a cashin or consult response. */
export function instructionsOf(r: Record<string, unknown>): XpagInstructions {
  const pd = (r["payee_data"] ?? {}) as Record<string, unknown>;
  const pick = (...vals: unknown[]) => vals.find((v) => typeof v === "string" && v) as string | undefined;
  return {
    reference: pick(pd["reference"], r["reference"], r["voucher_reference"]),
    barcode: pick(pd["barcode"]),
    clabe: pick(r["clabe"], pd["clabe"]),
    bank: pick(r["bank_name"], pd["bank"]),
    beneficiary: pick(r["beneficiary"], pd["beneficiary_name"]),
    iban: pick(pd["iban"]),
    bic: pick(pd["bic"]),
    account_number: pick(pd["account_number"]),
    routing_number: pick(pd["routing_number"]),
    checkout_url: [r["checkout_url"], pd["redirectUrl"], r["code"]].find((v): v is string => typeof v === "string" && v.startsWith("https://")),
  };
}

/** Maps XPag status to ours; null keeps the order pending. */
export function mapXpagStatus(s: unknown): "paid" | "failed" | "expired" | "disputed" | null {
  if (s === "confirmed" || s === "completed") return "paid";
  if (s === "failed") return "failed";
  if (s === "expired") return "expired";
  if (s === "med") return "disputed";
  return null;
}

export async function verifyXpagSignature(raw: string, signature: string) {
  const secret = process.env["XPAG_CLIENT_SECRET"];
  if (!secret || !/^[0-9a-f]{64}$/.test(signature)) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw)));
  const expected = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  let d = 0; for (let i = 0; i < 64; i++) d |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return d === 0;
}

/** Re-reads the charge at XPag, applies guarded updates and reports the resulting state to Utmify. */
export async function syncXpagOrder(requestNumber: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin.from("local_orders").select("id, amount, status, instructions").eq("xpag_request_number", requestNumber).maybeSingle();
  if (error) throw error;
  if (!row) return null;
  const tx = await xpag<Record<string, unknown>>(`/consult-transaction?request_number=${encodeURIComponent(requestNumber)}`);
  const next = mapXpagStatus(tx["status"]);
  const fresh = instructionsOf(tx);
  const current = (row.instructions ?? {}) as XpagInstructions;
  if (!current["checkout_url"] && fresh["checkout_url"]) {
    await supabaseAdmin.from("local_orders").update({ instructions: { ...current, checkout_url: fresh["checkout_url"] } }).eq("id", row.id);
  }
  const { sendLocalOrderToUtmify } = await import("./utmify-local.server");
  if (next === "paid") {
    const paidAmount = Number(tx["amount"]);
    if (Number.isFinite(paidAmount) && paidAmount + 0.01 < Number(row.amount)) {
      console.error(`XPag amount mismatch for ${row.id}: ${paidAmount} < ${row.amount}`);
      return "pending";
    }
    await supabaseAdmin.from("local_orders").update({ status: "paid", paid_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", row.id).neq("status", "paid");
    await sendLocalOrderToUtmify(row.id);
    return "paid";
  }
  if (next) {
    await supabaseAdmin.from("local_orders").update({ status: next, updated_at: new Date().toISOString() }).eq("id", row.id).eq("status", "pending");
    await sendLocalOrderToUtmify(row.id);
    return next;
  }
  await sendLocalOrderToUtmify(row.id);
  return row.status;
}
