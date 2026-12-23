import { Capacitor } from "@capacitor/core";

/** Cache the production build so the site can reopen after the first online visit. */
export function registerOfflineWorker(): void {
  if (!import.meta.env.PROD) return;
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (Capacitor.isNativePlatform()) return;

  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("./sw.js").then((registration) => {
      void registration.update();
    });
  });
}
