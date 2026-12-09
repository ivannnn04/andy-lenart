import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Listening Rooms' full tracks live outside /public (see src/lib/tracks.ts);
  // the two routes that send them need the files deployed with them.
  outputFileTracingIncludes: {
    "/room/*/track": ["./private/audio/**"],
    "/audio/*": ["./private/audio/**"],
  },
  // The live site's vercel.app addresses (old links, marks on The Staircase)
  // forward to the same page on www.andylenart.com, so links show Andy's
  // domain and icon. Previews stay on their own addresses, and /api (the
  // keep-alive job) and the site's files answer where they are.
  async redirects() {
    if (process.env.VERCEL_ENV !== "production") return [];
    return [
      {
        source: "/:path((?!api/|_next/).*)",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        destination: "https://www.andylenart.com/:path",
        permanent: true,
      },
    ];
  },
  images: {
    // Serve every image file as-is: no resizing or re-compression.
    unoptimized: true,
  },
};

export default nextConfig;
