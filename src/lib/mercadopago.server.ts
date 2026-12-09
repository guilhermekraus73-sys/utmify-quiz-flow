const GATEWAY_URL = "https://connector-gateway.lovable.dev/mercadopago";

export async function mercadopago<T>(path: string, init: { method?: string; body?: unknown; idempotencyKey?: string } = {}): Promise<T> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const connKey = process.env["MERCADOPAGO_CONNECTION_KEY"];
  if (!lovableKey || !connKey) throw new Error("Mercado Pago is not configured");
  const res = await fetch(`${GATEWAY_URL}/${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": connKey,
      "Content-Type": "application/json",
      ...(init.idempotencyKey ? { "X-Idempotency-Key": init.idempotencyKey } : {}),
    },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error(`Mercado Pago ${path} failed [${res.status}]: ${text}`);
    throw new Error(`Mercado Pago ${path} failed [${res.status}]: ${text}`);
  }
  return res.json() as Promise<T>;
}

export type MpPayment = {
  id: number; status: string; currency_id: string; transaction_amount: number; external_reference: string | null;
  point_of_interaction?: { transaction_data?: { qr_code?: string } };
  date_of_expiration?: string;
};

export function mpNotificationUrl() {
  const base = process.env["NODE_ENV"] === "production"
    ? "https://project--016b8767-9c9c-4191-b061-40b3672a1e98.lovable.app"
    : "https://project--016b8767-9c9c-4191-b061-40b3672a1e98-dev.lovable.app";
  return `${base}/api/public/mercadopago-webhook`;
}

/** Applies a fetched Mercado Pago payment to its br_orders row; safe to run repeatedly. */
export async function applyMpPayment(p: MpPayment) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  if (!p.external_reference) return;
  const { data: row } = await supabaseAdmin.from("br_orders").select("id, amount, status, mp_payment_id")
    .eq("id", p.external_reference).maybeSingle();
  if (!row) return;
  if (p.status === "approved") {
    if (p.currency_id !== "BRL" || Math.abs(Number(p.transaction_amount) - Number(row.amount)) > 0.009) {
      console.error(`MP payment ${p.id} amount mismatch for order ${row.id}`);
      return;
    }
    const { data: changed, error } = await supabaseAdmin.from("br_orders")
      .update({ status: "paid", paid_at: new Date().toISOString(), mp_payment_id: String(p.id) })
      .eq("id", row.id).in("status", ["pending", "declined"]).select("id");
    if (error) throw error;
    if ((changed ?? []).length > 0) { const { sendBrOrderToUtmify } = await import("./utmify-br.server"); await sendBrOrderToUtmify(row.id); }
  } else if ((p.status === "refunded" || p.status === "charged_back") && row.mp_payment_id === String(p.id)) {
    const { error } = await supabaseAdmin.from("br_orders").update({ status: "refunded" }).eq("id", row.id);
    if (error) throw error;
    const { sendBrOrderToUtmify } = await import("./utmify-br.server"); await sendBrOrderToUtmify(row.id);
  }
}
