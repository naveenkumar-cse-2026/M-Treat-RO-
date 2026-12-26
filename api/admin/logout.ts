import type { IncomingMessage, ServerResponse } from 'node:http';
import { buildClearSessionCookie, sendJson } from '../_lib/auth.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  res.setHeader('Set-Cookie', buildClearSessionCookie(req));
  return sendJson(res, 200, { authenticated: false });
}
