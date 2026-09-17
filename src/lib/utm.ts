// Persistent UTM / click-id storage so campaign data survives the whole funnel
// (page reloads, direct entries on later steps) and reaches the checkout.

const STORAGE_KEY = "funnel_utms";

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
  "sck",
  "xcod",
  "src",
  "fbclid",
  "ttclid",
  "gclid",
  "ttq",
] as const;

type UtmMap = Record<string, string>;

const readStore = (): UtmMap => {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UtmMap) : {};
  } catch {
    return {};
  }
};

const writeStore = (data: UtmMap): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable */
  }
  // Mirror into a cookie so it also survives across subdomains of this site.
  try {
    document.cookie =
      STORAGE_KEY + "=" + encodeURIComponent(JSON.stringify(data)) + ";path=/;max-age=" + 60 * 60 * 24 * 30;
  } catch {
    /* ignore */
  }
};

const readCookie = (): UtmMap => {
  if (typeof document === "undefined") return {};
  const match = document.cookie.split(";").find((c) => c.trim().startsWith(STORAGE_KEY + "="));
  if (!match) return {};
  try {
    return JSON.parse(decodeURIComponent(match.split("=").slice(1).join("="))) as UtmMap;
  } catch {
    return {};
  }
};

/** Reads UTMify's own stored data as a last-resort source for xcod/src. */
const readUtmifyXcod = (): string | null => {
  try {
    const raw = localStorage.getItem("utmify_data");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { xcod?: string; src?: string; leadId?: string };
    return parsed.xcod || parsed.src || parsed.leadId || null;
  } catch {
    return null;
  }
};

/** Captures UTMs present in the current URL and merges them into storage. Call on every page. */
export const captureUtms = (): UtmMap => {
  if (typeof window === "undefined") return {};

  const stored = { ...readCookie(), ...readStore() };
  const params = new URLSearchParams(window.location.search);
  let changed = false;

  UTM_KEYS.forEach((key) => {
    const value = params.get(key);
    if (value) {
      stored[key] = value;
      changed = true;
    }
  });

  if (!stored["xcod"]) {
    const xcod = readUtmifyXcod();
    if (xcod) {
      stored["xcod"] = xcod;
      changed = true;
    }
  }

  if (changed) writeStore(stored);
  return stored;
};

/** All known UTMs: URL first, then everything previously stored. */
export const getUtms = (): UtmMap => captureUtms();

export const getUtm = (key: string): string | null => getUtms()[key] ?? null;

/** Builds a query string with all stored UTMs. */
export const utmSearchString = (): string => {
  const entries = Object.entries(getUtms()).filter(([, v]) => v);
  if (entries.length === 0) return "";
  return "?" + new URLSearchParams(entries).toString();
};

/** Internal navigation helper: keeps UTMs in the URL between funnel steps. */
export const withUtms = (path: string): string => {
  if (typeof window === "undefined") return path;
  const [base, hash] = path.split("#");
  return (base ?? path) + utmSearchString() + (hash ? "#" + hash : "");
};

/** Appends all stored UTMs (plus xcod/src) to an external checkout URL. */
export const appendUtmsToUrl = (target: string): string => {
  if (typeof window === "undefined") return target;

  const utms = getUtms();
  let url: URL;
  try {
    url = new URL(target);
  } catch {
    return target;
  }

  Object.entries(utms).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value);
  });

  const xcod = utms["xcod"] || utms["src"] || null;
  if (xcod) {
    url.searchParams.set("xcod", xcod);
    url.searchParams.set("src", xcod);
  }

  return url.toString();
};
