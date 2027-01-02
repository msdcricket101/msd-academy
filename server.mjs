import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { handleAdminLogin, handleAdminLogout, handleAdminSession, handleRegistration, handleRegistrations } from './lib/handlers.mjs';

const PORT = Number(process.env.PORT || 8780);
const ROOT = process.cwd();
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.mp4': 'video/mp4',
  '.json': 'application/json; charset=utf-8'
};

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

async function toRequest(req) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value) headers.set(key, Array.isArray(value) ? value.join(',') : value);
  }
  if (!headers.has('x-forwarded-for') && req.socket.remoteAddress) headers.set('x-forwarded-for', req.socket.remoteAddress);
  const chunks = [];
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    for await (const chunk of req) chunks.push(chunk);
  }
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  return new Request('http://127.0.0.1' + req.url, { method: req.method, headers, body });
}

async function writeResponse(res, response) {
  const headers = {};
  response.headers.forEach((value, key) => { headers[key] = value; });
  const cookies = response.headers.getSetCookie?.() || [];
  if (cookies.length) headers['set-cookie'] = cookies;
  res.writeHead(response.status, headers);
  res.end(Buffer.from(await response.arrayBuffer()));
}

async function serveStatic(req, res, url) {
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/' || pathname === '/register' || pathname === '/register/' || pathname === '/admin' || pathname === '/admin/') pathname = '/index.html';
  const safe = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const file = join(ROOT, safe);
  if (!file.startsWith(ROOT)) { send(res, 403, 'Forbidden'); return; }
  if (safe.includes('.pglite') || safe.startsWith('/node_modules') || safe.startsWith('/.git')) { send(res, 404, 'Not found'); return; }
  try {
    const info = await stat(file);
    if (!info.isFile()) { send(res, 404, 'Not found'); return; }
    send(res, 200, await readFile(file), TYPES[extname(file)] || 'application/octet-stream');
  } catch {
    send(res, 404, 'Not found');
  }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const request = await toRequest(req);
    if (url.pathname === '/api/registrations') return writeResponse(res, await handleRegistrations(request));
    const one = url.pathname.match(/^\/api\/registrations\/([A-Za-z0-9_]+)$/);
    if (one) return writeResponse(res, await handleRegistration(request, one[1]));
    if (url.pathname === '/api/admin/login' && req.method === 'POST') return writeResponse(res, await handleAdminLogin(request));
    if (url.pathname === '/api/admin/logout' && req.method === 'POST') return writeResponse(res, await handleAdminLogout(request));
    if (url.pathname === '/api/admin/session' && req.method === 'GET') return writeResponse(res, await handleAdminSession(request));
    if (url.pathname.startsWith('/api/')) { send(res, 404, JSON.stringify({ error: 'Not found' }), 'application/json'); return; }
    await serveStatic(req, res, url);
  } catch {
    send(res, 500, JSON.stringify({ error: 'Server error' }), 'application/json');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('MSD Academy demo listening on ' + PORT);
});
