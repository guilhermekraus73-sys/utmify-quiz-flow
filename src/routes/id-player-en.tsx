import { createFileRoute, useNavigate } from "@tanstack/react-router";
import React, { useEffect, useState } from "react";

import { useUtmifyHotmartPixel } from "@/hooks/useUtmifyHotmartPixel";
import { trackFunnel, withSearch } from "@/hooks/useFunnelTracking";

import membershipsBanner from "@/assets/memberships-banner.png.asset.json";
import garenaLogo from "@/assets/garena-logo.png";
import freefireIcon from "@/assets/freefire-character.png";
import diamondIcon from "@/assets/diamond-icon.png";
import freefireBanner from "@/assets/freefire-banner.png";

export const Route = createFileRoute("/id-player-en")({
  head: () => ({
    meta: [
      { title: "Player ID | Recharge Center" },
      {
        name: "description",
        content: "Enter your player ID to continue",
      },
      { property: "og:title", content: "Player ID | Recharge Center" },
      {
        property: "og:description",
        content: "Enter your player ID to continue",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IdPlayer,
});

function IdPlayer() {
  const [playerId, setPlayerId] = useState("");
  const navigate = useNavigate();
  useUtmifyHotmartPixel();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    void trackFunnel("id-player", {
      source: params.get("utm_source") || localStorage.getItem("utm_source"),
      metadata: {
        utm_medium: params.get("utm_medium"),
        utm_campaign: params.get("utm_campaign"),
      },
    });
  }, []);

  const handleValidate = () => {
    if (!playerId.trim()) {
      alert("Please enter your player ID.");
      return;
    }
    void navigate({ href: withSearch("/recharge-en") });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="header-white py-4 px-4">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <img src={garenaLogo} alt="Garena" className="h-8" />
          <span className="font-semibold text-lg text-foreground">Official Recharge Center</span>
        </div>
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full p-4">
        <div className="rounded-xl overflow-hidden mb-6">
          <img src={membershipsBanner.url} alt="Free Fire Memberships" className="w-full h-auto" />
        </div>

        <section className="mb-6">
          <h2 className="text-sm font-semibold text-muted-foreground mb-3">Game Selection</h2>

          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full border border-primary">
              <img src={freefireIcon} alt="Free Fire" className="w-5 h-5" />
              <span className="text-sm font-medium text-foreground">Free Fire</span>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden">
            <img src={freefireBanner} alt="Free Fire - 100% secure payment" className="w-full h-auto" />
          </div>
        </section>

        <section className="info-box mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="step-number">1</div>
            <span className="font-semibold text-foreground">Sign in</span>
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="player-id" className="text-sm font-medium text-foreground">
                Player ID
              </label>
              <span className="text-muted-foreground cursor-help">ⓘ</span>
            </div>
            <input
              id="player-id"
              type="text"
              value={playerId}
              onChange={(e) => setPlayerId(e.target.value)}
              placeholder="Enter your player ID."
              className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
            />
          </div>

          <button onClick={handleValidate} className="w-full py-3 rounded-xl font-semibold btn-primary-gradient">
            Continue
          </button>
        </section>

        <section className="info-box bg-primary/5 border-primary/20">
          <div className="flex gap-3">
            <img src={diamondIcon} alt="Diamond" className="w-12 h-12" />
            <div className="flex-1">
              <p className="text-sm text-foreground mb-1">
                Sign in with your ID to view available recharges and redeem your bonus!
              </p>
              <p className="text-sm font-semibold text-primary">
                Anniversary recharge unlocked with up to 70% off + 20% bonus!
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-garena-dark py-6 px-4 mt-auto">
        <div className="max-w-lg mx-auto text-center">
          <p className="text-xs text-primary-foreground/60 mb-3">
            © Garena Online. All rights reserved.
          </p>
          <div className="flex justify-center gap-4 text-xs">
            <a href="#" className="text-primary-foreground/60 hover:text-primary-foreground transition-colors">
              Frequently asked questions
            </a>
            <a href="#" className="text-primary-foreground/60 hover:text-primary-foreground transition-colors">
              Terms and conditions
            </a>
            <a href="#" className="text-primary-foreground/60 hover:text-primary-foreground transition-colors">
              Privacy policy
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
