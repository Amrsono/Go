import { verifyCredentials, createAdminToken } from '../_lib/auth.js';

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

  const verifiedUser = verifyCredentials(username, password);
  if (!verifiedUser) {
    return res.status(401).json({
      success: false,
      error: 'Invalid username or password. Please try again.'
    });
  }

  const { token, issuedAt, expiresAt } = createAdminToken(verifiedUser);

  return res.status(200).json({
    success: true,
    role: 'admin',
    username: verifiedUser,
    issuedAt,
    expiresAt,
    token
  });
}
