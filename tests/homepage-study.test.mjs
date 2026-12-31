import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const asset = path => new URL('../public' + path, import.meta.url);
const read = path => readFileSync(asset(path), 'utf8');
const checkFile = path => assert.ok(existsSync(asset(path)), path);
const html = read('/homepage.html');
const studio = '/assets/studio/';

test('study is the canonical homepage with CV available only on demand', () => {
  assert.ok(html.includes('rel="canonical" href="https://www.haejunjung.com/"'));
  assert.ok(html.includes('id="world"'));
  assert.doesNotMatch(html, /id="reset"|data-view="globe"/);
  assert.ok(read(studio + 'props.js').includes("prop('globe'"));
  assert.doesNotMatch(html, /href="\/cv|\.pdf|noindex/i);
  for (const view of ['about', 'cv', 'library', 'gallery']) {
    assert.ok(html.includes('data-view="' + view + '"'), view);
  }
});

test('studio scripts parse, text is upright and dependencies resolve in production', () => {
  const sources = readdirSync(asset(studio)).filter(name => /\.(js|css|html)$/.test(name) && name !== 'three.js');
  for (const path of ['/homepage.html', '/assets/study/audio.js', ...sources.map(name => studio + name)]) {
    const source = read(path);
    assert.doesNotMatch(source, /design-preview|study-preview|room-3d|\b(?:italic|oblique)\b/i, path);
    if (path.endsWith('.js')) new vm.Script(source, { filename: path });
    if (path.endsWith('.html')) {
      for (const [, script] of source.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
        new vm.Script(script, { filename: path });
      }
    }
    for (const [, file] of source.matchAll(/(?:url\(['"]?|(?:src|href)=['"])([\w./-]+\.(?:js|css|html|jpg|webp|png|ico))\b/g)) {
      checkFile(new URL(file, 'https://www.haejunjung.com' + path).pathname);
    }
    for (const [file] of source.matchAll(/\/assets\/[\w./-]+\.\w+/g)) checkFile(file);
  }
  assert.match(read(studio + 'pages.css'), /#study-view em\s*\{\s*font-style:\s*normal/);
  for (const file of ['walk.js', 'textures.js', 'screen.html', 'arrival.jpg', 'arrival-mobile.jpg']) {
    assert.ok(html.includes(studio + file), file);
  }
  assert.ok(html.includes('/assets/study/audio.js'));
  checkFile('/assets/study/seotulgo.mp3');
});

test('study and gallery texture maps cover all 19 prints and use local images', () => {
  const window = {};
  for (const file of ['textures.js', 'stones.js']) vm.runInNewContext(read(studio + file), { window });
  const textures = { ...window.TEXTURES, ...window.HALL_ASSETS };
  assert.equal(window.HALL_ASSETS.study, studio + 'arrival-mobile.jpg');
  assert.equal(window.HALL_ASSETS.sky, studio + 'sky.webp');
  for (const key of ['wall', 'earth', 'screen', 'brick', 'grain', 'jazz', 'foyer', 'atlas']) assert.ok(textures[key], key);
  for (const file of Object.values(textures)) {
    assert.match(file, /^\/assets\//);
    checkFile(file);
  }
  for (let n = 1; n <= 19; n++) {
    const base = '/assets/homepage/gallery/' + String(n).padStart(2, '0');
    assert.equal(textures['p' + n], base + '-grid.jpg');
    checkFile(base + '-large.jpg');
  }
});

test('library cover and CV pages link to the published edition', () => {
  const pdf = '/Haejun_Jung_CV_261203.pdf';
  const pages = read(studio + 'pages.js');
  assert.ok(pages.includes('href="' + pdf + '"'));
  assert.ok(pages.includes('Ph.D. in Business and Technology Management'));
  assert.ok(pages.includes('PEER-REVIEWED PUBLICATIONS'));
  checkFile(pdf);
  assert.ok(read(studio + 'collection.js').includes('/assets/homepage/book_updated.png'));
  for (let n = 1; n <= 3; n++) checkFile('/assets/homepage/cv-261203/page-' + n + '.png');
});

test('café artwork is deferred and the invitation remains in the menu', () => {
  const window = {};
  vm.runInNewContext(read(studio + 'cafe-assets.js'), { window });
  for (const file of Object.values(window.CAFE_ASSETS)) checkFile(file);
  assert.doesNotMatch(html, /src="[^"]*cafe-(?:assets|table|serving|scene|weather|window|shell|lounge)\.js"/);
  assert.equal(window.CAFE_ASSETS.seoul, studio + 'seoul.webp');
  assert.equal(window.CAFE_ASSETS.clouds, studio + 'sky.webp');
  assert.equal(window.CAFE_ASSETS.office, studio + 'arrival-mobile.jpg');
  for (const script of ['cafe-menu', 'cafe']) assert.ok(html.includes(studio + script + '.js'));
  for (const script of ['assets', 'table', 'serving', 'scene', 'lounge', 'shell', 'weather', 'window']) {
    checkFile(studio + 'cafe-' + script + '.js');
    assert.ok(read(studio + 'cafe.js').includes("'cafe-" + script + "'"));
  }
  const pages = read(studio + 'pages.js');
  assert.match(pages, /<address>Haejun Jung<\/address>\s*<button [^>]*data-view="coffee">Coffee sometime\?<\/button>/);
  assert.match(pages, /href="mailto:hgu\.haejun@gmail\.com\?/);
  assert.match(pages, /href="https:\/\/www\.linkedin\.com\/in\//);
  assert.ok(pages.includes('mountCafe(dialog,coffee)'));
});
