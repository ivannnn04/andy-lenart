"use client";

import { useEffect } from "react";

/**
 * Pictures stay put: browsers let any image (and a link around one) be
 * picked up and dragged as a ghost, which makes the collages feel loose, and
 * right-clicking one offers "Save image as". Both are turned off on the site
 * (not in the admin panel). Selected text can still be dragged.
 */
export function NoImageDrag() {
  useEffect(() => {
    const stop = (e: Event) => {
      const el = e.target;
      if (!(el instanceof Element) || location.pathname.startsWith("/admin")) return;
      if (el.closest("img, picture, svg, video") || (el.matches("a") && el.querySelector("img, svg"))) e.preventDefault();
    };
    document.addEventListener("dragstart", stop);
    document.addEventListener("contextmenu", stop);
    return () => {
      document.removeEventListener("dragstart", stop);
      document.removeEventListener("contextmenu", stop);
    };
  }, []);
  return null;
}
