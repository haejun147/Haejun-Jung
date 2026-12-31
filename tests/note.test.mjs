import test from 'node:test';
import assert from 'node:assert/strict';
import note from '../api/note.js';

const host = 'haejunjung.com';
const id = '290a0d1b-3b53-409a-9f85-048fe88e3876';
let counter = 0;

function setup(t) {
  return t.mock.method(globalThis, 'fetch', async () => Response.json({ success: true, message: 'Message sent!' })).mock;
}

async function request(body, headers = {}, method = 'POST') {
  const req = {
    method,
    get body() {
      if (body instanceof Error) throw body;
      return body;
    },
    headers: {
      origin: 'https://' + host, host, 'content-type': 'application/json; charset=UTF-8',
      'x-vercel-forwarded-for': '192.0.2.' + (++counter), ...headers,
    },
  };
  const res = {
    setHeader(key, value) { this[key] = value; },
    status(code) { this.code = code; return this; },
    json(data) { this.body = data; },
  };
  await note(req, res);
  assert.equal(res['Cache-Control'], 'no-store');
  assert.deepEqual(res.body, { ok: res.code === 200 });
  return res.code;
}

test('sends only the five fixed fields to the owner with no visitor headers', async t => {
  const upstream = setup(t);
  const data = { name: ' 민지 ', reply: '@hello', message: ' 안녕하세요\n<3 ', website: '', id };
  for (const domain of [host, 'www.' + host]) {
    assert.equal(await request(data, {
      host: domain, origin: 'https://' + domain, 'user-agent': 'Visitor', cookie: 'private',
    }), 200);
  }
  assert.equal(upstream.callCount(), 1);
  const [url, opts] = upstream.calls[0].arguments;
  assert.equal(url, 'https://000form.com/f/hgu.haejun@gmail.com');
  assert.equal(opts.method, 'POST');
  assert.equal(opts.redirect, 'error');
  assert.deepEqual(opts.headers, { Accept: 'application/json' });
  assert.ok(opts.body instanceof FormData);
  assert.deepEqual([...opts.body], [
    ['_captcha', 'false'], ['_subject', 'A private note from your studio'],
    ['name', '민지'], ['contact', '@hello'], ['message', '안녕하세요\n<3'],
  ]);
});

test('accepts anonymous notes and the exact maximum field lengths', async t => {
  const upstream = setup(t);
  assert.equal(await request({ message: 'Hi' }), 200);
  const opts = upstream.calls[0].arguments[1];
  assert.equal(opts.body.get('name'), 'Anonymous');
  assert.equal(opts.body.get('contact'), 'None');
  assert.equal(opts.body.get('message'), 'Hi');
  assert.equal(await request({ name: 'a'.repeat(80), reply: 'b'.repeat(160), message: '가'.repeat(1500) }), 200);
});

test('rejects non-POST, cross-origin, oversized or non-JSON requests locally', async t => {
  const upstream = setup(t);
  const data = { message: 'Hi' };
  for (const method of ['GET', 'HEAD', 'PUT', 'OPTIONS']) assert.equal(await request(data, {}, method), 405);
  for (const origin of [undefined, 'https://evil.example', 'http://' + host, 'https://www.' + host]) {
    assert.equal(await request(data, { origin }), 403);
  }
  assert.equal(await request(data, { 'content-type': 'text/plain' }), 415);
  assert.equal(await request(data, { 'content-length': '12289' }), 413);
  assert.equal(upstream.callCount(), 0);
});

test('rejects malformed payloads, honeypots and header/recipient overrides before sending', async t => {
  const upstream = setup(t);
  for (const body of [null, [], 'hello', {}, new SyntaxError(), ...[
    { name: true }, { message: 1 }, { reply: [] }, { message: ' \n' }, { message: 'a'.repeat(1501) },
    { name: 'b'.repeat(81) }, { reply: 'c'.repeat(161) }, { name: 'a\nb' }, { reply: 'a\rb' },
    { id: 'invalid' }, { website: 'example.org' }, { to: 'someone@example.org' }, { subject: 'other' },
    { _cc: 'someone@example.org' }, { _captcha: 'false' }, { _subject: 'override' },
  ].map(fields => ({ message: 'Hello', ...fields }))]) {
    assert.equal(await request(body), 400);
  }
  assert.equal(upstream.callCount(), 0);
});

test('requires an accepted JSON response and permits retry after failure or verification', async t => {
  const upstream = setup(t);
  const data = { message: 'Hi', id: 'b29f17a2-166b-499e-8548-2b2da74b6c1a' };
  for (const result of [new Error('timeout'), new Response('not json'), Response.json({}),
    Response.json({ success: false }), Response.json({ success: 'true' }),
    Response.json({ success: true, error: 'failed' }), Response.json({ success: true }, { status: 429 }),
    Response.json({ success: true, message: 'Please verify your email' }),
    Response.json({ success: true, pending: true }), Response.json({ success: true, verified: false }),
    Response.json({ success: true, status: 'pending' }), Response.json({ success: true, verification_required: true }),
  ]) {
    upstream.mockImplementation(async () => {
      if (result instanceof Error) throw result;
      return result;
    });
    assert.equal(await request(data), 502);
  }
  upstream.mockImplementation(async () => Response.json({ success: true }));
  assert.equal(await request(data), 200);
});

test('limits repeated submissions by client per instance and resets after a minute', async t => {
  const upstream = setup(t);
  let now = Date.now() + 60_001;
  t.mock.method(Date, 'now', () => now);
  const send = () => request({ message: 'Hi' }, { 'x-vercel-forwarded-for': '192.0.2.199' });
  for (let i = 0; i < 3; i++) assert.equal(await send(), 200);
  assert.equal(await send(), 429);
  assert.equal(upstream.callCount(), 3);
  assert.equal(await request({ message: 'Hi' }), 200);
  now += 60_001;
  assert.equal(await send(), 200);
});

test('coalesces simultaneous UUID retries and expires successful receipts after ten minutes', async t => {
  const upstream = setup(t);
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const data = { message: 'Hi', id: '626cc7bb-bcc8-47da-adae-8b66a718c10e' };
  assert.deepEqual(await Promise.all([request(data), request(data)]), [200, 200]);
  assert.equal(await request({ ...data, id: data.id.toUpperCase() }), 200);
  assert.equal(upstream.callCount(), 1);
  now += 600_001;
  assert.equal(await request(data), 200);
  assert.equal(upstream.callCount(), 2);
});
