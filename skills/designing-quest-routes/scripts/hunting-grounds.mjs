import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
// Read-only. Use authored camps so an uncompiled move is visible before delivery.
const { places, file, read } = await import(pathToFileURL(resolve('tools/village/sources.mjs')).href);
const { groundOf, RADIUS } = await import(pathToFileURL(resolve('tools/village/ground.mjs')).href);
const { clearings } = await import(pathToFileURL(resolve('tools/clearings.mjs')).href);

const ids = new Set(process.argv.slice(2));
if (!ids.size || [...ids].some(id => !places.some(p => p.id === id))) {
  throw Error('Supply place IDs from ' + places.map(p => p.id).join(', '));
}
// groundOf logs draft layouts and missing solids to stdout. Keep those diagnostics
// visible without mixing them into the redirected JSON report.
function inspectGround(place) {
  const log = console.log;
  const warnings = [];
  try {
    console.log = (...args) => {
      warnings.push(args.join(' '));
      console.error(...args);
    };
    return { ground: groundOf(place), warnings };
  } finally {
    console.log = log;
  }
}

const report = [];
for (const place of places.filter(p => ids.has(p.id))) {
  const camps = read(file(place, 'adventure'))?.camps ?? [];
  if (!camps.length) continue;
  // Outings often extend far beyond the settlement that owns them.
  const edge = (axis, sign) => sign * Math.max(...camps.map(c => sign * c[axis] + c.radius));
  const { ground, warnings } = inspectGround({ ...place, bounds: [edge('x', -1), edge('z', -1), edge('x', 1), edge('z', 1)] });
  for (const camp of camps) {
    const { placed, wild, hidden } = ground.treesIn(camp);
    const treeIds = new Set(['tree', ...placed.map(p => p.id)]);
    const homes = camp.homes ?? [[camp.x, camp.z]];
    const blocked = [], other = [];
    for (const [i, a] of homes.entries()) {
      const hit = ground.obstacle(...a, RADIUS);
      if (hit) blocked.push({ home: i + 1, hit });
      for (let j = i + 1; j < homes.length; j++) {
        const hit = ground.barrier(a, homes[j]);
        if (hit) (treeIds.has(hit) ? blocked : other).push({ from: i + 1, to: j + 1, hit });
      }
    }
    const conflicts = [...placed, ...wild, ...hidden].filter(t => clearings.some(c => c.contains(t.x, t.z)));
    const protectedHomes = clearings.some(c => c.id === camp.id);
    report.push({ id: camp.id, name: camp.name, warnings, protectedHomes, draft: ground.draft, placed: placed.length,
      wild: wild.length, hidden: hidden.length, paths: homes.length * (homes.length - 1) / 2,
      blocked, other, conflicts, sharedCircle: !camp.homes });
    if (conflicts.length || blocked.some(b => b.home || protectedHomes)) process.exitCode = 1;
  }
}
console.log(JSON.stringify(report, null, 2));
