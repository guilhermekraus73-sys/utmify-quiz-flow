import { createFileRoute, useNavigate } from "@tanstack/react-router";
import React, { useEffect, useState } from "react";

import { useUtmifyHotmartPixel } from "@/hooks/useUtmifyHotmartPixel";
import { trackFunnel, withSearch } from "@/hooks/useFunnelTracking";

import garenaLogo from "@/assets/garena-logo.png";
import freefireIcon from "@/assets/freefire-character.png";
import diamondIcon from "@/assets/diamond-icon.png";
import freefireBanner from "@/assets/freefire-banner.png";

export const Route = createFileRoute("/br/idplayer")({
  head: () => ({
    meta: [
      { title: "ID do Jogador | Central de Recarga" },
      {
        name: "description",
        content: "Digite seu ID de jogador para continuar para as recargas em real.",
      },
      { property: "og:title", content: "ID do Jogador | Central de Recarga" },
      {
        property: "og:description",
        content: "Digite seu ID de jogador para continuar para as recargas em real.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IdPlayerBr,
});

function IdPlayerBr() {
  const [playerId, setPlayerId] = useState("");
  const navigate = useNavigate();
  useUtmifyHotmartPixel();

  useEffect(() => {
    document.documentElement.lang = "pt-BR";
    const params = new URLSearchParams(window.location.search);
    void trackFunnel("id-player-br", {
      source: params.get("utm_source") || localStorage.getItem("utm_source"),
      metadata: {
        utm_medium: params.get("utm_medium"),
        utm_campaign: params.get("utm_campaign"),
      },
    });
  }, []);

  const handleValidate = () => {
    if (!playerId.trim()) {
      alert("Por favor, digite seu ID de jogador.");
      return;
    }
    sessionStorage.setItem("br_player_id", playerId.trim());
    void navigate({ href: withSearch("/br/recharge") });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="header-white py-4 px-4">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <img src={garenaLogo} alt="Garena" className="h-8" />
          <span className="font-semibold text-lg text-foreground">Central Oficial de Recargas</span>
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
          <h2 className="text-sm font-semibold text-muted-foreground mb-3">Seleção de Jogo</h2>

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
            <span className="font-semibold text-foreground">Entrar</span>
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="player-id" className="text-sm font-medium text-foreground">
                ID do jogador
              </label>
              <span className="text-muted-foreground cursor-help">ⓘ</span>
            </div>
            <input
              id="player-id"
              type="text"
              value={playerId}
              onChange={(e) => setPlayerId(e.target.value)}
              placeholder="Digite seu ID de jogador."
              className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
            />
          </div>

          <button onClick={handleValidate} className="w-full py-3 rounded-xl font-semibold btn-primary-gradient">
            Continuar
          </button>
        </section>

        <section className="info-box bg-primary/5 border-primary/20">
          <div className="flex gap-3">
            <img src={diamondIcon} alt="Diamante" className="w-12 h-12" />
            <div className="flex-1">
              <p className="text-sm text-foreground mb-1">
                Entre com seu ID para ver as recargas disponíveis e resgatar seu bônus!
              </p>
              <p className="text-sm font-semibold text-primary">
                Recarga de aniversário desbloqueada com até 70% de desconto + 20% de bônus!
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-garena-dark py-6 px-4 mt-auto">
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
