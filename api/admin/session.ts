import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAdminPasswordConfigured, isRequestAuthenticated, sendJson } from '../_lib/auth.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const configured = isAdminPasswordConfigured();
  const authenticated = configured && isRequestAuthenticated(req);

  return sendJson(res, authenticated ? 200 : 401, {
    authenticated,
    configured,
  });
}
