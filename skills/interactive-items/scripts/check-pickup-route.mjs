// From a trusted game root. Read-only horizontal screen, modeled on tests/slate-quests.test.ts.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [id, ...args] = process.argv.slice(2);
if (!id || args.some(a => !/^[1-9][0-9]*$/.test(a))) {
  throw Error('Usage: check-pickup-route.mjs <village-id> [node-id ...]');
}
const load = path => import(pathToFileURL(resolve(path)));
const { builtOf, places, file, read, stamp } = await load('tools/village/sources.mjs');
const place = places.find(p => p.id === id);
if (!place) {
  const label = s => s.trim().toLowerCase().replace(/[-_]+/g, ' ');
  const matches = places.filter(p => label(p.name) === label(id) || label(p.id) === label(id));
  const hint = matches.map(p => p.name + ' uses ' + p.id + '.').join(' ');
  throw Error(['Unknown village ID.', hint, 'Check data/village/places.json.'].filter(Boolean).join(' '));
}
const { nodes, PICK_REACH, TALK_REACH } = await load('src/adventure/catalog.ts');
const { createSample, readTimeline, sample } = await load('src/city/people/timeline.ts');
const { canTalk } = await load('src/village/built.ts');
const { ACTS } = await load('src/village/day.ts');
const built = builtOf(id), crew = read(built + '.json'), folk = read(file(place, 'folk'));
if (!crew || !folk || crew.place !== id || crew.source !== stamp(folk)) {
  throw Error('Missing or stale compiled people for ' + id + '. Check the folk bake.');
}
const day = readTimeline(Uint8Array.from(readFileSync(built + '.bin')).buffer);
const walkers = crew.people.filter(row => !row.thing);
if (!day.day || day.count !== walkers.length + Number(!!crew.dog)) throw Error('Check the compiled day and roster.');
const authored = read(file(place, 'adventure'))?.nodes ?? [];
const wanted = new Set(args.length ? args.map(Number) : authored.map(n => n.id));
if (!wanted.size) throw Error('No pickup nodes in this place.');
const targets = Array.from(wanted, key => {
  const node = nodes.get(key), raw = authored.find(n => n.id === key);
  if (!raw) throw Error('No node ' + key + ' in ' + id + '. Use a node ID, not the item ID.');
  if (!node || node.item !== raw.item || node.x !== raw.x || node.z !== raw.z ||
      !Number.isFinite(node.x) || !Number.isFinite(node.z)) throw Error('Check the compiled catalog for node ' + key);
  return node;
});

const step = 125, reach = TALK_REACH + PICK_REACH, spot = createSample();
// Retain the closest sample per speaker. A wall can rule out the closest speaker alone.
const samples = targets.map(() => new Map());
function consider(row, { x, z }, ms) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) throw Error('Check position of speaker ' + row.id);
  for (let j = 0; j < targets.length; j++) {
    const node = targets[j], distance = Math.hypot(node.x - x, node.z - z);
    const last = samples[j].get(row.id);
    if (!last || distance < last.distance) {
      samples[j].set(row.id, { distance, ms, speaker: row.id, name: row.name });
    }
  }
}
for (const row of crew.people) if (row.thing) consider(row, row.home, null);
for (let i = 0; i < walkers.length; i++) {
  if (!canTalk(walkers[i])) continue;
  for (let ms = 0; ms < day.day; ms += step) {
    sample(day, i, ms, spot);
    if (ACTS[spot.act] !== 'inside') consider(walkers[i], spot, ms);
  }
}
function describe({ distance, ms, speaker, name }) {
  return { speaker, name, ms, metres: +distance.toFixed(3), atNode: distance < TALK_REACH };
}
console.log(JSON.stringify({
  village: id, draft: crew.draft, schedules: day.count, dayMs: day.day, stepMs: step,
  talkMetres: TALK_REACH, pickupMetres: PICK_REACH, talkPlusPickupMetres: reach,
  scope: 'Sampled XZ ranges in this roster only. Check floors, walls, availability and actual E in game.',
  results: samples.map((bySpeaker, i) => {
    const node = targets[i].id, [hit, ...rest] = [...bySpeaker.values()].sort((a, b) => a.distance - b.distance);
    if (!hit) return { node, speaker: null, possibleOverlap: null };
    return { node, ...describe(hit), possibleOverlap: hit.distance <= reach,
      otherCandidates: rest.filter(other => other.distance <= reach).map(describe) };
  }),
}, null, 2));
