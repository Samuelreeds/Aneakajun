import "server-only";
import { Prisma, PrismaClient } from "@prisma/client";

/*
 * Read-only access to the countdown site's database (Neon), where its
 * return-plan form and waitlist are stored. Set COUNTDOWN_DATABASE_URL to that
 * database's connection string; a read-only role is enough. Only SELECTs run.
 */

const globalForCountdown = globalThis as unknown as { countdownDb?: PrismaClient };

function db(): PrismaClient | null {
  const url = process.env.COUNTDOWN_DATABASE_URL;
  if (!url) return null;
  globalForCountdown.countdownDb ??= new PrismaClient({ datasourceUrl: url, log: ["error"] });
  return globalForCountdown.countdownDb;
}

export type ReturnPlan = {
  id: number;
  name: string;
  email: string;
  currentLocation: string;
  cambodiaConnection: string;
  plannedArrivalDate: string | null;
  durationMonths: string | null;
  plansDescription: string;
  interests: string[];
  biggestConcern: string | null;
  createdAt: Date;
};

export type WaitlistEntry = { id: number; email: string; status: string; createdAt: Date };

type Result<T> = { ok: true; data: T } | { ok: false; reason: "not-connected" | "error"; message?: string };

const PAGE_SIZE = 25;

/** The form stores interests as a JSON array string. */
function parseInterests(raw: string | null): string[] {
  try {
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

const PLAN_COLUMNS = Prisma.sql`
  id, name, email,
  current_location AS "currentLocation",
  cambodia_connection AS "cambodiaConnection",
  planned_arrival_date AS "plannedArrivalDate",
  duration_months AS "durationMonths",
  plans_description AS "plansDescription",
  interests,
  biggest_concern AS "biggestConcern",
  created_at AS "createdAt"`;

type PlanRow = Omit<ReturnPlan, "interests"> & { interests: string | null };
const toPlan = (r: PlanRow): ReturnPlan => ({ ...r, interests: parseInterests(r.interests) });

async function run<T>(fn: (c: PrismaClient) => Promise<T>): Promise<Result<T>> {
  const c = db();
  if (!c) return { ok: false, reason: "not-connected" };
  try {
    return { ok: true, data: await fn(c) };
  } catch (e) {
    console.error("[countdown]", e);
    return { ok: false, reason: "error", message: e instanceof Error ? e.message.split("\n").pop() : undefined };
  }
}

export function listReturnPlans({ q, page }: { q?: string; page: number }) {
  return run(async (c) => {
    const term = q?.trim().slice(0, 100);
    const where = term
      ? Prisma.sql`WHERE name ILIKE ${`%${term}%`} OR email ILIKE ${`%${term}%`} OR current_location ILIKE ${`%${term}%`}`
      : Prisma.empty;
    const [rows, count, waitlist] = await Promise.all([
      c.$queryRaw<PlanRow[]>`SELECT ${PLAN_COLUMNS} FROM return_plans ${where}
        ORDER BY created_at DESC LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
      c.$queryRaw<{ n: bigint }[]>`SELECT count(*) AS n FROM return_plans ${where}`,
      c.$queryRaw<{ n: bigint }[]>`SELECT count(*) AS n FROM waitlist`,
    ]);
    return {
      items: rows.map(toPlan),
      total: Number(count[0]?.n ?? 0),
      waitlistTotal: Number(waitlist[0]?.n ?? 0),
      take: PAGE_SIZE,
    };
  });
}

export function getReturnPlan(id: number) {
  return run(async (c) => {
    const rows = await c.$queryRaw<PlanRow[]>`SELECT ${PLAN_COLUMNS} FROM return_plans WHERE id = ${id}`;
    return rows[0] ? toPlan(rows[0]) : null;
  });
}

export function listWaitlist({ q, page }: { q?: string; page: number }) {
  return run(async (c) => {
    const term = q?.trim().slice(0, 100);
    const where = term ? Prisma.sql`WHERE email ILIKE ${`%${term}%`}` : Prisma.empty;
    const [rows, count, plans] = await Promise.all([
      c.$queryRaw<WaitlistEntry[]>`SELECT id, email, status, created_at AS "createdAt" FROM waitlist ${where}
        ORDER BY created_at DESC LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
      c.$queryRaw<{ n: bigint }[]>`SELECT count(*) AS n FROM waitlist ${where}`,
      c.$queryRaw<{ n: bigint }[]>`SELECT count(*) AS n FROM return_plans`,
    ]);
    return { items: rows, total: Number(count[0]?.n ?? 0), plansTotal: Number(plans[0]?.n ?? 0), take: PAGE_SIZE };
  });
}
