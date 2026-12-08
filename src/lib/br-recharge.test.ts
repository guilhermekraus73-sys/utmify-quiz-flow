import { test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { brRechargePackages, formatBrl } from "./br-recharge";

test("os seis pacotes brasileiros convertem os valores em dólar para real", () => {
  deepStrictEqual(
    brRechargePackages.map((pkg) => pkg.priceBrl),
    [56.36, 90.52, 113.29, 142.32, 170.22, 199.25],
  );
  strictEqual(formatBrl(brRechargePackages[0]!.priceBrl).replace(/\s/g, " "), "R$ 56,36");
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
