import { test } from "node:test";
import { strictEqual } from "node:assert/strict";
import { freepayAmountMatches, mapFreepayStatus } from "./freepay.server";

test("status da FreePay viram status do pedido BR", () => {
  strictEqual(mapFreepayStatus("PAID"), "paid");
  strictEqual(mapFreepayStatus("REFUNDED"), "refunded");
  strictEqual(mapFreepayStatus("CHARGEBACK"), "refunded");
  strictEqual(mapFreepayStatus("REFUSED"), "declined");
  strictEqual(mapFreepayStatus("EXPIRED"), "canceled");
  strictEqual(mapFreepayStatus("PENDING"), null);
});

test("valor da FreePay em reais confere com os novos pacotes", () => {
  strictEqual(freepayAmountMatches(9.9, 9.9), true);
  strictEqual(freepayAmountMatches(159.9, 159.9), true);
  strictEqual(freepayAmountMatches(9.9, 990), true);
  strictEqual(freepayAmountMatches(49.9, 9.9), false);
});
