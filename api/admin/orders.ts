import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getServerSupabase,
  isRequestAuthenticated,
  readJsonBody,
  sendJson,
} from '../_lib/auth.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!isRequestAuthenticated(req)) {
    return sendJson(res, 401, { error: 'Unauthorized. Please log in as administrator.' });
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return sendJson(res, 503, {
      error: 'Supabase is not configured on the server.',
    });
  }

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return sendJson(res, 500, { error: error.message });
    return sendJson(res, 200, { data: data ?? [] });
  }

  if (req.method === 'PATCH') {
    const body = await readJsonBody<{ id?: string; status?: string }>(req);
    if (!body.id || !body.status) {
      return sendJson(res, 400, { error: 'Order id and status are required.' });
    }
    const { data, error } = await supabase
      .from('orders')
      .update({ status: body.status, updated_at: new Date().toISOString() })
      .eq('id', body.id)
      .select()
      .single();

    if (error) return sendJson(res, 400, { error: error.message });
    return sendJson(res, 200, { data });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
