import { test } from "node:test";
import { deepStrictEqual, strictEqual, ok } from "node:assert/strict";
import { metodoFfPlans } from "./metodo-ff";

test("Método FF mantém os seis valores da recarga BR", () => {
  deepStrictEqual(metodoFfPlans.map((plan) => plan.priceBrl), [39.9, 79.9, 109.9, 129.9, 159.9, 189.9]);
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
