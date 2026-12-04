import { createHmac, timingSafeEqual } from 'node:crypto';

const env = (k) => globalThis.Netlify?.env?.get(k) ?? process.env[k];

export const hasPassword = () => Boolean(env('ADMIN_PASSWORD'));
const secret = () => env('ADMIN_SECRET') || `tya:${env('ADMIN_PASSWORD') || ''}`;
const hmac = (s) => createHmac('sha256', secret()).update(s).digest('base64url');

const same = (a, b) => {
  const A = Buffer.from(String(a)), B = Buffer.from(String(b));
  return A.length === B.length && timingSafeEqual(A, B);
};

export const checkPassword = (pw) => hasPassword() && same(pw, env('ADMIN_PASSWORD'));

const TTL = 1000 * 60 * 60 * 12; // la sesión dura 12 horas
export const makeToken = () => {
  const exp = String(Date.now() + TTL);
  return `${exp}.${hmac(exp)}`;
};

export const isAuthed = (req) => {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const [exp, sig] = t.split('.');
  if (!exp || !sig || !hasPassword()) return false;
  return Number(exp) > Date.now() && same(sig, hmac(exp));
};

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
