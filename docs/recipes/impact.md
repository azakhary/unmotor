# Make the hit land on the right frame

A good melee strike is a shared clock. The motion, hit, sound, particles and UI feedback must agree even when frame rate changes.

Use original footage, an authorized clip or a hand-keyed pose study. A tool such as [Higgsfield](https://higgsfield.ai/blog/cinema-studio-4-0-complete-guide) can help explore motion. Keep generation optional. A reference clip still needs a rig, contacts and a runtime event.

## Map the contact

Suppose a reference is 24 fps, the chosen start is frame 4 and contact occurs at frame 16. The delay is (16 − 4) / 24 = 0.5 seconds. At 60 simulation ticks per second, contact is tick 30. At 30 displayed frames per second, frame 15 is the approximate presentation point. A skipped display frame must not drop the event.

- Retarget the body to a [compatible rig](../guides/characters.md). Look at the wrist and both feet from two cameras. Mark separate windup, contact and recovery times.
- On the tick that crosses contact, evaluate the attack once. Give it a stable ID. Emit hit position, normal, target, outcome and simulation time. Check for an interruption before damage.
- Drive [NixieFX](../guides/effects.md) from that event. Attach a hand trail to a socket. Keep the impact anchored in world space and reserve the reward flash for confirmed results.
- Start sound from the same event, with separate user volume and channel gain. Unlock browser audio on a user gesture. Verify muted playback, pause and a foreground return.

Record the first strike and the twentieth, including frame intervals. If only the first freezes, inspect texture uploads and shader compilation. If the effect always lags, compare clocks before changing the animation. Reproduce a miss, an interrupted swing and a late server correction. [The public VFX workflow](https://github.com/azakhary/mmorpg-mega-skillbox/tree/main/authoring-vfx) shows the timing method in detail.
