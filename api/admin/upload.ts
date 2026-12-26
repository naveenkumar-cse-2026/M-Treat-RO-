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

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return sendJson(res, 503, { error: 'Supabase is not configured on the server.' });
  }

  try {
    const body = await readJsonBody<{
      fileName?: string;
      contentType?: string;
      base64Data?: string;
    }>(req);

    if (!body.fileName || !body.base64Data) {
      return sendJson(res, 400, { error: 'fileName and base64Data are required.' });
    }

    const ext = body.fileName.split('.').pop() || 'png';
    const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buffer = Buffer.from(body.base64Data, 'base64');

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, buffer, {
        contentType: body.contentType || 'image/png',
        upsert: true,
      });

    if (uploadError) {
      return sendJson(res, 400, { error: uploadError.message });
    }

    const { data: publicUrlData } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    return sendJson(res, 200, { url: publicUrlData.publicUrl });
  } catch {
    return sendJson(res, 400, { error: 'Invalid upload payload.' });
  }
}
