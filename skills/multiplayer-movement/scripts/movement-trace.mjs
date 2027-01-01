// Summarize one movementTrace().download() export without copying identifiers.
// Times are in ms. Arrival times use the browser's monotonic clock.
import { readFileSync } from 'node:fs';

function stats(values) {
  if (!values.length) return { n: 0 };
  const sorted = values.sort((a, b) => a - b);
  const at = p => Number(sorted[Math.ceil(p * sorted.length) - 1].toFixed(3));
  return { n: values.length, p50: at(.5), p95: at(.95), p99: at(.99), max: at(1) };
}

function summarize(events) {
  if (!Array.isArray(events) || events.length === 0 || events.length > 4096) throw Error();
  const pending = new Map(), actors = new Map();
  const rtt = [], correction = [], replyGaps = [], updateGaps = [], sampleGaps = [], delay = [];
  const frameIntervals = [];
  let frames = 0, hiddenFrames = 0, longestFrame = null;
  const switches = [];
  const probes = { ahead: 0, unchanged: 0, inconclusive: 0 };
  let longestSampleGap = null;
  let inputs = 0, renders = 0, renderHolds = 0, worstHold = 0, samples = 0, maxQueued = 0;
  let ackRows = 0, resets = 0, unrelated = 0, lastInput, lastTick, lastAck, lastRender, lastNow;
  function reset() {
    pending.clear();
    actors.clear();
    lastInput = lastTick = lastAck = lastRender = undefined;
    resets++;
  }
  for (const e of events) {
    const check = (...keys) => {
      if (!keys.every(k => Number.isFinite(e[k]) && e[k] >= 0)) throw Error();
    };
    check('now');
    if (e.now < lastNow || typeof e.kind !== 'string') throw Error();
    lastNow = e.now;
    switch (e.kind) {
      case 'frame':
        check('elapsed');
        if (typeof e.hidden !== 'boolean') throw Error();
        frames++;
        if (e.hidden) hiddenFrames++;
        // Recorded before the game can skip ECS playback. Startup has elapsed=0.
        if (e.elapsed > 0) {
          frameIntervals.push(e.elapsed);
          if (!longestFrame || e.elapsed > longestFrame.elapsedMs) {
            longestFrame = {
              endOffsetMs: Math.round(e.now - events[0].now),
              elapsedMs: e.elapsed,
              hiddenAtEnd: e.hidden,
            };
          }
        }
        break;
      case 'input':
        check('seq', 'queued');
        if (e.seq <= lastInput) reset();
        lastInput = e.seq;
        pending.set(e.seq, e.now);
        maxQueued = Math.max(maxQueued, e.queued);
        inputs++;
        break;
      case 'ack':
        check('seq', 'tick', 'correction');
        if (lastTick !== undefined && e.tick < lastTick) reset();
        lastTick = e.tick;
        ackRows++;
        correction.push(e.correction);
        // A timer can advance a tick on the same sequence and retain the last RTT.
        // Require a matching input and retire all covered sequence numbers.
        if (pending.has(e.seq)) {
          rtt.push(e.now - pending.get(e.seq));
          if (lastAck !== undefined) replyGaps.push(e.now - lastAck);
          lastAck = e.now;
        }
        for (const seq of pending.keys()) {
          if (seq > e.seq) break;
          pending.delete(seq);
        }
        break;
      case 'sample': {
        check('actor', 'tick');
        const prior = actors.get(e.actor);
        if (prior && e.tick > prior.tick) {
          const gap = e.now - prior.now;
          sampleGaps.push(gap);
          // Keep the same pair together. The saved 'server' field can already
          // have been adjusted by playback. Tick progress is simulated time.
          if (!longestSampleGap || gap > longestSampleGap.arrivalMs) {
            longestSampleGap = {
              offsetMs: Math.round(prior.now - events[0].now),
              arrivalMs: gap,
              simulatedMs: Number(((e.tick - prior.tick) * 1000 / 120).toFixed(3)),
            };
          }
        }
        actors.set(e.actor, { tick: e.tick, now: e.now });
        samples++;
        break;
      }
      case 'render':
        check('delay', 'held', 'worst');
        if (lastRender !== undefined) updateGaps.push(e.now - lastRender);
        lastRender = e.now;
        delay.push(e.delay);
        if (e.held > 0) renderHolds++;
        worstHold = Math.max(worstHold, e.worst);
        renders++;
        break;
      case 'observer':
        if (typeof e.confirmed !== 'boolean') throw Error();
        switches.push({ offsetMs: Math.round(e.now - events[0].now), mode: e.confirmed ? 'confirmed' : 'live' });
        actors.clear();
        break;
      case 'network':
        if (e.reason === 'joined' || e.reason === 'session-ended') reset();
        if (e.reason === 'probe') {
          if (Number.isFinite(e.advanced) && e.advanced > 0) probes.ahead++;
          else if (e.advanced === 0) probes.unchanged++;
          else probes.inconclusive++;
        }
        break;
      default: unrelated++;
    }
  }
  if (!(inputs + renders + ackRows + samples + frames)) throw Error();
  if (longestFrame) longestFrame.elapsedMs = Number(longestFrame.elapsedMs.toFixed(3));
  if (longestSampleGap) longestSampleGap.arrivalMs = Number(longestSampleGap.arrivalMs.toFixed(3));
  return {
    events: events.length, fullBuffer: events.length === 4096, resets, unrelated,
    windowMs: Math.round(lastNow - events[0].now), observerSelections: switches,
    game: { frames, hiddenFrames, frameIntervalMs: stats(frameIntervals), longestFrame },
    owner: { inputs, maxQueuedBeforeSend: inputs ? maxQueued : null, ackRows, probes,
      matchedReceiptMs: stats(rtt), matchedReceiptGapMs: stats(replyGaps), correctionM: stats(correction) },
    remote: { samples, consecutiveSampleArrivalGapMs: stats(sampleGaps), longestSampleGap, renders,
      updateGapMs: stats(updateGaps), playbackDelayMs: stats(delay),
      updatesWithAnyHold: renderHolds, worstHoldMs: renders ? Number(worstHold.toFixed(3)) : null }
  };
}

try {
  console.log(JSON.stringify(summarize(JSON.parse(readFileSync(0, 'utf8'))), null, 2));
} catch {
  console.error('Expected a single ordered movement trace JSON array with numeric timing fields.');
  process.exitCode = 1;
}
