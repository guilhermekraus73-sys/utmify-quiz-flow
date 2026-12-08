import { test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { brRechargePackages, formatBrl } from "./br-recharge";

test("os seis pacotes brasileiros usam os preços fixos em real", () => {
  deepStrictEqual(
    brRechargePackages.map((pkg) => pkg.priceBrl),
    [39.9, 79.9, 109.9, 129.9, 159.9, 189.9],
  );
  strictEqual(formatBrl(brRechargePackages[0]!.priceBrl).replace(/\s/g, " "), "R$ 39,90");
});

test("a versão brasileira mantém os seis carrinhos Shopify existentes", () => {
  deepStrictEqual(
    brRechargePackages.map((pkg) => new URL(pkg.paymentUrl).pathname),
    [
      "/cart/49462223175777:1",
      "/cart/49462223208545:1",
      "/cart/49462223241313:1",
      "/cart/49462223274081:1",
      "/cart/49462223306849:1",
      "/cart/49462223339617:1",
    ],
  );
});
