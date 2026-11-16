import { test } from "node:test";
import { deepStrictEqual } from "node:assert/strict";
import { readFileSync } from "node:fs";

test("recharge maps all six USD packages to the requested Shopify carts", () => {
  const source = readFileSync(new URL("../routes/recharge.tsx", import.meta.url), "utf8");
  const mappings = [...source.matchAll(/price: ([\d.]+), bonus: \d+, paymentUrl: "([^"]+)"/g)]
    .map(([, price, url]) => [Number(price), url]);
  deepStrictEqual(mappings, [
    [9.9, "https://qqs5hg-h4.myshopify.com/cart/50208116834401:1?channel=buy_button"],
    [15.9, "https://qqs5hg-h4.myshopify.com/cart/50208116867169:1?channel=buy_button"],
    [19.9, "https://qqs5hg-h4.myshopify.com/cart/50208116899937:1?channel=buy_button"],
    [25, "https://qqs5hg-h4.myshopify.com/cart/50208116932705:1?channel=buy_button"],
    [29.9, "https://qqs5hg-h4.myshopify.com/cart/50208116965473:1?channel=buy_button"],
    [35, "https://qqs5hg-h4.myshopify.com/cart/50208116998241:1?channel=buy_button"],
  ]);
});