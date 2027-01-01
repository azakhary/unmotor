---
name: building-cities
description: Plan, build and polish a Rivetland city, village, district or landmark from site survey through concept studies, massing, street and façade modelling, city compilation, scenery baking and playable route checks. Use for Alder, Goon City and similar location work, including organizing an architectural art team.
---

# Build a place players can reach

Start with the requested scope. An art critique ends with observations and likely causes. A map study ends with a measured proposal. A single shopfront can start at the façade contract. A district rebuild starts outside its boundary. Confirm the active checkout, place, edition and authorised changes. In Rivetland read `AGENTS.md`, `docs/README.md` and the location page, then check the latest approved drawing and corrections. Preserve the original brief when recording new decisions. Use the [site survey, placement inventory and camera draft](references/site-survey.md) to see what stands there now.

- [Design and build](references/workflow.md) covers surveying, small settlements, Alder's procedural rows, Goon City's address-by-address build, Nano Banana studies, GPT planning, Claude art handoffs, modelling, registration and street polish.
- [Compile and verify](references/landing.md) gives the change-dependent bake order, local isolation, route and performance checks, and failure recovery.
- [Field guide](references/field-guide.md) covers local identity, measuring a reference layout, working door packets, street defects and player routes.

Freeze a real site before designing a detailed asset. One plan determines position, levels, entrances, room schedule and clearances. Choose one representative street, build both sides of one doorway and compare the **same view** to its study before scaling the approach. Preserve explicit review stops. If only the topology may change, use the existing models. When a brief expands from one site to its whole settlement, update the same task, drawing and delivery checklist. Keep the requested branch and review order.

## Common mistakes

- **The right landmarks in the wrong order.** Face both plans from the actual arrival towards the first objective at a common scale. Mark the first turn, climb, guide's post and door before moving anything. Recheck them on the compiled map.
- **One approved building sets the style of every street.** Check [unlike spaces](references/field-guide.md#freeze-the-drawing-without-freezing-the-art) against the local brief before commissioning a batch. Withdraw rejected studies from the active drawing and every affected assignment.
- **The village has become a fair.** Return to the original studies. Keep its empty yards and modest trade. Bring it to life with a few people working, a lit forge and crops that respond to the player. Save crowds and decorations for the locations that call for them.
- **Handsome new frontages beside old boxes.** Compare black silhouettes of a house, its roof, path, steps and bank to the study at both detail levels. Inspect the full placement inventory for old families, back lanes and reused platforms. Repair the recipe before adding trim. See [scenery](../modeling-scenery/SKILL.md).
- **A plan or gallery looks finished while the street fails.** Check one real approach with a visible shop interior, its road, adjoining pavement, stairs and nearest props. Photograph the original angle in the intended weather. [Follow the advertised activity](references/landing.md#from-arrival-to-an-activity) all the way to its outcome. Mark unplayed parts explicitly.
- **Polishing past handoff.** Freeze accepted work, cancel your redundant captures and queued checks, and leave other sessions alone. When the owner takes the playtest, deliver the [exact playable link and first action](../working-locally/SKILL.md) at the agreed stage.

Give each visible object its actual position and a low-detail version there. Keep the same mass, colour and primary silhouette. Never fill distant gaps with fictional towers or a painted skyline. Before writing place content, read `skills/adding-to-a-place/SKILL.md` in the game. Reach local assets and behaviour only through their owning `src/places/<place>/` pack. Ash Mill uses the starting kit. See [streaming](../streaming-places/SKILL.md) for pack setup, rehearsal and download budgets.

Coordinate doorways with [interiors](../furnishing-interiors/SKILL.md), ground with [terrain](../shaping-terrain/SKILL.md), routes with [transport](../building-transport/SKILL.md) and [quest design](../designing-quest-routes/SKILL.md), and schedules with [residents](../creating-npcs/SKILL.md). For changes to server behaviour start with [networking](../spacetime-networking/SKILL.md), checking the corresponding [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) code first.

Deliver the design decisions, affected IDs, matching before/target/actual views, what was compiled and played, unresolved mismatches and next owner. Be explicit about local versus deployed state. An art pass grants no permission to replace homes, restart a shared game or publish.
