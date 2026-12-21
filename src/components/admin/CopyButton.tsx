"use client";

import { useState } from "react";
import { smallButton } from "./fields";

/** Puts a text on the clipboard (an address to paste into the courier's site). */
export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={smallButton}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          // Older browsers / no permission: select-and-copy by hand instead.
          window.prompt("Copy:", text);
          return;
        }
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? "Copied" : label}
    </button>
  );
}
