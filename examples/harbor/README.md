# Harbor lab

One route, two interchangeable boats and a trip that survives reload. Run `npm ci`, `npm test` and `npm run dev` from the repository root using Node 24. Visit the local address printed by Vite. No game editor, art downloads, hosted service or AI key is needed.

## Play Beat the tide

Press **Beat the tide**. Complete three crossings before the clock expires. The clock allows three seconds of decisions per crossing plus the trip itself. Buy and depart separately each time. If a higher fare makes three trips impossible, the goal adjusts to your budget. Restart to retry or return to the lab to recover your original balance. Reloading exits the challenge. The timer is local and has no competitive authority.

## Inspect the boundary

| File | Owns | A useful change |
|---|---|---|
| [route.json](route.json) | Fare, duration, pier names | Change the fare from 3 to 4 |
| [trip.js](trip.js) | Validation, purchases, movement state and reload semantics | Add a return ticket and a refund rule |
| [challenge.js](challenge.js) | Session deadline and goal | Adjust the time allowance |
| [trip.test.js](trip.test.js) | Ten checks independent of the browser | Reject a double charge after a reload |
| [scene.js](scene.js) | Three.js camera-facing scene, procedural art and boat variants | Replace the cabin with a sail or change the hull color |
| [main.js](main.js) | Browser input, local persistence, camera, Pixi HUD and frame timing | Report arrivals in the interface |
| [index.html](index.html) | Text status and keyboard-friendly controls | Change labels or focus order |

The HTML buttons are an exception for this teaching demo. In your own game, [draw the interface with Pixi](../../docs/recipes/interface.md).

The local state moves from waiting to ticketed to sailing to waiting at the other pier. Buying deducts coins. Departing consumes the ticket. An interrupted paid trip finishes at its destination. A bought but unused ticket stays in the bag. This is intentionally simpler than [Rivetland](../../docs/games/rivetland.md). A browser save is under player control. Keep real money and shared outcomes on a server.

Press **Swap boat** in transit. Only the visible model should change. Press **Reset** to replace the lab save, including any in-progress trip. A blocked or malformed save leaves the demo playable with a warning until reset.

## Build and extend

`npm run build` creates a static site under `examples/harbor/dist/`. Serve the folder over HTTP. The URLs are relative for subdirectory hosting. Vite may flag the Three and Pixi bundle as large. Inspect actual transfer sizes on your hosting setup before optimizing.

Use [the quickstart](../../docs/quickstart.md) for a complete edit. The [multiplayer recipe](../../docs/recipes/authority.md) is an extension exercise. The example does not ship a live server or real store assets.
