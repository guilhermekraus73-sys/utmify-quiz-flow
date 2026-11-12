// Checkout funnel tracking shim: keeps UTMs persisted; no external calls.
import { captureUtms } from "@/lib/utm";

interface TrackOptions {
  productId?: string | null | undefined;
  source?: string | null | undefined;
  metadata?: Record<string, unknown> | undefined;
}

export const trackFunnel = async (step: string, options: TrackOptions = {}): Promise<void> => {
  if (typeof window === "undefined") return;
  captureUtms();
  void step;
  void options;
};

export const track = (step: string, productId?: string | null, source?: string | null): void => {
  void trackFunnel(step, { productId, source });
};
