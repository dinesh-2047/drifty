const buckets =
  globalThis.__driftyRateLimit || (globalThis.__driftyRateLimit = new Map());

/**
 * In-memory sliding-window rate limiter suitable for single-instance & edge/dev.
 * For multi-region high-traffic Vercel production, swap backing store to Upstash Redis.
 */
export function rateLimit({ key, limit = 60, windowMs = 60 * 1000 }) {
  const now = Date.now();
  const entry = buckets.get(key) || { count: 0, resetAt: now + windowMs };

  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }

  entry.count += 1;
  buckets.set(key, entry);

  // Periodic cleanup
  if (buckets.size > 5000) {
    for (const [k, v] of buckets.entries()) {
      if (now > v.resetAt) buckets.delete(k);
    }
  }

  const remaining = Math.max(0, limit - entry.count);
  return {
    allowed: entry.count <= limit,
    remaining,
    resetAt: entry.resetAt,
    retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
  };
}

