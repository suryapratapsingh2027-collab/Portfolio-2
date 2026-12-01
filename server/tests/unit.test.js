// Tests that need no database: routing, auth gates, validation, upload sniffing, model rules.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-0123456789abcdef0123456789abcdef';
process.env.CLIENT_URL = 'http://localhost:5173';

import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';

const { default: app } = await import('../app.js');
const { sniffType } = await import('../middleware/upload.js');
const { default: Experience } = await import('../models/Experience.js');
const { default: Skill } = await import('../models/Skill.js');
const { default: Project } = await import('../models/Project.js');

test('health endpoint responds', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('security headers are set and x-powered-by is hidden', async () => {
  const res = await request(app).get('/api/health');
  assert.ok(res.headers['x-content-type-options']);
  assert.ok(res.headers['content-security-policy']);
  assert.equal(res.headers['x-powered-by'], undefined);
});

test('CORS allows the configured client and ignores others', async () => {
  const ok = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
  assert.equal(ok.headers['access-control-allow-origin'], 'http://localhost:5173');
  const bad = await request(app).get('/api/health').set('Origin', 'https://evil.example');
  assert.equal(bad.headers['access-control-allow-origin'], undefined);
});

test('unknown route returns JSON 404', async () => {
  const res = await request(app).get('/api/nope');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});

test('there is no public registration route', async () => {
  const res = await request(app).post('/api/auth/register').send({ email: 'a@b.c', password: 'x' });
  assert.equal(res.status, 404);
});

const writes = [
  ['post', '/api/skills'], ['put', '/api/skills/507f1f77bcf86cd799439011'], ['delete', '/api/skills/507f1f77bcf86cd799439011'],
  ['post', '/api/projects'], ['put', '/api/projects/reorder'], ['delete', '/api/projects/507f1f77bcf86cd799439011'],
  ['post', '/api/experience'], ['post', '/api/education'], ['put', '/api/profile'], ['put', '/api/settings'],
  ['get', '/api/contact'], ['put', '/api/contact/507f1f77bcf86cd799439011'], ['delete', '/api/contact/507f1f77bcf86cd799439011'],
  ['get', '/api/admin/stats'], ['get', '/api/auth/me'], ['post', '/api/uploads/image'], ['post', '/api/uploads/resume'],
];
for (const [method, url] of writes) {
  test(`${method.toUpperCase()} ${url} requires auth`, async () => {
    const res = await request(app)[method](url).send({});
    assert.equal(res.status, 401);
  });
}

test('malformed / forged / expired tokens are rejected', async () => {
  const bad = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-token');
  assert.equal(bad.status, 401);
  const forged = jwt.sign({ sub: '507f1f77bcf86cd799439011' }, 'some-other-secret');
  const r2 = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${forged}`);
  assert.equal(r2.status, 401);
  const expired = jwt.sign({ sub: '507f1f77bcf86cd799439011', iat: 1000, exp: 2000 }, process.env.JWT_SECRET);
  const r3 = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);
  assert.equal(r3.status, 401);
  assert.match(r3.body.message, /expired/i);
  const none = jwt.sign({ sub: 'x' }, '', { algorithm: 'none' });
  const r4 = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${none}`);
  assert.equal(r4.status, 401);
});

test('login validates input before touching the database', async () => {
  const res = await request(app).post('/api/auth/login').send({ email: 'not-an-email', password: '' });
  assert.equal(res.status, 400);
  assert.ok(Array.isArray(res.body.details));
});

test('login rejects NoSQL operator injection', async () => {
  const res = await request(app).post('/api/auth/login').send({ email: { $gt: '' }, password: { $gt: '' } });
  assert.equal(res.status, 400);
});

test('contact form validates fields', async () => {
  const res = await request(app).post('/api/contact').send({ name: '', email: 'bad', message: 'short' });
  assert.equal(res.status, 400);
  const fields = res.body.details.map((d) => d.field);
  assert.ok(fields.includes('name') && fields.includes('email') && fields.includes('message'));
});

test('contact honeypot silently accepts without storing', async () => {
  const res = await request(app)
    .post('/api/contact')
    .send({ name: 'Bot', email: 'bot@example.com', message: 'Buy cheap things now please', website: 'http://spam' });
  assert.equal(res.status, 201); // DB not touched: there is no connection in this test
});

test('contact rate limit kicks in after 5 messages per hour', async () => {
  let last;
  for (let i = 0; i < 6; i++) {
    last = await request(app).post('/api/contact').set('X-Forwarded-For', '10.9.9.9').send({ name: '' });
  }
  assert.equal(last.status, 429);
});

test('malformed JSON body returns 400', async () => {
  const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
  assert.equal(res.status, 400);
});

test('upload sniffing recognises real file types and rejects disguised ones', () => {
  assert.equal(sniffType(Buffer.from('89504e470d0a1a0a0000000d', 'hex')), 'png');
  assert.equal(sniffType(Buffer.from('ffd8ffe000104a4649460001', 'hex')), 'jpg');
  assert.equal(sniffType(Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP')])), 'webp');
  assert.equal(sniffType(Buffer.from('%PDF-1.7\n%abc')), 'pdf');
  assert.equal(sniffType(Buffer.from('<svg onload=alert(1)>')), null);
  assert.equal(sniffType(Buffer.from('<?php echo 1; ?>....')), null);
});

test('experience model rejects end date before start date and clears end date when current', async () => {
  const bad = new Experience({ company: 'A', designation: 'B', startDate: '2024-05-01', endDate: '2023-01-01' });
  await assert.rejects(bad.validate(), /End date cannot be before start date/);
  const cur = new Experience({ company: 'A', designation: 'B', startDate: '2024-05-01', endDate: '2025-01-01', current: true });
  await cur.validate();
  assert.equal(cur.endDate, null);
});

test('skill model restricts category and level (no fake percentages)', async () => {
  await assert.rejects(new Skill({ name: 'X', category: 'Nope' }).validate());
  await assert.rejects(new Skill({ name: 'X', level: '95%' }).validate());
  await new Skill({ name: 'React', category: 'Frontend', level: 'Proficient' }).validate();
});

test('project model requires a title', async () => {
  await assert.rejects(new Project({}).validate(), /title is required/i);
});
