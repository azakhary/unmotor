import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
// What stands at a location today, before anybody plans anything.
//   node --experimental-strip-types $CITY/scripts/survey/survey.mjs briar
import { existsSync, readdirSync, readFileSync } from 'node:fs';
const { catalog } = await import(pathToFileURL(resolve('src/kit/catalog.ts')).href);
const { shapeFor } = await import(pathToFileURL(resolve('src/kit/skylineData.ts')).href);
const { towns } = await import(pathToFileURL(resolve('src/climate/locations.ts')).href);
import { height, world } from './ground.mjs';
import { around, cityOf, modelSizes, painting, placeNamed, places, root, ways } from './where.mjs';

const place = placeNamed(process.argv[2]), city = cityOf(place);
const inventory = process.argv[3] === '--inventory';
if (process.argv.length > (inventory ? 4 : 3)) throw Error('Expected survey.mjs <place> [--inventory]');
const rows = around(place, inventory), sizes = modelSizes(catalog, rows);
const family = place.id.split('-')[0];
const study = ({ slate: 'emerald', orra: 'lake', reed: 'reed', skeld: 'skeld' })[family] ?? place.id;
const line = (name, ...text) => console.log((name + ':').padEnd(12), ...text);
const tally = list => Object.entries(Object.groupBy(list, x => x)).map(([k, v]) => [k, v.length]).sort((a, b) => b[1] - a[1]);

if (inventory) {
  const assets = Object.fromEntries(tally(rows.map(p => p.asset)).map(([id, count]) => {
    const asset = sizes.get(id);
    return [id, {
      count, sizeWDH: asset ? [asset.width, asset.depth, asset.height] : null,
      simple: asset ? !!asset.simple : null, shape: shapeFor(id) ?? null,
    }];
  }));
  console.log(JSON.stringify({ place, city, terrainRevision: world.revision, assets, placements: rows }, null, 2));
} else report();

function report() {
  console.log(`# ${place.name}, ${place.kind}\n`);
  line('Centre', place.x, place.z, ' climate', towns.find(t => t.name === place.name)?.climate ?? 'of the ground there');
  if (place.folk) {
    const { id, x, z, bounds } = place.folk;
    line('Folk', id, 'centre', x, z, 'bounds', bounds.join(', '));
  }
  line('State', city ? `compiled city, placed ${!!city.placed}` : 'no city compiler record');
  if (city?.area) line('City bounds', place.bounds.join(', '));
  const near = places.filter(p => p.id !== place.id).map(p => ({ name: p.name, far: Math.round(Math.hypot(p.x - place.x, p.z - place.z)) })).sort((a, b) => a.far - b.far);
  line('Neighbours', near.slice(0, 3).map(p => `${p.name} ${p.far} m`).join(', '));
  line('Roads out', ways(place).map(w => `${w.kind}[${w.index}] towards ${w.yaw}°`).join(', ') || 'none identified');

  console.log('\n## Pictures');
  line('Painting', painting(place) ?? 'none');
  for (const name of new Set([place.id, study])) for (const folder of [`docs/concepts/${name}`, `docs/concepts/${name}/look`])
    if (existsSync(root + folder)) line('Studies', folder, readdirSync(root + folder).filter(f => /\.(jpe?g|png|webp)$/.test(f)).join(' '));
  const sets = readdirSync(root + 'tools/shots').filter(file => file.endsWith('.json') &&
    [place.id, study].some(name => file === name + '.json' || file.startsWith(name + '-'))).map(file => file.slice(0, -5));
  for (const name of [place.id, study])
    if (!sets.includes(name) && existsSync(root + 'tools/' + name + '/shots.json')) sets.push(name);
  line('View sets', sets.join(', ') || 'none found, see views.mjs');
  const brief = readFileSync(root + 'docs/README.md', 'utf8').split('\n').flatMap((text, i) => text.includes(place.name) ? [i + 1] : []);
  line('In brief', brief.length ? 'docs/README.md lines ' + brief.join(' ') : 'never named in docs/README.md');

  // Baked terrain only. Water beds and raised floors need separate sampling.
  console.log('\n## Ground, metres above the centre');
  const middle = height(place.x, place.z), step = place.reach / 4, ticks = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => i * step);
  console.log('level', middle.toFixed(1), ' north is up');
  console.log(' '.repeat(8) + ticks.map(a => String(a).padStart(7)).join(''));
  for (const b of ticks) console.log(String(b).padStart(8) + ticks.map(a => (height(place.x + a, place.z + b) - middle).toFixed(1).padStart(7)).join(''));

  console.log(`\n## ${rows.length} placements within ${place.reach} m${place.bounds ? ' or inside the site bounds' : ''}, excluding dirt roads`);
  line('Row IDs', tally(rows.map(r => r.id.split('.').slice(0, 2).join('.'))).slice(0, 14).map(([k, n]) => `${k} ${n}`).join(', '));
  // Lists that only mention a model come last. Colours of one model share the recipe of its base name.
  const lists = /glowTable|skylineData|prototype|families|villageCatalog|homes|layout/;
  const files = ['src/kit/', 'src/places/'].flatMap(dir => readdirSync(root + dir, { recursive: true }).filter(f => f.endsWith('.ts')).map(f => [dir + f, readFileSync(root + dir + f, 'utf8')]))
    .sort((a, b) => lists.test(a[0]) - lists.test(b[0]));
  const recipe = asset => files.find(([, text]) => text.includes(`'${asset}'`) || text.includes(JSON.stringify(asset))) ?? files.find(([, text]) => text.includes(asset.replace(/\.\w+$/, '.')));
  console.log('\n| Model | Count | Size w × d × h | Possible source |\n| --- | ---: | --- | --- |');
  const models = tally(rows.map(r => r.asset)).sort((a, b) => volume(b[0]) - volume(a[0]));
  for (const [asset, count] of models.filter(([id], i) => i < 40 || !sizes.has(id))) {
    const a = sizes.get(asset), file = a && recipe(asset);
    const dimensions = a ? `${a.width} × ${a.depth} × ${a.height}` : 'unknown';
    console.log(`| ${asset} | ${count} | ${dimensions} | ${file ? file[0] : ''} |`);
  }
}

function volume(asset) {
  const a = sizes.get(asset);
  return a ? a.width * a.depth * a.height : -1;
}
