import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const asset = path => new URL('../public/' + path, import.meta.url);
const read = path => readFileSync(asset(path),'utf8');
const html = read('homepage.html');
test('study is the canonical homepage with CV available only on demand', () => {
  assert.ok(html.includes('rel="canonical" href="https://www.haejunjung.com/"'));
  assert.ok(html.includes('id="world"'));
  assert.doesNotMatch(html,/href="\/cv|noindex|design-preview/);
  for(const view of ['home','about','cv','library','gallery']) assert.ok(html.includes('data-view="'+view+'"'));
  new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
});
test('study dependencies and fallback exist at production paths', () => {
  const room = read('assets/study/room.js');
  const content = read('assets/study/content.js');
  assert.doesNotMatch(room+content,/design-preview/);
  assert.match(room,/new URL\(file, import.meta.url\)/);
  for(const [,path] of html.matchAll(/\/assets\/study\/([\w.-]+)/g)) assert.ok(existsSync(asset('assets/study/'+path)),path);
  for(const [,file] of room.matchAll(/(?:asset\('|from '\.\/)([\w.-]+)/g)) assert.ok(existsSync(asset('assets/study/'+file)),file);
  for(const [,file] of content.matchAll(/href="\/(\w+\.pdf)"/g)) assert.ok(existsSync(asset(file)),file);
  for(let n=1;n<=19;n++) for(const size of ['large','grid']) assert.ok(existsSync(asset('assets/homepage/gallery/'+String(n).padStart(2,'0')+'-'+size+'.jpg')));
  for(let n=1;n<=3;n++) assert.ok(existsSync(asset('assets/homepage/cv-261203/page-'+n+'.png')));
});
