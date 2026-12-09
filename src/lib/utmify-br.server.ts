import { brRechargePackages } from "./br-recharge";

const trackingKeys = ["src", "sck", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const fmt = (iso: string | null) => (iso ? new Date(iso).toISOString().replace("T", " ").slice(0, 19) : null);

/** Sends a BR order's current state to Utmify. Never throws: a tracking failure must not affect the payment. */
export async function sendBrOrderToUtmify(orderId: string) {
  try {
    const token = process.env["UTMIFY_BR_API_TOKEN"] || process.env["UTMIFY_API_TOKEN"];
    if (!token) { console.error("[UTMIFY-BR] token missing"); return; }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: o } = await supabaseAdmin.from("br_orders").select("*").eq("id", orderId).maybeSingle();
    if (!o) return;
    const status = o.status === "paid" ? "paid" : o.status === "refunded" ? "refunded"
      : o.status === "declined" ? "refused" : "waiting_payment";
    const pkg = brRechargePackages.find((p) => p.id === o.package_id);
    const cents = Math.round(Number(o.amount) * 100);
    const utms = (o.utms ?? {}) as Record<string, string>;
    const payload = {
      orderId: o.id,
      platform: o.method === "pix" ? (o.freepay_transaction_id ? "FreePay" : "MercadoPago") : "Cakto",
      paymentMethod: o.method === "pix" ? "pix" : "credit_card",
      status,
      createdAt: fmt(o.created_at),
      approvedDate: status === "paid" ? fmt(o.paid_at) : null,
      refundedAt: status === "refunded" ? fmt(new Date().toISOString()) : null,
      customer: { name: o.customer_name, email: o.email, phone: o.phone, document: o.doc_number, country: "BR" },
      products: [{
        id: `br-pacote-${o.package_id}`, name: pkg ? `${pkg.diamonds} Diamantes Free Fire` : "Diamantes Free Fire",
        planId: null, planName: null, quantity: 1, priceInCents: cents,
      }],
      trackingParameters: Object.fromEntries(trackingKeys.map((k) => [k, utms[k] || null])),
      commission: { totalPriceInCents: cents, gatewayFeeInCents: 0, userCommissionInCents: cents, currency: "BRL" },
      isTest: false,
    };
    const res = await fetch("https://api.utmify.com.br/api-credentials/orders", {
      method: "POST", headers: { "Content-Type": "application/json", "x-api-token": token },
      body: JSON.stringify(payload), signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`[UTMIFY-BR] order ${o.id} ${status} failed [${res.status}]`);
  } catch (e) {
    console.error("[UTMIFY-BR] send failed", e instanceof Error ? e.message : e);
  }
}
