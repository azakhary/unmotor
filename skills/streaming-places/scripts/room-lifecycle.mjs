// Run at the root of a trusted Rivetland checkout. Exercise the real at()/nearby() with synthetic visits.
// No renderer, game, browser, network, clock delay or file writes. Replace build to adapt this to a specific room.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setImmediate as settle } from 'node:timers/promises';
const { at } = await import(pathToFileURL(resolve('src/places/at.ts')).href);
const { Object3D, PerspectiveCamera } = await import(pathToFileURL(resolve('node_modules/three/build/three.module.js')).href);
const camera = new PerspectiveCamera();
const row = { id: 'example.house.1', asset: 'example.house', x: 40, y: 3, z: 100, yaw: Math.PI / 2, scale: 2 };
const life = new AbortController(), visits = [], sources = [];
const world = {
  placements: [row], scene: new Object3D(), waters: new Object3D(), signal: life.signal,
  offer: source => sources.push(source),
  async warm(live, scene, waters) {
    assert.ok(!scene.visible && !waters.visible, 'holders must stay hidden until warm');
    assert.equal(sources[0](), undefined, 'no interaction before adoption');
    // Stand in for the two spare target formats. Actual shader coverage needs a real draw in game.
    for (let i = 0; i < 2; i++) {
      live.rehearse(true);
      assert.ok(scene.children.every(o => o.visible && !o.frustumCulled));
      live.rehearse(false);
      assert.ok(scene.children.every(o => !o.visible && o.frustumCulled));
    }
    if (live.fail) throw Error('simulated warm failure');
  },
};
async function build(spot) {
  const visit = { signal: spot.signal, disposed: 0, ticks: 0 };
  visits.push(visit);
  assert.deepEqual(spot.toWorld(1, .5, 2), { x: 44, y: 4, z: 98 });
  const visible = new Object3D(), rare = new Object3D();
  rare.visible = visible.visible = false;
  spot.scene.add(visible, rare);
  spot.offer(() => visible.visible ? visit : undefined);
  // The first request completes after a newer visit, despite cancellation.
  if (visits.length === 1) await new Promise(resolve => { visit.finish = resolve; });
  return {
    fail: visits.indexOf(visit) === 2,
    rehearse(on) { for (const mesh of [visible, rare]) { mesh.visible = on; mesh.frustumCulled = !on; } },
    update() { visit.ticks++; visible.visible = true; },
    dispose() { visit.disposed++; },
  };
}
const room = at(world, row.id, { ask: 60, drop: 90 }, build);
const approach = distance => {
  camera.position.set(row.x + distance, 3, row.z);
  room.update(camera, 1 / 60);
};
const arrive = () => room.prepare({ x: row.x, z: row.z });
const checkEmpty = () => {
  assert.equal(world.scene.children.length + world.waters.children.length, 0);
  assert.equal(sources[0](), undefined);
};
approach(60);
assert.equal(visits.length, 0);
approach(59);
approach(90);
assert.equal(visits[0].signal.aborted, false);
approach(91);
assert.equal(visits[0].signal.aborted, true);
await arrive();
visits[0].finish();
await settle();
assert.equal(visits[0].disposed, 1);
assert.equal(visits[1].disposed, 0);
assert.equal(world.scene.children.length, 1);
assert.equal(sources[0](), undefined);
approach(70);
assert.equal(sources[0](), visits[1]);
assert.equal(visits.length, 2);
approach(91);
assert.equal(visits[1].signal.aborted, true);
checkEmpty();
// A failed warm is warned about by nearby(). Only consume the deliberately injected warning.
const original = console.warn;
let warned = false;
try {
  console.warn = (...args) => {
    if (args[1]?.message === 'simulated warm failure') warned = true;
    else original(...args);
  };
  await arrive();
} finally { console.warn = original; }
assert.ok(warned);
assert.equal(visits[2].signal.aborted, true);
checkEmpty();
approach(59);
assert.equal(visits.length, 3, 'normal follow respects retry delay');
await arrive();
approach(1);
assert.equal(sources[0](), visits[3]);
life.abort();
room.dispose();
checkEmpty();
assert.deepEqual(visits.map(v => [v.disposed, v.signal.aborted]), Array.from({ length: 4 }, () => [1, true]));
console.log('PASS: thresholds, local transform, late arrival, hidden rehearsal, offer lifetime, failed warm, retry and teardown.');
