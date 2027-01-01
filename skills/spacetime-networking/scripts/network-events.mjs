// Read one bare v2 diagnostic path per line, in chronological order.
// Never echo unknown text or the page label. No SDK, network or storage.
import { createInterface } from 'node:readline';

const allowed = new Set((
  'slow held recovered ack-timeout input-error closed join-timeout connect-error ' +
  'subscription pulse-error player-left travel-timeout session-error probe cache missing ' +
  'http-probe occupied resume transfer session-ended joined pulse-slow pulse-timeout ' +
  'page-error promise-error gpu-lost page-hide page-freeze unclean-load'
).split(' '));
const pages = new Map();
let invalid = 0, rows = 0;
const numeric = /^(?:-1|0|[1-9][0-9]{0,5})$/;
const nullable = (n) => n === -1 ? null : n;

for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  if (!line.trim()) continue;
  const fields = line.trim().split('/');
  const [, , , , page, reason, ...numbers] = fields;
  if (fields.slice(0, 4).join('/') !== '/diagnostics/network/v2' ||
      !numeric.test(page) || page === '-1' || !allowed.has(reason) ||
      numbers.length !== 9 || !numbers.every(s => numeric.test(s)) ||
      !numbers.slice(-2).every(s => s === '0' || s === '1')) {
    invalid++;
    continue;
  }
  const [oldestMs, quietMs, pending, lastRttMs, maxFrameGapMs, a, b, hidden, offline] =
    numbers.map(s => nullable(Number(s)));
  const event = { order: ++rows, reason, hidden: Boolean(hidden), offline: Boolean(offline) };
  if ([oldestMs, quietMs, pending, lastRttMs, maxFrameGapMs].some(n => n !== 0))
    Object.assign(event, { oldestMs, quietMs, pending, lastRttMs, maxFrameGapMs });
  switch (reason) {
    case 'probe': Object.assign(event, { observerMs: a, sequenceAdvance: b }); break;
    case 'http-probe': event.edgeMs = a; break;
    case 'joined': Object.assign(event, { connectionMs: a, joinMs: b }); break;
    case 'pulse-slow':
    case 'pulse-timeout': event.pulseMs = a; break;
    case 'page-error': Object.assign(event, { sourceLine: a, sourceColumn: b }); break;
  }
  if (!pages.has(page)) pages.set(page, { group: pages.size + 1, events: [] });
  pages.get(page).events.push(event);
}
console.log(JSON.stringify({ accepted: rows, rejected: invalid, pages: [...pages.values()] }, null, 2));
if (invalid || rows === 0) process.exitCode = 1;
