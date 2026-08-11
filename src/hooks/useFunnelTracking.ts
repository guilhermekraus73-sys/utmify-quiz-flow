// Funnel tracking for customer journey analytics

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
  const params = new URLSearchParams(window.location.search);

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

/** Preserves the current query string (UTMs) when navigating between funnel steps. */
export const withSearch = (path: string): string =>
  typeof window === "undefined" ? path : path + window.location.search;
