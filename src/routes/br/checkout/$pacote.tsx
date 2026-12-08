import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, CreditCard, Lock, QrCode } from "lucide-react";

import { useUtmifyHotmartPixel } from "@/hooks/useUtmifyHotmartPixel";
import { trackFunnel } from "@/hooks/useFunnelTracking";
import { appendUtmsToUrl, captureUtms } from "@/lib/utm";
import { brRechargePackages, formatBrl } from "@/lib/br-recharge";

import garenaLogo from "@/assets/garena-logo.png";
import diamondIcon from "@/assets/diamond-icon-br.png.asset.json";

export const Route = createFileRoute("/br/checkout/$pacote")({
  loader: ({ params }) => {
    const pkg = brRechargePackages.find((p) => String(p.id) === params.pacote);
    if (!pkg) throw notFound();
    return { pkg };
  },
  head: () => ({
    meta: [
      { title: "Pagamento seguro | Central de Recarga" },
      { name: "description", content: "Finalize a compra dos seus Diamantes Free Fire com pagamento seguro." },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-foreground font-semibold">Pacote não encontrado.</p>
      <Link to="/br/recharge" className="text-primary font-medium">Voltar às recargas</Link>
    </div>
  ),
  errorComponent: () => (
    <div className="min-h-screen flex items-center justify-center p-6 text-foreground">
      Algo deu errado. Recarregue a página.
    </div>
  ),
  component: CheckoutBr,
});

const onlyDigits = (v: string) => v.replace(/\D/g, "");
const maskCpf = (v: string) =>
  onlyDigits(v).slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
const maskPhone = (v: string) => {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

function CheckoutBr() {
  const { pkg } = Route.useLoaderData();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState<"pix" | "card">("pix");
  const [playerId, setPlayerId] = useState("");
  const [error, setError] = useState("");
  useUtmifyHotmartPixel();

  useEffect(() => {
    document.documentElement.lang = "pt-BR";
    captureUtms();
    setPlayerId(sessionStorage.getItem("br_player_id") ?? "");
    void trackFunnel("checkout-br", { source: localStorage.getItem("utm_source") });
  }, []);

  const total = pkg.diamonds + pkg.bonus;

  const handlePay = () => {
    if (name.trim().split(/\s+/).length < 2) return setError("Digite seu nome completo.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Digite um e-mail válido.");
    if (onlyDigits(cpf).length !== 11) return setError("Digite um CPF válido.");
    if (onlyDigits(phone).length < 10) return setError("Digite um telefone com DDD.");
    setError("");

    const ttq = (window as unknown as { ttq?: { track: (n: string, p?: unknown) => void } }).ttq;
    ttq?.track("InitiateCheckout", {
      content_id: String(pkg.id),
      content_name: `${pkg.diamonds} diamantes`,
      content_type: "product",
      quantity: 1,
      value: pkg.priceBrl,
      currency: "BRL",
    });

    const url = new URL(appendUtmsToUrl(pkg.paymentUrl));
    const [first, ...rest] = name.trim().split(/\s+/);
    url.searchParams.set("checkout[email]", email.trim());
    url.searchParams.set("checkout[shipping_address][first_name]", first ?? "");
    url.searchParams.set("checkout[shipping_address][last_name]", rest.join(" "));
    url.searchParams.set("checkout[shipping_address][phone]", phone);
    window.location.href = url.toString();
  };

  const inputClass =
    "w-full rounded-xl border border-border bg-card px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-primary/40 focus:border-primary";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="header-white py-3 px-4">
        <div className="max-w-5xl mx-auto flex items-center gap-2">
          <img src={garenaLogo} alt="Garena" className="h-5" />
          <span className="text-sm text-muted-foreground">| Central de Recarga Brasil</span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
        <Link to="/br/recharge" className="inline-flex items-center gap-2 text-sm font-medium text-foreground mb-4">
          <ArrowLeft className="w-4 h-4" /> Voltar às recargas
        </Link>
        <h1 className="text-2xl font-bold text-primary mb-6">Pagamento seguro</h1>

        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_360px]">
          <section className="info-box order-2 md:order-1">
            <h2 className="font-semibold text-foreground text-lg mb-4">Dados do comprador</h2>
            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-foreground">Nome completo</span>
                <input className={inputClass + " mt-1"} placeholder="Seu nome completo" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-foreground">E-mail</span>
                <input type="email" className={inputClass + " mt-1"} placeholder="voce@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-foreground">CPF</span>
                <input inputMode="numeric" className={inputClass + " mt-1"} placeholder="000.000.000-00" value={cpf} onChange={(e) => setCpf(maskCpf(e.target.value))} />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-foreground">Telefone com DDD</span>
                <input inputMode="tel" className={inputClass + " mt-1"} placeholder="(11) 99999-9999" value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))} autoComplete="tel" />
              </label>
            </div>

            <h2 className="font-semibold text-foreground text-lg mt-6 mb-3">Forma de pagamento</h2>
            <div className="grid grid-cols-2 gap-3">
              {([
                { id: "pix", label: "Pix", Icon: QrCode },
                { id: "card", label: "Cartão de crédito", Icon: CreditCard },
              ] as const).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMethod(id)}
                  aria-pressed={method === id}
                  className={"payment-card flex items-center justify-center gap-2 min-h-[56px] font-semibold text-sm " + (method === id ? "selected text-primary" : "text-muted-foreground")}
                >
                  <Icon className="w-5 h-5" /> {label}
                </button>
              ))}
            </div>

            {method === "card" && (
              <div className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Lock className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Cartão de crédito em ambiente seguro</span>
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  Ao continuar, você digita número, validade e CVV na página protegida do pagamento. Seus dados do cartão não passam por este site.
                </p>
                <div className="flex flex-wrap gap-2">
                  {["VISA", "MASTERCARD", "ELO", "AMEX", "HIPERCARD"].map((b) => (
                    <span key={b} className="text-[10px] font-bold px-2 py-1 rounded bg-card border border-border text-foreground">{b}</span>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-muted-foreground mt-4">Pagamento seguro. Confira o ID do jogador no resumo.</p>
            {error && <p role="alert" className="text-sm text-destructive font-medium mt-3">{error}</p>}

            <button type="button" onClick={handlePay} className="mt-4 w-full py-4 rounded-xl font-bold btn-primary-gradient inline-flex items-center justify-center gap-2">
              {method === "pix" ? <QrCode className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
              {method === "pix" ? "GERAR PIX" : "PAGAR COM CARTÃO"} — {formatBrl(pkg.priceBrl)}
            </button>
          </section>

          <aside className="info-box order-1 md:order-2 h-fit">
            <h2 className="font-semibold text-foreground text-lg mb-4">Resumo do pedido</h2>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-primary/10 shrink-0">
                <img src={diamondIcon.url} alt="Diamantes" className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-foreground">{pkg.diamonds.toLocaleString("pt-BR")} Diamantes</p>
                <p className="text-sm text-bonus font-medium">+ {pkg.bonus.toLocaleString("pt-BR")} de bônus</p>
              </div>
            </div>
            <dl className="text-sm space-y-2 border-t border-border pt-3">
              <div className="flex justify-between"><dt className="text-muted-foreground">ID do jogador</dt><dd className="text-foreground font-medium">{playerId || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Diamantes no total</dt><dd className="text-foreground font-medium">{total.toLocaleString("pt-BR")}</dd></div>
            </dl>
            <div className="flex justify-between items-center border-t border-border mt-3 pt-3">
              <span className="font-semibold text-foreground">Total</span>
              <span className="text-xl font-bold text-primary">{formatBrl(pkg.priceBrl)}</span>
            </div>
            <p className="flex items-center gap-2 text-xs text-muted-foreground mt-4"><Lock className="w-4 h-4" /> Pagamento seguro</p>
          </aside>
        </div>
      </main>
    </div>
  );
}
