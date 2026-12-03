"use client";

import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { backgroundSound } from "@/lib/background-sound";

/**
 * The hand-drawn sound wave in the header. It switches the site's background
 * track on and off, and moves while it plays.
 */
export function SoundWave({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  const available = useSyncExternalStore(backgroundSound.subscribe, backgroundSound.isAvailable, () => false);
  const playing = useSyncExternalStore(backgroundSound.subscribe, backgroundSound.isPlaying, () => false);
  return (
    <button
      type="button"
      disabled={!available}
      onClick={() => backgroundSound.toggle()}
      aria-pressed={available ? playing : undefined}
      aria-label={available ? (playing ? "Stop the music" : "Play the music") : undefined}
      title={available ? (playing ? "Sound off" : "Sound on") : undefined}
      // touch-manipulation: a tap acts at once on phones and tablets (no wait for a double-tap zoom).
      className={`sound-wave block cursor-pointer touch-manipulation select-none disabled:cursor-default ${playing ? "is-playing" : ""} ${className ?? ""}`}
      style={style}
    >
      {children}
    </button>
  );
}
