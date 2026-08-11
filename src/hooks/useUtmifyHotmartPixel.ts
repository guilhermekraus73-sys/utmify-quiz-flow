import { useEffect } from "react";

/**
 * Injects the UTMify pixel + UTM tracking scripts (Hotmart pixel ID).
 */
export const useUtmifyHotmartPixel = () => {
  useEffect(() => {
    (window as unknown as { pixelId?: string }).pixelId = "694319ad74dd503618cd6322";

    if (!document.getElementById("utmify-pixel-hotmart")) {
      const pixelScript = document.createElement("script");
      pixelScript.setAttribute("async", "");
      pixelScript.setAttribute("defer", "");
      pixelScript.setAttribute("src", "https://cdn.utmify.com.br/scripts/pixel/pixel.js");
      pixelScript.id = "utmify-pixel-hotmart";
      document.head.appendChild(pixelScript);
    }

    if (!document.getElementById("utmify-utms-hotmart")) {
      const utmsScript = document.createElement("script");
      utmsScript.setAttribute("async", "");
      utmsScript.setAttribute("defer", "");
      utmsScript.setAttribute("src", "https://cdn.utmify.com.br/scripts/utms/latest.js");
      utmsScript.setAttribute("data-utmify-prevent-xcod-sck", "");
      utmsScript.setAttribute("data-utmify-prevent-subids", "");
      utmsScript.id = "utmify-utms-hotmart";
      document.head.appendChild(utmsScript);
    }
  }, []);
};
