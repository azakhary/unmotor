import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
// Height of the ground the game walks on, in metres. Needs --experimental-strip-types.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const { decode, surface, validateIndex } = await import(pathToFileURL(resolve('src/world/WorldData.ts')).href);
import { json, root } from './where.mjs';

export const world = validateIndex(json('public/world/index.json'));
const size = world.cellSize, columns = Math.ceil(world.extent[0] / size), tiles = new Map();

export function height(x, z) {
  const cell = Math.floor(x / size) + columns * Math.floor(z / size), id = world.cells[cell];
  if (!tiles.has(cell)) tiles.set(cell, decode(world, Uint8Array.from(gunzipSync(readFileSync(`${root}public/world/${id.slice(0, 2)}/${id}.bin`))).buffer, cell));
  return surface(tiles.get(cell), x, z);
}
