import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getLocalQuote = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ key: z.enum(["9", "15", "19", "25", "29", "35"]), country: z.string().regex(/^[A-Z]{2}$/).optional() }).parse(data))
  .handler(async ({ data }) => {
    const secret = process.env["STRIPE_SECRET_KEY"];
    if (!secret) return { quote: null, error: "No se pudo obtener el precio. Intenta de nuevo." };
    try {
      let country = data.country;
      if (!country) {
        // Visitor country from the hosting edge header; falls back to US when unknown or outside our markets.
        const { getRequestHeader } = await import("@tanstack/react-start/server");
        const { billingCountries } = await import("./checkout-billing");
        const detected = (getRequestHeader("cf-ipcountry") || "").toUpperCase();
        country = billingCountries.some(([code]) => code === detected) ? detected : "US";
      }
      const { createLocalQuote } = await import("./local-currency.server");
      return { quote: await createLocalQuote(data.key, country, secret), error: null };
    } catch {
      return { quote: null, error: "No se pudo obtener el precio. Intenta de nuevo." };
    }
  });
