import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Check, ChevronLeft, Info, Lock, Package, ArrowRight } from "lucide-react";

import { getLocalQuote } from "@/lib/local-currency.functions";
import { formatLocalPrice } from "@/lib/local-currency";
import { localMethods, isLocalMethod, type LocalMethodId } from "@/lib/local-methods";
import { rechargePackage, rechargePackages, type RechargeKey } from "@/lib/recharge-packages";
import { MethodLogo } from "@/components/local/MethodLogo";

type Search = { p?: string; m?: string };

export const Route = createFileRoute("/local")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(typeof s["p"] === "string" || typeof s["p"] === "number" ? { p: String(s["p"]) } : {}),
    ...(typeof s["m"] === "string" ? { m: s["m"] } : {}),
  }),
  head: () => ({ meta: [{ title: "Checkout | Central de Recarga" }, { name: "robots", content: "noindex" }] }),
  component: LocalCheckout,
});

function LocalCheckout() {
  const search = Route.useSearch();
  const key = (rechargePackages.some((p) => p.key === search.p) ? search.p : "9") as RechargeKey;
  const pack = rechargePackage(key);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [method, setMethod] = useState<LocalMethodId>(isLocalMethod(search.m) ? search.m : "oxxo");
  const [prices, setPrices] = useState<Record<string, string>>({});
  const quote = useServerFn(getLocalQuote);

  useEffect(() => {
    for (const country of [...new Set(localMethods.map((m) => m.country))]) {
      void quote({ data: { key, country } }).then((r) => {
        if (r.quote) setPrices((p) => ({ ...p, [country]: formatLocalPrice(r.quote.amount, r.quote.currency) }));
      });
    }
  }, [key, quote]);

  const selected = localMethods.find((m) => m.id === method)!;
  const usd = `US$ ${pack.priceUsd.toFixed(2)}`;
  const total = prices[selected.country] ?? usd;
  const validData = name.trim().length >= 3 && /^\S+@\S+\.\S+$/.test(email);

  return (
    <div className="min-h-screen bg-[#f5f5f5] px-4 py-8 text-neutral-900">
      <div className="mx-auto max-w-6xl">
        <ol className="mb-8 flex items-center gap-3">
          {["Tus datos", "Pago", "Confirmación"].map((label, i) => {
            const n = i + 1; const done = step > n; const active = step === n;
            return (
              <li key={label} className="flex flex-1 items-center gap-3 last:flex-none">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${active ? "bg-black text-white ring-4 ring-neutral-200" : done ? "border-green-500 bg-green-50 text-green-600" : "border-neutral-300 text-neutral-400"}`}>{done ? <Check className="h-4 w-4" /> : n}</span>
                <span className={`hidden font-semibold sm:inline ${active ? "" : "text-neutral-400"}`}>{label}</span>
                {n < 3 && <span className="h-px flex-1 bg-neutral-300" />}
              </li>
            );
          })}
        </ol>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <section className="rounded-3xl bg-white p-6 shadow-xl shadow-neutral-200/60 sm:p-8">
            {step === 1 && (
              <form onSubmit={(e) => { e.preventDefault(); if (validData) setStep(2); }}>
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
                  <h1 className="text-2xl font-extrabold">Tus datos</h1>
                  <p className="text-sm text-neutral-600">Los usamos para emitir el cobro y enviarte el comprobante.</p>
                </div>
                <label className="mb-2 block text-sm font-semibold" htmlFor="local-name">Nombre completo <span className="text-red-500">*</span></label>
                <input id="local-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Como aparece en tu documento" className="mb-5 w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 outline-hidden focus:border-black" />
                <label className="mb-2 block text-sm font-semibold" htmlFor="local-email">E-mail <span className="text-red-500">*</span></label>
                <input id="local-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@ejemplo.com" className="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 outline-hidden focus:border-black" />
                <p className="mt-2 text-sm text-neutral-500">El comprobante de compra llega a este e-mail.</p>
                <button type="submit" disabled={!validData} className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-black py-5 text-lg font-bold text-white disabled:opacity-40">Continuar al pago <ArrowRight className="h-5 w-5" /></button>
              </form>
            )}

            {step === 2 && (
              <div>
                <div className="mb-6 flex items-center justify-between gap-2">
                  <h1 className="text-2xl font-extrabold">¿Cómo quieres pagar?</h1>
                  <button type="button" onClick={() => setStep(1)} className="flex items-center gap-1 text-sm font-semibold text-neutral-600"><ChevronLeft className="h-4 w-4" /> Volver a los datos</button>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {localMethods.map((m) => {
                    const on = m.id === method;
                    return (
                      <button key={m.id} type="button" onClick={() => setMethod(m.id)} aria-pressed={on} className={`relative flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border-2 p-4 text-center ${on ? "border-black bg-white ring-4 ring-neutral-200" : "border-neutral-200 bg-neutral-50"}`}>
                        {on && <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-black text-white"><Check className="h-3 w-3" /></span>}
                        <MethodLogo id={m.id} />
                        <span className="text-sm font-bold">{m.name} · {m.flag} {m.currency}</span>
                        <span className={`text-sm font-semibold ${on ? "" : "text-neutral-400"}`}>{prices[m.country] ?? usd}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-6 flex gap-3 rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-700"><Info className="h-5 w-5 shrink-0 text-neutral-400" />{selected.hint}</p>
                <button type="button" onClick={() => setStep(3)} className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-black py-5 text-lg font-bold text-white"><Lock className="h-5 w-5" /> Pagar {total}</button>
              </div>
            )}

            {step === 3 && (
              <div className="py-8 text-center">
                <MethodLogo id={method} />
                <h1 className="mt-6 text-2xl font-extrabold">Estamos preparando tu pago</h1>
                <p className="mx-auto mt-3 max-w-md text-neutral-600">El pago con {selected.name} estará disponible en breve. Mientras tanto, puedes pagar con tarjeta.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={() => setStep(2)} className="rounded-2xl border border-neutral-300 px-5 py-3 font-semibold">Elegir otro método</button>
                  <Link to="/recharge" className="rounded-2xl bg-black px-5 py-3 font-semibold text-white">Pagar con tarjeta</Link>
                </div>
              </div>
            )}
          </section>

          <aside className="h-fit rounded-3xl bg-white p-6 shadow-xl shadow-neutral-200/60 sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-2">
              <h2 className="text-2xl font-extrabold">Resumen del pedido</h2>
              <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-sm font-semibold text-green-700"><Lock className="h-3.5 w-3.5" /> Conexión segura</span>
            </div>
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-neutral-200 pb-6">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50"><Package className="h-6 w-6 text-neutral-400" /></span>
              <div className="min-w-0"><p className="font-bold">{pack.diamonds} Diamantes</p><p className="text-sm text-neutral-500">+ {pack.bonus} de bonus · Free Fire</p></div>
              <p className="font-bold">{total}</p>
            </div>
            <div className="flex justify-between border-b border-dashed border-neutral-200 py-5 text-neutral-600"><span>Subtotal</span><span className="font-semibold text-neutral-900">{total}</span></div>
            <div className="flex items-center justify-between py-5"><span className="font-bold">Total</span><span className="text-3xl font-extrabold">{total}</span></div>
            <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-5">
              <span className="text-xs font-semibold tracking-widest text-neutral-500">ACEPTAMOS</span>
              {localMethods.map((m) => <MethodLogo key={m.id} id={m.id} size="sm" />)}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
