"use client";

import type { CSSProperties, ReactNode } from "react";
import { useRoomAudio } from "@/components/room/RoomAudio";

/**
 * "Touch the tape": the cassette is the play / pause button for the
 * garment's track. It stays still until the music starts, then its reels
 * turn.
 */
export function RoomTape({ title, children }: { title: string; children: ReactNode }) {
  const { src, playing, toggle, time, length } = useRoomAudio();
  const progress = length ? Math.min(1, Math.max(0, time / length)) : 0;

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!src}
      aria-pressed={playing}
      aria-label={`${playing ? "Pause" : "Play"} ${title}`}
      data-playing={playing || undefined}
      className="room-tape relative block size-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-default"
    >
      {children}
      {/* How far the track has played: a hairline under the cassette, no
          buttons (the tape stays the only control). Shown once it has started. */}
      <span
        aria-hidden
        className={`room-progress ${time > 0 ? "is-on" : ""}`}
        style={{ "--progress": progress } as CSSProperties}
      />
    </button>
  );
}
