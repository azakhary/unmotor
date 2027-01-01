// Run at the game root. Check one fixed room anchor against source, browser registries and a local scenery bake.
// Read only. Does not evaluate any pack or require a whole-map lab.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [id, folder = 'public', extra] = process.argv.slice(2);
if (!id || extra !== undefined) throw Error('Usage: node --experimental-strip-types check-spot.mjs PLACEMENT_ID [public-directory]');
const ts = createRequire(resolve('package.json'))('typescript');
const { drawers } = await import(pathToFileURL(resolve('src/places/drawers.ts')).href);
const read = path => readFileSync(path, 'utf8');
const json = path => JSON.parse(read(path));

// Extract actual browser keys without letting Node's all-packs condition hide a missing entry.
function registry(file, name) {
  const path = 'src/places/' + file + '.ts';
  const tree = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest);
  const decl = tree.statements.filter(ts.isVariableStatement).flatMap(s => s.declarationList.declarations)
    .find(d => d.name.text === name);
  const init = decl?.initializer;
  const literal = init && ts.isCallExpression(init) && init.expression.text === 'drawers' ? init.arguments[0] : init;
  if (!literal || !ts.isObjectLiteralExpression(literal)) throw Error('Inspect the changed registry in ' + path);
  const keys = Object.create(null);
  for (const prop of literal.properties) {
    if (!ts.isPropertyAssignment(prop) || !prop.name.text) throw Error('Unsupported registry key in ' + path);
    keys[prop.name.text] = true;
  }
  return keys;
}
const owner = kind => drawers(registry(kind, kind), false, () => {}).owner;
const model = owner('models'), room = owner('rooms'), living = registry('index', 'living');
const source = json('data/placements.json').placements;
const rows = source.filter(p => p.id === id);
if (rows.length !== 1) {
  const examples = source.filter(p => p.asset === id).slice(0, 4).map(p => p.id);
  throw Error('Expected one placement for ' + id + ', found ' + rows.length +
    (examples.length ? '. That asset stands at ' + examples.join(', ') : ''));
}
const p = rows[0];
if (p.path || p.bay !== undefined || p.span !== undefined) throw Error('Choose a fixed anchor. A repeated run can expand to multiple rows with this ID.');
const demand = owner => [...new Set([owner(p.asset), owner(id)].filter(Boolean))];
const place = model(p.asset);
console.log({ placement: id, asset: p.asset, cellModels: demand(model), cellRooms: demand(room),
  areaOwner: place ?? null, liveEntry: !!place && Object.hasOwn(living, place) });

const dir = join(folder, 'scenery'), index = json(join(dir, 'index.json'));
const columns = Math.ceil(index.extent[0] / index.cellSize);
const cell = Math.floor(p.x / index.cellSize) + columns * Math.floor(p.z / index.cellSize);
const file = index.cells[cell];
if (file && !/^[a-z0-9.-]+\.json$/i.test(file)) throw Error('Unexpected cell name in scenery index');
console.log({ revision: index.revision, cell, file });
const problems = [];
function compare(label, rows) {
  const found = rows.filter(q => q.id === id);
  if (found.length !== 1) return problems.push(label + ' has ' + found.length + ' matching rows');
  for (const key of ['asset', 'x', 'y', 'z', 'yaw', 'scale'])
    if (found[0][key] !== p[key]) problems.push(label + ' differs from source in ' + key);
}
compare('cell', file ? json(join(dir, file)) : []);
compare('skyline', index.skyline);
if (!place) problems.push('The asset has no registered model owner, so areasOf cannot assign this anchor');
else if (!Object.hasOwn(living, place)) problems.push('No living entry yet for ' + place);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Matching anchor for at() in ' + place + '. Check the actual live.ts wiring separately.');
}
