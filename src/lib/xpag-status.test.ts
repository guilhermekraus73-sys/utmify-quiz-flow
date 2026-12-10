import { test } from "node:test";
import { strictEqual } from "node:assert/strict";
import { mapXpagStatus, instructionsOf } from "./xpag.server";

test("só cobrança XPag confirmada conta como paga", () => {
  strictEqual(mapXpagStatus("confirmed"), "paid");
  strictEqual(mapXpagStatus("completed"), "paid");
  strictEqual(mapXpagStatus("pending"), null);
  strictEqual(mapXpagStatus("expired"), "expired");
  strictEqual(mapXpagStatus("med"), "disputed");
});
test("referência OXXO nunca vira link de pagamento", () => {
  strictEqual(instructionsOf({ code: "8203650041788787", payee_data: { reference: "8203650041788787" } })["checkout_url"], undefined);
});
