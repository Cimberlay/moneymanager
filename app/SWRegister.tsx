"use client";

import { useEffect } from "react";

/** Registrasi service worker (PWA) — hanya di produksi & HTTPS */
export default function SWRegister() {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      window.location.protocol === "https:"
    ) {
      navigator.serviceWorker
        .register("/sw.js")
        .catch((err) => console.error("SW registration failed:", err));
    }
  }, []);
  return null;
}
