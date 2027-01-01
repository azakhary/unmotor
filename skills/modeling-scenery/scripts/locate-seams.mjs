// Read-only. Run from the checkout after generating a mesh report.
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({ allowPositionals: true, options: {
  site: { type: 'string' }, limit: { type: 'string', default: '3' }, placements: { type: 'string', default: 'data/placements.json' },
}});
const [file, id] = positionals;
const limit = Number(values.limit);
if (!file || !id || positionals.length !== 2 || !Number.isSafeInteger(limit) || limit < 1)
  throw Error('Usage: node locate-seams.mjs REPORT.json EXACT_MESH_ID [--site PLACEMENT_ID] [--limit N] [--placements FILE]');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const report = read(file);
const mesh = report.models.find(row => row.id === id);
if (!mesh) throw Error('Mesh absent. First IDs: ' + report.models.slice(0, 8).map(row => row.id).join(', '));
const vector = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
const round = n => Number(n.toFixed(5));
let origin, yaw = 0, scale = 1, site;
if (mesh.origin !== undefined) {
  if (values.site || !vector(mesh.origin)) throw Error('City slabs require a valid report origin and no --site.');
  origin = mesh.origin;
} else {
  const [asset, suffix] = id.split(':');
  if (mesh.inspectOnly || asset.startsWith('skyline.') || (suffix && suffix !== 'simple'))
    throw Error('Unsupported transform. Inspect the rig, skyline or bay matrices in the renderer.');
  const sites = read(values.placements).placements.filter(row => row.asset === asset);
  if (!sites.length || (sites.length > 1 && !values.site))
    throw Error('Select one ordinary placement with --site. First matches: ' + sites.slice(0, 8).map(row => row.id).join(', '));
  const p = values.site ? sites.find(row => row.id === values.site) : sites[0];
  if (!p || p.path || p.span !== undefined || p.bay !== undefined ||
      ![p.x, p.z, p.yaw, p.scale].every(Number.isFinite) || !(p.scale > 0) ||
      (p.y !== undefined && !Number.isFinite(p.y)))
    throw Error('Expected a matching rigid placement without a path or stretched span.');
  origin = [p.x, p.y ?? null, p.z];
  site = p.id; yaw = p.yaw; scale = p.scale;
}
const c = Math.cos(yaw), s = Math.sin(yaw);
function rotate(v) {
  if (!vector(v)) throw Error('Bad centre or normal in report');
  const [u, h, w] = v;
  return [u * c + w * s, h, w * c - u * s];
}
const pairs = mesh.pairs.slice().sort((a, b) => b.rank - a.rank || b.area - a.area);
console.log(JSON.stringify({
  mesh: id, site, origin, yaw, scale, triangles: mesh.triangles, applied: mesh.applied,
  reportChanges: report.stats.changed, remaining: pairs.length, mixed: pairs.filter(p => p.materials[0] !== p.materials[1]).length,
  vertical: origin[1] === null ? 'Y is offset from base. Resolve terrain in the game.' : 'Y uses supplied origin.',
  findings: pairs.slice(0, limit).map(p => ({
    triangles: p.triangles, materials: p.materials, action: p.action, clearFront: p.clearFront,
    worldAreaM2: Number((p.area * scale ** 2).toFixed(8)), gapMm: round(p.gapMm * scale), local: p.center,
    xyz: rotate(p.center).map((n, i) => round(n * scale + (origin[i] ?? 0))),
    normal: rotate(p.normal).map(round),
  })),
}, null, 2));
