/**
 * Sets up a live (production) database after `prisma migrate deploy`:
 * roles and permissions, one Super Admin, site settings, taxonomy and journeys.
 * No fictional people, organizations or articles, and no development logins.
 *
 *   BOOTSTRAP_ADMIN_EMAIL=you@example.com [BOOTSTRAP_ADMIN_NAME="Your Name"] \
 *   [BOOTSTRAP_ADMIN_PASSWORD=...] npm run db:bootstrap
 *
 * Without BOOTSTRAP_ADMIN_PASSWORD a strong password is generated and printed once.
 * Safe to run again: existing settings, taxonomy and journeys are left as they are.
 */
process.env.SEED_MODE = "production";
await import("./seed.ts");

export {};
