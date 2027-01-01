// Inspect generated files and npm dependencies without running any project code.
import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const scripts = json('package.json').scripts;
const task = process.argv[2] || 'dev';
if (!Object.hasOwn(scripts, task) || process.argv.length > 3)
  throw Error('Pass one script name from the checkout package.json.');
const [major, minor] = process.versions.node.split('.').map(Number);
const ok = major > 22 || (major === 22 && minor >= 18);
console.log('Node', process.versions.node, ok ? 'meets minimum' : 'requires 22.18+');
if (!ok) process.exitCode = 1;

console.log('Static npm task order (literal npm run and local-db calls only, no commands executed)');
function trace(name, parents = []) {
  const space = '  '.repeat(parents.length);
  if (parents.includes(name)) throw Error('Lifecycle cycle at ' + name);
  for (const stage of ['pre' + name, name, 'post' + name]) {
    if (!Object.hasOwn(scripts, stage)) continue;
    console.log(space + stage);
    for (const match of scripts[stage].matchAll(/\bnpm run ([\w:-]+)|\bnode tools\/local-db\.mjs ([a-z]+)/g)) {
      if (match[2]) {
        console.log(space + '  local-db ' + match[2] + (['ensure', 'publish'].includes(match[2]) ? ' (can publish)' : ''));
        continue;
      }
      if (!Object.hasOwn(scripts, match[1])) throw Error('Missing npm script ' + match[1]);
      trace(match[1], [...parents, name]);
    }
  }
}
trace(task);

const files = ['public/world/index.json', 'public/scenery/index.json', 'server/generated/world.rs'];
function inventory(label, paths) {
  console.log(label);
  for (const file of paths) console.log(existsSync(file) ? 'present' : 'absent ', file);
}
inventory('Client files (presence only)', [
  'node_modules/vite/package.json', 'src/bindings/index.ts', ...files.slice(0, 2),
  'src/art/ground/routes.json', 'src/art/ground/routes.bin', 'data/water/physics.bin',
  'data/village/built/catalog.json', 'public/fields/index.json', 'public/cartography/index.json',
  'public/assets/generated/ui.json', 'public/assets/generated/ui.webp', 'public/character-fx/manifest.json',
]);
inventory('Local server files (presence only)', [
  files[2], 'server/target/wasm32-unknown-unknown/release/mmorpg.wasm',
]);

if (!files.every(existsSync)) {
  console.log('Cannot compare generated geometry until all three inputs exist.');
  process.exitCode = 1;
} else {
  const world = json(files[0]), scenery = json(files[1]);
  const rust = readFileSync(files[2], 'utf8').match(/pub const REVISION:\s*&str\s*=\s*"([^"]+)"/)?.[1];
  const both = [world, scenery];
  if (!both.every(i => typeof i.revision === 'string' && i.revision && i.extent?.length === 2 &&
      i.extent.every(n => Number.isFinite(n) && n > 0) && Number.isFinite(i.cellSize) && i.cellSize > 0) || !rust)
    throw Error('Unrecognized manifest or Rust revision format.');
  const match = rust === world.revision + ':' + scenery.revision &&
    world.extent.join() === scenery.extent.join() && world.cellSize === scenery.cellSize;
  console.log(match ? 'Generated geometry agrees' : 'Generated geometry MISMATCH');
  if (!match) process.exitCode = 1;
}
const pub = process.env.MMORPG_DB || 'mmorpg-local';
const client = process.env.VITE_SPACETIME_DB ?? 'mmorpg-local';
const uri = process.env.VITE_SPACETIME_URI ?? 'ws://127.0.0.1:3216';
const same = pub === client && uri === 'ws://127.0.0.1:3216';
console.log('Shell only, excluding Vite env files and running processes:',
  same ? (pub === 'mmorpg-local' ? 'shared local target' : 'matching loopback overrides') : 'targets differ from one another or expected loopback');
if (!same) process.exitCode = 1;

// Resolve aliases such as /tmp on macOS even before Cargo creates its output.
function physical(path) {
  const suffix = [];
  while (!existsSync(path) && dirname(path) !== path) {
    suffix.unshift(basename(path));
    path = dirname(path);
  }
  return resolve(realpathSync(path), ...suffix);
}

// Cargo starts in server/. The fixture starts at the root. The publisher reads server/target/.
const target = process.env.CARGO_TARGET_DIR;
if (target && physical(resolve('server', target)) !== physical(resolve('server/target'))) {
  console.log('CARGO_TARGET_DIR redirects Cargo away from the WASM read by tools/local-db.mjs.');
  process.exitCode = 1;
}
if (target && physical(resolve(target)) !== physical(resolve('server', target))) {
  console.log('Relative CARGO_TARGET_DIR resolves differently for Cargo and tools/db-fixture.mjs.');
  if (/^db:(smoke|crowd|boards|castle|homes|checkout)$/.test(task)) process.exitCode = 1;
}
