// When things happen, in seconds after the bell lands, as far as the game has to know. What only the look needs stands in the
// effect skill-bell. Where both know a time, tests/skill-bell.test.ts holds them together.
/** The gesture lands here, see `moves` in gestures.ts. */
export const CONTACT = .5;
export const FALL = .17;
/** The crown breaks first, the rim last. */
export const BREAK = [.92, 1.26] as const;
/** When a sound wave leaves the bell. It rests in between. */
export const WAVES = [.09, .64, 1.0] as const;
/** The server lets go of the target here. */
export const STUN = 2;

export const clamp = (x: number) => x < 0 ? 0 : x > 1 ? 1 : x;
export const glide = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
type Keys = readonly (readonly [at: number, value: number])[];
/** A soft way through a few keys. */
export function through(keys: Keys, t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [at, value] = keys[i], [from, before] = keys[i - 1];
    if (t < at) return before + (value - before) * glide(from, at, t);
  }
  return keys[keys.length - 1][1];
}
/** Radians that the bell leans away from the caster. It rocks over, back, and settles. */
const LEAN: Keys = [[.07, 0], [.35, .47], [.50, .38], [.70, -.17], [.83, .05], [.92, 0]];
export const lean = (age: number) => through(LEAN, age);
/** Height over its place in radii of the rim: a fall that only gets faster, a hard stop, one small hop. */
export function height(age: number) {
  if (age < 0) return 5.2 * (1 - clamp(1 + age / FALL) ** 1.6);
  const hop = clamp((age - .035) / .11);
  return .085 * 4 * hop * (1 - hop) - .05;
}
