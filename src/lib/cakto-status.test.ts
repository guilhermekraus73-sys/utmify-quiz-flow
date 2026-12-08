import { test } from "node:test";
import { strictEqual } from "node:assert/strict";
import { mapCaktoStatus } from "./cakto.server";

test("only paid marks an order paid", () => {
  strictEqual(mapCaktoStatus("paid"), "paid");
  strictEqual(mapCaktoStatus("waiting_payment"), null);
});
test("refunds and chargebacks withdraw the sale", () => {
  strictEqual(mapCaktoStatus("refunded"), "refunded");
  strictEqual(mapCaktoStatus("chargedback"), "refunded");
});
test("declined card stays unpaid", () => {
  strictEqual(mapCaktoStatus("refused"), "declined");
});
