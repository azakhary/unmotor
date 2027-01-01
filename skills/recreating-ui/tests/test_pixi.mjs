// Run after copying this and pixi.mjs into the same scratch folder in a Pixi v8 app.
import assert from 'node:assert/strict';
import { Texture, TextureSource } from 'pixi.js';
import { loadUiAtlas, makeUiSprite } from './pixi.mjs';

const texture = new Texture({ source: new TextureSource({ width: 37, height: 66, resolution: 1 }) });
const panel = { size: [37, 66], kind: 'panel', pixelsPerUnit: 2, insets: [18, 12, 18, 12] };
const node = makeUiSprite(texture, panel, { width: 123, height: 52 });
assert.deepEqual([node.getBounds().width, node.getBounds().height], [123, 52]);
assert.equal(node.leftWidth * node.scale.x, 9);
node.setSize(400, 104);
assert.equal(node.getBounds().width, 200);
assert.equal(node.leftWidth * node.scale.x, 9);
assert.throws(() => makeUiSprite(texture, panel, { width: 17 }), /fixed borders/);
assert.throws(() => makeUiSprite(texture, { ...panel, kind: 'band' }, { height: 44 }), /native height/);
const icon = makeUiSprite(texture, { size: [37, 66], kind: 'fixed', pixelsPerUnit: 2 });
assert.equal(icon.getBounds().height, 33);
node.destroy();
icon.destroy();
texture.destroy(true);
// Simulate an existing cache with a missing alias. Keep Pixi's real page parser.
const root = 'https://fixture.invalid/ui/';
const requests = [];
const index = { pages: ['p.json'], assets: { food: { page: 0, size: [4, 6] } } };
const page = {
  frames: { food: { frame: { x: 2, y: 2, w: 4, h: 6 }, trimmed: false } },
  meta: { image: 'p.png', size: { w: 8, h: 10 }, scale: '1' },
};
const originalFetch = globalThis.fetch, originalImage = globalThis.Image;
try {
  globalThis.fetch = async url => {
    requests.push(String(url));
    return { ok: true, json: () => url.pathname.endsWith('kit.json') ? index : page };
  };
  globalThis.Image = class {
    naturalWidth = 8;
    naturalHeight = 10;
    async decode() { requests.push(this.src); }
  };
  const atlas = await loadUiAtlas(root + 'kit.json?v=2&other=skip');
  assert.deepEqual(requests, ['kit.json?v=2&other=skip', 'p.json?v=2', 'p.png?v=2'].map(s => root + s));
  assert.equal(atlas.textures.get('food').height, 6);
  atlas.destroy();
  page.meta.size.w = 16;
  await assert.rejects(loadUiAtlas(root + 'kit.json'), /dimensions disagree/);
  page.meta.size.w = 8;
  page.frames.food.frame.w = 3;
  await assert.rejects(loadUiAtlas(root + 'kit.json'), /frame food.*disagrees/);
  page.frames = {};
  await assert.rejects(loadUiAtlas(root + 'kit.json'), /Missing atlas frame food/);
} finally {
  globalThis.fetch = originalFetch;
  if (originalImage === undefined) delete globalThis.Image;
  else globalThis.Image = originalImage;
}
console.log('Pixi geometry and atlas revision checks passed');
