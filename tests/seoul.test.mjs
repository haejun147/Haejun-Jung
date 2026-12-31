import test from 'node:test';
import assert from 'node:assert/strict';
import seoul from '../api/seoul.js';

const time = Date.parse('2026-12-31T06:45:00Z') / 1000;
const current = { time, weather_code: 53, temperature_2m: 0.7, cloud_cover: 83 };
const units = { time: 'unixtime', temperature_2m: '°C', cloud_cover: '%' };

async function request(t, data, method = 'GET', ok = true) {
  const upstream = t.mock.method(globalThis, 'fetch', async () => {
    if (data instanceof Error) throw data;
    return { ok, json: async () => data };
  });
  const result = {
    setHeader(key, value) { this[key] = value; },
    status(status) { this.code = status; return this; },
    json(body) { this.body = body; }, end() {},
  };
  await seoul({ method, query: { latitude: 0 }, headers: { cookie: 'private' } }, result);
  result.calls = upstream.mock.calls;
  upstream.mock.restore();
  return result;
}

test('Seoul uses fixed coordinates and maps WMO codes, percent cloud and UTC seconds', async t => {
  t.mock.method(Date, 'now', () => time * 1000);
  for (const [weather_code, condition] of [
    [0, 'clear'], [1, 'clear'], [2, 'cloudy'], [3, 'cloudy'], [48, 'fog'],
    [53, 'rain'], [67, 'rain'], [82, 'rain'], [77, 'snow'], [86, 'snow'], [97, 'storm'], [99, 'storm'],
  ]) {
    const r = await request(t, { current: { ...current, weather_code }, current_units: units });
    assert.equal(r.code, 200);
    assert.deepEqual(r.body, { condition, cloud: 0.83, temperature: 0.7, observedAt: '2026-12-31T06:45:00.000Z' });
    assert.match(r['Cache-Control'], /s-maxage=600$/);
    const [url, opts] = r.calls[0].arguments;
    const { origin, searchParams } = new URL(url);
    assert.equal(origin, 'https://api.open-meteo.com');
    assert.equal(searchParams.get('latitude'), '37.5665');
    assert.equal(searchParams.get('longitude'), '126.9780');
    assert.equal(searchParams.get('timeformat'), 'unixtime');
    assert.ok(opts.signal instanceof AbortSignal);
    assert.ok(!('cookie' in opts.headers));
  }
});

test('Seoul rejects invalid, stale and future data and never caches failures', async t => {
  t.mock.method(Date, 'now', () => time * 1000);
  const invalid = [
    { time: time - 2700 }, { time: time + 61 }, { time: String(time) }, { weather_code: 66.2 },
    { weather_code: 101 }, { weather_code: null }, { temperature_2m: null }, { temperature_2m: 150 },
    { cloud_cover: null }, { cloud_cover: -1 }, { cloud_cover: 101 },
  ];
  for (const data of [null, {}, new Error('timeout'),
    { current, current_units: { ...units, temperature_2m: '°F' } },
    ...invalid.map(fields => ({ current: { ...current, ...fields }, current_units: units }))]) {
    const r = await request(t, data);
    assert.equal(r.code, 503);
    assert.equal(r['Cache-Control'], 'no-store');
    assert.deepEqual(r.body, { error: 'Weather unavailable' });
  }
  const failure = await request(t, { current, current_units: units }, 'GET', false);
  assert.equal(failure.code, 503);
  assert.equal(failure['Cache-Control'], 'no-store');
});

test('Seoul limits cache lifetime by freshness, supports HEAD and rejects POST locally', async t => {
  t.mock.method(Date, 'now', () => (time + 2670) * 1000);
  const head = await request(t, { current, current_units: units }, 'HEAD');
  assert.equal(head.code, 200);
  assert.match(head['Cache-Control'], /s-maxage=30$/);
  assert.equal(head.body, undefined);
  const post = await request(t, null, 'POST');
  assert.equal(post.code, 405);
  assert.equal(post.Allow, 'GET, HEAD');
  assert.equal(post.calls.length, 0);
});
