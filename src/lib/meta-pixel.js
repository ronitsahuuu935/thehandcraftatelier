const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID || "1998594664432626";
const PIXEL_SCRIPT_ID = "meta-pixel-script";
let pixelInitialized = false;

export function initializeMetaPixel() {
  if (
    typeof window === "undefined" ||
    !META_PIXEL_ID ||
    ["localhost", "127.0.0.1"].includes(window.location.hostname) ||
    pixelInitialized
  )
    return;
  if (!window.fbq) {
    const pixel = function (...args) {
      if (pixel.callMethod) pixel.callMethod(...args);
      else pixel.queue.push(args);
    };
    pixel.queue = [];
    pixel.push = pixel;
    pixel.loaded = true;
    pixel.version = "2.0";
    window.fbq = pixel;
    window._fbq = pixel;
  }
  if (!document.getElementById(PIXEL_SCRIPT_ID)) {
    const script = document.createElement("script");
    script.id = PIXEL_SCRIPT_ID;
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }
  window.fbq("init", META_PIXEL_ID);
  pixelInitialized = true;
}

export function trackMetaEvent(eventName, parameters = {}) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  window.fbq("track", eventName, parameters);
}

export function trackMetaPurchaseOnce(orderId, amount) {
  if (typeof window === "undefined" || !orderId) return;
  const storageKey = `meta-pixel-purchase-${orderId}`;
  try {
    if (window.localStorage.getItem(storageKey)) return;
    window.localStorage.setItem(storageKey, "sent");
  } catch {
    // Still send the event when browser storage is unavailable.
  }
  trackMetaEvent("Purchase", {
    value: Number(amount || 0),
    currency: "INR",
  });
}
