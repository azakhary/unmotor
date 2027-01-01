// From a trusted Rivetland checkout. Uses its own graph parser, never imports the game.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [target, ...from] = process.argv.slice(2);
const roots = from.length ? from : ['src/main.ts', 'src/game/WorldView.ts', 'src/kit/index.ts', 'src/lobby/overlook/index.ts'];
const parser = resolve('tools/places/graph.ts');
if (!existsSync(parser) || !target || ![target, ...roots].every(file => /^(src|data|vfx)\//.test(file) && !file.split('/').includes('..') && existsSync(file)))
  throw Error('Run at the checkout root: node --experimental-strip-types trace-place.mjs src/places/goon/models.ts [entry ...]. Use existing src/, data/ or vfx/ files.');
const { graph } = await import(pathToFileURL(parser).href);
const all = graph(roots);
// An eager path must win even if a shorter lazy path exists. Worker and file edges are distinct from static JS imports.
function find(start, kinds) {
  const via = new Map([[start, null]]);
  for (const file of via.keys()) {
    if (file === target) {
      const chain = [];
      for (let edge = via.get(file); edge; edge = via.get(edge.from)) chain.push(edge);
      return chain.reverse();
    }
    for (const edge of all.get(file) ?? []) if (kinds.includes(edge.kind) && !via.has(edge.to)) via.set(edge.to, edge);
  }
}
const searches = [
  ['static', ['static']],
  ['worker reachable', ['static', 'worker']],
  ['address reachable', ['static', 'worker', 'file']],
  ['lazy route', ['static', 'worker', 'file', 'lazy']]
];
for (const root of roots) {
  let found = false;
  for (const [label, kinds] of searches) {
    const path = find(root, kinds);
    if (!path) continue;
    console.log(label, root);
    for (const { kind, to } of path) console.log('  ' + kind + ' -> ' + to);
    found = true;
    break;
  }
  if (!found) console.log('no parsed route', root);
}
