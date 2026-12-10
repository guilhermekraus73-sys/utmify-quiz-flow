// Alternative (non-card) payment methods offered on /recharge and /local; card stays on Shopify.
export type LocalMethodId = "oxxo" | "spei" | "cl" | "sepa" | "usd";
export type LocalMethod = { id: LocalMethodId; name: string; currency: string; country: string; flag: string; hint: string };
export const localMethods: LocalMethod[] = [
  { id: "oxxo", name: "OXXO", currency: "MXN", country: "MX", flag: "🇲🇽", hint: "Verás un código de barras para pagar en efectivo en cualquier tienda OXXO." },
  { id: "spei", name: "SPEI", currency: "MXN", country: "MX", flag: "🇲🇽", hint: "Recibirás una CLABE para transferir desde tu banco en México." },
  { id: "cl", name: "Transferencia / Tarjeta / Billetera", currency: "CLP", country: "CL", flag: "🇨🇱", hint: "Paga con transferencia, tarjeta o billetera de Chile." },
  { id: "sepa", name: "SEPA", currency: "EUR", country: "ES", flag: "🇪🇺", hint: "Recibirás los datos bancarios para una transferencia SEPA en euros." },
  { id: "usd", name: "Transfer", currency: "USD", country: "US", flag: "🇺🇸", hint: "Recibirás los datos para una transferencia bancaria en dólares." },
];
export const isLocalMethod = (v: unknown): v is LocalMethodId => localMethods.some((m) => m.id === v);
