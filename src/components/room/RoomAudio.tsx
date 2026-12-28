"use client";

import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from "react";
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
      const desktop = matchMedia("(min-width: 1024px)").matches;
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

