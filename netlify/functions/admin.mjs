// Privado: todo lo que usa el panel /admin. Requiere ADMIN_PASSWORD en las variables de entorno de Netlify.
import { getStore } from '@netlify/blobs';
import { purgeCache } from '@netlify/cache';
import { checkPassword, hasPassword, isAuthed, json, makeToken } from '../lib/util.mjs';

const MAX_BACKUPS = 30;
const MAX_UPLOAD = 5 * 1024 * 1024;
const TYPES = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif' };

const sitio = () => getStore({ name: 'sitio', consistency: 'strong' });
const fotos = () => getStore({ name: 'fotos', consistency: 'strong' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default async (req) => {
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/api\/admin\/?/, '');
  const m = req.method;

  if (route === 'login' && m === 'POST') {
    if (!hasPassword()) return json({ error: 'Falta configurar ADMIN_PASSWORD en Netlify.' }, 500);
    const { password } = await req.json().catch(() => ({}));
    if (!checkPassword(password || '')) {
      await wait(800);
      return json({ error: 'Contraseña incorrecta' }, 401);
    }
    return json({ token: makeToken() });
  }

  if (!isAuthed(req)) return json({ error: 'Sesión vencida. Volvé a entrar.' }, 401);

  // ---- contenido ----
  if (route === 'content' && m === 'GET') {
    const data = await sitio().get('content', { type: 'json' });
    return data ? json(data) : json({ error: 'vacío' }, 404);
  }

  if (route === 'content' && m === 'PUT') {
    const raw = await req.text();
    if (raw.length > 900_000) return json({ error: 'El contenido es demasiado grande.' }, 413);
    let data;
    try { data = JSON.parse(raw); } catch { return json({ error: 'Formato inválido' }, 400); }
    if (!data || typeof data !== 'object' || !Array.isArray(data.espacios)) {
      return json({ error: 'Formato inválido' }, 400);
    }
    const store = sitio();
    const prev = await store.get('content', { type: 'text' });
    if (prev) {
      await store.set(`backup/${new Date().toISOString()}`, prev);
      const { blobs } = await store.list({ prefix: 'backup/' });
      const old = blobs.map((b) => b.key).sort().reverse().slice(MAX_BACKUPS);
      await Promise.all(old.map((k) => store.delete(k)));
    }
    data._guardado = new Date().toISOString();
    await store.setJSON('content', data);
    try { await purgeCache({ tags: ['content'] }); } catch (e) { console.log('purgeCache:', e.message); }
    return json({ ok: true, guardado: data._guardado });
  }

  // ---- versiones anteriores ----
  if (route === 'backups' && m === 'GET') {
    const { blobs } = await sitio().list({ prefix: 'backup/' });
    return json(blobs.map((b) => b.key.slice(7)).sort().reverse());
  }
  if (route.startsWith('backups/') && m === 'GET') {
    const data = await sitio().get(`backup/${decodeURIComponent(route.slice(8))}`, { type: 'json' });
    return data ? json(data) : json({ error: 'No existe' }, 404);
  }

  // ---- fotos ----
  if (route === 'upload' && m === 'POST') {
    const type = (req.headers.get('content-type') || '').split(';')[0];
    if (!TYPES[type]) return json({ error: 'Formato de imagen no soportado' }, 415);
    const buf = await req.arrayBuffer();
    if (!buf.byteLength) return json({ error: 'Archivo vacío' }, 400);
    if (buf.byteLength > MAX_UPLOAD) return json({ error: 'La foto pesa demasiado' }, 413);
    const key = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${TYPES[type]}`;
    await fotos().set(key, buf, { metadata: { type, size: buf.byteLength, subida: new Date().toISOString() } });
    return json({ url: `/media/${key}` });
  }
  if (route === 'media' && m === 'GET') {
    const { blobs } = await fotos().list();
    return json(blobs.map((b) => `/media/${b.key}`).sort().reverse());
  }
  if (route.startsWith('media/') && m === 'DELETE') {
    const key = decodeURIComponent(route.slice(6));
    if (!/^[\w.-]+$/.test(key)) return json({ error: 'Nombre inválido' }, 400);
    await fotos().delete(key);
    return json({ ok: true });
  }

  return json({ error: 'No encontrado' }, 404);
};

export const config = { path: '/api/admin/*' };
