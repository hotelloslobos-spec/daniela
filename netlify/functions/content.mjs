// Público: devuelve el contenido del sitio guardado desde /admin.
// Queda cacheado en el CDN de Netlify hasta que se guarda un cambio (se purga por tag),
// así casi todas las visitas no ejecutan la función.
import { getStore } from '@netlify/blobs';

export default async () => {
  const store = getStore({ name: 'sitio', consistency: 'strong' });
  const data = await store.get('content', { type: 'text' });
  if (!data) {
    return new Response('{"error":"sin contenido guardado"}', {
      status: 404,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    });
  }
  return new Response(data, {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=0, must-revalidate',
      'netlify-cdn-cache-control': 'public, durable, s-maxage=31536000',
      'netlify-cache-tag': 'content',
    },
  });
};

export const config = { path: '/api/content' };
