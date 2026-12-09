import { createFileRoute } from "@tanstack/react-router";

// Unsigned trigger: the transaction is always re-fetched from FreePay before anything changes.
export const Route = createFileRoute("/api/public/freepay-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { Id?: unknown; id?: unknown } = {};
        try { body = await request.json(); } catch { return new Response("ok"); }
        const id = String(body.Id ?? body.id ?? "");
        if (!/^[A-Za-z0-9-]{8,80}$/.test(id)) return new Response("ok");
        try {
          const { syncFreepayTransaction } = await import("@/lib/freepay.server");
          await syncFreepayTransaction(id);
          return new Response("ok");
        } catch (e) {
          if (e instanceof Error && /\[404\]/.test(e.message)) return new Response("ok");
          console.error("freepay webhook failed", e);
          return new Response("error", { status: 500 });
        }
      },
    },
  },
});
