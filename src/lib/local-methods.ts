// Alternative (non-card) payment methods offered on /recharge and /local; card stays on Shopify.
export type LocalMethodId = "oxxo" | "spei" | "cl" | "cl_card" | "cl_wallet" | "sepa" | "usd";
export type XpagMethod = "OXXO" | "SPEI" | "BANK_TRANSFER" | "CARD" | "WALLET";
export type LocalMethod = {
  id: LocalMethodId;
  name: string;
  currency: string;
  country: string;
  flag: string;
  hint: string;
  /** Rail sent to XPag. Left out when the currency already picks its own rail. */
  xpag?: XpagMethod;
  /** XPag only creates the charge when the payer's document arrives. */
  needsDocument: boolean;
};

// One card per way to pay: the /local checkout shows every rail separately.
export const localCheckoutMethods: LocalMethod[] = [
  { id: "oxxo", name: "OXXO", currency: "MXN", country: "MX", flag: "🇲🇽", hint: "Verás un código de barras para pagar en efectivo en cualquier tienda OXXO.", xpag: "OXXO", needsDocument: false },
  { id: "cl", name: "Transferencia · Chile", currency: "CLP", country: "CL", flag: "🇨🇱", hint: "Te llevamos a la página del banco para pagar por transferencia.", xpag: "BANK_TRANSFER", needsDocument: true },
  { id: "cl_card", name: "Tarjeta · Chile", currency: "CLP", country: "CL", flag: "🇨🇱", hint: "Te llevamos a la página del banco para pagar con tarjeta.", xpag: "CARD", needsDocument: true },
  { id: "cl_wallet", name: "Billetera · Chile", currency: "CLP", country: "CL", flag: "🇨🇱", hint: "Te llevamos a la página del banco para pagar con tu billetera.", xpag: "WALLET", needsDocument: true },
  { id: "sepa", name: "Transferencia · Euro", currency: "EUR", country: "ES", flag: "🇪🇺", hint: "Recibirás los datos bancarios para una transferencia SEPA en euros.", needsDocument: false },
  { id: "usd", name: "Transferencia · Dólar", currency: "USD", country: "US", flag: "🇺🇸", hint: "Recibirás los datos para una transferencia bancaria en dólares.", needsDocument: false },
  { id: "spei", name: "SPEI", currency: "MXN", country: "MX", flag: "🇲🇽", hint: "Recibirás una CLABE para transferir desde tu banco en México.", needsDocument: false },
];

// Grouped by country: /recharge keeps one card per group.
export const localMethods: LocalMethod[] = [
  { id: "oxxo", name: "OXXO", currency: "MXN", country: "MX", flag: "🇲🇽", hint: "Verás un código de barras para pagar en efectivo en cualquier tienda OXXO.", xpag: "OXXO", needsDocument: false },
  { id: "spei", name: "SPEI", currency: "MXN", country: "MX", flag: "🇲🇽", hint: "Recibirás una CLABE para transferir desde tu banco en México.", needsDocument: false },
  { id: "cl", name: "Transferencia / Tarjeta / Billetera", currency: "CLP", country: "CL", flag: "🇨🇱", hint: "Paga con transferencia, tarjeta o billetera de Chile.", xpag: "BANK_TRANSFER", needsDocument: true },
  { id: "sepa", name: "SEPA", currency: "EUR", country: "ES", flag: "🇪🇺", hint: "Recibirás los datos bancarios para una transferencia SEPA en euros.", needsDocument: false },
  { id: "usd", name: "Transfer", currency: "USD", country: "US", flag: "🇺🇸", hint: "Recibirás los datos para una transferencia bancaria en dólares.", needsDocument: false },
];

export const localMethodIds = localCheckoutMethods.map((m) => m.id);
export const isLocalMethod = (v: unknown): v is LocalMethodId => localCheckoutMethods.some((m) => m.id === v);
export const localMethodById = (id: LocalMethodId) => localCheckoutMethods.find((m) => m.id === id);
