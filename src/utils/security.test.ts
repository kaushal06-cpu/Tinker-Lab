import test from 'node:test';
import assert from 'node:assert/strict';
import type { Request, Response } from 'express';
import {
  createApiRateLimiter,
  isSafeHttpUrl,
  isValidBase64Payload,
  safeErrorMiddleware,
  securityHeadersMiddleware,
  stripUnsafeKeys,
} from '../../server/security.ts';
import {
  parseStoredMeta,
  sanitizeAssignmentNote,
  sanitizePlainObject,
} from './storage.ts';

function createMockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: unknown = null;
  const res = {
    headersSent: false,
    setHeader(name: string, val: string) {
      headers[name.toLowerCase()] = String(val);
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(payload: unknown) {
      body = payload;
      return res;
    },
  } as unknown as Response;
  return {
    res,
    getHeaders: () => headers,
    getStatus: () => statusCode,
    getBody: () => body,
  };
}

test('stripUnsafeKeys and sanitizePlainObject strip prototype pollution vectors recursively', () => {
  const payload = JSON.parse(
    '{"ok":1,"__proto__":{"polluted":"yes"},"nested":{"constructor":{"x":2},"prototype":{"y":3},"safe":"ok"}}'
  );
  const cleanedServer = stripUnsafeKeys(payload) as Record<string, any>;
  assert.equal(cleanedServer.ok, 1);
  assert.equal(Object.prototype.hasOwnProperty.call(cleanedServer, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(cleanedServer.nested, 'constructor'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(cleanedServer.nested, 'prototype'), false);
  assert.equal(cleanedServer.nested.safe, 'ok');
  assert.equal(({} as Record<string, unknown>).polluted, undefined);

  const cleanedClient = sanitizePlainObject(payload) as Record<string, any>;
  assert.equal(Object.prototype.hasOwnProperty.call(cleanedClient, '__proto__'), false);
});

test('isSafeHttpUrl allows only valid http/https links and blocks XSS/file schemes', () => {
  assert.equal(isSafeHttpUrl('https://developer.mozilla.org/en-US/docs/Web'), true);
  assert.equal(isSafeHttpUrl('http://localhost:3000/test'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('file:///etc/passwd'), false);
  assert.equal(isSafeHttpUrl('vbscript:msgbox(1)'), false);
  assert.equal(isSafeHttpUrl(''), false);
  assert.equal(isSafeHttpUrl(null), false);
});

test('isValidBase64Payload enforces format and max payload limits', () => {
  assert.equal(isValidBase64Payload('SGVsbG8gd29ybGQ=', 100), true);
  assert.equal(isValidBase64Payload('not!valid@base64#', 100), false);
  assert.equal(isValidBase64Payload('', 100), false);
  assert.equal(isValidBase64Payload('AAAA', 3), false);
});

test('createApiRateLimiter enforces sliding window quota and returns retryAfterSec', () => {
  const limiter = createApiRateLimiter({ windowMs: 10_000, maxRequests: 2 });
  assert.equal(limiter.checkLimit('1.2.3.4', 1000).allowed, true);
  assert.equal(limiter.checkLimit('1.2.3.4', 2000).allowed, true);
  const blocked = limiter.checkLimit('1.2.3.4', 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);
  // Different IP remains independent
  assert.equal(limiter.checkLimit('5.6.7.8', 3000).allowed, true);
  // Window expires cleanly
  assert.equal(limiter.checkLimit('1.2.3.4', 11_500).allowed, true);
});

test('securityHeadersMiddleware sets iframe-safe headers without X-Frame-Options and safeErrorMiddleware hides stack traces', () => {
  const mock = createMockRes();
  let nextCalled = false;
  securityHeadersMiddleware({} as Request, mock.res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  const h = mock.getHeaders();
  assert.equal(h['x-content-type-options'], 'nosniff');
  assert.equal(h['referrer-policy'], 'strict-origin-when-cross-origin');
  assert.equal(h['x-frame-options'], undefined);

  const errMock = createMockRes();
  const syntaxErr = Object.assign(new SyntaxError('Unexpected token'), { status: 400 });
  safeErrorMiddleware(syntaxErr, {} as Request, errMock.res, () => {});
  assert.equal(errMock.getStatus(), 400);
  assert.deepEqual(errMock.getBody(), { error: 'Malformed JSON request body.' });

  const internalMock = createMockRes();
  safeErrorMiddleware(new Error('secret db connection stack'), {} as Request, internalMock.res, () => {});
  assert.equal(internalMock.getStatus(), 500);
  const bodyStr = JSON.stringify(internalMock.getBody());
  assert.ok(!bodyStr.includes('secret db'));
});

test('parseStoredMeta and sanitizeAssignmentNote validate bounds and sanitize untrusted client input', () => {
  const meta = parseStoredMeta(
    JSON.stringify({
      studioTheme: 'evil-theme',
      fontScale: 99,
      challengeMode: true,
      captionsEnabled: false,
      done: { sim1: true, bad: 'nope' },
      notes: { sim1: 'observed steady wave' },
      quizAnswers: { 'sim1:0': 2, hacked: -5 },
    }),
    '2026-12-10'
  );
  assert.equal(meta.studioTheme, 'paper');
  assert.equal(meta.fontScale, 1.25);
  assert.equal(meta.challengeMode, true);
  assert.equal(meta.captionsEnabled, false);
  assert.deepEqual(meta.done, { sim1: true });
  assert.deepEqual(meta.quizAnswers, { 'sim1:0': 2 });

  assert.equal(sanitizeAssignmentNote('   '), undefined);
  assert.equal(sanitizeAssignmentNote('x'.repeat(700))?.length, 500);
});
