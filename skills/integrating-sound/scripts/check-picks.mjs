// From the game root. Read metadata and check paths only. Never open recordings.
import { readFileSync, statSync } from "node:fs";

const usage = "node check-picks.mjs [location-id] [--feedback]";
const args = process.argv.slice(2);
if (args.includes("--help")) {
  console.log(usage);
  process.exit(0);
}
const filter = args.filter(value => value !== "--feedback");
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function fail(message) {
  console.error(message);
  process.exit(2);
}
if (filter.length > 1 || (filter.length && !slug.test(filter[0]))) fail(usage);

function read(name) {
  const path = "docs/soundtrack/" + name;
  try { return JSON.parse(readFileSync(path, "utf8")); }
  catch { fail("Cannot read " + path + " as JSON. Check the game root and available review files."); }
}
const cues = read("prompts.json");
const takes = read("takes.json");
const picks = read("selections.json");
const votes = args.includes("--feedback") ? read("feedback.local") : undefined;
const mapping = value => value !== null && typeof value === "object" && !Array.isArray(value);
if (!Array.isArray(cues) || !cues.every(c => mapping(c) && typeof c.id === "string" && slug.test(c.id) &&
    (!c.history || Array.isArray(c.history))) || !mapping(takes) || !mapping(picks) ||
    (votes !== undefined && !mapping(votes))) fail("Unexpected soundtrack metadata shape");
const byName = new Map(cues.map(cue => [cue.id, cue]));
if (byName.size !== cues.length) fail("Duplicate location in prompts.json");
const ids = new Set([...byName.keys(), ...Object.keys(picks), ...Object.keys(takes)]);
if (filter.length && !ids.has(filter[0])) fail("Unknown location. " + usage);
const uses = new Map();
for (const list of Object.values(picks)) {
  if (Array.isArray(list)) for (const item of list) {
    if (item?.uid) uses.set(item.uid, (uses.get(item.uid) ?? 0) + 1);
  }
}

function file(name) {
  const info = statSync("src/art/music/" + name, { throwIfNoEntry: false });
  return info?.isFile() && info.size > 0 ? "present" : "missing";
}
function pair(list) {
  return Array.isArray(list) && list.length === 2 && list[0] !== list[1] &&
    list.every(id => typeof id === "string" && id.length > 0);
}
for (const id of filter.length ? filter : ids) {
  if (!slug.test(id)) fail("Invalid location key");
  const errors = [], reports = [], files = {};
  const cue = byName.get(id);
  if (!cue) errors.push("missing location description");
  const rounds = [...(cue?.history ?? []).map(entry => entry?.takes), takes[id]];
  if (votes && Object.keys(votes).some(key => key.startsWith(id + "-r") &&
      Number(key.slice(id.length + 2)) > rounds.length)) errors.push("review file has a newer round than this checkout");
  for (const [i, list] of rounds.entries()) {
    const key = i === 0 ? id : id + "-r" + (i + 1);
    const valid = pair(list);
    if (!valid) errors.push(key + " needs two distinct take IDs");
    if (!votes) continue;
    const vote = votes[key];
    if (!vote) reports.push({ key, vote: "absent" });
    else if (!valid || !pair(vote.takes) || !list.every((value, j) => value === vote.takes[j])) {
      errors.push(key + " ballot does not match the ordered pair");
    } else if (!["", "A", "B", "Both", "Neither"].includes(vote.choice) ||
               typeof vote.notes !== "string" || !Number.isInteger(vote.version) || vote.version < 1) {
      errors.push(key + " invalid choice or edit version");
    } else reports.push({ key, vote: vote.choice || "blank", version: vote.version, notes: !!vote.notes.trim() });
  }
  const list = picks[id] ?? [];
  if (!Array.isArray(list)) fail("Invalid selection list for " + id);
  const selected = new Set(), areas = new Set();
  for (const item of list) {
    const index = ["A", "B"].indexOf(item?.take);
    if (index < 0 || selected.has(item.take) || !item.uid || takes[id]?.[index] !== item.uid || uses.get(item.uid) !== 1) {
      errors.push("unmatched or duplicate selection");
      continue;
    }
    selected.add(item.take);
    const area = typeof item.area === "string" ? item.area.trim().toLowerCase().replace(/\s+/g, " ") : "";
    if (!area || areas.has(area)) errors.push("missing or duplicate destination for take " + item.take);
    areas.add(area);
    const name = id + "-" + item.take.toLowerCase() + ".mp3";
    files[name] = file(name);
  }
  // The wall-triggered loop is outside the ordinary MP3 selection list.
  if (id === "goon-city") {
    for (const name of ["heel-to-toe.ogg", "heel-to-toe.bin"]) files[name] = file(name);
    if (list.length) errors.push("check album selection against the dedicated city loop");
  }
  const result = { location: id, rounds: rounds.length, albumPicks: [...selected], files, errors };
  if (votes) {
    result.ballots = reports;
    const latest = reports.at(-1);
    if (reports.length === rounds.length && latest.version) {
      const expected = latest.vote === "Both" ? "AB" : ["A", "B"].includes(latest.vote) ? latest.vote : "";
      // A later direct substitution may supersede the ballot. Never rewrite either file.
      if ([...selected].sort().join("") !== expected) result.reviewNeeded = true;
    }
  }
  if (errors.length) process.exitCode = 1;
  console.log(JSON.stringify(result));
}
