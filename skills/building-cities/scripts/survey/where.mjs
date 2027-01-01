import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
// What every script here needs to know about a location.
import { existsSync, readFileSync } from 'node:fs';
const { trace } = await import(pathToFileURL(resolve('tools/routes.mjs')).href);

export const root = resolve('.') + '/';
export const json = file => JSON.parse(readFileSync(root + file, 'utf8'));
const layout = json('data/layout.json'), unit = layout.metersPerUnit;
const folk = json('data/village/places.json');
const cities = json('data/cities.json');
export const cityOf = place => cities.find(c => c.id === place.id);

export const slug = name => name.toLowerCase().replace(/ city$/, '').replace(/\W+/g, '-');
// A town marker and its local folk record may have different IDs and centres.
// Keep the marker for the street camera, and keep both coordinates in the report.
const mapped = layout.places.map(p => ({
  ...p, id: slug(p.name), x: p.x * unit, z: p.z * unit,
  folk: folk.find(f => f.name === p.name || f.id === slug(p.name)),
}));
/** Towns on the map, then camps and lone landmarks that only the people of the road know. */
export const places = [...mapped, ...folk.filter(p => !mapped.some(m => m.folk === p)).map(p => ({ ...p, folk: p }))];

/** 'Reed End', 'reed-end' or 'goon'. */
export function placeNamed(name) {
  const id = slug(name ?? '');
  const place = places.find(p => p.id === id) ?? places.find(p => p.folk?.id === id || slug(p.name) === id);
  if (!place) throw Error(`No location "${name ?? ''}". There are ${places.map(p => p.id).join(', ')}.`);
  // City area is x,z,width,depth. Folk bounds are x0,z0,x1,z1.
  const area = cityOf(place)?.area;
  const bounds = area ? [area[0], area[1], area[0] + area[2], area[1] + area[3]] : place.folk?.bounds;
  return { ...place, bounds, reach: place.kind === 'village' ? 200 : 450 };
}

export function inside({ bounds }, p) {
  if (!bounds) return false;
  const [x0, z0, x1, z1] = bounds;
  return p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1;
}

/** Nearby origins plus any inside the wider authored bounds. Includes neighbours. */
export function around(place, includeRoads = false) {
  return json('data/placements.json').placements.filter(p =>
    p.asset && (includeRoads || p.asset !== 'road.dirt') &&
    (Math.hypot(p.x - place.x, p.z - place.z) < place.reach || inside(place, p)));
}

// Imported GLBs join the catalogue only after their bytes are loaded in the game.
export function modelSizes(catalog, rows) {
  const sizes = new Map(catalog.map(a => [a.id, a]));
  const missing = new Set(rows.map(r => r.asset).filter(id => !sizes.has(id)));
  if (missing.size) console.warn('No catalogue dimensions for ' + [...missing].join(', ') + '. Measure and frame these models manually.');
  return sizes;
}

/** Compass degrees from a to b: 0 north, 90 east. */
export const bearing = (a, b) => Math.round((Math.atan2(b.x - a.x, a.z - b.z) * 180 / Math.PI + 360) % 360) % 360;

// A country route can end at the city border, well outside the marker radius.
// Use the road's actual profile inside the patch. Some gate roads end within it.
function cityWays(place) {
  const { domain, streets, ramparts = [] } = json(`data/${place.id}/plan.json`);
  const gates = ramparts.flatMap(r => r.gates);
  const edge = ([x,,z]) => Math.min(Math.abs(x - domain.x), Math.abs(z - domain.z),
    Math.abs(x - domain.x - domain.width), Math.abs(z - domain.z - domain.depth)) <= 1;
  const gate = ([x,,z]) => gates.some(g => Math.hypot(x - g.x, z - g.z) <= 2);
  return streets.flatMap(({ kind, id, points }) => {
    if (kind !== 'road' || points.length < 2) return [];
    const first = points[0], last = points.at(-1);
    const outward = gate(first) || edge(last);
    if (!outward && !gate(last) && !edge(first)) return [];
    const line = (outward ? points : points.toReversed()).map(([x, y, z]) => ({ x, y, z }));
    const mouth = line[0];
    const stand = line.find(p => Math.hypot(p.x - mouth.x, p.z - mouth.z) >= 20) ?? line.at(-1);
    return [{ kind: 'street', index: id, mouth, stand, yaw: bearing(mouth, stand) }];
  });
}

/** Outward headings at compiled road mouths or along the regional layout. */
export function ways(place) {
  if (cityOf(place)?.placed) return cityWays(place);
  return Object.entries(routes).flatMap(([kind, paths]) => paths.flatMap((path, index) => {
    const points = [];
    trace(path, (a, b) => points.push(...points.length ? [] : [{ x: a.x, z: a.y }], { x: b.x, z: b.y }));
    const away = p => Math.hypot(p.x - place.x, p.z - place.z), nearest = points.reduce((a, b) => away(a) < away(b) ? a : b), at = points.indexOf(nearest);
    if (away(nearest) > place.reach) return [];
    return [points.slice(0, at + 1).reverse(), points.slice(at)].filter(line => away(line.at(-1)) > place.reach)
      .map(line => ({ kind, index, line, yaw: bearing(place, line.find(p => away(p) > 100)) }));
  }));
}

const routes = { roads: layout.roads, lanes: layout.lanes };
const coast = 'tools/reed/route.mjs';
if (existsSync(root + coast)) {
  const { lanes } = await import(pathToFileURL(resolve(coast)).href);
  routes.coastal = lanes(unit);
}

// The regional kit each village was blocked out with.
const kits = { briar: 'west', mossbank: 'west', skeld: 'north', slate: 'north', eastwatch: 'north', 'reed-end': 'south', 'last-well': 'south', kiln: 'south' };

/** A possible regional reference. Check approval separately. */
export function painting(place) {
  const file = `docs/concepts/regions/${kits[place.id] ?? place.id}.jpeg`;
  return existsSync(root + file) ? file : undefined;
}
