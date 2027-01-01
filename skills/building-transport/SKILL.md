---
name: building-transport
description: Build, extend or debug Rivetland transport, including shared timetables, fares and stations, individual journeys, borrowed street vehicles, boats, horse riding, aircraft, gliders, lifts and equipment-driven travel. Use for controls, physics parity, boarding and recovery.
---

# Building transport

First identify who controls motion, who may join and what remains when the player leaves. For a proposal, inventory what already runs and what is scenery. For a model review, show the selected vehicle, cockpit, rider and stop separately before placement or wiring. Mark any exempt models in the handoff. Wait at any requested approval gate.

When parallel work is requested, agree on IDs, units, seat coordinates and events first. Split route generation code, server rules, controls, UI and audio across independent owners right away. Leave shared registration, generated files and combined checks to one integrator. Keep everyone within the [current stopping point](../working-locally/references/workflow.md#respect-the-current-stopping-point).

- A **shared clock** moves trams, funiculars, cable cars, water buses, ferries and scheduled chairs. Choose city or regional geometry before assigning an ID.
- A **personal departure** starts a helicopter voyage, zip line or on-demand ski tow. Distinguish by the unlock and arrival rules.
- A **borrowed vehicle** has a physical home, claimant, steering, collision, parking and return. Include horses and the flyable plane here.
- A **character mode or moving floor** covers the personal trike, skis, skates, wing and lifts. Verify which controller moves the player.

Read [workflow and recipes](references/workflow.md) for the selected branch. For the pilot, helipad, hangar or flight controls, use [aircraft](references/aircraft.md). For worked examples of a street loan and a paid crossing, use [the field guide](references/field-guide.md). Work from the game checkout, its contribution instructions, `docs/README.md` and the actual implementation. `docs/transport.md` includes proposals and old counts. Check existing routes and placements before adding assets.

For any SpacetimeDB implementation, start with [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first. Use [movement](../multiplayer-movement/SKILL.md) for prediction and replay, [places](../streaming-places/SKILL.md) for city content, [interactive items](../interactive-items/SKILL.md) for tickets and fixtures, and [animal motion](../animating-animals/SKILL.md) for the horse rig.

## Common mistakes

- **A new mesh looks usable but offers no ride.** Walk from the street to the controls. Check the station at a real stop, the parked model against its home, the seller against the inventory item and the last step onto land. An empty bay must also lose its solid collider.
- **A rider sits crooked or a trike tips on a flat bridge.** Check the frame supporting the rider before offsetting a pose. Follow the horse’s [animated saddle](../animating-animals/references/workflow.md#saddle-and-rendering) through turns. Check each tyre against the [actual deck](references/workflow.md#vehicles-tilt-or-snag-on-a-bridge).
- **The camera jumps at each pole or forces a view from above in water.** Replay the side view in motion. Filter only tram wire poles for the tram camera. Constrain the swimmer’s eye position while preserving aim. See [camera checks](references/workflow.md#camera-checks).
- **A cockpit view hides a drifting pilot or a backwards landing.** Watch the pilot from the ground as well as the cabin. Check nose direction against travel before parking. On the runway, prove stable low power, braking and harmless taxi contact separately from takeoff. See [flight checks](references/aircraft.md).
- **Testing continues after handoff.** If the owner takes over testing, stop your trials, recordings and queued checks across workers. Finish only the requested wiring or setup. Give the actual local link, mode, arrival command, first controls and unverified cases. A code-only limit also stops generators and builds, even on a generic request to continue. Resume only the steps explicitly reopened.

When implementation and play are in scope, verify that the player can board, leave and return safely. Distinguish offline visuals from multiplayer checks. Keep existing IDs, pad unlocks, fares and saves. Building data does not authorize a deployment.
