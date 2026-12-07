"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";

const reducedMotion = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function Film({ children, title, videoPath, posterPath }: {
  children: ReactNode;
  title: string;
  videoPath: string | null;
  posterPath: string;
}) {
  const reduce = useSyncExternalStore(subscribe, () => window.matchMedia(reducedMotion).matches, () => true);
  const [paused, setPaused] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    if (paused) player.pause();
    else void player.play().catch(() => {});
  }, [paused, reduce]);

  return (
    <figure className="film" data-paused={paused}>
      <div className="film-art" aria-hidden="true">
        {children}
        {videoPath && !reduce && (
          <video
            ref={video}
            src={videoPath}
            poster={posterPath}
            className={videoPlaying ? "film-video is-visible" : "film-video"}
            autoPlay={!paused}
            muted
            playsInline
            loop
            preload="none"
            onPlaying={() => setVideoPlaying(true)}
            onError={() => setVideoPlaying(false)}
          />
        )}
      </div>
      <div className="film-matte" aria-hidden="true" />
      <span className="frame-corner frame-tl" aria-hidden="true" />
      <span className="frame-corner frame-tr" aria-hidden="true" />
      <span className="frame-corner frame-bl" aria-hidden="true" />
      <span className="frame-corner frame-br" aria-hidden="true" />
      <figcaption className="film-caption label">{title}</figcaption>
      <button
        className="film-control"
        type="button"
        aria-label={paused ? "Play motion preview" : "Pause motion preview"}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
      </button>
    </figure>
  );
}
