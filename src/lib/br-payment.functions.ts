import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { brRechargePackages } from "./br-recharge";
import { caktoOfferIds } from "./br-cakto-offers";

const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "sck"] as const;

const buyerSchema = z.object({
  packageId: z.number().int(),
  name: z.string().trim().min(3).max(120),
  email: z.string().trim().email().max(200),
  cpf: z.string().regex(/^\d{11}$/),
  phone: z.string().regex(/^\d{10,11}$/),
  playerId: z.string().trim().max(40).optional(),
  fingerprint: z.string().min(8).max(100),
  utms: z.record(z.string().max(300)).optional(),
});

const cardSchema = buyerSchema.extend({
  cardToken: z.string().min(4).max(500),
  antifraudReference: z.string().min(1).max(500),
});

export const getBrPaymentConfig = createServerFn({ method: "GET" }).handler(async () => ({
  sdkClientId: process.env["CAKTO_CLIENT_ID"] ?? "",
  offersReady: brRechargePackages.every((p) => Boolean(caktoOfferIds[p.id])),
}));

type Result =
  | { ok: true; orderId: string; status: "pending" | "paid" | "declined"; pixCode?: string | undefined; pixExpiresAt?: string | undefined }
  | { ok: false; error: string };

async function createPayment(input: z.infer<typeof buyerSchema>, method: "pix" | "card", card?: { token: string; ref: string }): Promise<Result> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { cakto, CaktoError } = await import("./cakto.server");
  const pkg = brRechargePackages.find((p) => p.id === input.packageId);
  const offerId = pkg ? caktoOfferIds[pkg.id] : undefined;
  if (!pkg || (method === "card" && !offerId)) return { ok: false, error: "Pagamento indisponível para este pacote no momento." };

  const utms = Object.fromEntries(utmKeys.map((k) => [k, input.utms?.[k] ?? ""]).filter(([, v]) => v));
  const { data: row, error } = await supabaseAdmin.from("br_orders").insert({
    package_id: pkg.id, amount: pkg.priceBrl, method,
    customer_name: input.name, email: input.email, phone: input.phone, doc_number: input.cpf,
    player_id: input.playerId || null, utms,
  }).select("id").single();
  if (error || !row) { console.error(error); return { ok: false, error: "Não foi possível criar o pedido. Tente de novo." }; }

  if (method === "pix") {
    const { freepay, freepayPostbackUrl, pixCodeOf } = await import("./freepay.server");
    try {
      const cents = Math.round(pkg.priceBrl * 100);
      const raw = await freepay<{ data?: import("./freepay.server").FreepayTx } & import("./freepay.server").FreepayTx>("/v1/payment-transaction/create", {
        method: "POST",
        body: {
          amount: cents, payment_method: "pix", postback_url: freepayPostbackUrl(), external_ref: row.id,
          customer: { name: input.name, email: input.email, phone: input.phone, document: { type: "cpf", number: input.cpf } },
          items: [{ title: `Recarga Free Fire - pacote ${pkg.id}`, unit_price: cents, quantity: 1, tangible: false }],
          pix: { expires_in_days: 1 },
          metadata: { order_id: row.id, checkout_url: "https://utmify-quiz-flow.lovable.app/br/checkout" },
        },
      });
      const tx = raw.data ?? raw;
      const code = pixCodeOf(tx.pix ?? null);
      if (!tx.id || !code) { console.error("FreePay pix without code", JSON.stringify(tx).slice(0, 500)); throw new Error("no qr code"); }
      const expires = new Date(Date.now() + 30 * 60_000).toISOString();
      await supabaseAdmin.from("br_orders").update({ freepay_transaction_id: tx.id, pix_code: code, pix_expires_at: expires }).eq("id", row.id);
      { const { sendBrOrderToUtmify } = await import("./utmify-br.server"); await sendBrOrderToUtmify(row.id); }
      return { ok: true, orderId: row.id, status: "pending", pixCode: code, pixExpiresAt: expires };
    } catch (e) {
      await supabaseAdmin.from("br_orders").update({ status: "declined", failure_reason: e instanceof Error ? e.message.slice(0, 500) : "erro" }).eq("id", row.id);
      return { ok: false, error: "Não foi possível gerar o Pix. Tente de novo em instantes." };
    }
  }

  const body: Record<string, unknown> = {
    paymentMethod: "credit_card",
    customer: {
      name: input.name, email: input.email, phone: `55${input.phone}`,
      fingerprint: input.fingerprint, docType: "cpf", docNumber: input.cpf,
    },
    items: [{ offerId, quantity: 1 }],
    metadata: utms,
  };
  if (card) { body["card"] = { token: card.token }; body["installments"] = 1; body["antifraud_profiling_attempt_reference"] = card.ref; }

  try {
    const res = await cakto<{ id: string; status: string; amount: string; pix?: { qrCode: string; expirationDate: string } }>(
      "/payments/", { method: "POST", body, idempotencyKey: `br-${row.id}` });
    if (Math.abs(Number(res.amount) - pkg.priceBrl) > 0.009) console.error(`Cakto amount ${res.amount} differs from package price for order ${row.id}`);
    const status = res.status === "paid" ? "paid" : res.status === "declined" || res.status === "refused" ? "declined" : "pending";
    await supabaseAdmin.from("br_orders").update({
      cakto_order_id: res.id, pix_code: res.pix?.qrCode ?? null, pix_expires_at: res.pix?.expirationDate ?? null,
      ...(status === "declined" ? { status: "declined" } : {}),
    }).eq("id", row.id);
    if (status === "paid") {
      const { applyCaktoOrder } = await import("./cakto.server");
      await applyCaktoOrder({ id: res.id, status: "paid", amount: Number(res.amount) });
    }
    return { ok: true, orderId: row.id, status, pixCode: res.pix?.qrCode, pixExpiresAt: res.pix?.expirationDate };
  } catch (e) {
    await supabaseAdmin.from("br_orders").update({ status: "declined", failure_reason: e instanceof Error ? e.message.slice(0, 500) : "erro" }).eq("id", row.id);
    if (e instanceof CaktoError && e.status < 500) return { ok: false, error: "O pagamento foi recusado. Confira os dados e tente de novo." };
    return { ok: false, error: "O serviço de pagamento não respondeu. Tente de novo em instantes." };
  }
}

