// Funnel tracking for customer journey analytics

import { captureUtms, withUtms } from "@/lib/utm";

const getSessionId = (): string => {
  let sessionId = localStorage.getItem("funnel_session");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("funnel_session", sessionId);
  }
  return sessionId;
};

interface TrackOptions {
  productId?: string | null | undefined;
  source?: string | null | undefined;
  metadata?: Record<string, unknown> | undefined;
}

export const trackFunnel = async (step: string, options: TrackOptions = {}): Promise<void> => {
  if (typeof window === "undefined") return;

  const sessionId = getSessionId();
  // Persist any UTMs present in the URL so later steps keep them.
  const utms = captureUtms();
  const params = {
    get: (key: string): string | null =>
      new URLSearchParams(window.location.search).get(key) || utms[key] || null,
  };

  try {
    await fetch("https://wzalbseskuzaieeogomm.supabase.co/functions/v1/track-funnel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: sessionId,
        step,
        page_url: window.location.href,
        utm_source: options.source || params.get("utm_source") || null,
        utm_medium: params.get("utm_medium") || null,
        utm_campaign: params.get("utm_campaign") || null,
      }),
    });
  } catch (error) {
    console.error("[FUNNEL] Erro ao rastrear:", error);
  }
};

export const track = (step: string, productId?: string | null, source?: string | null): void => {
  void trackFunnel(step, { productId, source });
};

/** Preserves UTMs (URL + persisted storage) when navigating between funnel steps. */
export const withSearch = (path: string): string => withUtms(path);
