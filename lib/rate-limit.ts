// Best-effort in-memory sliding-window rate limiter.
// NOTE: this is per-instance only. It's fine for a single-node deploy and for
// dev. For multi-instance/serverless, back this with Upstash Redis or similar.

type Hit = { count: number; resetAt: number };
const buckets = new Map<string, Hit>();

export function rateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): { ok: boolean; retryAfterMs: number } {
  const now = Date.now();
  const hit = buckets.get(key);

  if (!hit || hit.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterMs: 0 };
  }
  if (hit.count >= limit) {
    return { ok: false, retryAfterMs: hit.resetAt - now };
  }
  hit.count += 1;
  return { ok: true, retryAfterMs: 0 };
}
