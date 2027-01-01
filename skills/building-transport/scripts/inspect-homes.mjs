// Run from a trusted game checkout. No generators are run and no files are written.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const local = path => pathToFileURL(resolve(path));
const text = path => readFileSync(path, 'utf8');
const json = path => JSON.parse(text(path));
const { parse } = createRequire(local('package.json'))('smol-toml');
const { compileHomes, rustHomes } = await import(local('tools/transport/homes.mjs'));
const { travelMargin } = await import(local('src/transport/footprint.ts'));
const args = process.argv.slice(2);
if (args.length && args.length !== 2) throw Error('Pass both vehicle TOML and placements JSON for a flat study, or neither for the game.');
const draft = args.length === 2;
const config = parse(text(args[0] ?? 'data/transport/vehicles.toml'));
const { placements } = json(args[1] ?? 'data/placements.json');
const ground = draft ? () => 0 : (await import(local('tools/water/survey.mjs'))).ground;
const homes = compileHomes(config, placements, ground);
function issue(message) {
  process.exitCode = 1;
  console.error(message);
}
const files = new Map();
console.log('home | kind | x,y,z | simulation yaw (rad) | area margin (m) | hold (s)');
for (const h of homes) {
  const margin = travelMargin(h, h.x, h.z);
  console.log([h.id, h.kind, [h.x,h.y,h.z].map(v => v.toFixed(2)).join(','), h.yaw.toFixed(3), margin.toFixed(2), h.returnMs / 1000].join(' | '));
  if (margin < 0) issue(h.id + ' has insufficient area margin for a full turn in place. Review its footprint.');
  const place = h.id.split('.')[0];
  const path = ['ash','airfield'].includes(place) ? 'data/transport/homes.json' : 'data/' + place + '/vehicles.json';
  if (!files.has(path)) files.set(path, []);
  files.get(path).push(h);
}
if (!draft) {
  for (const [path, rows] of files) {
    // JSON normalizes minus zero and omits undefined values.
    if (!isDeepStrictEqual(json(path), JSON.parse(JSON.stringify(rows)))) issue('Stale client rows in ' + path);
  }
  if (text('server/generated/vehicles.rs').trim() !== rustHomes(homes).trim()) issue('Server home export differs from current source');
}
console.log(homes.length + ' homes from ' + new Set(homes.map(h => h.placement)).size + ' placements. ' +
  (draft ? 'Flat study only.' : 'Compared current client groups and server home export.'));
