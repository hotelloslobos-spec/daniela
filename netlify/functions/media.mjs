// Público: sirve las fotos subidas desde /admin (/media/<archivo>).
// Cada archivo tiene nombre único, así que se cachea para siempre en el CDN y en el navegador.
import { getStore } from '@netlify/blobs';

export default async (req) => {
  const key = decodeURIComponent(new URL(req.url).pathname.replace(/^\/media\//, ''));
  if (!/^[\w.-]+$/.test(key)) return new Response('No encontrado', { status: 404 });
  const store = getStore({ name: 'fotos' });
  const res = await store.getWithMetadata(key, { type: 'arrayBuffer' });
  if (!res) return new Response('No encontrado', { status: 404, headers: { 'cache-control': 'no-store' } });
  return new Response(res.data, {
    headers: {
      'content-type': res.metadata?.type || 'image/webp',
      'cache-control': 'public, max-age=31536000, immutable',
      'netlify-cdn-cache-control': 'public, durable, max-age=31536000, immutable',
    },
  });
};

export const config = { path: '/media/*' };
