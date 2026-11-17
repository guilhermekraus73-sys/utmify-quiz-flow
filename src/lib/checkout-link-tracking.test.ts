import { test } from "node:test";
import { deepStrictEqual, match, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";

const CART = "https://qqs5hg-h4.myshopify.com/cart/49462223175777:1?channel=buy_button";

/** Minimal browser stub so the UTM helpers can run under node --test. */
function stubBrowser(search: string) {
  const store = new Map<string, string>();
  const g = globalThis as unknown as Record<string, unknown>;
  g["window"] = { location: { search } };
  g["localStorage"] = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => void store.set(k, v),
  };
  g["document"] = { cookie: "" };
  return () => {
    delete g["window"];
    delete g["localStorage"];
    delete g["document"];
  };
}

test("checkout link keeps tracking params readable when the cart URL already has a query", async () => {
  const restore = stubBrowser("?utm_source=tiktok&utm_medium=cpc&utm_campaign=nov");
  const { appendUtmsToUrl } = await import("./utm.ts");
  const url = appendUtmsToUrl(CART);
  restore();

  // Exactly one "?" — a second one would hide the UTMs inside the channel value.
  match(url, /^[^?]+\?[^?]*$/);
  const parsed = new URL(url);
  deepStrictEqual(parsed.searchParams.get("channel"), "buy_button");
  deepStrictEqual(parsed.searchParams.get("utm_source"), "tiktok");
  deepStrictEqual(parsed.searchParams.get("utm_medium"), "cpc");
  deepStrictEqual(parsed.searchParams.get("utm_campaign"), "nov");
  deepStrictEqual(parsed.pathname, "/cart/49462223175777:1");
});

test("recharge builds its checkout link with the external-URL helper, not the internal one", () => {
  const source = readFileSync(new URL("../routes/recharge.tsx", import.meta.url), "utf8");
  const call = source.match(/const buildCheckoutUrl = \(pkg: Package\): string => (\w+)\(pkg\.paymentUrl\)/);
  ok(call, "buildCheckoutUrl must call a UTM helper on pkg.paymentUrl");
  deepStrictEqual(call![1], "appendUtmsToUrl");
});
