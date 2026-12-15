import test from 'node:test';
import assert from 'node:assert/strict';
import boston from '../api/boston.js';

async function request(t, properties, method = 'GET') {
  const upstream = t.mock.method(globalThis, 'fetch', async () => {
    if (properties instanceof Error) throw properties;
    return { ok: true, json: async () => ({ properties }) };
  });
  const result = {
    setHeader(key, value) { this[key] = value; },
    status(status) { this.code = status; return this; },
    json(body) { this.body = body; }, end() {},
  };
  await boston({ method }, result);
  result.calls = upstream.mock.calls;
  upstream.mock.restore();
  return result;
}

test('Boston weather uses KBOS and returns only timestamp and normalized condition', async t => {
  const timestamp = new Date().toISOString();
  for (const [fields, condition] of [
    [{ textDescription: 'Mostly Cloudy', cloudLayers: [{ amount: 'BKN' }] }, 'cloudy'],
    [{ cloudLayers: [{ amount: 'SCT' }] }, 'partly'],
    [{ textDescription: 'Partly Cloudy' }, 'partly'],
    [{ textDescription: 'Fair', cloudLayers: null }, 'clear'],
    [{ presentWeather: [{ weather: 'fog_mist' }] }, 'fog'],
    [{ textDescription: 'Light Rain Fog/Mist' }, 'rain'],
    [{ presentWeather: [{ weather: 'snow_grains' }, { weather: 'fog' }] }, 'snow'],
    [{ presentWeather: [{ weather: 'rain' }, { weather: 'thunderstorms' }] }, 'storm'],
  ]) {
    const r = await request(t, { timestamp, ...fields });
    assert.equal(r.code, 200);
    assert.deepEqual(r.body, { observedAt: Date.parse(timestamp), condition });
    assert.match(r['Cache-Control'], /s-maxage=600$/);
    const [url, opts] = r.calls[0].arguments;
    assert.match(url, /stations\/KBOS\/observations\/latest$/);
    assert.ok(opts.headers['User-Agent'] && opts.signal);
  }
});

test('reject stale, missing and unavailable observations without caching', async t => {
  for (const data of [null, { timestamp: new Date().toISOString() }, { textDescription: 'Rain' },
    { timestamp: new Date(Date.now() - 7200000).toISOString(), textDescription: 'Rain' },
    new Error('timeout')]) {
    const r = await request(t, data);
    assert.equal(r.code, 503);
    assert.equal(r['Cache-Control'], 'no-store');
  }
  const r = await request(t, {}, 'POST');
  assert.equal(r.code, 405);
  assert.equal(r.calls.length, 0);
});
