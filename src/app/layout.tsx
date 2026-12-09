import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { BackgroundTrack } from "@/components/BackgroundTrack";
import { NoImageDrag } from "@/components/NoImageDrag";
import { NoInputZoom } from "@/components/NoInputZoom";
import { TextsProvider } from "@/components/TextsProvider";
import { getContent } from "@/lib/content/store";
import "./globals.css";

// The design typeface (licensed files in ./fonts). CSS weights map to its cuts.
const neueHaas = localFont({
  variable: "--font-neue-haas",
  display: "swap",
  src: [
    { path: "./fonts/NeueHaasDisplay-Light.woff2", weight: "300" },
    { path: "./fonts/NeueHaasDisplay-Roman.woff2", weight: "400" },
    { path: "./fonts/NeueHaasDisplay-Medium.woff2", weight: "500" },
    { path: "./fonts/NeueHaasDisplay-Bold.woff2", weight: "700" },
    { path: "./fonts/NeueHaasDisplay-Black.woff2", weight: "900" },
  ],
});

// The few details the design sets in Inter, and the fallback while Neue Haas loads.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  // The design sets the tagline and quote in italic; without the italic
  // files the browser would slant the upright letters instead.
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  return {
    // Link previews need absolute addresses: the site's production address on
    // Vercel (follows a custom domain once it is added there), else local.
    metadataBase: new URL(
      process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000",
    ),
    title: settings.siteTitle,
    description: settings.siteDescription,
    // The preview in messengers and social apps (the image is opengraph-image.jpg next to this file).
    openGraph: {
      type: "website",
      siteName: "Andy Lenárt",
      title: settings.siteTitle,
      description: settings.siteDescription,
    },
    twitter: { card: "summary_large_image", title: settings.siteTitle, description: settings.siteDescription },
    // The tab icon is Andy's monogram with no background: black on light
    // browsers, white on dark ones. The SVG switches by itself (Chrome, Edge,
    // Firefox); the PNGs carry the same choice for browsers without SVG icons
    // (Safari). /favicon.ico stays for anything that asks for it directly.
    icons: {
      icon: [
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/icon-light.png", type: "image/png", sizes: "64x64", media: "(prefers-color-scheme: light)" },
        { url: "/icon-dark.png", type: "image/png", sizes: "64x64", media: "(prefers-color-scheme: dark)" },
      ],
      // "Add to Home Screen" on iPhone and iPad (Android uses manifest.ts).
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { home, texts } = await getContent();
  return (
    // suppressHydrationWarning: the Preloader's early script may add "intro-seen" to <html>.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${neueHaas.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <NoImageDrag />
        <NoInputZoom />
        <BackgroundTrack src={home.preloader.track} />
        <TextsProvider texts={texts}>{children}</TextsProvider>
      </body>
    </html>
  );
}
