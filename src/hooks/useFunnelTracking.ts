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

  // Keeps a stable session id and persists any UTMs present in the URL
  // so later funnel steps (and the checkout link) keep them.
  getSessionId();
  captureUtms();
  void step;
  void options;
};


export const track = (step: string, productId?: string | null, source?: string | null): void => {
  void trackFunnel(step, { productId, source });
};

/** Preserves UTMs (URL + persisted storage) when navigating between funnel steps. */
export const withSearch = (path: string): string => withUtms(path);
