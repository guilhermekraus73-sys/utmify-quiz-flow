import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

const TOLERANCE_SECONDS = 5 * 60;

export const Route = createFileRoute("/api/public/cakto-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["CAKTO_WEBHOOK_SECRET"];
        if (!secret) return new Response("Not configured", { status: 503 });
        const raw = await request.text();
        const ts = request.headers.get("x-cakto-timestamp") ?? "";
        const sig = request.headers.get("x-cakto-signature") ?? "";
        if (!/^\d+$/.test(ts) || Math.abs(Date.now() / 1000 - Number(ts)) > TOLERANCE_SECONDS) {
          return new Response("Invalid timestamp", { status: 401 });
        }
        const expected = `v1=${createHmac("sha256", secret).update(`${ts}.`).update(raw).digest("hex")}`;
        const a = Buffer.from(sig), b = Buffer.from(expected);
        if (a.length !== b.length || !timingSafeEqual(a, b)) return new Response("Invalid signature", { status: 401 });

        let payload: { event?: string; data?: unknown };
        try { payload = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400 }); }
        const items = Array.isArray(payload.data) ? payload.data : [payload.data];
        const { applyCaktoOrder } = await import("@/lib/cakto.server");
        try {
          for (const item of items) {
            if (!item || typeof item !== "object") continue;
            const o = item as { id?: unknown; status?: unknown; amount?: unknown };
            if (typeof o.id !== "string" || typeof o.status !== "string") continue;
            await applyCaktoOrder({ id: o.id, status: o.status, amount: typeof o.amount === "number" ? o.amount : null });
          }
        } catch (e) {
          console.error("Cakto webhook processing failed", e);
          return new Response("Error", { status: 500 });
        }
        return new Response("ok");
      },
    },
  },
});
