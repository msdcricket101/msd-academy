import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { sql } from './db.mjs';
import { getIdentity } from '../cursor/identity.js';

const SESSION_COOKIE = 'msd_admin_session';
const SESSION_MS = 8 * 60 * 60 * 1000;
const LOCK_AFTER = 5;
const LOCK_MS = 15 * 60 * 1000;
const ADMIN_EMAILS = new Set(['msdcricket101@gmail.com']);
const SQUADS = new Set(['U11', 'U13', 'U15', 'U17']);
const recentPosts = new Map();

function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': extra.cache || 'no-store', ...(extra.headers || {}) }
  });
}

function parseCookies(request) {
  const out = {};
  String(request.headers.get('cookie') || '').split(';').forEach((part) => {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  const len = Math.max(left.length, right.length, 1);
  const aa = Buffer.alloc(len);
  const bb = Buffer.alloc(len);
  left.copy(aa);
  right.copy(bb);
  return timingSafeEqual(aa, bb) && left.length === right.length;
}

async function sessionSecret() {
  const rows = await sql('select value from app_kv where name = $1', ['session_secret']);
  if (rows[0]?.value) return rows[0].value;
  const value = randomBytes(32).toString('hex');
  await sql('insert into app_kv (name, value) values ($1, $2) on conflict (name) do nothing', ['session_secret', value]);
  const again = await sql('select value from app_kv where name = $1', ['session_secret']);
  return again[0].value;
}

async function signSession(expiresAt) {
  const secret = await sessionSecret();
  const payload = String(expiresAt);
  const sig = createHmac('sha256', secret).update(payload).digest('hex');
  return payload + '.' + sig;
}

async function sessionValid(request) {
  const raw = parseCookies(request)[SESSION_COOKIE];
  if (!raw || !raw.includes('.')) return false;
  const [payload, sig] = raw.split('.');
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const secret = await sessionSecret();
  const expected = createHmac('sha256', secret).update(payload).digest('hex');
  return safeEqual(sig, expected);
}

function cookieHeader(value, maxAgeSec, request) {
  const proto = String(request.headers.get('x-forwarded-proto') || '');
  const secure = proto.includes('https') || process.env.NODE_ENV === 'production';
  return `${SESSION_COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${secure ? '; Secure' : ''}`;
}

async function identityAdmin(request) {
  const identity = await getIdentity(request);
  if (!identity.verified) return { ok: false, status: 401 };
  const email = String(identity.email || '').trim().toLowerCase();
  const allowed = new Set(ADMIN_EMAILS);
  if (!process.env.CURSOR_APP_ID) allowed.add('dev@example.com');
  const allowedPerson = identity.kind === 'person' && identity.emailVerified === true && allowed.has(email);
  if (!allowedPerson) return { ok: false, status: 403 };
  return { ok: true };
}

async function requireAdmin(request) {
  if (await sessionValid(request)) return null;
  const identity = await identityAdmin(request);
  if (identity.ok) return null;
  const status = identity.status === 403 ? 403 : 401;
  return json(status, { error: status === 403 ? 'Admin access required.' : 'Sign in required.' }, { cache: 'private, no-store' });
}

function clientIp(request) {
  return String(request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
}

async function loginLocked(ip) {
  const rows = await sql('select failures, locked_until from admin_login_attempts where ip = $1', [ip]);
  if (!rows[0]) return false;
  return !!(rows[0].locked_until && new Date(rows[0].locked_until).getTime() > Date.now());
}

async function recordLoginFailure(ip) {
  const rows = await sql('select failures from admin_login_attempts where ip = $1', [ip]);
  const failures = (rows[0]?.failures || 0) + 1;
  const locked = failures >= LOCK_AFTER ? new Date(Date.now() + LOCK_MS).toISOString() : null;
  await sql(
    `insert into admin_login_attempts (ip, failures, locked_until) values ($1, $2, $3)
     on conflict (ip) do update set failures = $2, locked_until = $3`,
    [ip, failures, locked]
  );
}

async function clearLoginFailures(ip) {
  await sql('delete from admin_login_attempts where ip = $1', [ip]);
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

async function readJson(request) {
  const text = await request.text();
  if (text.length > 20000) throw new Error('too large');
  return JSON.parse(text || '{}');
}

export async function handleAdminSession(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  return json(200, { admin: true }, { cache: 'private, no-store' });
}

export async function handleAdminLogin(request) {
  const ip = clientIp(request);
  if (await loginLocked(ip)) return json(429, { error: 'Too many wrong passwords. Try again later.' }, { cache: 'private, no-store' });
  let data;
  try { data = await readJson(request); } catch { return json(400, { error: 'Invalid login' }); }
  const expected = process.env.ADMIN_PASSWORD || '';
  const given = String(data.password || '');
  if (!expected || !safeEqual(given, expected)) {
    await recordLoginFailure(ip);
    return json(401, { error: 'Wrong password.' }, { cache: 'private, no-store' });
  }
  await clearLoginFailures(ip);
  const token = await signSession(Date.now() + SESSION_MS);
  return json(200, { admin: true }, { cache: 'private, no-store', headers: { 'Set-Cookie': cookieHeader(token, Math.floor(SESSION_MS / 1000), request) } });
}

export async function handleAdminLogout(request) {
  return json(200, { admin: false }, { cache: 'private, no-store', headers: { 'Set-Cookie': cookieHeader('', 0, request) } });
}

export async function handleRegistrations(request) {
  if (request.method === 'GET') {
    const denied = await requireAdmin(request);
    if (denied) return denied;
    const rows = await sql('select * from registrations order by submitted_at desc limit 200');
    return json(200, { registrations: rows.map(rowToReg) }, { cache: 'private, no-store' });
  }
  if (request.method === 'POST') {
    const ip = clientIp(request);
    if (!allowPost(ip)) return json(429, { error: 'Too many registrations from this device. Try again later.' });
    let data;
    try { data = await readJson(request); } catch { return json(400, { error: 'Invalid registration' }); }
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
      emergencyRelation: clean(data.emergencyRelation, 40)
    };
    if (!reg.parentName || !reg.parentEmail || !reg.parentPhone || !reg.playerName || !reg.dob || !reg.school || !SQUADS.has(reg.squad) || !reg.emergencyName || !reg.emergencyPhone) {
      return json(400, { error: 'Please complete the required registration fields.' });
    }
    if (!data.consentData || !data.consentMedia || !data.consentIndemnity) {
      return json(400, { error: 'Sample consent boxes must be accepted.' });
    }
    const fees = { U11: 300, U13: 350, U15: 400, U17: 400 };
    const fee = fees[reg.squad];
    const packageId = reg.squad.toLowerCase();
    const id = 'reg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const parentId = 'pa_' + Buffer.from(reg.parentEmail).toString('hex').slice(0, 16);
    await sql(
      `insert into registrations (
        id, status, parent_id, parent_name, parent_email, parent_phone, parent_relation,
        player_name, dob, school, squad, batting_hand, batting_order, bowling_arm, bowling_style, wicketkeeper,
        medical, emergency_name, emergency_phone, emergency_relation, package_id, fee,
        consent_data, consent_media, consent_indemnity
      ) values ($1,'pending',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,true,true,true)`,
      [id, parentId, reg.parentName, reg.parentEmail, reg.parentPhone, reg.parentRelation, reg.playerName, reg.dob, reg.school, reg.squad, reg.battingHand, reg.battingOrder, reg.bowlingArm, reg.bowlingStyle, reg.wicketkeeper, reg.medical, reg.emergencyName, reg.emergencyPhone, reg.emergencyRelation, packageId, fee]
    );
    const rows = await sql('select * from registrations where id = $1', [id]);
    return json(201, { registration: rowToReg(rows[0]) });
  }
  return json(405, { error: 'Method not allowed' });
}

export async function handleRegistration(request, id) {
  if (!/^[A-Za-z0-9_]+$/.test(id || '')) return json(404, { error: 'Registration not found.' });
  if (request.method === 'GET') {
    const denied = await requireAdmin(request);
    if (denied) return denied;
    const rows = await sql('select * from registrations where id = $1', [id]);
    if (!rows[0]) return json(404, { error: 'Registration not found.' }, { cache: 'private, no-store' });
    return json(200, { registration: rowToReg(rows[0]) }, { cache: 'private, no-store' });
  }
  if (request.method === 'PATCH') {
    const denied = await requireAdmin(request);
    if (denied) return denied;
    let data;
    try { data = await readJson(request); } catch { return json(400, { error: 'Invalid update' }); }
    const status = data.status === 'approved' || data.status === 'declined' ? data.status : '';
    if (!status) return json(400, { error: 'Status must be approved or declined.' });
    const current = await sql('select * from registrations where id = $1', [id]);
    if (!current[0]) return json(404, { error: 'Registration not found.' });
    if (current[0].status !== 'pending') return json(409, { error: 'Registration already decided.', registration: rowToReg(current[0]) });
    await sql('update registrations set status = $2, decided_at = now() where id = $1 and status = $3', [id, status, 'pending']);
    const rows = await sql('select * from registrations where id = $1', [id]);
    return json(200, { registration: rowToReg(rows[0]) });
  }
  return json(405, { error: 'Method not allowed' });
}
