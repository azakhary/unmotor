// The comparison page predates Character Lab outfits. Add only the cast route to
// the loopback comparison server in this process. Leave its public folder disabled.
import { readFileSync, realpathSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export async function serveCast(root, method, path, res) {
  if (method !== "GET" && method !== "HEAD") return res.writeHead(405).end();
  const missing = () => res.writeHead(404).end();
  const folder = join(realpathSync(root), "public/people"), index = join(folder, "index.json");
  try {
    if (realpathSync(index) !== index) return missing();
    let file = index;
    if (path !== "/people/index.json") {
      const parts = /^\/people\/(man|woman|pieces\/[\w-]+)\/([a-f0-9]{16})\/([\w-]+\.(?:glb|json))$/.exec(path);
      if (!parts) return missing();
      const [, group, version, name] = parts;
      const { versions, hairs } = JSON.parse(readFileSync(index, "utf8"));
      if (versions[group] !== version) return missing();
      if (group.startsWith("pieces/")) {
        if (!/^(?:piece\.(?:glb|json)|dye-[\w-]+\.glb)$/.test(name)) return missing();
      } else if (!["hero", "moves", ...hairs[group]].some(id => name === id + ".glb")) return missing();
      file = join(folder, group, version, name);
      if (realpathSync(file) !== file) return missing();
    }
    const bytes = method === "GET" ? await readFile(file) : undefined;
    res.setHeader("Content-Type", path.endsWith(".json") ? "application/json" : "model/gltf-binary");
    res.end(bytes);
  } catch (error) {
    if (error.code === "ENOENT") return missing();
    throw error;
  }
}

const side = pathToFileURL(resolve("tools/vfx/compare/side.mjs")).href;
registerHooks({
  load(url, context, next) {
    const result = next(url, context);
    if (url !== side) return result;
    const code = Buffer.from(result.source).toString("utf8");
    if (code.includes("/people/") || !code.includes("publicDir: false")) return result;
    const before = 'if (!path.startsWith("/__fx/")) return next();';
    if (!code.includes(before) || !code.includes('host: "127.0.0.1"') || !code.includes("cors: false")) {
      throw Error("Check the comparison server's local cast route before using this adapter");
    }
    const route = 'if (path.startsWith("/people/")) return serveCast(root, req.method, path, res);';
    const source = 'import { serveCast } from ' + JSON.stringify(import.meta.url) + ';\n' + code.replace(before, route + '\n    ' + before);
    console.log("Comparison configured to serve the indexed cast on loopback");
    return { ...result, source };
  },
});

// Exercise the imported module and handler without opening a socket or launching Chrome.
async function check() {
  const { default: assert } = await import("node:assert/strict");
  const { openSide } = await import(side);
  const source = openSide.toString();
  assert.match(source, /publicDir: false/);
  assert.match(source, /host: "127\.0\.0\.1"/);
  assert.match(source, /cors: false/);
  assert.match(source, /serveCast\(root, req.method, path, res\)/, "Recheck the stock cast route before using this adapter");
  async function request(path, status, method = "GET") {
    const res = { status: 200, setHeader() {}, writeHead(n) { this.status = n; return this; }, end(data) { this.body = data; } };
    await serveCast(process.cwd(), method, path, res);
    assert.equal(res.status, status, path);
    return res.body;
  }
  const { versions } = JSON.parse(await request("/people/index.json", 200));
  for (const body of ["man", "woman"]) for (const file of ["hero", "moves"]) {
    await request(`/people/${body}/${versions[body]}/${file}.glb`, 200, "HEAD");
  }
  await request("/people/crowd.json", 404);
  await request("/people/../package.json", 404);
  await request("/people/index.json", 405, "POST");
  console.log("Offline comparison route checks passed");
}
// Let this module finish loading first. The adapted side imports serveCast from it.
if (process.argv[2] === "--check" && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  check().catch(error => { console.error(error); process.exitCode = 1; });
}