export const createBrPixPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => buyerSchema.parse(d))
  .handler(({ data }) => createPayment(data, "pix"));

export const createBrCardPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => cardSchema.parse(d))
  .handler(({ data }) => createPayment(data, "card", { token: data.cardToken, ref: data.antifraudReference }));

/** Status check for the buyer's own order; the order id is an unguessable UUID. */
export const getBrOrderStatus = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ orderId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("br_orders").select("status, cakto_order_id, method, freepay_transaction_id").eq("id", data.orderId).maybeSingle();
    if (!row) return { status: "unknown" as const };
    if (row.status === "pending" && row.freepay_transaction_id) {
      try {
        const { syncFreepayTransaction } = await import("./freepay.server");
        await syncFreepayTransaction(row.freepay_transaction_id);
        const { data: fresh } = await supabaseAdmin.from("br_orders").select("status").eq("id", data.orderId).maybeSingle();
        return { status: (fresh?.status ?? row.status) as string };
      } catch { /* fall back to stored status */ }
    }
    if (row.status === "pending" && row.method === "pix") {
      try {
        const { mercadopago, applyMpPayment } = await import("./mercadopago.server");
        const r = await mercadopago<{ results: import("./mercadopago.server").MpPayment[] }>(
          `v1/payments/search?external_reference=${data.orderId}&sort=date_created&criteria=desc`);
        const approved = r.results.find((p) => p.status === "approved");
        if (approved) await applyMpPayment(approved);
        const { data: fresh } = await supabaseAdmin.from("br_orders").select("status").eq("id", data.orderId).maybeSingle();
        return { status: (fresh?.status ?? row.status) as string };
      } catch { /* fall back to stored status */ }
    }
    if (row.status === "pending" && row.cakto_order_id) {
      try {
        const { cakto, applyCaktoOrder } = await import("./cakto.server");
        const order = await cakto<{ id: string; status: string; amount: number | null }>(`/orders/${encodeURIComponent(row.cakto_order_id)}/`);
        await applyCaktoOrder({ id: order.id, status: order.status, amount: order.amount === null ? null : Number(order.amount) });
        const { data: fresh } = await supabaseAdmin.from("br_orders").select("status").eq("id", data.orderId).maybeSingle();
        return { status: (fresh?.status ?? row.status) as string };
      } catch { /* fall back to stored status */ }
    }
    return { status: row.status as string };
  });
