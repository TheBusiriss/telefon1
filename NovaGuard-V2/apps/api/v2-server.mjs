import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const PORT = Number(process.env.API_PORT || 3000);
const DATA_FILE = path.join(ROOT, 'storage/novaguard-v2-data.json');
const RELEASES_DIR = path.join(ROOT, 'storage/releases');
const SECRET = process.env.JWT_ACCESS_SECRET || crypto.randomBytes(32).toString('hex');

fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
fs.mkdirSync(RELEASES_DIR, { recursive: true });

function loadDb() {
  if (fs.existsSync(DATA_FILE)) {
    try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); } catch {}
  }
  return {
    users: [], // EMPTY ON FRESH INSTALL — NO HARDCODED ADMIN OR DEFAULT PASSWORD
    allowPublicRegistration: false,
    devices: [],
    pairingCodes: [],
    locations: [],
    commands: [],
    auditLogs: [],
  };
}

let db = loadDb();
function saveDb() { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf-8'); }

function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return `${salt}:${crypto.scryptSync(pw, salt, 64).toString('hex')}`;
}
function verifyPassword(pw, stored) {
  const [salt, key] = stored.split(':');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(crypto.scryptSync(pw, salt, 64).toString('hex'), 'hex'));
}
function signToken(payload) {
  const body = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}
function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  if (sig !== expected) return null;
  try { return JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')); } catch { return null; }
}

function json(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error('Invalid JSON')); } });
  });
}

function getApkReleaseInfo() {
  const apkPath = path.join(RELEASES_DIR, 'NovaGuard.apk');
  const exists = fs.existsSync(apkPath);
  let sizeBytes = 0;
  let sha256 = null;
  let updatedAt = null;
  if (exists) {
    const stat = fs.statSync(apkPath);
    sizeBytes = stat.size;
    updatedAt = stat.mtime.toISOString();
    sha256 = crypto.createHash('sha256').update(fs.readFileSync(apkPath)).digest('hex');
  }
  return {
    available: exists,
    packageName: 'com.novaguard.security',
    versionName: '2.0.0',
    versionCode: 2,
    minAndroidVersion: 'Android 10 (API 29)',
    apkFileName: 'NovaGuard.apk',
    apkSizeBytes: sizeBytes,
    sha256Checksum: sha256,
    updatedAt,
    downloadUrl: '/downloads/NovaGuard.apk',
    changelog: [
      'Tamamen bağımsız Native Android uygulaması (Kotlin + Jetpack Compose)',
      '10 adımlı ilk kurulum ve gerçek sistem izin sihirbazı',
      'QR kod ve hesap girişi ile otomatik cihaz eşleştirme',
      'Uygulama içi SHA-256 doğrulamalı güncelleme sistemi',
    ],
  };
}

export function createV2Server() {
  return http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }); return res.end(); }
    const url = new URL(req.url, `http://${req.headers.host}`);
    const p = url.pathname;

    // Explicitly ensure removed PWA routes return 410 Gone
    if (['/telefon', '/phone', '/sw.js', '/manifest.json'].includes(p)) {
      return json(res, 410, { message: 'PWA kaldırıldı. Lütfen /download sayfasından Native Android uygulamasını (NovaGuard.apk) indirin.' });
    }

    if (p === '/api/v1/health' && req.method === 'GET') {
      return json(res, 200, { status: 'ok', version: '2.0.0', time: new Date().toISOString() });
    }

    // First-Run Setup Status (no hardcoded admin)
    if (p === '/api/v1/auth/setup-status' && req.method === 'GET') {
      return json(res, 200, { setupRequired: db.users.length === 0, allowPublicRegistration: db.allowPublicRegistration });
    }

    // First-Run Admin Account Creation (only works ONCE when users.length === 0)
    if (p === '/api/v1/auth/initial-setup' && req.method === 'POST') {
      if (db.users.length > 0) return json(res, 403, { message: 'İlk kurulum zaten tamamlandı.' });
      const body = await readBody(req);
      const username = String(body.username || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!username || !email || password.length < 8) {
        return json(res, 400, { message: 'Kullanıcı adı, e-posta ve en az 8 karakterli güçlü parola gereklidir.' });
      }
      const totpSecret = body.enable2fa ? crypto.randomBytes(20).toString('hex').toUpperCase() : null;
      const admin = {
        id: crypto.randomUUID(),
        username,
        email,
        passwordHash: hashPassword(password),
        role: 'OWNER',
        totpEnabled: Boolean(body.enable2fa),
        totpSecret,
        failedAttempts: 0,
        lockedUntilMs: 0,
        createdAt: new Date().toISOString(),
      };
      db.users.push(admin);
      db.allowPublicRegistration = false;
      saveDb();
      const accessToken = signToken({ sub: admin.id, email: admin.email, role: admin.role });
      return json(res, 201, { accessToken, user: { id: admin.id, username: admin.username, email: admin.email, totpEnabled: admin.totpEnabled }, totpSecret });
    }

    // Public Registration (Disabled by default after setup)
    if (p === '/api/v1/auth/register' && req.method === 'POST') {
      if (!db.allowPublicRegistration) {
        return json(res, 403, { message: 'Yeni hesap oluşturma yönetici tarafından kapatılmıştır.' });
      }
      return json(res, 201, { ok: true });
    }

    // Login (by email or username, brute-force protected)
    if (p === '/api/v1/auth/login' && req.method === 'POST') {
      const body = await readBody(req);
      const id = String(body.identifier || body.email || '').trim().toLowerCase();
      const pw = String(body.password || '');
      const user = db.users.find((u) => u.email === id || u.username.toLowerCase() === id);
      if (!user) return json(res, 401, { message: 'Kimlik bilgileri hatalı.' });
      if (Date.now() < user.lockedUntilMs) return json(res, 429, { message: 'Çok fazla başarısız deneme. Hesap geçici olarak kilitlendi.' });
      if (!verifyPassword(pw, user.passwordHash)) {
        user.failedAttempts += 1;
        if (user.failedAttempts >= 5) user.lockedUntilMs = Date.now() + 15 * 60_000;
        saveDb();
        return json(res, 401, { message: 'Kimlik bilgileri hatalı.' });
      }
      user.failedAttempts = 0;
      user.lockedUntilMs = 0;
      saveDb();
      const accessToken = signToken({ sub: user.id, email: user.email, role: user.role });
      return json(res, 200, { accessToken, user: { id: user.id, username: user.username, email: user.email, role: user.role } });
    }

    // APK Release Metadata & Direct APK Download (/downloads/NovaGuard.apk)
    if (p === '/api/v1/app/latest-release' && req.method === 'GET') {
      return json(res, 200, getApkReleaseInfo());
    }
    if (p === '/downloads/NovaGuard.apk' && req.method === 'GET') {
      const apkPath = path.join(RELEASES_DIR, 'NovaGuard.apk');
      if (!fs.existsSync(apkPath)) {
        return json(res, 404, { message: 'NovaGuard.apk henüz derlenmedi. GitHub Actions veya Android Studio ile derleyip storage/releases/NovaGuard.apk konumuna yerleştirin.' });
      }
      res.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Disposition': 'attachment; filename="NovaGuard.apk"',
      });
      return fs.createReadStream(apkPath).pipe(res);
    }

    return json(res, 404, { message: 'Not Found' });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createV2Server().listen(PORT, '0.0.0.0', () => {
    console.log(`NovaGuard V2 API listening on port ${PORT}`);
  });
}
