import { createFileRoute } from "@tanstack/react-router";

// Signed with HMAC-SHA256 of the raw body; the charge is still re-read from XPag before anything changes.
export const Route = createFileRoute("/api/public/xpag-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.text();
        const { verifyXpagSignature, syncXpagOrder } = await import("@/lib/xpag.server");
        if (!(await verifyXpagSignature(raw, (request.headers.get("x-webhook-signature") || "").toLowerCase()))) return new Response("invalid signature", { status: 401 });
        let body: Record<string, unknown> = {};
        try { body = JSON.parse(raw); } catch { return new Response("ok"); }
        const rn = String(body["request_number"] ?? body["transaction_id"] ?? "");
        if (body["type"] !== "cashin" || !/^[A-Za-z0-9_-]{4,100}$/.test(rn)) return new Response("ok");
        try { await syncXpagOrder(rn); return new Response("ok"); }
        catch (e) { console.error("xpag webhook failed", e); return new Response("error", { status: 500 }); }
      },
    },
  },
});
