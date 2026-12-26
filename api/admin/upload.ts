import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getServerSupabase,
  isRequestAuthenticated,
  readJsonBody,
  sendJson,
} from '../_lib/auth.js';

const ALLOWED_BUCKETS = new Set([
  'product-images',
  'advertisement-posters',
  'service-images',
  'website-assets',
]);

function sanitizeBucket(bucket: unknown): string {
  if (typeof bucket === 'string' && ALLOWED_BUCKETS.has(bucket)) {
    return bucket;
  }
  return 'product-images';
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!isRequestAuthenticated(req)) {
    return sendJson(res, 401, { error: 'Unauthorized. Please log in as administrator.' });
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return sendJson(res, 503, { error: 'Supabase is not configured on the server.' });
  }

  if (req.method === 'GET') {
    const urlObj = new URL(req.url || '/', 'http://localhost');
    const bucket = sanitizeBucket(urlObj.searchParams.get('bucket'));
    const { data, error } = await supabase.storage.from(bucket).list('', {
      limit: 100,
      sortBy: { column: 'created_at', order: 'desc' },
    });

    if (error) return sendJson(res, 400, { error: error.message });

    const files = (data ?? [])
      .filter((f) => f.name && !f.name.endsWith('/'))
      .map((f) => {
        const { data: pub } = supabase.storage.from(bucket).getPublicUrl(f.name);
        return {
          name: f.name,
          bucket,
          url: pub.publicUrl,
        };
      });

    return sendJson(res, 200, { data: files });
  }

  if (req.method === 'POST') {
    try {
      const body = await readJsonBody<{
        fileName?: string;
        contentType?: string;
        base64Data?: string;
        bucket?: string;
      }>(req);

      if (!body.fileName || !body.base64Data) {
        return sendJson(res, 400, { error: 'fileName and base64Data are required.' });
      }

      const bucket = sanitizeBucket(body.bucket);
      const ext = body.fileName.split('.').pop() || 'png';
      const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const buffer = Buffer.from(body.base64Data, 'base64');

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, buffer, {
          contentType: body.contentType || 'image/png',
          upsert: true,
        });

      if (uploadError) {
        return sendJson(res, 400, { error: uploadError.message });
      }

      const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
      return sendJson(res, 200, { url: publicUrlData.publicUrl, bucket, path: filePath });
    } catch {
      return sendJson(res, 400, { error: 'Invalid upload payload.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const body = await readJsonBody<{ bucket?: string; path?: string }>(req);
      if (!body.path) {
        return sendJson(res, 400, { error: 'File path is required.' });
      }
      const bucket = sanitizeBucket(body.bucket);
      const { error } = await supabase.storage.from(bucket).remove([body.path]);
      if (error) return sendJson(res, 400, { error: error.message });
      return sendJson(res, 200, { deleted: true });
    } catch {
      return sendJson(res, 400, { error: 'Invalid delete payload.' });
    }
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
