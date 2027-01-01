// Run at the checkout root. Use the game's interpolation and speed choices on level ground.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const { unpack } = await import(pathToFileURL('src/transport/horse/model.ts').href);
const { createMotion } = await import(pathToFileURL('src/transport/horse/motion.ts').href);
const bytes = readFileSync('src/art/horse/horse.bin');
const model = unpack(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
const names = ['fhoofL', 'hhoofL', 'fhoofR', 'hhoofR'];
const ids = names.map(name => model.bones.indexOf(name));
if (ids.includes(-1)) throw Error('Expected all four horse hoof joints');
const hz = 120, height = .03;
const round = x => Number(x.toFixed(3));
function median(values) {
  return values.length ? round(values.sort((a, b) => a - b)[values.length >> 1]) : null;
}

function replay(speed) {
  const pose = createMotion(model), sole = model.heads[0].clone();
  const feet = ids.map(id => ({
    id, last: sole.clone(), slips: [], lowest: Infinity, dx: 0, dz: 0, drift: 0,
  }));
  // Follow tests/horse.test.ts and retain each foot's result before pooling.
  for (let i = 0; i < 4 * hz; i++) {
    pose.update(1 / hz, true, speed, 0);
    for (const f of feet) {
      sole.set(0, .02 - model.heads[f.id].y, 0).applyQuaternion(pose.turn[f.id]).add(pose.at[f.id]);
      if (i >= hz) f.lowest = Math.min(f.lowest, sole.y);
      if (i > hz && sole.y < height && f.last.y < height) {
        const dz = sole.z - f.last.z - speed / hz;
        f.slips.push(Math.abs(dz) * hz);
        f.dx += sole.x - f.last.x;
        f.dz += dz;
        f.drift = Math.max(f.drift, Math.hypot(f.dx, f.dz));
      } else {
        f.dx = f.dz = 0;
      }
      f.last.copy(sole);
    }
  }
  return {
    gait: pose.clip, speed_mps: speed,
    median_abs_slip_mps: median(feet.flatMap(f => f.slips)),
    by_hoof: Object.fromEntries(feet.map(f => [model.bones[f.id], {
      pairs: f.slips.length, median_abs_slip_mps: median(f.slips),
      max_drift_m: f.slips.length ? round(f.drift) : null, lowest_m: round(f.lowest),
    }])),
  };
}

console.log(JSON.stringify([1.3, 2.4, 3.6, 6.2, 11].map(replay), null, 2));
