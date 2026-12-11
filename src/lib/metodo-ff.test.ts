import { test } from "node:test";
import { deepStrictEqual, strictEqual, ok } from "node:assert/strict";
import { metodoFfPlans } from "./metodo-ff";

test("Método FF mantém os seis valores cobrados na Kirvano", () => {
  deepStrictEqual(metodoFfPlans.map((plan) => plan.priceBrl), [39.9, 79.9, 109.9, 129.9, 159.9, 189.9]);
});

test("cada plano usa o checkout Kirvano do respectivo valor", () => {
  deepStrictEqual(metodoFfPlans.map((plan) => plan.paymentUrl), [
    "https://pay.kirvano.com/94ada522-3bf3-4aea-814c-3044222d226e",
    "https://pay.kirvano.com/af45f35b-5874-49f8-b1dc-5e91b3ae9608",
    "https://pay.kirvano.com/ade7afb3-8d4c-4e19-b3b5-575ac360d800",
    "https://pay.kirvano.com/74ae0d1b-15ab-4cdc-ae23-fcd2ddfdb26f",
    "https://pay.kirvano.com/66ba3594-597e-483b-ad0c-040ebfe22e3a",
    "https://pay.kirvano.com/6dd43d3b-f131-40ff-8e03-5105105df2f4",
  ]);
});

test("cada pacote inclui os benefícios anteriores e um benefício adicional", () => {
  strictEqual(metodoFfPlans.length, 6);
  metodoFfPlans.forEach((plan, index) => {
    strictEqual(plan.benefits.length, index + 1);
    const previous = metodoFfPlans[index - 1];
    if (previous) {
      deepStrictEqual(plan.benefits.slice(0, -1), previous.benefits);
      ok(plan.benefits.at(-1) !== previous.benefits.at(-1));
    }
  });
});
