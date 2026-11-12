import { rechargePackage, type RechargeKey } from "./recharge-packages";

const localCurrencies: Record<string, string> = {
  US: "USD", PR: "USD", EC: "USD", SV: "USD", PA: "USD", MX: "MXN", CO: "COP", AR: "ARS", CL: "CLP", PE: "PEN", BO: "BOB", PY: "PYG", UY: "UYU", BR: "BRL", GT: "GTQ", HN: "HNL", NI: "NIO", CR: "CRC", DO: "DOP", BZ: "BZD", CA: "CAD",
  ES: "EUR", FR: "EUR", DE: "EUR", IT: "EUR", PT: "EUR", IE: "EUR", NL: "EUR", BE: "EUR", AT: "EUR", FI: "EUR", GR: "EUR", CY: "EUR", EE: "EUR", LV: "EUR", LT: "EUR", LU: "EUR", MT: "EUR", SK: "EUR", SI: "EUR", HR: "EUR", BG: "EUR", GB: "GBP", CH: "CHF", LI: "CHF", PL: "PLN", CZ: "CZK", HU: "HUF", RO: "RON", SE: "SEK", NO: "NOK", DK: "DKK", IS: "ISK", TR: "TRY", UA: "UAH", RS: "RSD", AL: "ALL", BA: "BAM", MK: "MKD", MD: "MDL", ME: "EUR", XK: "EUR",
};
export const currencyForCountry = (country: string) => localCurrencies[country] || "USD";
export const currencyScale = (currency: string) => ["CLP", "PYG"].includes(currency) ? 1 : 100;
export function convertPackage(key: RechargeKey, currency: string, rate: number) {
  if (!Number.isFinite(rate) || rate <= 0) throw new Error("Invalid exchange rate");
  const pack = rechargePackage(key);
  let amount = Math.round(pack.priceUsd * rate * currencyScale(currency));
  // Stripe requires ISK amounts in hundredths, divisible by 100.
  if (currency === "ISK") amount = Math.round(amount / 100) * 100;
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 99_999_999) throw new Error("Invalid converted amount");
  return { amount, currency, priceAmount: amount / currencyScale(currency), description: pack.statement };
}
export const formatLocalPrice = (amount: number, currency: string) => new Intl.NumberFormat("es", { style: "currency", currency, currencyDisplay: "code" }).format(amount / currencyScale(currency));
export type LocalQuote = { key: RechargeKey; country: string; currency: string; amount: number; priceAmount: number; expiresAt: number; token: string; fallback: boolean };