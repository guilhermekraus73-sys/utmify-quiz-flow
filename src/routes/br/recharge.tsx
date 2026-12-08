import { createFileRoute } from "@tanstack/react-router";
import React, { useEffect, useState } from "react";

import { useUtmifyHotmartPixel } from "@/hooks/useUtmifyHotmartPixel";
import { trackFunnel } from "@/hooks/useFunnelTracking";
import { appendUtmsToUrl, captureUtms } from "@/lib/utm";
import { brRechargePackages, formatBrl, type BrRechargePackage } from "@/lib/br-recharge";

import garenaLogo from "@/assets/garena-logo.png";
import freefireIcon from "@/assets/freefire-character.png";
import freefireBanner from "@/assets/freefire-banner.png";
import diamondIcon from "@/assets/diamond-icon.png";
import paymentNequi from "@/assets/payment-nequi.png";
import paymentYape from "@/assets/payment-yape.png";
import paymentMercadopago from "@/assets/payment-mercadopago.png";
import paymentEfecty from "@/assets/payment-efecty.svg";
import paymentBancolombia from "@/assets/payment-bancolombia.png";
import paymentPaypal from "@/assets/payment-paypal.png";
import paymentPse from "@/assets/payment-pse.png";

export const Route = createFileRoute("/br/recharge")({
  head: () => ({
    meta: [
      { title: "Recarga em Real | Central de Recarga" },
      {
        name: "description",
        content: "Escolha seu pacote de Diamantes com preços em real e a forma de pagamento.",
      },
      { property: "og:title", content: "Recarga em Real | Central de Recarga" },
      {
        property: "og:description",
        content: "Escolha seu pacote de Diamantes com preços em real e a forma de pagamento.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RechargeBr,
});

type PaymentMethod = {
  id: string;
  name: string;
  type?: string;
  logo?: string;
  logos?: string[];
};

const paymentMethods: PaymentMethod[] = [
  { id: "credit", name: "Crédito / Débito", type: "cards" },
  { id: "nequi", name: "NEQUI", logo: paymentNequi },
  { id: "yape", name: "Yape", logo: paymentYape },
  { id: "mercadopago", name: "MercadoPago", logo: paymentMercadopago },
  { id: "efecty", name: "Efecty Bancolombia", logos: [paymentEfecty, paymentBancolombia] },
  { id: "paypal", name: "PayPal", logo: paymentPaypal },
  { id: "pse", name: "PSE", logo: paymentPse },
];

function RechargeBr() {
  const [selectedPackage, setSelectedPackage] = useState<number | null>(null);
  const [selectedPayment, setSelectedPayment] = useState("credit");
  useUtmifyHotmartPixel();

  useEffect(() => {
    document.documentElement.lang = "pt-BR";
    captureUtms();
    const params = new URLSearchParams(window.location.search);
    void trackFunnel("recharge-br", {
      source: params.get("utm_source") || localStorage.getItem("utm_source"),
      metadata: {
        utm_medium: params.get("utm_medium"),
        utm_campaign: params.get("utm_campaign"),
      },
    });
  }, []);

  const buildCheckoutUrl = (pkg: BrRechargePackage): string => appendUtmsToUrl(pkg.paymentUrl);

  const handleCheckoutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!selectedPackage || !selectedPayment) {
      e.preventDefault();
      alert("Por favor, selecione um pacote de Diamantes.");
      return;
    }

    const pkg = brRechargePackages.find((p) => p.id === selectedPackage);
    if (!pkg) {
      e.preventDefault();
      return;
    }

    const ttq = (window as unknown as { ttq?: { track: (n: string, p?: unknown) => void } }).ttq;
    ttq?.track("InitiateCheckout", {
      content_id: String(pkg.id),
      content_name: `${pkg.diamonds} diamantes`,
      content_type: "product",
      quantity: 1,
      value: pkg.priceBrl,
      currency: "BRL",
    });
  };

  const selectedPack = brRechargePackages.find((p) => p.id === selectedPackage);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="header-white py-3 px-4">
        <div className="max-w-lg mx-auto flex items-center gap-2">
          <img src={garenaLogo} alt="Garena" className="h-5" />
          <div className="flex flex-col">
            <span className="text-xs font-medium text-foreground leading-tight">Central Oficial de</span>
            <span className="text-xs font-medium text-foreground leading-tight">Recargas</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full p-4">
        <div className="rounded-xl mb-6 bg-garena-dark border border-primary/30 px-4 py-5 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <img src={diamondIcon} alt="" className="w-8 h-8" />
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Descubra as</span>
            <img src={diamondIcon} alt="" className="w-8 h-8" />
          </div>
          <p className="text-xl font-bold text-primary-foreground">Assinaturas Free Fire!</p>
          <p className="text-xs text-primary-foreground/70 mt-1">Diamantes e benefícios especiais para você.</p>
        </div>

        <section className="mb-6">
          <h1 className="text-sm font-semibold text-muted-foreground mb-3">Seleção de Jogo</h1>

          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full border border-primary">
              <img src={freefireIcon} alt="Free Fire" className="w-5 h-5" />
              <span className="text-sm font-medium text-foreground">Free Fire</span>
            </div>
          </div>

          <div className="relative rounded-xl overflow-hidden">
            <img src={freefireBanner} alt="Free Fire" className="w-full h-auto" />
            <div className="absolute inset-y-0 left-0 w-[38%] bg-garena-dark/90 flex flex-col justify-center px-3">
              <span className="text-sm font-bold text-primary-foreground">Free Fire</span>
              <span className="text-[10px] font-medium text-primary-foreground/80">Pagamento 100% seguro</span>
            </div>
          </div>
        </section>

        <section className="info-box mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="step-number">1</div>
            <span className="font-semibold text-foreground">Conta</span>
          </div>

          <div className="flex items-center gap-3 p-3 bg-discount/10 rounded-lg border border-discount/30">
            <div className="w-10 h-10 rounded-full bg-discount/20 flex items-center justify-center">
              <span className="text-lg">✓</span>
            </div>
            <div>
              <p className="font-medium text-foreground">Jogador identificado</p>
              <p className="text-sm text-discount">70% de desconto desbloqueado</p>
            </div>
          </div>
        </section>

        <section className="info-box mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="step-number">2</div>
            <span className="font-semibold text-foreground">Valor da Recarga</span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            {brRechargePackages.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => setSelectedPackage(pkg.id)}
                className={"package-card text-center text-sm " + (selectedPackage === pkg.id ? "selected" : "")}
              >
                <div className="flex items-center justify-center gap-1 mb-1">
                  <img src={diamondIcon} alt="Diamante" className="w-5 h-5" />
                  <span className="font-bold text-foreground">{pkg.diamonds.toLocaleString("pt-BR")}</span>
                </div>
                <p className="font-semibold text-primary">{formatBrl(pkg.priceBrl)}</p>
                <p className="text-xs text-bonus font-medium">+ Bônus {pkg.bonus.toLocaleString("pt-BR")}</p>
              </button>
            ))}
          </div>

          <p className="text-xs text-muted-foreground mb-3">
            Seus créditos serão adicionados à sua conta do jogo assim que recebermos a confirmação do pagamento.
            Além dos Diamantes de bônus, você também receberá 20% de bônus em itens do jogo.
          </p>

          <p className="text-xs text-primary font-medium">
            Os valores em real são calculados pela cotação do dólar. O total final pode variar no checkout.
          </p>
        </section>

        <section className="info-box mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="step-number">3</div>
            <span className="font-semibold text-foreground">Forma de pagamento</span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {paymentMethods.map((method) => (
              <button
                key={method.id}
                onClick={() => setSelectedPayment(method.id)}
                className={
                  "payment-card flex flex-col items-center justify-center min-h-[70px] text-center " +
                  (selectedPayment === method.id ? "selected" : "")
                }
              >
                <span className="promo-badge">PROMO</span>

                {method.type === "cards" && (
                  <>
                    <span className="text-[10px] font-medium text-foreground mb-1">{method.name}</span>
                    <div className="flex gap-1">
                      <span className="text-[8px] px-1 bg-muted rounded">ELO</span>
                      <span className="text-[8px] px-1 bg-muted rounded">VISA</span>
                      <span className="text-[8px] px-1 bg-muted rounded">MC</span>
                      <span className="text-[8px] px-1 bg-muted rounded">AMEX</span>
                    </div>
                  </>
                )}

                {method.logo && (
                  <>
                    <img src={method.logo} alt={method.name} className="h-10 mb-1 object-contain max-w-[60px]" />
                    <span className="text-[10px] text-muted-foreground">{method.name}</span>
                  </>
                )}

                {method.logos && (
                  <>
                    <div className="flex gap-1 mb-1">
                      {method.logos.map((logo, idx) => (
                        <img key={idx} src={logo} alt="" className="h-8 object-contain max-w-[45px]" />
                      ))}
                    </div>
                    <span className="text-[10px] text-muted-foreground">{method.name}</span>
                  </>
                )}
              </button>
            ))}
          </div>
        </section>

        {selectedPack && (
          <div className="text-center mb-4 p-4 bg-primary/5 rounded-xl border border-primary/20">
            <span className="text-foreground">Total: </span>
            <span className="font-bold text-primary text-lg">{formatBrl(selectedPack.priceBrl)}</span>
            <span className="text-foreground"> por </span>
            <span className="font-bold text-foreground">
              {(selectedPack.diamonds + selectedPack.bonus).toLocaleString("pt-BR")} Diamantes
            </span>
          </div>
        )}

        <a
          href={selectedPack ? buildCheckoutUrl(selectedPack) : "#"}
          onClick={handleCheckoutClick}
          className="go-to-checkout block text-center w-full py-3 rounded-xl font-semibold btn-primary-gradient"
        >
          Continuar
        </a>
      </main>

      <footer className="bg-garena-dark py-6 px-4 mt-6">
        <div className="max-w-lg mx-auto text-center">
          <p className="text-xs text-primary-foreground/60 mb-3">
            © Garena Online. Todos os direitos reservados.
          </p>
          <div className="flex justify-center gap-4 text-xs">
            <a href="#" className="text-primary-foreground/60 hover:text-primary-foreground transition-colors">
              Perguntas frequentes
            </a>
            <a href="#" className="text-primary-foreground/60 hover:text-primary-foreground transition-colors">
              Termos e condições
            </a>
            <a href="#" className="text-primary-foreground/60 hover:text-primary-foreground transition-colors">
              Política de privacidade
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
