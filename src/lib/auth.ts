import crypto from 'node:crypto';
import { isIP } from 'node:net';
import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';

export const SESSION_COOKIE_NAME = 'leela_admin_session';
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;
const MAX_GLOBAL_LOGIN_ATTEMPTS = 30;
const MAX_LOGIN_TRACKED_IPS = 1000;

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

declare global {
  var __leelaLoginAttempts: Map<string, RateLimitRecord> | undefined;
  var __leelaGlobalLoginAttempts: RateLimitRecord | undefined;
}

function getLoginAttemptsMap(): Map<string, RateLimitRecord> {
  if (!globalThis.__leelaLoginAttempts) {
    globalThis.__leelaLoginAttempts = new Map<string, RateLimitRecord>();
  }
  return globalThis.__leelaLoginAttempts;
}

function pruneExpiredLoginAttempts(attempts: Map<string, RateLimitRecord>, now: number): void {
  for (const [key, record] of attempts) {
    if (now >= record.resetAt) {
      attempts.delete(key);
    }
  }
  if (globalThis.__leelaGlobalLoginAttempts && now >= globalThis.__leelaGlobalLoginAttempts.resetAt) {
    globalThis.__leelaGlobalLoginAttempts = undefined;
  }
}

function parseValidIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const normalized = trimmed.startsWith('::ffff:') ? trimmed.slice(7) : trimmed;
  return isIP(normalized) !== 0 ? normalized : null;
}

export function getClientIp(request: Request): string {
  const realIp = parseValidIp(request.headers.get('x-real-ip'));
  if (realIp) {
    return realIp;
  }

  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded.split(',');
    for (let i = parts.length - 1; i >= 0; i -= 1) {
      const candidate = parseValidIp(parts[i]);
      if (candidate) {
        return candidate;
      }
    }
  }

  return '127.0.0.1';
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSeconds?: number } {
  const attempts = getLoginAttemptsMap();
  const now = Date.now();
  pruneExpiredLoginAttempts(attempts, now);

  const globalRecord = globalThis.__leelaGlobalLoginAttempts;
  if (globalRecord && globalRecord.count >= MAX_GLOBAL_LOGIN_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((globalRecord.resetAt - now) / 1000)),
    };
  }

  const record = attempts.get(ip);
  if (!record) {
    if (attempts.size >= MAX_LOGIN_TRACKED_IPS) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil(LOGIN_WINDOW_MS / 1000)),
      };
    }
    return { allowed: true };
  }

  if (record.count >= MAX_LOGIN_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }

  return { allowed: true };
}

export function recordFailedLogin(ip: string): { remaining: number } {
  const attempts = getLoginAttemptsMap();
  const now = Date.now();
  pruneExpiredLoginAttempts(attempts, now);

  const globalExisting = globalThis.__leelaGlobalLoginAttempts;
  if (!globalExisting) {
    globalThis.__leelaGlobalLoginAttempts = { count: 1, resetAt: now + LOGIN_WINDOW_MS };
  } else {
    globalThis.__leelaGlobalLoginAttempts = {
      count: globalExisting.count + 1,
      resetAt: globalExisting.resetAt,
    };
  }

  const existing = attempts.get(ip);
  if (!existing) {
    if (attempts.size < MAX_LOGIN_TRACKED_IPS) {
      attempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    }
    return { remaining: MAX_LOGIN_ATTEMPTS - 1 };
  }

  const nextCount = existing.count + 1;
  attempts.set(ip, { count: nextCount, resetAt: existing.resetAt });
  return { remaining: Math.max(0, MAX_LOGIN_ATTEMPTS - nextCount) };
}

export function clearLoginFailures(ip: string): void {
  getLoginAttemptsMap().delete(ip);
}

function constantTimeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyScryptPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }

  const salt = parts[1];
  const expectedHex = parts[2];
  if (!salt || !expectedHex || !/^[0-9a-f]+$/i.test(expectedHex)) {
    return false;
  }

  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function isDefaultDemoRejected(password: string, storedHash: string): boolean {
  const isProduction = process.env.NODE_ENV === 'production';
  const allowDemo = process.env.ALLOW_DEMO_LOGIN === 'true';
  if (!isProduction || allowDemo) {
    return false;
  }

  return password === 'leelaadmin' || verifyScryptPassword('leelaadmin', storedHash);
}

export function authenticateAdmin(
  username: string,
  password: string,
  clientIp: string
): { ok: true; token: string } | { ok: false; status: number; error: string } {
  const limit = checkLoginRateLimit(clientIp);
  if (!limit.allowed) {
    return {
      ok: false,
      status: 429,
      error: `Too many login attempts. Try again in ${Math.ceil((limit.retryAfterSeconds ?? 60) / 60)} minute(s).`,
    };
  }

  const envUser = process.env.ADMIN_USERNAME?.trim();
  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const sessionSecret = process.env.SESSION_SECRET?.trim();

  if (!envUser || !envHash || !sessionSecret) {
    return {
      ok: false,
      status: 500,
      error: 'Admin login is not configured. Check ADMIN_USERNAME, ADMIN_PASSWORD_HASH, and SESSION_SECRET in .env.',
    };
  }

  if (isDefaultDemoRejected(password, envHash)) {
    return {
      ok: false,
      status: 403,
      error: 'Default demo credentials are disabled in production. Set a new ADMIN_PASSWORD_HASH or enable ALLOW_DEMO_LOGIN=true.',
    };
  }

  const usernameMatches = constantTimeStringMatch(username.trim(), envUser);
  const passwordMatches = verifyScryptPassword(password, envHash);

  if (!usernameMatches || !passwordMatches) {
    recordFailedLogin(clientIp);
    return {
      ok: false,
      status: 401,
      error: 'Invalid username or password.',
    };
  }

  clearLoginFailures(clientIp);
  return {
    ok: true,
    token: createSessionToken(envUser, envHash, sessionSecret),
  };
}

interface SessionPayload {
  u: string;
  ph: string;
  exp: number;
}

function createPasswordFingerprint(passwordHash: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(passwordHash).digest('base64url');
}

function createSessionToken(username: string, passwordHash: string, secret: string): string {
  const payload: SessionPayload = {
    u: username,
    ph: createPasswordFingerprint(passwordHash, secret),
    exp: Date.now() + SESSION_DURATION_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const secret = process.env.SESSION_SECRET?.trim();
  const envUser = process.env.ADMIN_USERNAME?.trim();
  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!secret || !envUser || !envHash) return null;

  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const signature = token.slice(dotIdx + 1);
  if (!payloadB64 || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payloadB64)
    .digest('base64url');

  if (!constantTimeStringMatch(signature, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (
      !parsed ||
      typeof parsed.u !== 'string' ||
      typeof parsed.ph !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (parsed.exp <= Date.now()) {
      return null;
    }
    if (!constantTimeStringMatch(parsed.u, envUser)) {
      return null;
    }
    if (!constantTimeStringMatch(parsed.ph, createPasswordFingerprint(envHash, secret))) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdminSession(): Promise<
  { ok: true; session: SessionPayload } | { ok: false; response: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }
  return { ok: true, session };
}

export function shouldUseSecureCookie(request: NextRequest | Request): boolean {
  if (process.env.COOKIE_SECURE === 'true') {
    return true;
  }
  if (process.env.COOKIE_SECURE === 'false') {
    return false;
  }
  const forwardedProto = request.headers.get('x-forwarded-proto');
  if (forwardedProto) {
    return forwardedProto.split(',')[0]?.trim() === 'https';
  }
  return request.url.startsWith('https://');
}

export function getSessionCookieOptions(request: NextRequest | Request) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: Math.floor(SESSION_DURATION_MS / 1000),
    secure: shouldUseSecureCookie(request),
  };
}
