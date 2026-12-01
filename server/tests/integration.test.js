// Full CRUD flow against a real MongoDB. Runs only when TEST_MONGODB_URI is set, e.g.
//   TEST_MONGODB_URI=mongodb://127.0.0.1:27017/portfolio_test npm test
// WARNING: the target database is dropped at the start and end of the run. Never point it at production.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-0123456789abcdef0123456789abcdef';

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

const URI = process.env.TEST_MONGODB_URI;
const skip = !URI && 'TEST_MONGODB_URI not set';

let app, mongoose, token;
const auth = () => ({ Authorization: `Bearer ${token}` });

before(async () => {
  if (skip) return;
  ({ default: app } = await import('../app.js'));
  ({ default: mongoose } = await import('mongoose'));
  const { connectDB } = await import('../config/db.js');
  await connectDB(URI);
  await mongoose.connection.dropDatabase();
  process.env.ADMIN_EMAIL = 'admin@test.dev';
  process.env.ADMIN_PASSWORD = 'Sup3r-secret-pass';
  const { seed } = await import('../scripts/seed.js');
  await seed();
});

after(async () => {
  if (skip) return;
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('public portfolio payload contains seeded content', { skip }, async () => {
  const res = await request(app).get('/api/portfolio');
  assert.equal(res.status, 200);
  const d = res.body.data;
  assert.equal(d.profile.fullName, 'Surya Pratap Singh Solanki');
  assert.equal(d.skills.length, 12);
  assert.equal(d.projects.length, 3);
  assert.equal(d.education.length, 2);
  assert.equal(d.experience.length, 0);
});

test('login: wrong password 401, right password returns token', { skip }, async () => {
  const bad = await request(app).post('/api/auth/login').send({ email: 'admin@test.dev', password: 'nope-nope' });
  assert.equal(bad.status, 401);
  const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.dev', password: 'Sup3r-secret-pass' });
  assert.equal(res.status, 200);
  token = res.body.token;
  const me = await request(app).get('/api/auth/me').set(auth());
  assert.equal(me.body.admin.email, 'admin@test.dev');
});

test('project CRUD + publish toggle is reflected publicly', { skip }, async () => {
  const created = await request(app)
    .post('/api/projects')
    .set(auth())
    .send({ title: 'Test Project', technologies: 'React, Node', githubUrl: 'https://github.com/x/y', published: false });
  assert.equal(created.status, 201);
  assert.deepEqual(created.body.data.technologies, ['React', 'Node']);
  assert.equal(created.body.data.slug, 'test-project');
  const id = created.body.data._id;

  let pub = await request(app).get('/api/projects');
  assert.ok(!pub.body.data.some((p) => p._id === id), 'unpublished project must be hidden');
  const all = await request(app).get('/api/projects?all=true').set(auth());
  assert.ok(all.body.data.some((p) => p._id === id));
  const hiddenDirect = await request(app).get(`/api/projects/${id}`);
  assert.equal(hiddenDirect.status, 404);

  const upd = await request(app).put(`/api/projects/${id}`).set(auth()).send({ published: true, title: 'Renamed' });
  assert.equal(upd.status, 200);
  pub = await request(app).get('/api/projects');
  assert.ok(pub.body.data.some((p) => p._id === id && p.title === 'Renamed'));

  const xss = await request(app).put(`/api/projects/${id}`).set(auth()).send({ liveUrl: 'javascript:alert(1)' });
  assert.equal(xss.status, 400);

  const del = await request(app).delete(`/api/projects/${id}`).set(auth());
  assert.equal(del.status, 200);
  assert.equal((await request(app).get(`/api/projects/${id}`).set(auth())).status, 404);
});

test('skills reorder + disable', { skip }, async () => {
  const all = (await request(app).get('/api/skills?all=true').set(auth())).body.data;
  const ids = all.map((s) => s._id).reverse();
  const r = await request(app).put('/api/skills/reorder').set(auth()).send({ ids });
  assert.equal(r.status, 200);
  assert.equal(r.body.data[0]._id, ids[0]);
  await request(app).put(`/api/skills/${ids[0]}`).set(auth()).send({ enabled: false });
  const pub = (await request(app).get('/api/skills')).body.data;
  assert.equal(pub.length, 11);
});

test('experience and education CRUD', { skip }, async () => {
  const e = await request(app)
    .post('/api/experience')
    .set(auth())
    .send({ company: 'Acme', designation: 'Intern', employmentType: 'Internship', startDate: '2024-01-01', current: true, responsibilities: 'a\nb' });
  assert.equal(e.status, 201);
  assert.deepEqual(e.body.data.responsibilities, ['a', 'b']);
  const bad = await request(app).put(`/api/experience/${e.body.data._id}`).set(auth()).send({ current: false, endDate: '2020-01-01' });
  assert.equal(bad.status, 400);
  assert.equal((await request(app).delete(`/api/experience/${e.body.data._id}`).set(auth())).status, 200);

  const ed = await request(app).post('/api/education').set(auth()).send({ institution: 'X', degree: 'Y', startYear: 2018, endYear: 2020 });
  assert.equal(ed.status, 201);
  assert.equal((await request(app).delete(`/api/education/${ed.body.data._id}`).set(auth())).status, 200);
});

test('profile + settings updates show up in the public payload', { skip }, async () => {
  await request(app).put('/api/profile').set(auth()).send({ title: 'MERN Developer', animatedTitles: 'A, B' });
  const s = (await request(app).get('/api/settings')).body.data;
  const sections = s.sections.map((x) => (x.key === 'skills' ? { ...x, visible: false } : x));
  await request(app).put('/api/settings').set(auth()).send({ sections, siteTitle: 'New Title' });
  const d = (await request(app).get('/api/portfolio')).body.data;
  assert.equal(d.profile.title, 'MERN Developer');
  assert.deepEqual(d.profile.animatedTitles, ['A', 'B']);
  assert.equal(d.settings.siteTitle, 'New Title');
  assert.equal(d.settings.sections.find((x) => x.key === 'skills').visible, false);
});

test('contact message lifecycle', { skip }, async () => {
  const sent = await request(app)
    .post('/api/contact')
    .send({ name: 'Visitor', email: 'v@example.com', subject: 'Hi', message: 'Hello there, nice portfolio!' });
  assert.equal(sent.status, 201);
  const list = await request(app).get('/api/contact?status=unread&q=visitor').set(auth());
  assert.equal(list.body.total, 1);
  const id = list.body.data[0]._id;
  assert.equal(list.body.data[0].ip, undefined, 'ip must not be exposed');
  await request(app).put(`/api/contact/${id}`).set(auth()).send({ read: true });
  const stats = (await request(app).get('/api/admin/stats').set(auth())).body.data.counts;
  assert.equal(stats.messages, 1);
  assert.equal(stats.unread, 0);
  assert.equal((await request(app).delete(`/api/contact/${id}`).set(auth())).status, 200);
});

test('upload rejects non-image content and stores a real image', { skip }, async () => {
  const fake = await request(app).post('/api/uploads/image').set(auth()).attach('file', Buffer.from('<svg/>'), { filename: 'x.png', contentType: 'image/png' });
  assert.equal(fake.status, 400);
  const png = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5f6d1a20000000049454e44ae426082',
    'hex'
  );
  const ok = await request(app).post('/api/uploads/image').set(auth()).attach('file', png, { filename: 'p.png', contentType: 'image/png' });
  assert.equal(ok.status, 201);
  assert.match(ok.body.url, /^\/uploads\/img-.*\.png$|^https:\/\//);
});

test('password change invalidates old token', { skip }, async () => {
  await new Promise((r) => setTimeout(r, 1100));
  const r = await request(app).put('/api/auth/password').set(auth()).send({ currentPassword: 'Sup3r-secret-pass', newPassword: 'An0ther-secret-pass' });
  assert.equal(r.status, 200);
  const old = await request(app).get('/api/auth/me').set(auth());
  assert.equal(old.status, 401);
  token = r.body.token;
  assert.equal((await request(app).get('/api/auth/me').set(auth())).status, 200);
});
