// Run in the game root. No network or persistent state.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { press } from '../assets/press.ts';
const load = path => import(pathToFileURL(resolve(path)));
const { readKinds } = await load('src/objects/kinds.ts');
const data = JSON.parse(readFileSync(new URL('../assets/postmark.json', import.meta.url)));
const [kind] = readKinds(data, 'postmark');
assert.equal(kind.durationMs, 0);
assert.equal(kind.placements.get('yard.post-press').turn, 1);
assert.throws(() => readKinds({ ...data, again: data.postmark }), /duplicate/);

const life = new AbortController(), pending = [], cards = [], errors = [];
let leave = 0, buttons;
const panel = {
  show(stamp, close) { buttons = { stamp, close }; },
  hide() { buttons.close(); buttons = undefined; },
  draw(card) { cards.push(card); },
  error(message) { errors.push(message); },
};
const handler = press(panel, (intent, signal) => new Promise(resolve => pending.push({ intent, signal, resolve })), life.signal);
const user = () => ({ local: true, object: { id: 'yard.post-press' }, leave() { leave++; } });
const a = user(), b = user();
handler.begin({ ...a, local: false });
assert.equal(pending.length, 0);
handler.begin(a);
const old = buttons;
handler.end(a);
assert(pending[0].signal.aborted);
handler.begin(b);
old.close();
old.stamp();
handler.end(a);
assert.equal(leave, 0);
assert.equal(pending.length, 2);
const card = { object: b.object.id, revision: 4, marked: false };
pending[0].resolve({ ...card, revision: 3 });
pending[1].resolve(card);
await Promise.resolve();
assert.deepEqual(cards, [card]);
buttons.stamp();
buttons.stamp();
assert.equal(pending.length, 3);
assert.deepEqual(pending[2].intent, { object: card.object, revision: 4, action: 'stamp' });
pending[2].resolve({ ...card, revision: 5, marked: true });
await Promise.resolve();
buttons.stamp();
assert.equal(pending.length, 3);
assert.equal(cards.at(-1).marked, true);
panel.hide();
assert.equal(leave, 1);
handler.begin(user());
pending[3].resolve({ ...card, object: 'wrong' });
await Promise.resolve();
assert.equal(errors.length, 1);
handler.begin(user());
pending[4].resolve({ ...card, marked: 0 });
await Promise.resolve();
buttons.stamp();
assert.equal(errors.length, 2);
assert.equal(pending.length, 5);
life.abort();
assert.equal(buttons, undefined);
assert.equal(leave, 1);

const { fresh, advance } = await load('src/ui/arcades/rounds.ts');
const { cutoff, reveal } = await load('src/ui/arcades/game.ts');
const roll = () => 0;
const board = fresh('capsule', roll);
const start = { action: 'start', revision: 0, aim: .5 };
advance(board, start, 1000, false, roll);
assert.equal(board.plays, 0);
advance(board, start, 1000, true, roll);
const collect = { ...start, action: 'collect', revision: board.revision };
const at = 1000 + reveal.capsule;
advance(board, collect, at - 1, false, roll);
assert.equal(board.wins, 0);
advance(board, collect, at, false, roll);
advance(board, collect, at + 1, false, roll);
assert.equal(board.wins, 1);
assert.equal(board.collection.reduce((a, b) => a + b), 1);

const claw = fresh('claw', roll);
advance(claw, start, 1000, true, roll);
assert.equal(claw.phase, 'miss');
const again = 1000 + reveal.claw;
advance(claw, { ...start, revision: claw.revision, aim: claw.targets[0] }, again, true, roll);
assert.equal(claw.phase, 'pickup');
const grab = { ...collect, revision: claw.revision };
advance(claw, grab, again + reveal.claw - 1, true, roll);
assert.equal(claw.wins, 0);
advance(claw, grab, again + reveal.claw, true, roll);
advance(claw, grab, again + reveal.claw + 1, true, roll);
assert.equal(claw.collection[0], 1);

const reel = fresh('reel', roll);
advance(reel, start, 1000, true, roll);
const stop = { ...start, revision: reel.revision, action: 'stop' };
advance(reel, stop, 1100, true, roll);
assert.equal(reel.stopped.length, 0);
advance(reel, stop, 1101, true, roll);
advance(reel, stop, 1102, true, roll);
assert.equal(reel.stopped.length, 1);
advance(reel, { ...stop, action: 'read' }, 1000 + cutoff[2], false, roll);
assert.equal(reel.stopped.length, 3);
console.log('Passed binding, visit lifetime, stale callbacks, duplicate input, receipt checks and all three offline games.');
