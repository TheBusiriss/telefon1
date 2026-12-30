import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createV2Server } from '../apps/api/v2-server.mjs';

const DATA_FILE = path.resolve(process.cwd(), 'storage/novaguard-v2-data.json');
if (fs.existsSync(DATA_FILE)) fs.unlinkSync(DATA_FILE);

let server;
let baseUrl;

test.before(async () => {
  server = createV2Server();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  if (fs.existsSync(DATA_FILE)) fs.unlinkSync(DATA_FILE);
});

async function req(p, opts = {}) {
  const res = await fetch(baseUrl + p, opts);
  const text = await res.text();
  return { status: res.status, text, json: () => JSON.parse(text) };
}

test('1. PWA routes (/telefon, /sw.js, /manifest.json) are completely removed (410 Gone)', async () => {
  for (const route of ['/telefon', '/sw.js', '/manifest.json']) {
    const res = await req(route);
    assert.equal(res.status, 410, `Expected 410 for ${route}`);
  }
});

test('2. Fresh server has zero hardcoded admin and enforces First-Run Setup Wizard', async () => {
  const status1 = await req('/api/v1/auth/setup-status');
  assert.equal(status1.status, 200);
  assert.equal(status1.json().setupRequired, true);

  const setup = await req('/api/v1/auth/initial-setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'kurucu', email: 'owner@domain.test', password: 'StrongPassword#2026', enable2fa: true }),
  });
  assert.equal(setup.status, 201);
  assert.ok(setup.json().accessToken);
  assert.ok(setup.json().totpSecret);

  // Second initial-setup attempt must be blocked (403)
  const setup2 = await req('/api/v1/auth/initial-setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'hacker', email: 'h@domain.test', password: 'StrongPassword#2026' }),
  });
  assert.equal(setup2.status, 403);

  // Public registration must be closed (403)
  const reg = await req('/api/v1/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  assert.equal(reg.status, 403);
});

test('3. Login works by username/email and enforces brute-force lockout after 5 failures', async () => {
  const okLogin = await req('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'kurucu', password: 'StrongPassword#2026' }),
  });
  assert.equal(okLogin.status, 200);

  for (let i = 0; i < 5; i++) {
    const fail = await req('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'owner@domain.test', password: 'WrongPassword' }),
    });
    assert.equal(fail.status, 401);
  }
  const locked = await req('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'owner@domain.test', password: 'StrongPassword#2026' }),
  });
  assert.equal(locked.status, 429);
});

test('4. APK release API honestly reports unavailable when NovaGuard.apk is not yet compiled', async () => {
  const meta = await req('/api/v1/app/latest-release');
  assert.equal(meta.status, 200);
  assert.equal(meta.json().available, false);
  assert.equal(meta.json().packageName, 'com.novaguard.security');

  const dl = await req('/downloads/NovaGuard.apk');
  assert.equal(dl.status, 404);
});

test('5. Android project uses com.novaguard.security, env-only release signing, and zero hardcoded passwords', () => {
  const gradle = fs.readFileSync(path.resolve(process.cwd(), 'apps/android/app/build.gradle.kts'), 'utf-8');
  assert.match(gradle, /applicationId = "com\.novaguard\.security"/);
  assert.match(gradle, /System\.getenv\("NOVAGUARD_KEYSTORE_PATH"\)/);

  const mainKt = fs.readFileSync(path.resolve(process.cwd(), 'apps/android/app/src/main/java/com/novaguard/security/MainActivity.kt'), 'utf-8');
  assert.equal(mainKt.includes('NovaGuard2026!'), false);
  assert.equal(mainKt.includes('admin@novaguard.local'), false);

  const schema = fs.readFileSync(path.resolve(process.cwd(), 'database/schema.prisma'), 'utf-8');
  assert.match(schema, /@@map\("app_releases"\)/);
});
