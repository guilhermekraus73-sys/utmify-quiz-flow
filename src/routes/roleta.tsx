import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { trackFunnel, withSearch } from "@/hooks/useFunnelTracking";
import garenaLogo from "@/assets/garena-logo.png";
import discAsset from "@/assets/roleta-disc.png.asset.json";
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
    <section className="ff-roulette">
      <img src={garenaLogo} alt="Garena" style={{ height: 32, marginBottom: 24 }} />
      <h1>
        ¡GANA HASTA <span>85% DE DESCUENTO</span> EN TU RECARGA!
      </h1>
      <p className="ff-attempts" style={{ maxWidth: 420, textAlign: "center" }}>
        Promoción de aniversario por tiempo limitado. Tienes <b>2 giros gratis</b> en la ruleta
        para descubrir tu descuento en diamantes.
      </p>
      <div className="ff-wheel" style={{ maxWidth: 300 }}>
        <img className="ff-disc ff-disc-idle" src={discAsset.url} alt="Ruleta de descuentos" />
      </div>
      <ul className="ff-perks">
        <li>✅ Recarga directa con tu ID de jugador</li>
        <li>✅ Pago 100% seguro</li>
        <li>✅ Diamantes acreditados al instante</li>
      </ul>
      <button className="ff-button" type="button" onClick={() => void navigate({ href: withSearch("/roleta-girar") })}>
        GIRAR LA RULETA
      </button>
    </section>
  );
}
