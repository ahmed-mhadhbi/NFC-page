"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { Check, Share2 } from "lucide-react";

export function ShareButton({ title, url }: { title: string; url: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const input = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (status === "manual") {
      input.current?.focus();
      input.current?.select();
    }
    if (status !== "copied") return;
    const timeout = window.setTimeout(() => setStatus("idle"), 2400);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function share() {
    const data = { title, url };
    if (typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare(data))) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div className="share-wrap">
      <button type="button" className="tool-button share-button" data-track="Share click" onClick={share}>
        {status === "copied" ? <Check size={16} aria-hidden="true" /> : <Share2 size={16} aria-hidden="true" />}
        Share
      </button>
      <span className="sr-only" role="status">{status === "copied" ? "Link copied" : ""}</span>
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence>
          {status !== "idle" && (
            <m.div
              className="share-feedback"
              initial={reduced ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: 5 }}
              transition={{ duration: 0.16 }}
            >
              {status === "copied" ? <span aria-hidden="true">Link copied</span> : (
                <label>
                  Copy this link
                  <input ref={input} value={url} readOnly onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.currentTarget.closest(".share-wrap")?.querySelector("button")?.focus();
                      setStatus("idle");
                    }
                  }} />
                </label>
              )}
            </m.div>
          )}
        </AnimatePresence>
      </LazyMotion>
    </div>
  );
}
