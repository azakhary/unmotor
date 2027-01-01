import { ThreeVfxEffectInstance } from 'nixie-fx/three';
import effect from './nixie/effects/coupler-sparks.json';

// The editor owns the particles. The rig owns placement and the contact times.
// The forearm releases at 4.1 + 1.0 and closes at 4.1 + 6.1 in the 24s relay.
// Other contacts pulse the socket between cycles. Frame zero holds a hot spark.
const contacts = [0, 2.65, 5.1, 10.2, 12.18, 15.7, 18.6, 21.85];
const locks = [0.4, 0.73, 0.94]; // forearm, shell, final power
const peak = 0.165;

function localTime(time, manual) {
  if (manual != null) {
    // Half the effect's lifetime fits in 3% of the assembly slider.
    const contact = locks.findLast(t => manual >= t - peak * 0.06);
    return contact === undefined ? -1 : (manual - contact) / 0.06 + peak;
  }
  const t = (time + peak) % 24;
  return t - contacts.findLast(start => t >= start);
}

export function createSparks(THREE, camera) {
  const group = new THREE.Group();
  group.name = 'NixieFX · Coupler Sparks';
  const instance = new ThreeVfxEffectInstance({
    effect, camera, seed: 1932, autoStart: false, captureDebugTransforms: false
  });
  group.add(instance.root);
  let lastTime = -1;
  function update(time, manual) {
    const t = localTime(time, manual);
    instance.root.visible = t >= 0 && t < effect.timeline.duration;
    if (!instance.root.visible || t === lastTime) return;
    // Scrubbing always reproduces the same particles, including in reverse.
    if (manual == null) instance.advanceTo(t);
    else instance.seek(t);
    lastTime = t;
  }
  return { group, update, dispose() { instance.destroy(); } };
}
