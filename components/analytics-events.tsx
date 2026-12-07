"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics";
import { Analytics } from "@vercel/analytics/next";

export function AnalyticsEvents() {
  useEffect(() => {
    function recordClick(event: MouseEvent) {
      if (event.type === "auxclick" && event.button !== 1) return;
      if (!(event.target instanceof Element)) return;
      const name = event.target.closest<HTMLElement>("[data-track]")?.dataset.track;
      if (name) track(name);
    }

    document.addEventListener("click", recordClick, { capture: true });
    document.addEventListener("auxclick", recordClick, { capture: true });
    return () => {
      document.removeEventListener("click", recordClick, { capture: true });
      document.removeEventListener("auxclick", recordClick, { capture: true });
    };
  }, []);

  return (
    <Analytics beforeSend={(event) => {
      const url = new URL(event.url, window.location.origin);
      return { ...event, url: `${url.origin}${url.pathname}` };
    }} />
  );
}
