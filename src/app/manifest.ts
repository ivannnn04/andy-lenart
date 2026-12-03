import type { MetadataRoute } from "next";

/**
 * For "Add to Home Screen" on Android: the name and Andy's monogram on white
 * (the icon may be cut to a circle, so the mark keeps clear of the edges).
 * iPhones use public/apple-touch-icon.png (see the icons in layout.tsx).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Andy Lenárt — Departures 1322",
    short_name: "Andy Lenárt",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
