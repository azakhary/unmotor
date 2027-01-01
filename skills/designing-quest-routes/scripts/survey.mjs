import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { resolve } from 'node:path';
// Read only. Run from the repository root. The output is suitable for a map's frozen baseline.
const { BUILT, builtOf, file, places, read, stamp } = await import(pathToFileURL(resolve('tools/village/sources.mjs')).href);

const ids = new Set(process.argv.slice(2));
if (!places) throw Error('Run from the Rivetland repository root.');
if (!ids.size || [...ids].some(id => !places.some(place => place.id === id))) {
  console.error('Supply one or more place IDs from', places.map(p => p.id).join(', '));
  process.exit(1);
}
const areas = places.filter(place => ids.has(place.id));
const local = id => areas.some(({ ids: [min, max] }) => min <= id && id <= max);
const here = row => local(row.id);
const catalog = read(BUILT + 'catalog.json');
if (!catalog) throw Error('No compiled village catalog. Inspect authored sources or compile before surveying.');
const warnings = [];
const people = places.flatMap(place => {
  const built = read(builtOf(place.id) + '.json');
  const folk = read(file(place, 'folk'));
  if (folk && built?.source !== stamp(folk)) warnings.push('Missing or stale folk bake for ' + place.id);
  if (built?.draft) warnings.push('Draft folk excluded for ' + place.id);
  if (!built || built.draft) return [];
  return built.people;
});
const contacts = q => [q.giver, q.end, ...q.objectives.filter(o => o.kind === 'talk').map(o => o.target)];
const quests = catalog.quests.filter(here);
const prerequisites = q => [q.requires, ...(q.after ?? [])].filter(Boolean);
const required = new Set(quests.flatMap(prerequisites));
const linked = catalog.quests.filter(q => !here(q) && (contacts(q).some(local) ||
  prerequisites(q).some(local) || required.has(q.id)));
// Match compiler transformations before comparing quest rows. These checks do
// not establish whether the compiled world, scripts or running server are fresh.
const sources = areas.map(area => read(file(area, 'adventure')));
const authored = sources.flatMap(area => area?.quests ?? []);
const courses = sources.flatMap(area => area?.courses ?? []);
function resolved(goal) {
  if (goal.kind === 'course') {
    const course = courses.find(c => c.name === goal.target) ?? catalog.courses.find(c => c.name === goal.target);
    if (course) return { ...goal, target: course.id, count: course.gates.length };
  }
  if (goal.approach === true) {
    const home = people.find(p => p.id === goal.target)?.home;
    if (home) return { ...goal, approach: { x: home.x, z: home.z } };
  }
  return goal;
}
const fields = ['name', 'giver', 'end', 'level', 'xp', 'pennies', 'offer', 'goal', 'waiting', 'thanks', 'log', 'side', 'rewards'];
for (const q of authored) {
  const built = quests.find(own => own.id === q.id);
  if (!built) {
    warnings.push('Authored quest absent from catalog ' + q.id);
    continue;
  }
  const changed = fields.filter(key => !isDeepStrictEqual(q[key], built[key]));
  if (!isDeepStrictEqual(q.objectives.map(resolved), built.objectives)) changed.push('objectives');
  if (!isDeepStrictEqual(prerequisites(q), prerequisites(built))) changed.push('prerequisites');
  if (changed.length) warnings.push('Authored quest differs from catalog ' + q.id + ': ' + changed.join(', '));
}
for (const q of quests) {
  if (!authored.some(own => own.id === q.id)) warnings.push('No authored quest for catalog ID ' + q.id);
}
const used = new Set(quests.flatMap(contacts));
const actors = people.filter(p => here(p) || used.has(p.id));
for (const id of used) if (!actors.some(a => a.id === id)) warnings.push('Missing compiled contact ' + id);
const objectives = {};
for (const q of quests) for (const o of q.objectives) {
  const row = objectives[o.kind] ??= { objectives: 0, units: 0 };
  row.objectives++;
  row.units += o.count;
}

function measure(camp) {
  const slots = camp.packs.reduce((sum, p) => sum + p.count, 0);
  const homes = camp.homes;
  if (!homes?.length) return { ...camp, slots, spacing: null };
  if (homes.length !== slots) warnings.push('Home count mismatch at camp ' + camp.id);
  const span = axis => {
    const coords = homes.map(h => h[axis]);
    return Math.max(...coords) - Math.min(...coords);
  };
  const gaps = homes.map(([x,z],i) => Math.min(...homes.map(([u,v],j) =>
    i === j ? Infinity : Math.hypot(x-u, z-v)))).sort((a,b) => a-b);
  const k = Math.floor(gaps.length / 2);
  const median = gaps.length % 2 ? gaps[k] : (gaps[k-1] + gaps[k]) / 2;
  return { ...camp, slots, spacing: { spanM: [span(0), span(1)],
    medianNearestHomeM: gaps.length > 1 ? +median.toFixed(2) : null } };
}
// The hunting report reads authored camps. Comparing it with an older catalog can
// make a newly moved hunt look clear while the game still spawns the old pack.
const compiledCamps = catalog.camps.filter(here);
const authoredCamps = sources.flatMap(area => area?.camps ?? []);
for (const camp of authoredCamps) {
  const built = compiledCamps.find(row => row.id === camp.id);
  if (!built) warnings.push('Authored camp absent from catalog ' + camp.id);
  else if (!isDeepStrictEqual(camp, built)) warnings.push('Authored camp differs from catalog ' + camp.id);
}
for (const camp of compiledCamps) {
  if (!authoredCamps.some(row => row.id === camp.id)) warnings.push('No authored camp for catalog ID ' + camp.id);
}
const camps = compiledCamps.map(measure);
const overlaps = [];
for (const a of camps) for (const b of catalog.camps) {
  if (a.id === b.id || (here(b) && a.id > b.id)) continue;
  const distance = Math.hypot(a.x-b.x, a.z-b.z);
  if (distance > a.radius + b.radius) continue;
  overlaps.push({ camps: [a.id, b.id], outsideSelection: !here(b), centersM: +distance.toFixed(2),
    sharedSpecies: a.packs.map(p => p.species).filter(id => b.packs.some(p => p.species === id)) });
}
const nodes = catalog.nodes.filter(here);
const shops = catalog.shops.filter(shop => actors.some(p => p.id === shop.npc));
const species = catalog.species.filter(s => camps.some(c => c.packs.some(p => p.species === s.id)) ||
  quests.some(q => q.objectives.some(o => o.kind === 'kill' && o.target === s.id)));
const summary = {
  quests: quests.length, localActors: actors.filter(here).length, uniqueQuestContacts: used.size,
  externalContactIds: [...used].filter(id => !local(id)), shops: shops.length,
  camps: camps.length, slots: camps.reduce((n,c) => n+c.slots, 0), nodes: nodes.length, objectives
};
console.log(JSON.stringify({
  source: 'Local compiled catalog. Ownership by place ID range. Overlaps use camp bounds. Positions are homes.',
  catalogStamp: stamp(catalog), areas, warnings, summary, overlaps, quests, linked, actors, camps, species,
  nodes, uses: catalog.uses.filter(here), shops
}, null, 2));
