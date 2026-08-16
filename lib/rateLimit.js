// Lightweight in-memory rate limiter.
//
// NOTE: On Vercel, serverless functions do not share memory across
// invocations/regions, so this only protects a single warm instance.
// It is sufficient as a first line of defense per PRD §28, but for
// production-grade spam protection pair this with a CAPTCHA (e.g.
// Cloudflare Turnstile / hCaptcha) and/or an edge-level rate limiter
// (e.g. Vercel's own rate limiting or Upstash Redis).

const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS = 5;

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.socket ? req.socket.remoteAddress : 'unknown';
}

function rateLimit(req) {
  const ip = getClientIp(req);
  const now = Date.now();
  const record = hits.get(ip) || { count: 0, start: now };

  if (now - record.start > WINDOW_MS) {
    record.count = 0;
    record.start = now;
  }

  record.count += 1;
  hits.set(ip, record);

  return { allowed: record.count <= MAX_REQUESTS, ip };
}

module.exports = { rateLimit };
