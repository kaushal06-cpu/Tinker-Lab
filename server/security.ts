import { gzipSync } from 'node:zlib';
import type { NextFunction, Request, Response } from 'express';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Checks whether a value is a non-null plain JSON object (rejecting arrays and primitives).
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Recursively clones plain JSON objects while removing prototype-pollution keys.
 */
export function stripUnsafeKeys<T>(input: T, depth = 0): T {
  if (depth > 16 || input === null || typeof input !== 'object') {
    return input;
  }
  if (Array.isArray(input)) {
    return input.map((item) => stripUnsafeKeys(item, depth + 1)) as unknown as T;
  }
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    out[key] = stripUnsafeKeys(val, depth + 1);
  }
  return out as T;
}

/**
 * Strictly validates external URLs to allow only standard http/https links.
 */
export function isSafeHttpUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const BASE64_RE = /^[A-Za-z0-9+/=\r\n]+$/;

export function isValidBase64Payload(raw: unknown, maxLength: number): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > maxLength) return false;
  return BASE64_RE.test(trimmed);
}

/**
 * Builds an environment-aware Content Security Policy compatible with iframe previews.
 */
export function buildContentSecurityPolicy(isProduction: boolean): string {
  const scriptSrc = isProduction ? "script-src 'self'" : "script-src 'self' 'unsafe-inline'";
  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ');
}

/**
 * Attaches defensive HTTP response headers compatible with embedded iframe previews.
 */
export function securityHeadersMiddleware(_req: Request, res: Response, next: NextFunction): void {
  const isProd = process.env.NODE_ENV === 'production';
  res.setHeader('Content-Security-Policy', buildContentSecurityPolicy(isProd));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'microphone=(self), camera=(), geolocation=()');
  next();
}

/**
 * Prevents intermediaries or browsers from caching dynamic API payloads.
 */
export function apiNoStoreMiddleware(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Cache-Control', 'no-store');
  next();
}

function isHostnameTrustedForRequest(candidateUrl: string, hostHeader: string): boolean {
  try {
    const parsed = new URL(candidateUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const reqHost = hostHeader.split(':')[0].toLowerCase();
    const originHost = parsed.hostname.toLowerCase();
    if (!originHost) return false;
    if (originHost === reqHost) return true;
    if (
      (originHost === 'localhost' || originHost === '127.0.0.1') &&
      (reqHost === 'localhost' || reqHost === '127.0.0.1')
    ) {
      return true;
    }
    if (originHost.endsWith('.run.app') && reqHost.endsWith('.run.app')) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Rejects cross-site forged mutations on /api/* endpoints via Sec-Fetch-Site & Origin/Referer checks.
 */
export function createOriginGuard() {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
      next();
      return;
    }

    const fetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();
    if (fetchSite === 'cross-site') {
      res.status(403).json({ error: 'Cross-site API requests are forbidden.' });
      return;
    }

    const hostHeader = String(req.headers.host || '');
    const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
    const refererHeader = typeof req.headers.referer === 'string' ? req.headers.referer.trim() : '';

    if (originHeader && originHeader !== 'null') {
      if (!hostHeader || !isHostnameTrustedForRequest(originHeader, hostHeader)) {
        res.status(403).json({ error: 'Untrusted request origin.' });
        return;
      }
    } else if (originHeader === 'null') {
      res.status(403).json({ error: 'Null request origin is not permitted.' });
      return;
    } else if (refererHeader) {
      if (!hostHeader || !isHostnameTrustedForRequest(refererHeader, hostHeader)) {
        res.status(403).json({ error: 'Untrusted request referer.' });
        return;
      }
    }

    next();
  };
}

/**
 * Lightweight zero-dependency gzip compression middleware for non-streaming JSON/text payloads.
 */
export function createCompressionMiddleware() {
  return (req: Request, res: Response, next: NextFunction): void => {
    const accept = String(req.headers['accept-encoding'] || '');
    if (!/\bgzip\b/i.test(accept) || req.path === '/api/tutor/stream') {
      next();
      return;
    }

    const origJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      const jsonStr = JSON.stringify(body);
      if (jsonStr.length < 1024 || res.headersSent) {
        return origJson(body);
      }
      const compressed = gzipSync(Buffer.from(jsonStr, 'utf8'));
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.send(compressed);
    }) as Response['json'];

    next();
  };
}

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  maxTrackedKeys?: number;
}

/**
 * Memory-bounded sliding-window per-IP rate limiter protecting AI endpoints.
 */
export function createApiRateLimiter({
  windowMs,
  maxRequests,
  maxTrackedKeys = 2000,
}: RateLimiterOptions) {
  const hits = new Map<string, number[]>();

  const checkLimit = (
    clientKey: string,
    now = Date.now()
  ): { allowed: boolean; retryAfterSec: number; remaining: number } => {
    const cutoff = now - windowMs;
    const prev = hits.get(clientKey) || [];
    const recent = prev.filter((ts) => ts > cutoff);

    if (recent.length >= maxRequests) {
      const oldest = recent[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      hits.set(clientKey, recent);
      return { allowed: false, retryAfterSec, remaining: 0 };
    }

    recent.push(now);
    hits.set(clientKey, recent);

    if (hits.size > maxTrackedKeys) {
      for (const [k, stamps] of hits.entries()) {
        if (stamps.every((ts) => ts <= cutoff)) {
          hits.delete(k);
        }
        if (hits.size <= maxTrackedKeys) break;
      }
      if (hits.size > maxTrackedKeys) {
        const oldestKey = hits.keys().next().value;
        if (oldestKey !== undefined) hits.delete(oldestKey);
      }
    }

    return { allowed: true, retryAfterSec: 0, remaining: Math.max(0, maxRequests - recent.length) };
  };

  const middleware = (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const result = checkLimit(ip);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
      res.status(429).json({
        error: `Too many requests. Please wait ${result.retryAfterSec}s before trying again.`,
      });
      return;
    }
    next();
  };

  return { checkLimit, middleware };
}

/**
 * Rejects malformed JSON errors cleanly and avoids exposing internal stack traces.
 */
export function safeErrorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(err);
    return;
  }
  const isSyntax =
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: unknown }).status === 400;

  if (isSyntax) {
    res.status(400).json({ error: 'Malformed JSON request body.' });
    return;
  }
  const isTooLarge =
    typeof (err as { type?: unknown }).type === 'string' &&
    (err as { type: string }).type === 'entity.too.large';

  if (isTooLarge) {
    res.status(413).json({ error: 'Uploaded media exceeds the allowed payload size.' });
    return;
  }

  res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
}
