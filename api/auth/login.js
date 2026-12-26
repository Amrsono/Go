import crypto from 'crypto';

function sha256(value) {
  return crypto.createHash('sha256').update(String(value), 'utf8').digest();
}

function safeEqual(a, b) {
  const bufA = sha256(a);
  const bufB = sha256(b);
  return crypto.timingSafeEqual(bufA, bufB);
}

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { username, password } = req.body || {};

  if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
    return res.status(400).json({
      success: false,
      error: 'Please enter both username and password.'
    });
  }

  const expectedUsername = process.env.ADMIN_USERNAME || 'Admin';
  const expectedPassword = process.env.ADMIN_PASSWORD || 'Password@27';

  const userOk = safeEqual(username.trim().toLowerCase(), expectedUsername.trim().toLowerCase());
  const passOk = safeEqual(password, expectedPassword);

  if (!userOk || !passOk) {
    return res.status(401).json({
      success: false,
      error: 'Invalid username or password. Please try again.'
    });
  }

  const issuedAt = new Date().toISOString();
  const sessionSecret = process.env.SESSION_SECRET || 'go-launch-os-session-key';
  const nonce = crypto.randomBytes(16).toString('hex');
  const signature = crypto
    .createHmac('sha256', sessionSecret)
    .update(`${expectedUsername}:admin:${issuedAt}:${nonce}`)
    .digest('hex');

  return res.status(200).json({
    success: true,
    role: 'admin',
    username: expectedUsername,
    issuedAt,
    token: `${nonce}.${signature}`
  });
}
