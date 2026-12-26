import crypto from 'crypto';

const DEFAULT_USERNAME = 'Admin';
const DEFAULT_PASSWORD = 'Password@27';
const DEFAULT_SESSION_SECRET = 'go-launch-os-session-key';
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function sha256(value) {
  return crypto.createHash('sha256').update(String(value), 'utf8').digest();
}

export function safeEqual(a, b) {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

function getSessionSecret() {
  return process.env.SESSION_SECRET || DEFAULT_SESSION_SECRET;
}

export function verifyCredentials(username, password) {
  const expectedUsername = process.env.ADMIN_USERNAME || DEFAULT_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD;

  const userOk = safeEqual(String(username).trim().toLowerCase(), expectedUsername.trim().toLowerCase());
  const passOk = safeEqual(String(password), expectedPassword);

  if (!userOk || !passOk) return null;
  return expectedUsername;
}

export function createAdminToken(username) {
  const issuedAt = Date.now();
  const payload = {
    u: username,
    r: 'admin',
    iat: issuedAt,
    exp: issuedAt + TOKEN_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  return {
    token: `${encoded}.${sig}`,
    issuedAt: new Date(issuedAt).toISOString(),
    expiresAt: new Date(payload.exp).toISOString()
  };
}

export function verifyAdminToken(req) {
  const header = req.headers?.authorization || req.headers?.Authorization || '';
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
    return null;
  }

  const rawToken = header.slice(7).trim();
  const parts = rawToken.split('.');
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (payload?.r !== 'admin' || !payload?.exp || payload.exp < Date.now()) {
      return null;
    }
    return { username: payload.u || 'Admin', role: 'admin' };
  } catch {
    return null;
  }
}

export function requireAdmin(req, res) {
  const session = verifyAdminToken(req);
  if (!session) {
    res.status(401).json({ success: false, error: 'Admin authentication required.' });
    return null;
  }
  return session;
}

export function generateShareToken() {
  return crypto.randomBytes(12).toString('hex');
}
