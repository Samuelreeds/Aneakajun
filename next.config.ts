import type { NextConfig } from "next";

/**
 * Serving the admin through another site (the live domain forwards /admin to
 * this app): ASSET_PREFIX moves scripts, styles and optimized images under a
 * path that site also forwards (e.g. /hub-assets), and PUBLIC_HOSTS lists the
 * hosts visitors use, so server actions posted from them are accepted.
 */
const assetPrefix = process.env.ASSET_PREFIX?.replace(/\/+$/, "") || undefined;
const publicHosts = (process.env.PUBLIC_HOSTS ?? "")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  // A stray lockfile in a parent folder confuses Next's workspace-root inference.
  outputFileTracingRoot: process.cwd(),
  poweredByHeader: false,
  // Lets a production build run beside a dev server (NEXT_DIST_DIR=.next-build).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Standalone output is easy to containerise for Daun Penh Cloud (node server.js).
  output: "standalone",
  assetPrefix,
  ...(assetPrefix ? { images: { path: `${assetPrefix}/_next/image` } } : {}),
  experimental: {
    // Server actions handle uploads (images 5 MB, videos 50 MB, enforced in code).
    serverActions: { bodySizeLimit: "55mb", ...(publicHosts.length ? { allowedOrigins: publicHosts } : {}) },
  },
  // The old "Visit" section became "Return".
  async redirects() {
    return ["", "/km"].flatMap((p) => [
      { source: `${p}/visit`, destination: `${p}/return`, permanent: true },
      { source: `${p}/visit/:path*`, destination: `${p}/return/:path*`, permanent: true },
    ]);
  },
  // With ASSET_PREFIX the pages ask for assets under that prefix; serve them
  // here too, so the site also works on this app's own address.
  async rewrites() {
    return assetPrefix
      ? { beforeFiles: [{ source: `${assetPrefix}/_next/:path*`, destination: "/_next/:path*" }] }
      : [];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
