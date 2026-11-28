import type { IncomingMessage, ServerResponse } from 'http';
import app from '../server';

export default function handler(
  req: IncomingMessage & { url?: string },
  res: ServerResponse
) {
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const subPath = parsed.searchParams.get('__path');
      if (subPath !== null) {
        parsed.searchParams.delete('__path');
        const cleanSubPath = subPath.replace(/^\/+/, '');
        const query = parsed.searchParams.toString();
        req.url = `/api/${cleanSubPath}${query ? `?${query}` : ''}`;
      }
    } catch (err) {
      console.error('[Vercel API Bridge] Failed to normalize request URL:', req.url, err);
    }
  }

  return app(req as any, res as any);
}
