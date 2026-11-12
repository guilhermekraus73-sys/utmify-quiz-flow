import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getLocalQuote = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ key: z.enum(["9", "15", "19", "25", "29", "35"]), country: z.string().regex(/^[A-Z]{2}$/) }).parse(data))
  .handler(async ({ data }) => {
    const secret = process.env["STRIPE_SECRET_KEY"];
    if (!secret) return { quote: null, error: "No se pudo obtener el precio. Intenta de nuevo." };
    try {
      const { createLocalQuote } = await import("./local-currency.server");
      return { quote: await createLocalQuote(data.key, data.country, secret), error: null };
    } catch {
      return { quote: null, error: "No se pudo obtener el precio. Intenta de nuevo." };
    }
  });