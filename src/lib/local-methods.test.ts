import { test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { localCheckoutMethods, localMethods, localMethodById, type LocalMethodId } from "./local-methods";

test("the /local checkout shows every payment rail on its own card", () => {
  deepStrictEqual(localCheckoutMethods.map((m) => m.id), ["oxxo", "cl", "cl_card", "cl_wallet", "sepa", "usd", "spei"]);
});

test("each Chile rail sends its own XPag method and asks for the RUT", () => {
  strictEqual(localMethodById("cl")?.xpag, "BANK_TRANSFER");
  strictEqual(localMethodById("cl_card")?.xpag, "CARD");
  strictEqual(localMethodById("cl_wallet")?.xpag, "WALLET");
  deepStrictEqual(
    (["cl", "cl_card", "cl_wallet"] as LocalMethodId[]).map((id) => localMethodById(id)?.needsDocument),
    [true, true, true],
  );
  strictEqual(localMethodById("sepa")?.needsDocument, false);
});

test("/recharge keeps the payment methods grouped in five cards", () => {
  deepStrictEqual(localMethods.map((m) => m.id), ["oxxo", "spei", "cl", "sepa", "usd"]);
  strictEqual(localMethods.find((m) => m.id === "cl")?.name, "Transferencia / Tarjeta / Billetera");
});

test("every checkout card prices in the currency XPag charges", () => {
  deepStrictEqual(localCheckoutMethods.map((m) => m.currency), ["MXN", "CLP", "CLP", "CLP", "EUR", "USD", "MXN"]);
});
