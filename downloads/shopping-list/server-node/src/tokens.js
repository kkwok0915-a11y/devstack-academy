import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { query } from './db.js';
import { Problem } from './problems.js';

const { TOKEN_SECRET = '' } = process.env;
if (TOKEN_SECRET.length < 32) throw new Error('Set TOKEN_SECRET to at least 32 random characters');
const key = new TextEncoder().encode(TOKEN_SECRET);
const about = { issuer: 'shopping', audience: 'shopping-api', algorithms: ['HS256'] };

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
export const signedOut = () => new Problem(401, 'signed_out', 'Please sign in');

// A short access token, and a refresh token that lasts for 30 days and works once
export async function createTokens(userId, sessionId = randomUUID()) {
  const access = await new SignJWT()
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuer(about.issuer)
    .setAudience(about.audience)
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(key);

  const refresh = randomBytes(32).toString('base64url');
  await query(
    `INSERT INTO refresh_tokens (hash, user_id, session_id, expires_at)
     VALUES ($1, $2, $3, now() + interval '30 days')`,
    [sha256(refresh), userId, sessionId]
  );
  return { userId, access, refresh };
}

export async function readAccessToken(token) {
  try {
    const { payload } = await jwtVerify(token, key, about);
    return payload.sub;
  } catch {
    throw signedOut();
  }
}

export async function useRefreshToken(token) {
  // Checks and marks the token in one step, so it can never be used twice
  const [saved] = await query(
    `UPDATE refresh_tokens SET used_at = now()
     WHERE hash = $1 AND used_at IS NULL AND expires_at > now()
     RETURNING user_id, session_id`,
    [sha256(token)]
  );
  if (saved) return createTokens(saved.user_id, saved.session_id);

  // Used before: perhaps somebody has stolen it. End the whole session.
  await endSession(token);
  throw signedOut();
}

export function endSession(token) {
  return query(
    `DELETE FROM refresh_tokens
     WHERE session_id = (SELECT session_id FROM refresh_tokens WHERE hash = $1)`,
    [sha256(token)]
  );
}
