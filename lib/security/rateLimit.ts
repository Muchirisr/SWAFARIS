// lib/security/rateLimit.ts
import { createHash } from "node:crypto";
import { prisma } from "@/lib/db/client";

/** A scrambled form of the caller's IP address. The raw address is never stored. */
export function clientKey(request: Request): string | null {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt) return null;
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/**
 * Allows up to `limit` calls per `windowSeconds` for this key.
 * If the limiter itself fails, it lets the request through: a limiter problem must never block a traveller.
 */
export async function checkRateLimit(
  bucket: string,
  key: string | null,
  limit: number,
  windowSeconds: number,
): Promise<{ allowed: boolean }> {
  if (!key) {
    console.warn("Rate limit skipped: RATE_LIMIT_SALT is not set.");
    return { allowed: true };
  }
  try {
    const since = new Date(Date.now() - windowSeconds * 1000);
    const rateLimitHit = (prisma as any).rateLimitHit;
    const count = await rateLimitHit.count({
      where: { bucket, keyHash: key, createdAt: { gte: since } },
    });
    if (count >= limit) return { allowed: false };
    await rateLimitHit.create({ data: { bucket, keyHash: key } });
    if (Math.random() < 0.02) {
      const dayAgo = new Date(Date.now() - 24 * 3600 * 1000);
      await rateLimitHit.deleteMany({ where: { createdAt: { lt: dayAgo } } });
    }
    return { allowed: true };
  } catch (error) {
    console.error("Rate limit check failed:", error);
    return { allowed: true };
  }
}