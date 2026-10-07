import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { trackFunnel, withSearch } from "@/hooks/useFunnelTracking";
import freefireLogo from "@/assets/freefire-logo.png";
import discAsset from "@/assets/roleta-disc.png.asset.json";
import arrowAsset from "@/assets/roleta-arrow.png.asset.json";
import "@/styles/roleta.css";

export const Route = createFileRoute("/roleta-girar")({
  head: () => ({
    meta: [
      { title: "Ruleta | Central de Recarga" },
      { name: "description", content: "Gira la ruleta y descubre tu descuento" },
      { property: "og:title", content: "Ruleta | Central de Recarga" },
      { property: "og:description", content: "Gira la ruleta y descubre tu descuento" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoletaGirar,
});

// Segments clockwise from the top: 85,75,65,55,45,0 (60° each).
const PERCENTAGES = [85, 75, 65, 55, 45, 0];
const WIN_INDEX = 0; // first-time visitors win 85% on the second spin
const LOSE_INDEX = 5;
const DURATION = 5000;

function readFlag(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function RoletaGirar() {
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [busy, setBusy] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [confetti, setConfetti] = useState(false);

  useEffect(() => {
    void trackFunnel("roleta-girar");
  }, []);

  const spin = () => {
    if (busy) return;
    if (discount) {
      try {
        localStorage.setItem("roleta_discount", String(discount));
      } catch {
        /* ignore */
      }
      void navigate({ href: withSearch("/id-player") });
      return;
    }
    const target = attempt === 0 ? LOSE_INDEX : WIN_INDEX;
    const current = ((rotation % 360) + 360) % 360;
    const desired = (360 - target * 60) % 360;
    const next = rotation + 2160 + ((desired - current + 360) % 360);
    setBusy(true);
    setRotation(next);
    setTimeout(() => {
      setBusy(false);
      setAttempt((a) => a + 1);
      const won = PERCENTAGES[target] ?? 0;
      if (won) {
        setDiscount(won);
        setConfetti(true);
        setTimeout(() => setConfetti(false), 4500);
      }
    }, DURATION + 200);
  };

  let attemptsText = (
    <>
      Tienes <b>2 giros</b> disponibles
    </>
  );
  let result = "";
  let label = "GIRAR AHORA";
  if (busy) {
    label = "GIRANDO...";
    attemptsText = attempt === 0 ? attemptsText : <>Tienes <b>1 giro</b> disponible</>;
  } else if (discount) {
    attemptsText = <>Tus giros han terminado</>;
    result = `¡Felicidades! ¡Ganaste un ${discount}% de descuento!`;
    label = "RECLAMAR MI DESCUENTO";
  } else if (attempt === 1) {
    attemptsText = <>Tienes <b>1 giro</b> disponible</>;
    result = "¡Casi! Tienes otra oportunidad";
    label = "GIRAR DE NUEVO";
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="mb-6">
        <img src={freefireLogo} alt="Free Fire" className="h-20 md:h-24" />
      </div>
      <div className="w-full max-w-md bg-card rounded-2xl shadow-xl p-6 text-center animate-fade-in">
        <p className="text-xs font-bold tracking-widest text-primary text-center uppercase mb-1">
          Evento especial
        </p>
        <h1 className="text-2xl font-bold text-primary text-center mb-2">¡Gira la Ruleta!</h1>
        <p className="text-muted-foreground text-center text-sm mb-4">{attemptsText}</p>

        <div className="ff-wheel mx-auto">
          <img className="ff-arrow" src={arrowAsset.url} alt="" />
          <img
            className="ff-disc"
            src={discAsset.url}
            alt="Ruleta de descuentos"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: `transform ${DURATION}ms cubic-bezier(.15,.7,.1,1)`,
            }}
          />
        </div>

        <p
          className="text-lg font-bold text-primary min-h-[56px] flex items-center justify-center mt-4"
          role="status"
          aria-live="polite"
        >
          {busy ? "" : result}
        </p>

        <button
          type="button"
          disabled={busy}
          onClick={spin}
          className="w-full py-3 rounded-xl font-semibold text-center btn-primary-gradient disabled:opacity-50 disabled:cursor-wait"
        >
          {label}
        </button>
      </div>

      {confetti && (
        <div className="ff-confetti" aria-hidden="true">
          {Array.from({ length: 40 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 10) / 10}s` }} />
          ))}
        </div>
      )}
    </div>
  );
}
