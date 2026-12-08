// Verification of Cloudflare Access (Zero Trust) JWTs for the admin area.
// The edge already enforces the Access application; this is defense in depth
// so /api/admin/* never trusts a bare header without a valid signed JWT.

const JWKS_CACHE_TTL_MS = 10 * 60 * 1000;

let cachedJwks: { keys: JsonWebKey[]; fetchedAt: number } | null = null;

type AccessClaims = {
  aud?: string | string[];
  exp?: number;
  iss?: string;
  email?: string;
  preferred_username?: string;
  nickname?: string;
  name?: string;
};

function base64UrlDecode(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeClaims(segment: string): AccessClaims {
  try {
    return JSON.parse(new TextDecoder().decode(base64UrlDecode(segment))) as AccessClaims;
  } catch {
    return {};
  }
}

async function fetchJwks(teamDomain: string): Promise<JsonWebKey[]> {
  const now = Date.now();
  if (cachedJwks && now - cachedJwks.fetchedAt < JWKS_CACHE_TTL_MS) {
    return cachedJwks.keys;
  }
  const response = await fetch(`${teamDomain}/cdn-cgi/access/certs`);
  if (!response.ok) {
    throw new Error(`Could not fetch Access certs (${response.status})`);
  }
  const body = (await response.json()) as { keys?: JsonWebKey[] };
  const keys = body.keys ?? [];
  cachedJwks = { keys, fetchedAt: now };
  return keys;
}

async function importKey(jwk: JsonWebKey): Promise<CryptoKey> {
  return crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, [
    'verify'
  ]);
}

function identityMatches(claims: AccessClaims, allowedUser: string): boolean {
  const candidates = [claims.preferred_username, claims.nickname, claims.name, claims.email];
  const pattern = new RegExp(`(^|[+@.])${allowedUser.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[+@.])`);
  return candidates.some((value) => typeof value === 'string' && pattern.test(value));
}

export type AccessEnv = {
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ACCESS_ALLOWED_USER?: string;
};

export type AccessResult =
  | { ok: true; identity: string }
  | { ok: false; status: 401 | 403 | 503; error: string };

export async function verifyAccessJwt(request: Request, env: AccessEnv): Promise<AccessResult> {
  const teamDomain = env.ACCESS_TEAM_DOMAIN;
  const auds = (env.ACCESS_AUD ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  const allowedUser = env.ACCESS_ALLOWED_USER || 'realtannervoltage';

  if (!teamDomain || auds.length === 0) {
    return { ok: false, status: 503, error: 'Admin access is not configured yet.' };
  }

  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) {
    return { ok: false, status: 401, error: 'Missing Cloudflare Access token.' };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, status: 401, error: 'Malformed Cloudflare Access token.' };
  }
  const header = decodeClaims(parts[0]) as { alg?: string; kid?: string };
  const claims = decodeClaims(parts[1]);

  if (header.alg !== 'RS256') {
    return { ok: false, status: 401, error: 'Unsupported Access token algorithm.' };
  }
  if (typeof claims.exp !== 'number' || claims.exp * 1000 < Date.now()) {
    return { ok: false, status: 401, error: 'Access token expired.' };
  }

  const tokenAuds = Array.isArray(claims.aud) ? claims.aud : claims.aud ? [claims.aud] : [];
  if (!tokenAuds.some((aud) => auds.includes(aud))) {
    return { ok: false, status: 403, error: 'Access token is not for this application.' };
  }

  const expectedIssuers = [`${teamDomain}/cdn-cgi/access`, teamDomain.replace(/\/$/, '')];
  if (typeof claims.iss !== 'string' || !expectedIssuers.includes(claims.iss.replace(/\/$/, ''))) {
    return { ok: false, status: 403, error: 'Access token has an unexpected issuer.' };
  }

  let verified = false;
  try {
    const keys = await fetchJwks(teamDomain.replace(/\/$/, ''));
    for (const jwk of keys) {
      if (header.kid && jwk.kid && jwk.kid !== header.kid) continue;
      const key = await importKey(jwk);
      const valid = await crypto.subtle.verify(
        'RSASSA-PKCS1-v1_5',
        key,
        base64UrlDecode(parts[2]),
        new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
      );
      if (valid) {
        verified = true;
        break;
      }
    }
  } catch {
    return { ok: false, status: 401, error: 'Could not verify Access token.' };
  }

  if (!verified) {
    return { ok: false, status: 401, error: 'Access token signature is invalid.' };
  }

  if (!identityMatches(claims, allowedUser)) {
    return { ok: false, status: 403, error: 'This account is not allowed to manage the site.' };
  }

  const identity = claims.preferred_username || claims.email || claims.name || allowedUser;
  return { ok: true, identity };
}
