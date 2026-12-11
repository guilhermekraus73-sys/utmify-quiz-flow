import { test } from "node:test";
import { strictEqual } from "node:assert/strict";
import { buildLocalUtmifyPayload, localUtmifyPaymentMethod, localUtmifyStatus, type LocalUtmifyOrder } from "./utmify-local.server";

const order: LocalUtmifyOrder = {
  id: "6e911495-4655-49ba-8f4b-bb4f540fde96",
  package_key: "9",
  method: "oxxo",
  currency: "MXN",
  amount: 197.23,
  status: "pending",
  created_at: "2026-12-11T16:45:48.872238+00:00",
  paid_at: null,
  customer_name: "Cliente Teste",
  customer_email: "cliente@example.com",
  customer_document: null,
  utms: { utm_source: "facebook", utm_campaign: "recarga" },
  utmify_sent_status: null,
};

test("pedido XPag pendente entra na Utmify aguardando pagamento", () => {
  const payload = buildLocalUtmifyPayload(order);
  strictEqual(payload.status, "waiting_payment");
  strictEqual(payload.platform, "XPag");
  strictEqual(payload.products[0]?.priceInCents, 19723);
  strictEqual(payload.commission.currency, "MXN");
  strictEqual(payload.customer.country, "MX");
  strictEqual(payload.trackingParameters["utm_source"], "facebook");
});

test("venda XPag só usa data de aprovação depois de paga", () => {
  const paidAt = "2026-12-11T18:00:00.000Z";
  const payload = buildLocalUtmifyPayload({ ...order, status: "paid", paid_at: paidAt });
  strictEqual(payload.status, "paid");
  strictEqual(payload.approvedDate, "2026-12-11 18:00:00");
});

test("falha, vencimento e disputa XPag têm estados Utmify próprios", () => {
  strictEqual(localUtmifyStatus("failed"), "refused");
  strictEqual(localUtmifyStatus("expired"), "refused");
  strictEqual(localUtmifyStatus("disputed"), "chargedback");
});

test("meios XPag usam somente categorias aceitas pela Utmify", () => {
  strictEqual(localUtmifyPaymentMethod("oxxo"), "boleto");
  strictEqual(localUtmifyPaymentMethod("spei"), "boleto");
  strictEqual(localUtmifyPaymentMethod("cl_card"), "credit_card");
  strictEqual(localUtmifyPaymentMethod("cl_wallet"), "boleto");
});
