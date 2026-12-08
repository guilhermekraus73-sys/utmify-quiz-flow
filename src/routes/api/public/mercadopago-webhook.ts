import { createFileRoute } from "@tanstack/react-router";

// Unsigned trigger: the payment is always re-fetched from Mercado Pago before anything changes.
export const Route = createFileRoute("/api/public/mercadopago-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const url = new URL(request.url);
        let body: { type?: string; data?: { id?: string | number } } = {};
        try { body = await request.json(); } catch { /* query-only form */ }
        const type = url.searchParams.get("type") ?? body.type;
        const topic = url.searchParams.get("topic");
        const id = String(type === "payment" ? (url.searchParams.get("data.id") ?? body.data?.id ?? "")
          : topic === "payment" ? (url.searchParams.get("id") ?? "") : "");
        if (!/^\d+$/.test(id)) return new Response("ok");
        try {
          const { mercadopago, applyMpPayment } = await import("@/lib/mercadopago.server");
          let payment;
          try { payment = await mercadopago<import("@/lib/mercadopago.server").MpPayment>(`v1/payments/${id}`); }
          catch (e) { if (e instanceof Error && /\[404\]/.test(e.message)) return new Response("ok"); throw e; }
          await applyMpPayment(payment);
          return new Response("ok");
        } catch (e) {
          console.error("mercadopago webhook failed", e);
          return new Response("error", { status: 500 });
        }
      },
    },
  },
});
