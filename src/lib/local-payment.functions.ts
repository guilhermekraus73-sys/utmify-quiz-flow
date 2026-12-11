import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { localCheckoutMethods, type LocalMethodId } from "./local-methods";

const keys = z.enum(["9", "15", "19", "25", "29", "35"]);
const methods = z.enum(localCheckoutMethods.map((m) => m.id) as [LocalMethodId, ...LocalMethodId[]]);

export const getXpagPrices = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ key: keys }).parse(d))
  .handler(async ({ data }) => {
    const { xpagPrice } = await import("./xpag.server");
    const out: Record<string, { amount: number; currency: string }> = {};
    for (const m of methods.options) {
      try { const p = await xpagPrice(data.key, m); out[m] = { amount: p.minor, currency: p.currency }; } catch { /* leave out */ }
    }
    return out;
  });

export const createLocalPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    key: keys, method: methods,
    name: z.string().trim().min(3).max(120),
    email: z.string().trim().email().max(160),
    document: z.string().trim().max(30).optional(),
    utms: z.record(z.string(), z.string().max(300)).optional(),
  }).parse(d))
  .handler(async ({ data }) => {
    const { xpag, xpagPrice, xpagWebhookUrl, instructionsOf } = await import("./xpag.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const method = localCheckoutMethods.find((m) => m.id === data.method)!;
    if (method.needsDocument && !/^\d{7,8}-[\dkK]$/.test(data.document ?? "")) return { ok: false as const, error: "Ingresa tu RUT con guion, por ejemplo 12345678-5." };
    let price;
    try { price = await xpagPrice(data.key, data.method); } catch { return { ok: false as const, error: "No se pudo calcular el precio. Intenta de nuevo." }; }
    const { data: order, error } = await supabaseAdmin.from("local_orders").insert({
      package_key: data.key, method: data.method, currency: price.currency, amount: price.amount,
      customer_name: data.name, customer_email: data.email, customer_document: data.document ?? null, utms: data.utms ?? null,
    }).select("id").single();
    if (error || !order) { console.error("local order insert failed", error); return { ok: false as const, error: "No se pudo crear el pedido. Intenta de nuevo." }; }
    const body: Record<string, unknown> = {
      currency: price.currency, amount: price.amount, name: data.name, email: data.email,
      description: "Recarga Free Fire", external_id: order.id, webhook_url: xpagWebhookUrl(),
    };
    if (data.method === "oxxo") { body["method"] = "OXXO"; body["generateCheckout"] = false; body["payerData"] = { name: data.name, email: data.email }; }
    if (method.needsDocument) { body["document"] = data.document; body["document_type"] = "RUT"; }
    if (method.xpag && data.method !== "oxxo") body["method"] = method.xpag;
    try {
      const r = await xpag<Record<string, unknown>>("/cashin", { method: "POST", body });
      const rn = String(r["request_number"] ?? r["transaction_id"] ?? "");
      const instructions = instructionsOf(r);
      const { error: upErr } = await supabaseAdmin.from("local_orders").update({ xpag_request_number: rn, instructions }).eq("id", order.id);
      if (upErr || !rn) throw new Error("Could not link XPag charge");
      const { sendLocalOrderToUtmify } = await import("./utmify-local.server");
      await sendLocalOrderToUtmify(order.id);
      return { ok: true as const, orderId: order.id, amount: price.minor, currency: price.currency, instructions };
    } catch (e) {
      const code = (e as { code?: string }).code;
      await supabaseAdmin.from("local_orders").update({ status: "failed", failure_reason: code ?? "create_failed" }).eq("id", order.id);
      const msg = code === "amount_below_min" ? "El monto es menor al mínimo de este método." : code === "amount_above_limit" ? "El monto supera el límite de este método." : "No se pudo generar el pago con este método. Intenta con otro.";
      return { ok: false as const, error: msg };
    }
  });

export const getLocalOrderStatus = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ orderId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("local_orders").select("status, xpag_request_number, instructions").eq("id", data.orderId).maybeSingle();
    if (!row) return { status: "unknown", checkoutUrl: null };
    let status = row.status;
    if (status === "pending" && row.xpag_request_number) {
      try { const { syncXpagOrder } = await import("./xpag.server"); status = (await syncXpagOrder(row.xpag_request_number)) ?? status; } catch { /* keep */ }
    }
    const { data: again } = await supabaseAdmin.from("local_orders").select("instructions").eq("id", data.orderId).maybeSingle();
    const ins = (again?.instructions ?? row.instructions ?? {}) as Record<string, unknown>;
    return { status, checkoutUrl: typeof ins["checkout_url"] === "string" ? ins["checkout_url"] : null };
  });
