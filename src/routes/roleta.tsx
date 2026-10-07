import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { trackFunnel, withSearch } from "@/hooks/useFunnelTracking";
import freefireLogo from "@/assets/freefire-logo.png";
import "@/styles/roleta.css";

export const Route = createFileRoute("/roleta")({
  head: () => ({
    meta: [
      { title: "Central de Recarga" },
      { name: "description", content: "Gira la ruleta y gana hasta 85% de descuento" },
      { property: "og:title", content: "Central de Recarga" },
      { property: "og:description", content: "Gira la ruleta y gana hasta 85% de descuento" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoletaIntro,
});

function RoletaIntro() {
  const navigate = useNavigate();
  useEffect(() => {
    void trackFunnel("roleta");
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="mb-6">
        <img src={freefireLogo} alt="Free Fire" className="h-20 md:h-24" />
      </div>

      <div className="w-full max-w-md bg-card rounded-2xl shadow-xl p-6 animate-fade-in">
        <p className="text-xs font-bold tracking-widest text-primary text-center uppercase mb-1">
          Evento especial
        </p>
        <h1 className="text-2xl font-bold text-primary text-center mb-2">¡Gira la Ruleta!</h1>
        <p className="text-muted-foreground text-center text-sm mb-6">
          Descubre qué descuento puedes ganar
        </p>

        <div className="info-box mb-4">
          <h3 className="font-semibold text-primary flex items-center gap-2 mb-2">
            🏆 Premio Increíble
          </h3>
          <p className="text-sm text-muted-foreground">
            Gira la ruleta y gana hasta <b className="text-primary">85% OFF</b> en paquetes de
            Diamantes.
          </p>
        </div>

        <div className="info-box mb-6">
          <h3 className="font-semibold text-foreground flex items-center gap-2 mb-2">
            📋 Cómo funciona
          </h3>
          <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
            <li>Tienes 2 giros gratis disponibles</li>
            <li>El segundo giro siempre gana un descuento</li>
            <li>Usa tu descuento al elegir tu paquete</li>
          </ul>
        </div>

        <button
          onClick={() => void navigate({ href: withSearch("/roleta-girar") })}
          className="w-full py-3 rounded-xl font-semibold text-center btn-primary-gradient"
        >
          RECLAMAR MI DESCUENTO 🎁
        </button>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Gira, descubre tu descuento y elige tu paquete de diamantes
        </p>
      </div>
    </div>
  );
}
