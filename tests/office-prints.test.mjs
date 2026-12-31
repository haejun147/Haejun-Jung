import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function studio(Image) {
  const requests = [];
  const THREE = {
    WebGLRenderer: class {}, Scene: class {}, PerspectiveCamera: class {},
    TextureLoader: class {
      loadAsync(src) {
        requests.push(src);
        return new Promise(() => {});
      }
    }
  };
  const context = vm.createContext({ THREE, Image });
  context.window = context;
  for (const name of ['textures', 'room', 'stones']) {
    const file = new URL('../public/assets/studio/' + name + '.js', import.meta.url);
    vm.runInContext(readFileSync(file, 'utf8'), context);
  }
  return { context, requests, print: vm.runInContext('loadStudyPrint', context) };
}

test('office initialization waits only for room textures, never a gallery preview', () => {
  const { context, requests } = studio();
  context.createStudy({});
  assert.deepEqual(requests.sort(), ['brick', 'earth', 'foyer', 'grain', 'jazz', 'screen', 'wall']
    .map(key => context.TEXTURES[key]).sort());
  for (const n of [17, 18]) {
    assert.equal(context.TEXTURES['p' + n], undefined);
    assert.ok(context.HALL_ASSETS['p' + n]);
  }
});

test('office and gallery reuse decoded prints, and one failed print can retry independently', async () => {
  let attempts = 0;
  const { context, print } = studio(class {
    async decode() {
      if (this.src.endsWith('01-grid.jpg') && ++attempts === 1) throw new Error('offline');
    }
  });
  context.TEXTURES = null;
  const photo = print(3);
  assert.equal(print(3), photo);
  await assert.rejects(print(1), /offline/);
  assert.match((await print(1)).src, /01-grid.jpg$/);
  assert.equal(await print(3), await photo);
  assert.match((await print(17, context.HALL_ASSETS.p17)).src, /17-grid.jpg$/);
});
