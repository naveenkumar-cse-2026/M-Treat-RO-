import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  buildSessionCookie,
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionToken,
  getClientIp,
  isAdminPasswordConfigured,
  readJsonBody,
  recordFailedLogin,
  sendJson,
  verifyAdminEmail,
  verifyAdminPassword,
} from '../_lib/auth.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  if (!isAdminPasswordConfigured()) {
    return sendJson(res, 503, {
      error: 'ADMIN_PASSWORD environment variable is not configured on the server.',
    });
  }

  const ip = getClientIp(req);
  const rateCheck = checkLoginRateLimit(ip);
  if (!rateCheck.allowed) {
    return sendJson(res, 429, {
      error: `Too many failed login attempts. Please try again in ${Math.ceil(rateCheck.retryAfterSec / 60)} minute(s).`,
    });
  }

  try {
    const body = await readJsonBody<{ email?: string; password?: string }>(req);
    const email = typeof body.email === 'string' ? body.email : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!verifyAdminEmail(email) || !verifyAdminPassword(password)) {
      recordFailedLogin(ip);
      return sendJson(res, 401, { error: 'Invalid administrator email or password.' });
    }

    clearFailedLogins(ip);
    const token = createSessionToken();
    if (!token) {
      return sendJson(res, 500, { error: 'Unable to create session.' });
    }

    res.setHeader('Set-Cookie', buildSessionCookie(req, token));
    return sendJson(res, 200, { authenticated: true });
  } catch {
    return sendJson(res, 400, { error: 'Invalid request payload.' });
  }
}
