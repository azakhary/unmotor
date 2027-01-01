// Read from a trusted game checkout. No game state is changed.
// Mirrors the arithmetic of server/src/adventure/combat.rs and server/src/rpg/mod.rs.
// Each argument after total XP and total worn attack is a species ID, in kill order.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
if (args.length < 3 || args.some(s => !/^\d+$/.test(s) || Number(s) > 0xffffffff)) {
  throw Error('Expected totalXp gearAttack speciesId [speciesId ...] as nonnegative integers');
}
const [xp, gear, ...sequence] = args.map(Number);
const { grey, threat } = await import(pathToFileURL(resolve('src/creatures/level.ts')));
const { skills, species } = JSON.parse(readFileSync('data/village/bestiary.json', 'utf8'));
const strike = skills.find(s => s.id === 1);
if (!strike || !(strike.power > 0)) throw Error('Check the current plain strike ID and power');
const starts = [0];
for (let n = 0; n < 59; n++) starts.push(starts[n] + (5 + n) * (20 + 5 * n));
const cap = starts.at(-1);
const level = total => starts.findLastIndex(x => x <= total) + 1;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hit = n => Math.max(1, Math.round(n));
let total = Math.min(xp, cap);
const fights = sequence.map(id => {
  const s = species.find(row => row.id === id);
  if (!s) throw Error('No such species in bestiary.json: ' + id);
  const player = level(total);
  const n = player - 1, armor = 18 + 5 * n, power = 28 + 6 * n;
  const gap = s.level - player;
  const up = clamp(1 - gap * (gap > 0 ? .08 : .04), .3, 1.2);
  const down = clamp(1 + gap * (gap > 0 ? .10 : .06), .4, 2);
  const raw = (power / 4 + gear) * strike.power / 100 * up;
  const damage = (spread, critical) => hit(raw * spread * (critical ? 1.6 : 1) * 50 / (50 + s.armor));
  const bite = s.attack ? hit(s.attack * down * 100 / (100 + armor)) : null;
  const share = gap >= 0 ? 1 + .05 * Math.min(gap, 4) : Math.max(0, 1 + gap / grey(player));
  const award = Math.round(s.xp * share);
  const credited = Math.min(award, cap - total);
  total += credited;
  return {
    id, name: s.name, player, threat: threat(s.level, player),
    noncrit: [damage(.85, false), damage(1, false), damage(1.15, false)],
    critAtUnitSpread: damage(1, true),
    hitsAtUnitSpreadNoCrit: Math.ceil(s.hp / damage(1, false)),
    normalBiteVsBareArmor: bite, award, credited, total, after: level(total),
  };
});
const end = level(total);
console.log(JSON.stringify({
  strikePower: strike.power, gearAttack: gear, fights,
  end: { level: end, total, into: total - starts[end - 1], cost: end === 60 ? 0 : starts[end] - starts[end - 1] }
}, null, 2));
