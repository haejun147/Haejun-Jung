import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('../public/homepage.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const animation = script.slice(script.indexOf("'use strict';"), script.indexOf('const galleryPhotos='));
const routeTiming = script.slice(script.indexOf(' const wasOffHome=offHome;'), script.indexOf(' document.body.dataset.page=section;'));

function harness({ width = 390, reduced = false } = {}) {
  const events = {};
  let queued = 0;
  const context2d = new Proxy({}, { get: () => () => {} });
  const canvas = { getContext: () => context2d, addEventListener() {} };
  const buttonEvents = {};
  const button = { addEventListener: (name, fn) => { buttonEvents[name] = fn; } };
  const document = { hidden: false, getElementById: id => id === 'intro-replay' ? button : canvas, addEventListener: (name, fn) => { events[name] = fn; } };
  const sandbox = { document, matchMedia: () => ({ matches: reduced, addEventListener() {} }), innerWidth: width, innerHeight: 844, devicePixelRatio: 3, requestAnimationFrame: () => ++queued, cancelAnimationFrame() {} };
  vm.createContext(sandbox);
  vm.runInContext(`${animation}\nresize();updateIntroControl();globalThis.controls={draw,state:()=>({elapsed,last,frame,playingIntro,buttonHidden:introReplay.hidden,buttonDisabled:introReplay.disabled}),route(section){${routeTiming}},hidden(value){document.hidden=value;document.dispatchVisibility();}};`, sandbox);
  document.dispatchVisibility = () => events.visibilitychange();
  sandbox.controls.play = () => buttonEvents.click();
  return sandbox.controls;
}

test('inline homepage script parses', () => { new vm.Script(script); });
test('mobile delayed first frame starts at zero, not at time since script loading', () => {
  const view = harness();
  view.draw(15000);
  assert.equal(view.state().elapsed, 0);
  view.draw(15016);
  assert.equal(view.state().elapsed, 0.016);
  view.draw(25016);
  assert.equal(view.state().elapsed, 0.066);
});
test('background suspension does not consume the formation animation', () => {
  const view = harness();
  view.draw(1000); view.draw(1020);
  view.hidden(true); view.hidden(false);
  view.draw(61020);
  assert.equal(view.state().elapsed, 0.02);
  view.draw(61040);
  assert.equal(view.state().elapsed, 0.04);
});
test('leaving and returning home preserves the displayed animation time', () => {
  const view = harness();
  view.draw(1000); view.draw(1020);
  view.route('about'); view.route('home'); view.draw(61020);
  assert.equal(view.state().elapsed, 0.02);
});
test('desktop normal frames complete the intro over visible time', () => {
  const view = harness({ width: 1440 });
  for (let i = 0; i <= 250; i++) view.draw(1000 + i * 16);
  assert.ok(Math.abs(view.state().elapsed - 4) < 0.000001);
});
test('reduced motion remains static without a continuous animation loop', () => {
  const view = harness({ reduced: true });
  view.draw(10000); view.draw(20000);
  assert.equal(view.state().elapsed, 0);
  assert.equal(view.state().frame, 0);
});

test('reduced-motion replay requires a click, runs once, then stops', () => {
  const view = harness({ reduced: true });
  view.draw(10000);
  assert.equal(view.state().buttonHidden, false);
  assert.equal(view.state().playingIntro, false);
  view.play();
  assert.equal(view.state().buttonDisabled, true);
  view.draw(50000);
  assert.equal(view.state().elapsed, 0);
  for (let i = 1; i <= 80; i++) view.draw(50000 + i * 50);
  assert.equal(view.state().playingIntro, false);
  assert.equal(view.state().frame, 0);
  assert.equal(view.state().buttonDisabled, false);
});
test('replay control stays hidden in normal mode and on non-home routes', () => {
  assert.equal(harness().state().buttonHidden, true);
  const view = harness({ reduced: true });
  view.play(); view.route('about');
  assert.equal(view.state().buttonHidden, true);
  assert.equal(view.state().playingIntro, false);
});
