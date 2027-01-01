// One continuous lab take on the left, the matching approved source pictures on the right.
// Run from the game root. No world, account, game edits or external service required.
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { constants, copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const { values: o } = parseArgs({ options: {
  help: { type: "boolean" }, map: { type: "string" }, frames: { type: "string" }, view: { type: "string" }, out: { type: "string" },
  light: { type: "string", default: "Shore" }, size: { type: "string", default: "640x360" }, check: { type: "boolean" },
} });
const usage = "From the game root: node --experimental-strip-types <skill>/scripts/review.mjs --map take.json --frames board/frames.csv --view 208:12:6.4:1.3:.8 --out $WORK/review.mp4 [--light Shore] [--size 640x360] [--check]";
if (o.help) { console.log(usage); process.exit(0); }
if (!o.map || !o.frames || !o.view || !o.out) throw Error(usage);
const root = realpathSync("."), out = join(realpathSync(dirname(o.out)), basename(o.out));
if (out.startsWith(root + sep) || !out.endsWith(".mp4") || existsSync(out)) throw Error("Choose a new .mp4 outside the game checkout");
const [width, height] = o.size.split("x").map(Number), view = o.view.split(":").map(Number);
if (!/^\d+x\d+$/.test(o.size) || [width, height].some(v => v < 2 || v % 2)) throw Error("Use even panel dimensions");
if (o.view.split(":").some(v => !v.trim()) || view.length < 3 || view.length > 5 || !view.every(Number.isFinite) || view[2] <= 0) throw Error("Expected degrees around, degrees up, distance, optionally height and forward offset");
if (!["Studio", "Daylight", "Shore", "Night"].includes(o.light)) throw Error("Choose Studio, Daylight, Shore or Night");
const { move: action, contact } = JSON.parse(readFileSync(o.map, "utf8"));
const { actions } = await import(pathToFileURL(join(root, "src/vfx/cues.ts")));
if (!actions.includes(action)) throw Error("Use an action ID from src/vfx/cues.ts in the map's move field");
// Hit cues start at zero on the target, but the lab shows the motion that lands them (cast.ts, gestureOf).
const { moves } = await import(pathToFileURL(join(root, "src/player/gestures.ts")));
const gesture = action === "impact" ? "cut" : action === "impactHeavy" ? "chop" : action;
if (Object.hasOwn(moves, gesture) && moves[gesture].contact !== contact) {
  throw Error(`Map contact ${contact} s differs from ${gesture} at ${moves[gesture].contact} s. Check the action and remap the source before rendering.`);
}
const people = join(root, "public/people");
if (existsSync(join(root, "src/player/people/People.ts"))) {
  const { versions } = JSON.parse(readFileSync(join(people, "index.json"), "utf8"));
  for (const name of ["man", "woman"]) for (const file of ["hero.glb", "moves.glb"]) {
    if (!versions?.[name] || !existsSync(join(people, name, versions[name], file))) {
      throw Error(`Missing indexed ${name}/${file}. Check the public/people pack for this revision.`);
    }
  }
}
const align = fileURLToPath(new URL("align.py", import.meta.url));
const rows = execFileSync("python3", [align, resolve(o.map), "playback", "--frames", resolve(o.frames)], { encoding: "utf8" })
  .trim().split(/\r?\n/).slice(1).map(row => row.split(","));
const files = rows.map(row => join(dirname(resolve(o.frames)), row[3].padStart(5, "0") + ".jpg"));
const { createCanvas, loadImage } = createRequire(join(root, "package.json"))("@napi-rs/canvas");
for (const file of new Set(files)) if (!existsSync(file)) throw Error("Missing reference frame " + file);
const start = await loadImage(files[0]);
if (start.width * height !== start.height * width) throw Error("Match --size to the board aspect ratio. Do not stretch the reference");
execFileSync("ffmpeg", ["-version"]);
console.log(action, rows.length, "frames at 60 Hz. Source frames", rows[0][3], "to", rows.at(-1)[3]);
await import("./compare-assets.mjs");
const { openSide } = await import(pathToFileURL(join(root, "tools/vfx/compare/side.mjs")));
if (o.check) process.exit(0);
process.env.DPR = "1"; // One framebuffer pixel per requested panel pixel.
// Keep the active registration intact. Move "line" uses folder "sunwheel".
const wanted = readdirSync(join(root, "src/vfx/skills"), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
const canvas = createCanvas(width * 2, height), g = canvas.getContext("2d"), picture = g.createImageData(width, height);
const folder = mkdtempSync(join(tmpdir(), "effect-review-")), file = join(folder, "pair.mp4");
let side, encoder;
try {
  side = await openSide(root, { width, height, wanted });
  encoder = spawn("ffmpeg", ["-nostdin", "-n", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", width * 2 + "x" + height,
    "-r", "60", "-i", "pipe:0", "-an", "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-movflags", "+faststart", file],
    { stdio: ["pipe", "ignore", "inherit"] });
  const done = once(encoder, "close").catch(() => [-1]);
  encoder.stdin.on("error", () => {}); // The write callback and exit status report failures.
  let count = 0;
  await side.run({ action, view, light: o.light, step: 1 / 60, seed: 1, times: rows.map((_, i) => i / 60) }, async (i, rgba) => {
    if (i !== count || rgba.length !== width * height * 4) throw Error("Incomplete lab frame sequence");
    const stride = width * 4;
    for (let y = 0; y < height; y++) picture.data.set(rgba.subarray(y * stride, (y + 1) * stride), (height - 1 - y) * stride);
    g.putImageData(picture, 0, 0);
    g.drawImage(await loadImage(files[i]), width, 0, width, height);
    g.font = "bold 14px sans-serif";
    for (const [j, label] of ["RESULT  " + (i / 60).toFixed(3) + " s", "REF  #" + rows[i][3]].entries()) {
      g.fillStyle = "#000a";
      g.fillRect(j * width, 0, g.measureText(label).width + 18, 25);
      g.fillStyle = "#fff";
      g.fillText(label, j * width + 9, 18);
    }
    await new Promise((ok, fail) => encoder.stdin.write(canvas.data(), err => err ? fail(err) : ok()));
    count++;
  });
  encoder.stdin.end();
  const [code] = await done;
  if (side.wrong.length || code !== 0 || count !== rows.length) throw Error(side.wrong[0] ?? "Incomplete comparison film");
  copyFileSync(file, out, constants.COPYFILE_EXCL);
  console.log(out);
} finally {
  encoder?.kill();
  rmSync(folder, { recursive: true, force: true });
  await side?.close();
}
