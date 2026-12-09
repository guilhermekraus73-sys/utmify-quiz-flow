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

test("cada pacote brasileiro abre o checkout Kirvano do seu valor", () => {
  deepStrictEqual(
    brRechargePackages.map((pkg) => pkg.paymentUrl),
    [
      "https://pay.kirvano.com/94ada522-3bf3-4aea-814c-3044222d226e",
      "https://pay.kirvano.com/af45f35b-5874-49f8-b1dc-5e91b3ae9608",
      "https://pay.kirvano.com/ade7afb3-8d4c-4e19-b3b5-575ac360d800",
      "https://pay.kirvano.com/74ae0d1b-15ab-4cdc-ae23-fcd2ddfdb26f",
      "https://pay.kirvano.com/66ba3594-597e-483b-ad0c-040ebfe22e3a",
      "https://pay.kirvano.com/6dd43d3b-f131-40ff-8e03-5105105df2f4",
    ],
  );
});
