import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const script = new vm.Script(readFileSync(new URL('../public/assets/studio/cafe-weather.js', import.meta.url), 'utf8'));

test('Seoul solar elevation follows the seasons and the rising and setting horizon', () => {
  const window = {};
  script.runInNewContext({ window });
  const sun = iso => window.seoulSun(new Date(iso));
  assert.ok(Math.abs(sun('2026-06-21T03:30Z').elevation - 76) < 1);
  assert.ok(Math.abs(sun('2026-12-21T03:30Z').elevation - 29) < 1);
  assert.ok(sun('2026-12-31T15:01Z').elevation < -70);
  assert.ok(Number.isFinite(sun('2024-02-29T01:00Z').elevation));
  const dawn = sun('2026-09-23T06:22+09:00');
  const dusk = sun('2026-03-20T18:40+09:00');
  assert.ok(Math.abs(dawn.elevation) < 2 && dawn.rising);
  assert.ok(Math.abs(dusk.elevation) < 2 && !dusk.rising);
});

function cafe(t, protocol, report) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: Date.parse('2026-12-31T14:59:55Z') });
  const window = {}, document = new EventTarget();
  const summary = { setAttribute() {} };
  const credits = { remove() { this.parentNode = null; } };
  const element = {
    querySelector(tag) { return tag === 'summary' ? summary : credits; },
    append(node) { node.parentNode = this; },
  };
  const fetch = t.mock.fn(async () => ({ ok: true, json: async () => report }));
  const change = t.mock.fn();
  script.runInNewContext({ window, document, location: { protocol }, Date, setTimeout, clearTimeout, AbortController, fetch });
  const stop = window.cafeWeather({ element, change });
  return { summary, element, credits, change, fetch, stop, document };
}

test('clock works offline across Seoul midnight and stops while hidden or closed', t => {
  const { summary, element, credits, change, fetch, stop, document } = cafe(t, 'file:');
  assert.equal(element.hidden, false);
  assert.equal(summary.textContent, 'Seoul · 23:59');
  assert.equal(credits.parentNode, null);
  t.mock.timers.tick(5000);
  assert.equal(summary.textContent, 'Seoul · 00:00');
  assert.equal(change.mock.callCount(), 2);
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  t.mock.timers.tick(120000);
  assert.equal(change.mock.callCount(), 2);
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(summary.textContent, 'Seoul · 00:02');
  stop();
  t.mock.timers.tick(60000);
  assert.equal(change.mock.callCount(), 3);
  assert.equal(fetch.mock.callCount(), 0);
});

test('minute ticks reuse the weather, then expired data yields a clock without credits', async t => {
  const report = { condition: 'rain', temperature: 8.8, cloud: .9, observedAt: '2026-12-31T14:16:00Z' };
  const { summary, element, credits, change, fetch, stop } = cafe(t, 'https:', report);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(credits.parentNode, element);
  t.mock.timers.tick(5000);
  assert.equal(summary.textContent, 'Seoul · 00:00 · Rain · 9°C');
  assert.equal(change.mock.calls.at(-1).arguments[0].cloud, .9);
  t.mock.timers.tick(60000);
  assert.equal(summary.textContent, 'Seoul · 00:01');
  assert.equal(credits.parentNode, null);
  assert.equal(change.mock.calls.at(-1).arguments[0], null);
  assert.equal(fetch.mock.callCount(), 1);
  t.mock.timers.tick(535000);
  assert.equal(fetch.mock.callCount(), 2);
  stop();
});
