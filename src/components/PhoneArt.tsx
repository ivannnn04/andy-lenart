import type { CSSProperties, ReactNode } from "react";

/**
 * A piece of a phone design placed exactly as in Figma: the board is the
 * 390px-wide phone frame (scaled with the screen, like the Listening Rooms),
 * and each child sits at its design x / y / width. Phones only: from md the
 * section's own (desktop) layout shows instead (see .phone-swap).
 */
export function PhoneArt({ height, children, className = "" }: { height: number; children: ReactNode; className?: string }) {
  return (
    <div className={`phone-art ${className}`} style={{ "--ph": height } as CSSProperties}>
      {children}
    </div>
  );
}

/** One piece on a PhoneArt board, at design px (y from the top of the board). */
export function At({
  x,
  y,
  w,
  h,
  className = "",
  style,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      className={`phone-at ${className}`}
      style={{ "--x": x, "--y": y, "--w": w, ...(h !== undefined && { "--hh": h }), ...style } as CSSProperties}
    >
      {children}
    </div>
  );
}
