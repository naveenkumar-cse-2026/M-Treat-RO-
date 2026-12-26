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
      error: 'Supabase is not configured on the server (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).',
    });
  }

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return sendJson(res, 500, { error: error.message });
    return sendJson(res, 200, { data: data ?? [] });
  }

  if (req.method === 'POST') {
    const body = await readJsonBody<Record<string, unknown>>(req);
    const { data, error } = await supabase.from('products').insert(body).select().single();
    if (error) return sendJson(res, 400, { error: error.message });
    return sendJson(res, 201, { data });
  }

  if (req.method === 'PUT') {
    const body = await readJsonBody<{ id?: string; payload?: Record<string, unknown> }>(req);
    if (!body.id || !body.payload) {
      return sendJson(res, 400, { error: 'Product id and payload are required.' });
    }
    const { data, error } = await supabase
      .from('products')
      .update(body.payload)
      .eq('id', body.id)
      .select()
      .single();

    if (error) return sendJson(res, 400, { error: error.message });
    return sendJson(res, 200, { data });
  }

  if (req.method === 'DELETE') {
    const body = await readJsonBody<{ id?: string }>(req);
    if (!body.id) {
      return sendJson(res, 400, { error: 'Product id is required.' });
    }
    const { error } = await supabase.from('products').delete().eq('id', body.id);
    if (error) return sendJson(res, 400, { error: error.message });
    return sendJson(res, 200, { deleted: true });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
