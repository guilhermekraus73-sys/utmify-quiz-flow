import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CheckCircle2, Copy, CreditCard, Loader2, Lock, QrCode } from "lucide-react";
import QRCode from "qrcode";

import { useUtmifyHotmartPixel } from "@/hooks/useUtmifyHotmartPixel";
import { trackFunnel } from "@/hooks/useFunnelTracking";
import { captureUtms, getUtms } from "@/lib/utm";
import { createBrCardPayment, createBrPixPayment, getBrOrderStatus, getBrPaymentConfig } from "@/lib/br-payment.functions";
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

const luhnOk = (n: string) => {
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return n.length >= 13 && sum % 10 === 0;
};
const maskCard = (v: string) => onlyDigits(v).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
const maskExpiry = (v: string) => { const d = onlyDigits(v).slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };

type CaktoSdk = {
  initAntifraud: () => Promise<void>;
  completeAntifraudProfile: () => Promise<void>;
  getAntifraudReference: () => string;
  createToken: (c: { holderName: string; cardNumber: string; cvv: string; expMonth: string; expYear: string }) => Promise<{ cardToken: string }>;
};
let sdkPromise: Promise<CaktoSdk> | null = null;
const loadCaktoSdk = (clientId: string): Promise<CaktoSdk> => {
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cakto-sdk.pages.dev/cakto-sdk.min.js";
    script.async = true;
    script.onload = () => {
      const C = (window as unknown as { Cakto?: { CaktoSDK: new (o: { client_id: string }) => CaktoSdk } }).Cakto;
      if (!C) return reject(new Error("SDK"));
      const sdk = new C.CaktoSDK({ client_id: clientId });
      sdk.initAntifraud().catch(() => undefined);
      resolve(sdk);
    };
    script.onerror = () => { sdkPromise = null; reject(new Error("SDK")); };
    document.head.appendChild(script);
  });
  return sdkPromise;
};
const getFingerprint = () => {
  let f = sessionStorage.getItem("br_fingerprint");
  if (!f) { f = crypto.randomUUID(); sessionStorage.setItem("br_fingerprint", f); }
  return f;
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
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [busy, setBusy] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [pix, setPix] = useState<{ code: string; image: string } | null>(null);
  const [paid, setPaid] = useState(false);
  const [copied, setCopied] = useState(false);
  const [config, setConfig] = useState<{ sdkClientId: string; offersReady: boolean } | null>(null);
  const sdkRef = useRef<CaktoSdk | null>(null);
  const fetchConfig = useServerFn(getBrPaymentConfig);
  const payPix = useServerFn(createBrPixPayment);
  const payCard = useServerFn(createBrCardPayment);
  const fetchStatus = useServerFn(getBrOrderStatus);
  useUtmifyHotmartPixel();

  useEffect(() => {
    fetchConfig().then(setConfig).catch(() => setConfig({ sdkClientId: "", offersReady: false }));
  }, [fetchConfig]);

  useEffect(() => {
    if (method !== "card" || !config?.sdkClientId) return;
    loadCaktoSdk(config.sdkClientId).then((sdk) => { sdkRef.current = sdk; }).catch(() => undefined);
  }, [method, config]);

  useEffect(() => {
    if (!orderId || paid) return;
    const t = setInterval(() => {
      fetchStatus({ data: { orderId } }).then((r) => { if (r.status === "paid") setPaid(true); }).catch(() => undefined);
    }, 5000);
    return () => clearInterval(t);
  }, [orderId, paid, fetchStatus]);

  useEffect(() => {
    document.documentElement.lang = "pt-BR";
    captureUtms();
    setPlayerId(sessionStorage.getItem("br_player_id") ?? "");
    void trackFunnel("checkout-br", { source: localStorage.getItem("utm_source") });
  }, []);

  const total = pkg.diamonds + pkg.bonus;

  const handlePay = async () => {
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

    if (method === "card") {
      const num = onlyDigits(cardNumber);
      const [mm = "", yy = ""] = expiry.split("/");
      if (!luhnOk(num)) return setError("Confira o número do cartão.");
      if (cardName.trim().length < 3) return setError("Digite o nome impresso no cartão.");
      if (!/^(0[1-9]|1[0-2])$/.test(mm) || yy.length !== 2) return setError("Digite a validade no formato MM/AA.");
      if (!/^\d{3,4}$/.test(cvv)) return setError("Digite o CVV.");
    }
    if (config && !config.offersReady) return setError("Pagamento indisponível no momento. Tente mais tarde.");
    setError("");
    setBusy(true);
    const buyer = {
      packageId: pkg.id, name: name.trim(), email: email.trim(), cpf: onlyDigits(cpf), phone: onlyDigits(phone),
      playerId: playerId || undefined, fingerprint: getFingerprint(), utms: getUtms() as Record<string, string>,
    };
    try {
      if (method === "pix") {
        const r = await payPix({ data: buyer });
        if (!r.ok) return setError(r.error);
        setOrderId(r.orderId);
        if (r.status === "paid") return setPaid(true);
        if (r.pixCode) setPix({ code: r.pixCode, image: await QRCode.toDataURL(r.pixCode, { width: 260, margin: 1 }) });
      } else {
        const sdk = sdkRef.current ?? (config?.sdkClientId ? await loadCaktoSdk(config.sdkClientId) : null);
        if (!sdk) return setError("Não foi possível carregar o pagamento com cartão. Recarregue a página.");
        const [mm = "", yy = ""] = expiry.split("/");
        let cardToken: string;
        try {
          ({ cardToken } = await sdk.createToken({ holderName: cardName.trim(), cardNumber: onlyDigits(cardNumber), cvv, expMonth: mm, expYear: yy }));
        } catch { return setError("Confira os dados do cartão."); }
        await sdk.completeAntifraudProfile().catch(() => undefined);
        const r = await payCard({ data: { ...buyer, cardToken, antifraudReference: sdk.getAntifraudReference() } });
        if (!r.ok) return setError(r.error);
        if (r.status === "declined") return setError("Cartão recusado. Tente outro cartão ou pague com Pix.");
        setOrderId(r.orderId);
        if (r.status === "paid") setPaid(true);
      }
    } catch {
      setError("Algo deu errado. Tente de novo.");
    } finally {
      setBusy(false);
    }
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
            {paid ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-14 h-14 text-primary mx-auto mb-3" />
                <h2 className="text-xl font-bold text-foreground mb-2">Pagamento aprovado!</h2>
                <p className="text-sm text-muted-foreground">Seus {total.toLocaleString("pt-BR")} diamantes serão creditados no ID {playerId || "informado"}. Você também recebe a confirmação no e-mail.</p>
              </div>
            ) : pix ? (
              <div className="text-center">
                <h2 className="font-semibold text-foreground text-lg mb-1">Pague com Pix</h2>
                <p className="text-sm text-muted-foreground mb-4">Abra o app do seu banco e escaneie o QR code ou copie o código.</p>
                <img src={pix.image} alt="QR code do Pix" className="mx-auto w-56 h-56 rounded-xl border border-border bg-white p-2" />
                <p className="mt-4 text-xs text-muted-foreground break-all rounded-xl border border-border bg-card p-3 text-left">{pix.code}</p>
                <button type="button" onClick={() => { void navigator.clipboard.writeText(pix.code); setCopied(true); }} className="mt-3 w-full py-4 rounded-xl font-bold btn-primary-gradient inline-flex items-center justify-center gap-2">
                  <Copy className="w-5 h-5" /> {copied ? "CÓDIGO COPIADO" : "COPIAR CÓDIGO PIX"}
                </button>
                <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" /> Aguardando o pagamento…</p>
              </div>
            ) : (<>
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
              <div className="mt-4 space-y-4">
                <label className="block">
                  <span className="text-sm font-medium text-foreground">Número do cartão</span>
                  <input inputMode="numeric" autoComplete="cc-number" className={inputClass + " mt-1"} placeholder="0000 0000 0000 0000" value={cardNumber} onChange={(e) => setCardNumber(maskCard(e.target.value))} />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-foreground">Nome impresso no cartão</span>
                  <input autoComplete="cc-name" className={inputClass + " mt-1"} placeholder="Como está no cartão" value={cardName} onChange={(e) => setCardName(e.target.value)} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-sm font-medium text-foreground">Validade</span>
                    <input inputMode="numeric" autoComplete="cc-exp" className={inputClass + " mt-1"} placeholder="MM/AA" value={expiry} onChange={(e) => setExpiry(maskExpiry(e.target.value))} />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-foreground">CVV</span>
                    <input inputMode="numeric" autoComplete="cc-csc" className={inputClass + " mt-1"} placeholder="123" value={cvv} onChange={(e) => setCvv(onlyDigits(e.target.value).slice(0, 4))} />
                  </label>
                </div>
                <p className="flex items-center gap-2 text-xs text-muted-foreground"><Lock className="w-4 h-4 text-primary shrink-0" /> Os dados do cartão são protegidos e não ficam salvos neste site.</p>
              </div>
            )}

            <p className="text-xs text-muted-foreground mt-4">Pagamento seguro. Confira o ID do jogador no resumo.</p>
            {error && <p role="alert" className="text-sm text-destructive font-medium mt-3">{error}</p>}

            <button type="button" onClick={handlePay} disabled={busy} className="mt-4 w-full py-4 rounded-xl font-bold btn-primary-gradient inline-flex items-center justify-center gap-2 disabled:opacity-70">
              {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : method === "pix" ? <QrCode className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
              {method === "pix" ? "GERAR PIX" : "PAGAR COM CARTÃO"} — {formatBrl(pkg.priceBrl)}
            </button>
            </>)}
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
