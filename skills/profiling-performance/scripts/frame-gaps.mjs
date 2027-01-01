// Read a Rivetland console, walk, run or survey locally. Never print event payloads or resource URLs.
import { readFileSync } from 'node:fs';

const [file, hz = '60', top = '5', route, ...extra] = process.argv.slice(2);
if (!file || !Number.isFinite(+hz) || +hz <= 0 || !Number.isInteger(+top) || +top < 1 || extra.length)
  throw Error('Usage: node frame-gaps.mjs perf.json [targetHz=60] [worstCount=5] [surveyRoute]');
let input;
try {
  input = JSON.parse(readFileSync(file, 'utf8'));
} catch {
  throw Error('Cannot read a JSON recording. Use the developer console command perf save.');
}
if (route !== undefined) {
  if (!input || !Object.hasOwn(input, route) || !input[route]?.dump) throw Error('Expected a route present in the survey.');
  input = input[route];
}
const { columns, rows, events, started, began } = input?.dump ?? input ?? {};
if (!columns && Object.values(input ?? {}).some(v => v?.dump?.rows)) throw Error('Supply a survey route as the fourth argument.');
if (!Array.isArray(columns) || new Set(columns).size !== columns.length || !columns.every(c => typeof c === 'string') ||
    !Array.isArray(rows) || rows.length < 2 || !rows.every(r => Array.isArray(r) && r.length === columns.length && r.every(Number.isFinite)))
  throw Error('Expected unique columns and at least two matching numeric rows.');
const index = new Map(columns.map((name, i) => [name, i]));
for (const name of ['t','gap','work','gpu','x','z','programs','programMs','uploadMs','syncMs','bufferBytes','textureBytes'])
  if (!index.has(name)) throw Error('Missing perf column ' + name);
const at = (i, key) => rows[i][index.get(key)];
const indices = rows.map((_, i) => i);
if (indices.slice(1).some(i => at(i, 't') < at(i - 1, 't') || at(i, 'gap') < 0))
  throw Error('Expected nondecreasing timestamps and nonnegative gaps.');
// Gap N spans the start of row N-1 to the start of row N. The first retained row may follow a wrapped ring.
const gaps = indices.slice(1).sort((a, b) => at(b, 'gap') - at(a, 'gap'));
const limit = 1500 / Number(hz);
const bytes = i => at(i, 'bufferBytes') + at(i, 'textureBytes');
const round = value => Math.round(value * 100) / 100;
const submissions = ['draws', 'subdraws', 'triangles'].filter(name => index.has(name));
function cadence(first, last) {
  const intervals = last - first, seconds = (at(last, 't') - at(first, 't')) / 1000;
  if (!intervals || seconds <= 0) return 'unavailable';
  let late = 0, sent = 0, worst = 0;
  for (let i = first + 1; i <= last; i++) {
    const gap = at(i, 'gap');
    if (gap > limit) late++;
    worst = Math.max(worst, gap);
    sent += bytes(i - 1);
  }
  const perSecond = {};
  for (const name of submissions) {
    let total = 0;
    for (let i = first; i < last; i++) total += at(i, name);
    perSecond[name] = round(total / seconds);
  }
  return { seconds: round(seconds), intervals, fps: round(intervals / seconds), late, latePerMin: round(60 * late / seconds),
    maxGapMs: worst, estimatedMiBPerSec: round(sent / 1048576 / seconds), perSecond };
}
function spread(key, values) {
  const sorted = values.sort((a, b) => a - b);
  const quantile = q => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  console.log(key, sorted.length ? { n: sorted.length, p50: quantile(.5), p95: quantile(.95), p99: quantile(.99), max: quantile(1) } : 'unavailable');
}
console.log('Retained rows', rows.length, 'target Hz', +hz, 'gaps > 1.5 frames', gaps.filter(i => at(i, 'gap') > limit).length);
const last = rows.length - 1;
console.log('Recorded cadence', cadence(0, last));
if (at(last, 't') - at(0, 't') >= 60000) {
  console.log('First 30 s', cadence(0, indices.findLast(i => at(i, 't') <= at(0, 't') + 30000)));
  console.log('Last 30 s', cadence(indices.find(i => at(i, 't') >= at(last, 't') - 30000), last));
}
spread('gap ms', gaps.map(i => at(i, 'gap')));
spread('work ms', indices.map(i => at(i, 'work')));
spread('GPU ms (positive samples only)', indices.map(i => at(i, 'gpu')).filter(ms => ms > 0));
spread('Estimated uploads KiB/frame', indices.map(i => round(bytes(i) / 1024)));
for (const name of submissions) spread(name, indices.map(i => at(i, name)));
const links = indices.filter(i => at(i, 'programs') > 0);
console.log('Program links', links.reduce((n, i) => n + at(i, 'programs'), 0), 'first retained row indices', links.slice(0, +top));
const describe = i => ({
  row: i, tMs: at(i, 't'), x: at(i, 'x'), z: at(i, 'z'), yaw: index.has('yaw') ? at(i, 'yaw') : null, workMs: at(i, 'work'), gpuMs: at(i, 'gpu') || null,
  links: at(i, 'programs'), programMs: at(i, 'programMs'), syncMs: at(i, 'syncMs'), uploadMs: at(i, 'uploadMs'),
  sentKiB: round(bytes(i) / 1024)
});
// Events use page time, even when a route dump only retains the last part of a recording.
const origin = started ?? began;
const markers = new Map();
if (Number.isFinite(origin) && Array.isArray(events)) {
  for (const event of events) {
    if (!Number.isFinite(event?.t)) continue;
    const t = event.t - origin;
    if (t < at(0, 't') || t >= at(last, 't')) continue;
    const kind = event.kind === 'change' ? event.key : event.kind;
    if (!['gl', 'long', 'load', 'cells', 'scenery', 'programs'].includes(kind)) continue;
    let lo = 1, hi = last;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (at(mid, 't') <= t) lo = mid + 1;
      else hi = mid;
    }
    const counts = markers.get(lo) ?? {};
    counts[kind] = (counts[kind] ?? 0) + 1;
    markers.set(lo, counts);
  }
}
for (const i of gaps.slice(0, +top)) console.log(JSON.stringify({
  gapMs: at(i, 'gap'), preceding: describe(i - 1), following: describe(i), eventCounts: markers.get(i)
}));
