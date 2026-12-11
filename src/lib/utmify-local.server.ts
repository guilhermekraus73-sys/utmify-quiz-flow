// Server-only Utmify reporting for /local XPag orders. Never import from components.
import { isLocalMethod, localMethodById } from "./local-methods";
import { rechargePackages } from "./recharge-packages";

const trackingKeys = ["src", "sck", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const fmt = (iso: string | null) => (iso ? new Date(iso).toISOString().replace("T", " ").slice(0, 19) : null);

export type LocalUtmifyOrder = {
  id: string;
  package_key: string;
  method: string;
  currency: string;
  amount: number | string;
  status: string;
  created_at: string;
  paid_at: string | null;
  customer_name: string;
  customer_email: string;
  customer_document: string | null;
  utms: unknown;
  utmify_sent_status: string | null;
};

export function localUtmifyStatus(status: string) {
  if (status === "paid") return "paid";
  if (status === "failed" || status === "expired") return "refused";
  if (status === "disputed") return "chargedback";
  return "waiting_payment";
}

export function localUtmifyPaymentMethod(method: string) {
  if (method === "cl_card") return "credit_card";
  // Utmify accepts only credit_card, boleto, pix, paypal and free_price.
  // Boleto is its closest supported category for XPag's non-card vouchers and transfers.
  return "boleto";
}

export function buildLocalUtmifyPayload(order: LocalUtmifyOrder) {
  const status = localUtmifyStatus(order.status);
  const method = isLocalMethod(order.method) ? localMethodById(order.method) : undefined;
  const pkg = rechargePackages.find((p) => p.key === order.package_key);
  // local_orders stores major units; Utmify always expects cents.
  const cents = Math.round(Number(order.amount) * 100);
  const utms = (order.utms ?? {}) as Record<string, string>;
  return {
    orderId: order.id,
    platform: "XPag",
    paymentMethod: localUtmifyPaymentMethod(order.method),
    status,
    createdAt: fmt(order.created_at),
    approvedDate: status === "paid" ? fmt(order.paid_at) : null,
    refundedAt: null,
    customer: {
      name: order.customer_name,
      email: order.customer_email,
      phone: null,
      document: order.customer_document,
      country: method?.country,
    },
    products: [{
      id: `local-pacote-${order.package_key}`,
      name: pkg ? `${pkg.diamonds} Diamantes Free Fire` : "Diamantes Free Fire",
      planId: null,
      planName: null,
      quantity: 1,
      priceInCents: cents,
    }],
    trackingParameters: Object.fromEntries(trackingKeys.map((key) => [key, utms[key] || null])),
    commission: { totalPriceInCents: cents, gatewayFeeInCents: 0, userCommissionInCents: cents, currency: order.currency.toUpperCase() },
    isTest: false,
  };
}

/** Sends the current state once; a failed send stays eligible for the next webhook or polling retry. */
export async function sendLocalOrderToUtmify(orderId: string) {
  try {
    const token = process.env["UTMIFY_API_TOKEN"];
    if (!token) { console.error("[UTMIFY-LOCAL] token missing"); return { ok: false as const }; }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin.from("local_orders").select("*").eq("id", orderId).maybeSingle();
    if (error || !order) { console.error(`[UTMIFY-LOCAL] order ${orderId} could not be read`); return { ok: false as const }; }
    const payload = buildLocalUtmifyPayload(order);
    if (order.utmify_sent_status === payload.status) return { ok: true as const, alreadySent: true };
    const response = await fetch("https://api.utmify.com.br/api-credentials/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-token": token },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    const result = await response.json().catch(() => null) as { success?: boolean; error?: unknown } | null;
    if (!response.ok || result?.success === false || result?.error) {
      console.error(`[UTMIFY-LOCAL] order ${orderId} ${payload.status} failed [${response.status}]`);
      return { ok: false as const };
    }
    const { error: markerError } = await supabaseAdmin.from("local_orders").update({
      utmify_sent_status: payload.status,
      utmify_sent_at: new Date().toISOString(),
    }).eq("id", orderId);
    if (markerError) { console.error(`[UTMIFY-LOCAL] delivery marker failed for ${orderId}`); return { ok: false as const }; }
    return { ok: true as const, alreadySent: false };
  } catch (error) {
    console.error("[UTMIFY-LOCAL] send failed", error instanceof Error ? error.message : error);
    return { ok: false as const };
  }
}
