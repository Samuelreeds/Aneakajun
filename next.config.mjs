/**
 * /admin is the Aneakajun hub admin (Storefront, People, Articles…), served by
 * the hub deployment at HUB_ORIGIN and forwarded here so admins use this
 * domain. Return-plan submissions and the waitlist are shown in the hub admin
 * (Admin > Return plans), so /admin-submissions sends people there. Until
 * HUB_ORIGIN is set, the old submissions table stays at /admin-submissions
 * and /admin sends people to it.
 */
const HUB_ORIGIN = process.env.HUB_ORIGIN?.replace(/\/+$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
      serverComponentsExternalPackages: ['bcryptjs', '@neondatabase/serverless', 'drizzle-orm'],

  async rewrites() {
    if (!HUB_ORIGIN) return [];
    return [
      { source: "/admin", destination: `${HUB_ORIGIN}/admin` },
      { source: "/admin/:path*", destination: `${HUB_ORIGIN}/admin/:path*` },
      // The hub's scripts, styles and optimized images (its ASSET_PREFIX is /hub-assets).
      { source: "/hub-assets/_next/:path*", destination: `${HUB_ORIGIN}/_next/:path*` },
      // Uploaded media and static images shown in the admin and its previews.
      { source: "/media/:path*", destination: `${HUB_ORIGIN}/media/:path*` },
      { source: "/images/:path*", destination: `${HUB_ORIGIN}/images/:path*` },
    ];
  },

  async redirects() {
    if (HUB_ORIGIN) {
      return [{ source: "/admin-submissions", destination: "/admin/return-plans", permanent: false }];
    }
    return [{ source: "/admin", destination: "/admin-submissions", permanent: false }];
  },
  };

export default nextConfig;
