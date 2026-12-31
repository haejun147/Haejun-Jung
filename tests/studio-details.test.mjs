import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../public/' + file, import.meta.url), 'utf8');
const studio = file => read('assets/studio/' + file + '.js');
const html = read('homepage.html');

test('the private note keeps its delivery route without a vendor or city label', () => {
  const note = studio('note');
  assert.doesNotMatch(note, /boston|000\s*form/i);
  assert.match(note, /Only Haejun will receive your note/);
  assert.match(note, /fetch\('\/api\/note',\s*\{\s*method: 'POST'/);
});

test('only the bookcase opens the library in the office, with two gallery prints and passive jazz art', () => {
  const room = studio('room');
  assert.match(room, /bookcase\s*=\s*hit\(.*'library'/);
  assert.doesNotMatch(studio('desk'), /['"]library['"]/);
  assert.doesNotMatch(room + studio('walk'), /Jazz print|hit\(artwork\b/i);
  assert.match(room, /\[\[8,[\d.]+\],\[18,[\d.]+\]\]/);
  assert.match(room, /'gallery',\s*n\s*-\s*1/);
  assert.match(html, /id="atlas" aria-label="Atlas"/);
});

test('the café offers bilingual choices, unlimited refills and passes the selected serving to the table', () => {
  const window = {};
  class Element {}
  const menu = { setAttribute() {}, close() {} };
  vm.runInNewContext(studio('cafe-menu'), { window, Element, document: { createElement: () => menu } });
  const orders = [];
  window.createCafeMenu({ append() {} }, '', key => orders.push(key));
  assert.match(menu.innerHTML, /Free · Unlimited refills/);
  assert.match(menu.innerHTML, /<h2>Café Haejun</);
  assert.match(menu.innerHTML, /Château Margaux · 1 glass/);
  assert.match(menu.innerHTML, /Beer · 1 glass/);
  const items = [...menu.innerHTML.matchAll(/data-serving="(\w+)">\s*<span>([^<]+)<\/span><small lang="ko">([^<]+)</g)];
  const names = new Map(items.map(([, key, en, ko]) => [key, [en, ko]]));
  assert.deepEqual(names.get('contrarian'), ['Contrarian Coffee', '콘트래리언 커피']);
  assert.deepEqual(names.get('matcha'), ['Matcha Latte', '말차라떼']);
  for (const key of ['americano','latte','cappuccino','vanilla','mocha','einspanner','macchiato','wine','beer']) {
    assert.ok(names.has(key), key);
  }
  for (const key of names.keys()) {
    const target = new Element();
    target.closest = selector => selector === '[data-serving]' ? { getAttribute: () => key } : null;
    menu.onclick({ target, stopPropagation() {} });
  }
  assert.deepEqual(orders, [...names.keys()]);
});

test('the named music dialog credits the recording and exposes play, seek and close controls', () => {
  const player = html.match(/<dialog id="player"[\s\S]*?<\/dialog>/)?.[0];
  assert.match(player, /aria-labelledby="song-title"/);
  assert.match(player, /id="song-title"[^>]*>서툴고 미완성인 우리/);
  assert.match(player, /class="subtitle">Beautifully Unfinished</);
  assert.match(player, /class="credit">Co-created by Haejun Jung and Gemini</);
  assert.match(player, /data-cover="[^"]+" alt="[^"]+"/);
  assert.match(player, /aria-label="Play"/);
  assert.match(player, /type="range" aria-label="Song position"/);
  assert.match(player, /aria-label="Close music player"/);
  assert.equal(player.match(/class="hjt-reel"/g)?.length, 2);
});
