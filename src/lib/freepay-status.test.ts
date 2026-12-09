import { test } from "node:test";
import { strictEqual } from "node:assert/strict";
import { mapFreepayStatus } from "./freepay.server";

test("status da FreePay viram status do pedido BR", () => {
  strictEqual(mapFreepayStatus("PAID"), "paid");
  strictEqual(mapFreepayStatus("REFUNDED"), "refunded");
  strictEqual(mapFreepayStatus("CHARGEBACK"), "refunded");
  strictEqual(mapFreepayStatus("REFUSED"), "declined");
  strictEqual(mapFreepayStatus("EXPIRED"), "canceled");
  strictEqual(mapFreepayStatus("PENDING"), null);
});
