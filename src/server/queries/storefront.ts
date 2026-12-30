import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";
import type { Locale } from "@/lib/i18n/config";
import { parseStorefrontContent, resolveStorefront, type Storefront } from "@/lib/storefront";

/** Admin-controlled storefront text and visibility for one request (see src/lib/storefront.ts). */
export const getStorefront = cache(async (locale: Locale): Promise<Storefront> => {
  const h = await prisma.homepageSettings.findUnique({ where: { id: 1 }, select: { content: true } });
  return resolveStorefront(parseStorefrontContent(h?.content), locale);
});
