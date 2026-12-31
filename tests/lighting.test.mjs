import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {sunlight,bostonWindow} from '../public/assets/study/boston.js'
import * as T from '../public/assets/study/three.module.min.js'

function officeSky(t,protocol='file:'){
  let now=Date.parse('2026-12-31T13:00:00-05:00')
  const loads=[],window={}
  const fetch=t.mock.fn(async()=>({ok:true,json:async()=>({condition:'cloudy',observedAt:now})}))
  class TextureLoader {
    async loadAsync(path){loads.push(path);return new T.Texture()}
  }
  vm.runInNewContext(readFileSync(new URL('../public/assets/studio/boston-light.js',import.meta.url),'utf8'),{
    window,THREE:{...T,TextureLoader},location:{protocol},Date:{now:()=>now},fetch,AbortSignal
  })
  const {material,connect}=window.bostonLight
  const light=new T.PointLight(),refresh=connect(new T.HemisphereLight(),new T.DirectionalLight(),light)
  const tick=async iso=>{
    if(iso)now=Date.parse(iso)
    refresh(()=>{})
    await new Promise(resolve=>setImmediate(resolve))
  }
  return {tick,light,loads,fetch,u:material.uniforms}
}

test('the 3D office tracks Boston daylight without waiting for the network',async t=>{
  const {tick,light,loads,fetch,u}=officeSky(t)
  await tick()
  const noon=light.intensity
  assert.equal(u.daylight.value,1)
  assert.equal(u.hasDay.value,true)
  assert.deepEqual(loads,['/assets/study/day.webp'])
  await tick('2026-12-31T16:20:00-05:00')
  assert.ok(u.gold.value>.8)
  assert.equal(u.hasNight.value,true)
  await tick('2026-12-31T19:00:00-05:00')
  assert.equal(u.daylight.value,0)
  assert.ok(light.intensity<noon)
  await tick('2027-06-21T19:00:00-04:00')
  assert.equal(u.daylight.value,1)
  assert.deepEqual(loads,['/assets/study/day.webp','/assets/study/night.webp'])
  assert.equal(fetch.mock.callCount(),0)
})

test('the office retains solar time when Boston observations expire',async t=>{
  const {tick,fetch,u}=officeSky(t,'https:')
  await tick()
  assert.ok(u.cloud.value>0)
  await tick('2026-12-31T13:08:00-05:00')
  assert.equal(fetch.mock.callCount(),1)
  fetch.mock.mockImplementation(async()=>{throw Error('offline')})
  await tick('2026-12-31T15:10:00-05:00')
  assert.equal(fetch.mock.callCount(),2)
  assert.equal(u.cloud.value,0)
  assert.equal(u.daylight.value,1)
})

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
