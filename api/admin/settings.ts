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
    return sendJson(res, 503, { error: 'Supabase is not configured on the server.' });
  }

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('website_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error) return sendJson(res, 500, { error: error.message });
    return sendJson(res, 200, { data: data ?? null });
  }

  if (req.method === 'PUT') {
    const body = await readJsonBody<Record<string, unknown>>(req);
    const payload = {
      id: 1,
      business_name: body.business_name,
      tagline: body.tagline,
      phone_display: body.phone_display,
      whatsapp_number: body.whatsapp_number,
      email: body.email,
      address_full: body.address_full,
      hours_weekdays: body.hours_weekdays,
      hours_sunday: body.hours_sunday,
      maps_place_url: body.maps_place_url,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('website_settings')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();

    if (error) return sendJson(res, 400, { error: error.message });
    return sendJson(res, 200, { data });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
