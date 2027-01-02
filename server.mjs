import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { sql } from './lib/db.mjs';
import { getIdentity } from './cursor/identity.js';

const ADMIN_EMAILS = new Set(['msdcricket101@gmail.com']);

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
const SQUADS = new Set(['U11', 'U13', 'U15', 'U17']);
const recentPosts = new Map();

function send(res, status, body, type = 'application/json; charset=utf-8', cache = 'no-store') {
  const payload = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': cache });
  res.end(payload);
}

async function requireAdmin(req, res) {
  const identity = await getIdentity(req);
  if (!identity.verified) {
    send(res, 401, { error: 'Sign in required.' }, 'application/json; charset=utf-8', 'private, no-store');
    return null;
  }
  const email = String(identity.email || '').trim().toLowerCase();
  const allowed = new Set(ADMIN_EMAILS);
  if (!process.env.CURSOR_APP_ID) allowed.add('dev@example.com');
  const allowedPerson = identity.kind === 'person' && identity.emailVerified === true && allowed.has(email);
  if (!allowedPerson) {
    send(res, 403, { error: 'Admin access required.' }, 'application/json; charset=utf-8', 'private, no-store');
    return null;
  }
  return identity;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 20000) {
        reject(new Error('too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function clean(value, max) {
  return String(value ?? '').trim().slice(0, max);
}

function rowToReg(row) {
  return {
    id: row.id,
    status: row.status,
    submitted: row.submitted_at,
    parentId: row.parent_id,
    parentName: row.parent_name,
    parentEmail: row.parent_email,
    parentPhone: row.parent_phone,
    parentRelation: row.parent_relation,
    playerName: row.player_name,
    dob: row.dob,
    school: row.school,
    squad: row.squad,
    battingHand: row.batting_hand,
    battingOrder: row.batting_order,
    bowlingArm: row.bowling_arm,
    bowlingStyle: row.bowling_style,
    wicketkeeper: !!row.wicketkeeper,
    medical: row.medical,
    emergencyName: row.emergency_name,
    emergencyPhone: row.emergency_phone,
    emergencyRelation: row.emergency_relation,
    packageId: row.package_id,
    fee: Number(row.fee)
  };
}

function allowPost(ip) {
  const now = Date.now();
  const list = (recentPosts.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000);
  if (list.length >= 20) return false;
  list.push(now);
  recentPosts.set(ip, list);
  return true;
}

async function handleApi(req, res, url) {
  if (req.method === 'GET' && url.pathname === '/api/registrations') {
    if (!(await requireAdmin(req, res))) return;
    const rows = await sql('select * from registrations order by submitted_at desc limit 200');
    send(res, 200, { registrations: rows.map(rowToReg) }, 'application/json; charset=utf-8', 'private, no-store');
    return;
  }
  const view = url.pathname.match(/^\/api\/registrations\/([A-Za-z0-9_]+)$/);
  if (req.method === 'GET' && view) {
    if (!(await requireAdmin(req, res))) return;
    const rows = await sql('select * from registrations where id = $1', [view[1]]);
    if (!rows[0]) { send(res, 404, { error: 'Registration not found.' }, 'application/json; charset=utf-8', 'private, no-store'); return; }
    send(res, 200, { registration: rowToReg(rows[0]) }, 'application/json; charset=utf-8', 'private, no-store');
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/registrations') {
    const ip = req.socket.remoteAddress || 'unknown';
    if (!allowPost(ip)) {
      send(res, 429, { error: 'Too many registrations from this device. Try again later.' });
      return;
    }
    let data;
    try { data = JSON.parse(await readBody(req) || '{}'); } catch { send(res, 400, { error: 'Invalid registration' }); return; }
    const reg = {
      parentName: clean(data.parentName, 80),
      parentEmail: clean(data.parentEmail, 120).toLowerCase(),
      parentPhone: clean(data.parentPhone, 40),
      parentRelation: clean(data.parentRelation, 40) || 'Guardian',
      playerName: clean(data.playerName, 80),
      dob: clean(data.dob, 20),
      school: clean(data.school, 80),
      squad: clean(data.squad, 8),
      battingHand: clean(data.battingHand, 12) || 'Right',
      battingOrder: clean(data.battingOrder, 20) || 'Middle order',
      bowlingArm: clean(data.bowlingArm, 12) || 'Right',
      bowlingStyle: clean(data.bowlingStyle, 40) || 'Right-arm medium',
      wicketkeeper: !!data.wicketkeeper,
      medical: clean(data.medical, 400),
      emergencyName: clean(data.emergencyName, 80),
      emergencyPhone: clean(data.emergencyPhone, 40),
      emergencyRelation: clean(data.emergencyRelation, 40),
      packageId: clean(data.packageId, 12),
      fee: Number(data.fee) || 0
    };
    if (!reg.parentName || !reg.parentEmail || !reg.parentPhone || !reg.playerName || !reg.dob || !reg.school || !SQUADS.has(reg.squad) || !reg.emergencyName || !reg.emergencyPhone) {
      send(res, 400, { error: 'Please complete the required registration fields.' });
      return;
    }
    if (!data.consentData || !data.consentMedia || !data.consentIndemnity) {
      send(res, 400, { error: 'Sample consent boxes must be accepted.' });
      return;
    }
    const fees = { U11: 300, U13: 350, U15: 400, U17: 400 };
    reg.fee = fees[reg.squad];
    reg.packageId = reg.squad.toLowerCase();
    const id = 'reg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const parentId = 'pa_' + Buffer.from(reg.parentEmail).toString('hex').slice(0, 16);
    await sql(
      `insert into registrations (
        id, status, parent_id, parent_name, parent_email, parent_phone, parent_relation,
        player_name, dob, school, squad, batting_hand, batting_order, bowling_arm, bowling_style, wicketkeeper,
        medical, emergency_name, emergency_phone, emergency_relation, package_id, fee,
        consent_data, consent_media, consent_indemnity
      ) values ($1,'pending',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,true,true,true)`,
      [id, parentId, reg.parentName, reg.parentEmail, reg.parentPhone, reg.parentRelation, reg.playerName, reg.dob, reg.school, reg.squad, reg.battingHand, reg.battingOrder, reg.bowlingArm, reg.bowlingStyle, reg.wicketkeeper, reg.medical, reg.emergencyName, reg.emergencyPhone, reg.emergencyRelation, reg.packageId, reg.fee]
    );
    const rows = await sql('select * from registrations where id = $1', [id]);
    send(res, 201, { registration: rowToReg(rows[0]) });
    return;
  }
  const match = url.pathname.match(/^\/api\/registrations\/([A-Za-z0-9_]+)$/);
  if (req.method === 'PATCH' && match) {
    if (!(await requireAdmin(req, res))) return;
    let data;
    try { data = JSON.parse(await readBody(req) || '{}'); } catch { send(res, 400, { error: 'Invalid update' }); return; }
    const status = data.status === 'approved' || data.status === 'declined' ? data.status : '';
    if (!status) { send(res, 400, { error: 'Status must be approved or declined.' }); return; }
    const current = await sql('select * from registrations where id = $1', [match[1]]);
    if (!current[0]) { send(res, 404, { error: 'Registration not found.' }); return; }
    if (current[0].status !== 'pending') { send(res, 409, { error: 'Registration already decided.', registration: rowToReg(current[0]) }); return; }
    await sql('update registrations set status = $2, decided_at = now() where id = $1 and status = $3', [match[1], status, 'pending']);
    const rows = await sql('select * from registrations where id = $1', [match[1]]);
    send(res, 200, { registration: rowToReg(rows[0]) });
    return;
  }
  send(res, 404, { error: 'Not found' });
}

async function serveStatic(req, res, url) {
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/' || pathname === '/register' || pathname === '/register/') pathname = '/index.html';
  const safe = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const file = join(ROOT, safe);
  if (!file.startsWith(ROOT)) { send(res, 403, 'Forbidden', 'text/plain'); return; }
  if (safe.includes('.pglite') || safe.startsWith('/node_modules') || safe.startsWith('/.git')) {
    send(res, 404, 'Not found', 'text/plain');
    return;
  }
  try {
    const info = await stat(file);
    if (!info.isFile()) { send(res, 404, 'Not found', 'text/plain'); return; }
    const body = await readFile(file);
    send(res, 200, body, TYPES[extname(file)] || 'application/octet-stream');
  } catch {
    send(res, 404, 'Not found', 'text/plain');
  }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    if (url.pathname.startsWith('/api/')) await handleApi(req, res, url);
    else await serveStatic(req, res, url);
  } catch (error) {
    console.error('request failed');
    send(res, 500, { error: 'Server error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('MSD Academy demo listening on ' + PORT);
});
