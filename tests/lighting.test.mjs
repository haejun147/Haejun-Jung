import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {sunlight,bostonWindow} from '../public/assets/study/boston.js'
import * as T from '../public/assets/study/three.module.min.js'

test('Boston location follows seasonal daylight through standard and daylight time',()=>{
  const at=iso=>sunlight(Date.parse(iso))
  assert.equal(at('2026-12-15T17:00Z').day,1)
  assert.equal(at('2026-12-15T23:00Z').day,0)
  assert.equal(at('2026-06-15T23:00Z').day,1)
  assert.equal(at('2026-06-15T04:00Z').day,0)
  assert.ok(at('2026-12-15T21:10Z').gold>.8)
  assert.ok(at('2026-06-15T09:07Z').gold>.8)
})

test('weather visuals and offline fallback remain silent',async t=>{
  let now=Date.parse('2026-06-15T17:00Z'),condition='clear',refresh
  t.mock.method(Date,'now',()=>now)
  t.mock.method(globalThis,'setInterval',fn=>{refresh=fn})
  t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>({condition,observedAt:now})}))
  globalThis.document={hidden:false,addEventListener(){}}
  t.after(()=>{delete globalThis.document})
  const scene=new T.Scene(),ambient=new T.HemisphereLight()
  const tick=bostonWindow({T,scene,ambient,windowLight:new T.PointLight(),deskLight:new T.SpotLight(),ceiling:new T.SpotLight(),
    invalidate(){},asset:name=>{assert.ok(readFileSync(new URL('../public/assets/study/'+name,import.meta.url)).length)},box:()=>({})})
  await new Promise(resolve=>setImmediate(resolve))
  const streaks=scene.children[0],sun=ambient.intensity
  assert.equal(streaks.visible,false)
  for(condition of ['rain','snow','storm','cloudy','partly','fog']){
    now+=610000
    await refresh()
    tick(7)
    assert.equal(streaks.visible,['rain','snow','storm'].includes(condition))
    assert.ok(ambient.intensity<sun)
    assert.ok(streaks.geometry.attributes.position.array.every(Number.isFinite))
  }
  globalThis.fetch.mock.mockImplementation(async()=>{throw Error('offline')})
  now+=3*3600000
  await refresh()
  assert.equal(streaks.visible,false)
  assert.equal(ambient.intensity,sun)
  assert.doesNotMatch(readFileSync(new URL('../public/assets/study/audio.js',import.meta.url),'utf8'),/\brain\b/i)
})
