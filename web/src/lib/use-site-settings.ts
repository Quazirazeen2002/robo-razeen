"use client";

import { useEffect, useState } from "react";

const LOCAL_KEY = "rr_show_pricing";

/**
 * Live site-wide feature flag for showing/hiding all pricing sections.
 * Defaults to `false` (hidden) so pricing never flashes before Supabase responds.
 */
export function useShowPricing(): boolean {
  const [showPricing, setShowPricing] = useState(false);

  useEffect(() => {
    let active = true;

    // Fetch live setting from Supabase-backed API
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.configured) {
          setShowPricing(Boolean(data.showPricing));
          localStorage.setItem(LOCAL_KEY, data.showPricing ? "true" : "false");
        } else {
          setShowPricing(localStorage.getItem(LOCAL_KEY) === "true");
        }
      })
      .catch(() => {
        if (active) setShowPricing(localStorage.getItem(LOCAL_KEY) === "true");
      });

    return () => {
      active = false;
    };
  }, []);

  return showPricing;
}
