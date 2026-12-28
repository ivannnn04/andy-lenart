"use client";

import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useRoomAudio } from "@/components/room/RoomAudio";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * "Touch the tape": the cassette is the play / pause button for the
 * garment's track. It stays still until the music starts, then its reels
 * turn. Once the track has started, the hairline under it shows how far it
 * has played, and touching (or dragging along) the line moves the track there.
 */
export function RoomTape({ title, children }: { title: string; children: ReactNode }) {
  const { src, playing, toggle, seek, time, length } = useRoomAudio();
  const progress = length ? Math.min(1, Math.max(0, time / length)) : 0;
  const dragging = useRef(false);
  const on = time > 0 && Boolean(length);

  const timeAt = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (length ?? 0);
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!on || e.button !== 0) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    seek(timeAt(e));
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) seek(timeAt(e));
  };
  const onPointerEnd = () => {
    dragging.current = false;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 10, PageDown: -10 }[e.key];
    if (step !== undefined) seek(time + step);
    else if (e.key === "Home") seek(0);
    else if (e.key === "End" && length) seek(length);
    else return;
    e.preventDefault();
  };

  return (
    <div className="relative size-full">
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
      </button>
      <div
        role="slider"
        tabIndex={on ? 0 : -1}
        aria-hidden={!on}
        aria-label={`Position in ${title}`}
        aria-valuemin={0}
        aria-valuemax={Math.round(length ?? 0)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={`${clock(time)} of ${clock(length ?? 0)}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        className={`room-progress ${on ? "is-on" : ""}`}
        style={{ "--progress": progress } as CSSProperties}
      />
    </div>
  );
}
