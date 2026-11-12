// Fires the TikTok CompletePayment event on the pixels loaded globally in __root.
export type Purchase = { id: string; status: string; amount: number; currency: string; productId: string };

export function isApprovedPurchase(purchase: Purchase) {
  return purchase.status === "succeeded" && purchase.amount > 0;
}

export function trackTikTokPurchase(purchase: Purchase) {
  if (typeof window === "undefined" || !isApprovedPurchase(purchase)) return;
  const ttq = (window as unknown as { ttq?: { track: (n: string, p?: unknown, o?: unknown) => void } }).ttq;
  ttq?.track(
    "CompletePayment",
    { content_id: purchase.productId, content_type: "product", quantity: 1, value: purchase.amount, currency: purchase.currency },
    { event_id: purchase.id },
  );
}
