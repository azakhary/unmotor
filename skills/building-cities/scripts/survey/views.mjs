import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
// Print a draft camera set to stdout. Review it separately.
//   node --experimental-strip-types "$CITY/scripts/survey/views.mjs" briar > "$REVIEW/cameras.json"
//   npm run shots -- "$REVIEW/cameras.json" --out "$REVIEW/before"
const { catalog } = await import(pathToFileURL(resolve('src/kit/catalog.ts')).href);
import { around, bearing, inside, modelSizes, placeNamed, ways } from './where.mjs';

const place = placeNamed(process.argv[2]), village = place.kind === 'village';
const at = [Math.round(place.x), Math.round(place.z)], span = village ? 140 : 700;
const approaches = ways(place), yaw = ((approaches[0]?.yaw ?? 0) + 180) % 360;
const views = [
  { name: 'overhead', preset: 'overhead', at, span },
  { name: 'above', at, aim: 0, orbit: village ? { distance: 85, height: 75, yaw } : { distance: 420, height: 340, yaw } },
  ...['north', 'east', 'south', 'west'].map((side, i) => ({ name: 'centre-' + side, preset: 'street', at, yaw: i * 90 })),
  { name: 'centre-night', preset: 'street', at, yaw: 0, hour: 22 },
];
// The compact camera may miss a mine, field or road outside the settlement core.
if (place.bounds) {
  const [x0, z0, x1, z1] = place.bounds;
  const wide = Math.ceil(1.1 * Math.max(x1 - x0, z1 - z0));
  if (wide > span) views.push({ name: 'site-wide', preset: 'overhead', at: [(x0 + x1) / 2, (z0 + z1) / 2], span: wide });
}
// Somebody on foot, a little before the first house on every way in.
const seen = new Set();
for (const way of approaches) {
  if (way.kind === 'street') {
    // Freeze both ends in metres so a later edit to the road cannot move the camera.
    const eye = p => [p.x, p.y + 1.65, p.z];
    views.push({ name: `approach-${way.index}`, absolute: true, eye: eye(way.stand), look: eye(way.mouth) });
    continue;
  }
  const side = Math.round(way.yaw / 30) % 12;
  if (seen.has(side)) continue;
  seen.add(side);
  const far = p => Math.hypot(p.x - place.x, p.z - place.z), stand = way.line.find(p => far(p) > (village ? 75 : 320));
  views.push({ name: `approach-${way.yaw}`, preset: 'street', at: [Math.round(stand.x), Math.round(stand.z)], yaw: bearing(stand, place), height: 2.2 });
}
// Prefer the site's own placements. A larger neighbour can share the same city patch.
const rows = around(place), size = modelSizes(catalog, rows);
const prefix = place.folk?.rows ?? (place.folk?.id ?? place.id) + '.';
const own = r => Number(r.id.startsWith(prefix));
const bulk = r => size.get(r.asset).height * size.get(r.asset).width * r.scale ** 2;
const big = rows.filter(r => !place.bounds || own(r) || inside(place, r))
  .filter(r => size.has(r.asset) && !/^(tree|field|farmland)\./.test(r.asset))
  .sort((a, b) => own(b) - own(a) || bulk(b) - bulk(a));
const framed = new Set();
for (const row of big) {
  if (framed.has(row.asset)) continue;
  framed.add(row.asset);
  const { height, width, depth } = size.get(row.asset), far = (depth / 2 + Math.max(height, width) * 1.1) * row.scale, turn = row.yaw + .35;
  const stand = { x: Math.round(row.x + far * Math.sin(turn)), z: Math.round(row.z + far * Math.cos(turn)) };
  const base = row.y ?? 0;
  views.push({ name: 'model-' + row.asset.replaceAll('.', '-'), absolute: row.y !== undefined,
    eye: [stand.x, base + 1.8, stand.z], look: [row.x, base + height * row.scale * .4, row.z] });
  if (framed.size === 3) break;
}
console.log(JSON.stringify({ hour: 16, weather: 'clear', views }, null, 2));
