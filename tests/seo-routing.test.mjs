import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const config = JSON.parse(readFileSync(new URL('vercel.json', root), 'utf8'));

test('retired blog, CV and duplicate HTML URLs redirect permanently to the studio', () => {
  assert.deepEqual(config.redirects, [
    { source: '/blog', destination: '/', statusCode: 301 },
    { source: '/blog/(.*)', destination: '/', statusCode: 301 },
    { source: '/cv', destination: '/', statusCode: 301 },
    { source: '/cv/', destination: '/', statusCode: 301 },
    { source: '/cv.html', destination: '/', statusCode: 301 },
    { source: '/cv/index.html', destination: '/', statusCode: 301 },
    { source: '/index.html', destination: '/', statusCode: 301 },
    { source: '/legacy.html', destination: '/', statusCode: 301 },
    { source: '/homepage.html', destination: '/', statusCode: 301 },
    { source: '/rss', destination: '/rss.xml', statusCode: 301 },
    { source: '/feed', destination: '/rss.xml', statusCode: 301 },
    { source: '/feed.xml', destination: '/rss.xml', statusCode: 301 },
  ]);
});

test('noindex applies only to CV files and previews, leaving the homepage indexable', () => {
  const sources = ['/CV_Haejun.pdf', '/Haejun_Jung_CV_:edition.pdf', '/assets/homepage/cv/:file*', '/assets/homepage/cv-:edition/:file*'];
  assert.deepEqual(config.headers, sources.map(source => ({
    source, headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
  })));
});

test('blog redirects include encoded posts and leave assets, APIs and unknown paths alone', () => {
  assert.deepEqual(config.rewrites ?? [], []);
  const blog = config.redirects.filter(rule => rule.source.startsWith('/blog'));
  const matches = path => blog.some(rule => new RegExp('^' + rule.source + '$').test(path));
  const post = '/blog/' + encodeURIComponent('내가-선택하지-않은-자리에서');
  for (const path of ['/blog', '/blog/', post, post + '/', '/blog/2026/old-post']) assert.ok(matches(path), path);
  for (const path of ['/', '/missing', '/blog-images/picture.png', '/api/blog', '/assets/homepage/gallery/01-grid.jpg', '/sitemap.xml', '/rss.xml', '/Haejun_Jung_CV_261203.pdf']) assert.equal(matches(path), false, path);
});

test('publication only lists the studio and keeps archived posts out of the RSS feed', () => {
  const fixture = mkdtempSync(join(tmpdir(), 'homepage-seo-'));
  try {
    mkdirSync(join(fixture, 'scripts'));
    mkdirSync(join(fixture, 'dist'));
    mkdirSync(join(fixture, 'content', 'blog'), { recursive: true });
    for (const name of ['publish-homepage.mjs', 'generate-feeds.mjs']) copyFileSync(new URL(`scripts/${name}`, root), join(fixture, 'scripts', name));
    const homepage = readFileSync(new URL('public/homepage.html', root), 'utf8');
    assert.match(homepage, /id="world"/);
    assert.doesNotMatch(homepage, /application\/rss\+xml/);
    const legacy = '<div id="root"></div>';
    writeFileSync(join(fixture, 'dist', 'homepage.html'), homepage);
    writeFileSync(join(fixture, 'dist', 'index.html'), legacy);
    writeFileSync(join(fixture, 'content', 'blog', 'old-post.md'), '---\ntitle: Old post\ndate: 2026-01-01\n---\nOld content');
    execFileSync(process.execPath, [join(fixture, 'scripts', 'publish-homepage.mjs')]);
    execFileSync(process.execPath, [join(fixture, 'scripts', 'generate-feeds.mjs')]);
    assert.equal(readFileSync(join(fixture, 'dist', 'index.html'), 'utf8'), homepage);
    assert.equal(existsSync(join(fixture, 'dist', 'legacy.html')), false);
    assert.ok(existsSync(join(fixture, 'dist', 'homepage.html')));
    const sitemap = readFileSync(join(fixture, 'dist', 'sitemap.xml'), 'utf8');
    assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]), ['https://www.haejunjung.com/']);
    const rss = readFileSync(join(fixture, 'dist', 'rss.xml'), 'utf8');
    assert.match(rss, /<link>https:\/\/www\.haejunjung\.com\/<\/link>/);
    assert.doesNotMatch(rss, /<item>|Old post|\/blog/);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});
