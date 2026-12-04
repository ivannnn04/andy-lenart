"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePreviewAudio } from "@/components/product/PreviewPlayer";
import type { Lyric } from "@/lib/content/types";
import { KaraokeLetters, lineAt, sungLetters } from "./karaoke";
import { plainText } from "@/lib/inline";

type RoomAudio = {
  src?: string;
  playing: boolean;
  time: number;
  length: number | null;
  toggle: () => void;
  seek: (seconds: number) => void;
};

const Context = createContext<RoomAudio | null>(null);

/**
 * One player for the whole room: the tape starts and pauses it, the lyrics
 * follow its playhead.
 */
export function RoomAudioProvider({ src, children }: { src?: string; children: ReactNode }) {
  const { audio, playing, time, length, toggle, seek } = usePreviewAudio();
  return (
    <Context.Provider value={{ src, playing, time, length, toggle, seek }}>
      {src && <audio ref={audio} src={src} preload="metadata" data-room-track />}
      {children}
    </Context.Provider>
  );
}

export function useRoomAudio() {
  const value = useContext(Context);
  if (!value) throw new Error("useRoomAudio needs a RoomAudioProvider");
  return value;
}

/**
 * The lyric of the moment, one sentence at a time (Spotify-style): it
 * follows the track and each new line fades in. Before the music starts it
 * shows the first line.
 *
 * Karaoke: the line waits in semi-transparent white and lights up letter by
 * letter as it is sung (see sungLetters).
 *
 * `maxLines` ([phone, desktop]) is the room the collage leaves for the line:
 * a longer one is set a little smaller so it never runs into the pictures.
 */
export function RoomCurrentLine({
  lines,
  maxLines,
  className = "",
}: {
  lines: Lyric[];
  maxLines?: [number, number];
  className?: string;
}) {
  const { time } = useRoomAudio();
  const at = Math.max(0, lineAt(lines, time));
  const line = lines[at];
  const span = useRef<HTMLSpanElement>(null);
  const [phoneLines, desktopLines] = maxLines ?? [0, 0];

  useLayoutEffect(() => {
    const el = span.current;
    if (!el || !phoneLines) return;
    // The largest size within the line limit; and when setting the line a
    // little smaller saves a line (no "AND" left on a line of its own), that
    // size: up to 25% smaller on desktop, 15% on phones (already small there).
    const fit = () => {
      const desktop = matchMedia("(min-width: 768px)").matches;
      const limit = desktop ? desktopLines : phoneLines;
      const floor = desktop ? 0.75 : 0.85;
      const linesAt = (scale: number) => {
        el.style.fontSize = `${scale}em`;
        const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
        return Math.round(el.getBoundingClientRect().height / lineHeight);
      };
      let best = 0;
      let fewest = Infinity;
      for (let step = 0; step <= 10; step++) {
        const scale = 1 - step * 0.05;
        const lines = linesAt(scale);
        if (lines > limit) continue;
        // Below the floor only to keep within the limit, never to save a line.
        if (scale < floor - 1e-6 && fewest <= limit) break;
        if (lines < fewest) {
          fewest = lines;
          best = scale;
        }
        if (scale < floor - 1e-6) break;
      }
      el.style.fontSize = `${best || 0.5}em`;
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el.parentElement ?? el);
    return () => watch.disconnect();
  }, [at, line?.text, phoneLines, desktopLines]);

  if (!line) return null;
  return (
    // Not announced line by line: that would talk over the music.
    <p aria-live="off" className={className}>
      <span ref={span} key={at} className="room-line block">
        <span className="sr-only">{plainText(line.text)}</span>
        <KaraokeLetters text={line.text} sung={sungLetters(line, lines[at + 1]?.time, time)} />
      </span>
    </p>
  );
}

/** m:ss.xx — the format the admin's lyric times are typed in. */
const clock = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, "0")}`;

const SPEEDS = [1, 0.75, 0.5];

/**
 * TEMPORARY, while the lyrics are being timed: a small bar at the bottom of
 * the room to step through the track and read where it is, so each line's
 * start can be noted and typed into Admin → the garment → Lyrics.
 * ← / → jump 5 s, Space plays or pauses, C copies the time. Remove once the
 * lyrics are in sync (it is rendered in ListeningRoom).
 */
export function RoomSyncBar({ lines }: { lines: Lyric[] }) {
  const { src, playing, time, length, toggle, seek } = useRoomAudio();
  const [speed, setSpeed] = useState(1);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(true);
  const at = lineAt(lines, time);

  useEffect(() => {
    const el = document.querySelector<HTMLAudioElement>("audio[data-room-track]");
    if (el) el.playbackRate = speed;
  }, [speed, src]);

  const copy = () => {
    void navigator.clipboard?.writeText(clock(time)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    });
  };

  // Keys, unless typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || el?.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") seek(time - 5);
      else if (e.key === "ArrowRight") seek(time + 5);
      else if (e.code === "Space") toggle();
      else if (e.key === "c" || e.key === "C") copy();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!src) return null;
  const button =
    "flex h-9 min-w-9 items-center justify-center rounded-md border border-white/25 px-2 text-[12px] font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white";

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${button} fixed right-3 bottom-3 z-50 bg-black/85 font-mono backdrop-blur`}
        aria-label="Show the timing bar"
      >
        {clock(time)}
      </button>
    );

  return (
    <div
      role="group"
      aria-label="Track timing (temporary)"
      className="fixed inset-x-2 bottom-2 z-50 mx-auto flex max-w-[640px] flex-wrap items-center gap-2 rounded-xl bg-black/85 p-2 text-white shadow-lg backdrop-blur md:bottom-4"
    >
      <button type="button" onClick={() => seek(time - 5)} className={button} aria-label="Back 5 seconds">
        −5s
      </button>
      <button type="button" onClick={toggle} className={`${button} w-12`} aria-label={playing ? "Pause" : "Play"}>
        {playing ? "❚❚" : "▶"}
      </button>
      <button type="button" onClick={() => seek(time + 5)} className={button} aria-label="Forward 5 seconds">
        +5s
      </button>
      <p className="min-w-[120px] font-mono text-[15px] tabular-nums" aria-live="off">
        {clock(time)}
        <span className="text-white/50"> / {length ? clock(length) : "–:––"}</span>
      </p>
      <button type="button" onClick={copy} className={button} title="Copy the time (C)">
        {copied ? "Copied" : "Copy time"}
      </button>
      <button
        type="button"
        onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}
        className={button}
        title="Playback speed"
      >
        {speed}×
      </button>
      <button type="button" onClick={() => setOpen(false)} className={`${button} ml-auto`} aria-label="Hide the timing bar">
        ✕
      </button>
      <p className="w-full truncate px-1 text-[11px] text-white/60">
        {at >= 0 && lines[at]
          ? `Line ${at + 1} of ${lines.length} · starts ${clock(lines[at].time)} · ${plainText(lines[at].text)}`
          : lines.length
            ? `Before line 1 (starts ${clock(lines[0].time)})`
            : "No lyric lines yet"}
      </p>
    </div>
  );
}
