// Offline mirror of Grid::get and geometry::height. Reads the generated grids,
// never the expected answers in PROBES. This is not a running module or a floor query.
import { readFileSync } from "node:fs"
import { resolve } from "node:path"

function grid(dir, file, columns) {
  const data = readFileSync(resolve(dir, file))
  const word = i => data.readUInt32LE(4 * i)
  if (word(0) !== Math.ceil(columns / 64)) throw Error("Wrong grid stride in " + file)
  return (x, z) => {
    const chunk = word(1 + (z >> 6) * word(0) + (x >> 6))
    const entry = word(chunk + ((z >> 3) & 7) * 8 + ((x >> 3) & 7))
    const bits = entry >>> 26, tile = entry & 0x3ffffff
    if (!chunk || !tile || bits > 32) throw Error("Invalid tile in " + file)
    if (!bits) return word(tile)
    const bit = ((z & 7) * 8 + (x & 7)) * bits
    const pair = data.readBigUInt64LE(4 * (tile + 1 + (bit >> 5)))
    const code = Number(BigInt.asUintN(bits, pair >> BigInt(bit & 31)))
    return code ? word(tile) + code : 0
  }
}

// Mirror geometry/water.rs, including its open east and south boundaries.
export function serverWater(dir, { extent: [width, depth] }) {
  const level = grid(dir, "water-level.bin", width + 1)
  const drop = grid(dir, "water-drop.bin", width + 1)
  return (x, z) => {
    if (x < 0 || z < 0 || x >= width || z >= depth) return [-Infinity, 0]
    const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j
    let wet = 0, surface = 0, bed = 0
    for (let b = 0; b <= 1; b++) for (let a = 0; a <= 1; a++) {
      const weight = (a ? u : 1 - u) * (b ? v : 1 - v)
      const cm = level(i + a, j + b)
      bed += weight * drop(i + a, j + b)
      if (cm) {
        surface += weight * cm
        wet += weight
      }
    }
    return [wet ? .01 * (surface / wet - 1) : -Infinity, .01 * bed]
  }
}

export function serverHeight(dir, index) {
  const source = readFileSync(resolve(dir, "world.rs"), "utf8")
  const number = name => Number(source.match(new RegExp("const " + name + ": (?:usize|f64) = ([0-9.]+);"))?.[1])
  const revision = source.match(/const REVISION: &str = "([a-f0-9]+):/)?.[1]
  const [w, d] = index.extent, W = number("W"), H = number("H"), cm = number("CM")
  if (revision !== index.revision || number("WIDTH") !== w || number("DEPTH") !== d)
    throw Error("Generated server terrain and world index do not match")
  if (!(W >= 2 && H >= 2 && cm > 0)) throw Error("Unknown survey in world.rs")
  const survey = grid(dir, "survey.bin", W)
  const count = Number(source.match(/static PATCHES: \[Patch; (\d+)\]/)?.[1])
  const row = /Patch \{ x: ([-\d.]+), z: ([-\d.]+), width: ([\d.]+), depth: ([\d.]+), low: ([-\d.]+), posts: Grid\(include_bytes!\("([\w-]+\.bin)"\)\) \}/g
  const patches = Array.from(source.matchAll(row), match => {
    const [x, z, width, depth, low] = match.slice(1, 6).map(Number)
    return { x, z, width, depth, low, read: grid(dir, match[6], width + 1) }
  })
  if (patches.length !== count) throw Error("Unknown patch format in world.rs")
  const bits = new Uint32Array(1), value = new Float32Array(bits.buffer)
  function sample(x, z) {
    bits[0] = survey(x, z)
    return value[0]
  }
  function interpolate(read, x, z, lastX, lastZ) {
    const i = Math.min(Math.floor(x), lastX - 1), j = Math.min(Math.floor(z), lastZ - 1)
    const a = x - i, b = z - j
    const line = k => read(i, k) * (1 - a) + read(i + 1, k) * a
    return (1 - b) * line(j) + b * line(j + 1)
  }
  function post(x, z) {
    for (const p of patches) {
      const i = x - p.x, j = z - p.z
      if (i >= 0 && i <= p.width && j >= 0 && j <= p.depth) return p.low + p.read(i, j)
    }
    const y = cm * interpolate(sample, x * (W - 1) / w, z * (H - 1) / d, W - 1, H - 1)
    if (!Number.isFinite(y)) throw Error("Invalid survey post")
    return Math.sign(y) * Math.round(Math.abs(y))
  }
  return (x, z) => .01 * interpolate(post, x, z, w, d)
}
