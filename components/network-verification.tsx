"use client";

import { useEffect } from "react";
import { AD_NETWORK } from "@/lib/advertising";

/**
 * Registers the advertising network's verification service worker once per
 * page load. It loads no placement and opens no window; a failed or blocked
 * registration is logged and never breaks the page.
 */
export function NetworkVerification() {
  useEffect(() => {
    if (!AD_NETWORK.enabled) return;
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;

    navigator.serviceWorker
      .register(AD_NETWORK.serviceWorkerPath, { scope: "/" })
      .then((registration) => {
        if (!registration.active && !registration.installing && !registration.waiting) {
          console.info("Ad network verification worker registered, awaiting activation.");
        }
      })
      .catch((error: unknown) => {
        console.warn("Ad network verification worker could not be registered.", error);
      });
  }, []);

  return null;
}
