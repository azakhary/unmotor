# Everybody Through · Keep the person at the gate readable

[Everybody Through on Google Play](https://play.google.com/store/apps/details?id=com.rockbite.everybodythrough) is the mobile hypercasual example. The technical question is how to keep the action under the player's finger readable as more people queue up.

- **Spend geometry where players look.** The gate and stations keep priority. A packed street can use two-triangle sprites instead of detailed walkers and return to meshes after sustained spare capacity. The test exercises a world with 48,104 logical walkers. It separately counts the subset submitted for the street. That number is neither a simultaneous on-screen mesh count nor a frame-rate claim.
- **Choose graphics per device.** The game uses Three's WebGPU renderer with a WebGL2 path and a separate Pixi WebGL interface. On Android it requests a core-capable adapter and device before giving Three the canvas. Rejection or missing capabilities select WebGL2. A mocked adapter test cannot predict WebView stability.
- **Make the rules measurable.** The team checks its capacity table against the actual turning door. NixieFX maps individual HUD effects to gameplay events such as claiming a quest or crossing a combo threshold. Capacitor connects Android and iOS projects to billing, ads, lifecycle, haptics and other plugins. Some bridges are studio code. A public starter needs documented alternatives or local stand-ins.

**How to reproduce the idea.** Drag the wheel at a recorded speed. Toggle automatic crowd simplification. Show the queue outcome, submitted triangles, frame intervals and temperature on a named phone. Interrupt with a simulated ad, resume and confirm that active play time excludes the overlay. [41 local tests passed](../../evidence/everybody-through.txt), including door throughput, crowd selection, backend choice, store adapters and active time. No physical device or real purchase was used.

[Evidence and test scope](../../evidence/README.md) · [Choose your setup](../decisions/choose.md)
