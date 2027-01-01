# Two ways to measure the current road

Use the bundled read-only editions of the project survey tools from a trusted Rivetland root, on Node 22.18+ with game dependencies installed. Set `ROUTES` to the absolute path of this skill directory. They load checkout code and read project data. They can live outside the checkout. Start with a fresh directory and keep the first results unchanged while comparing a proposed edit.

```sh
STUDY=$(mktemp -d)
node --experimental-strip-types "$ROUTES/scripts/survey.mjs" ash tower inn southwood > "$STUDY/baseline.json"
node --experimental-strip-types "$ROUTES/scripts/hunting-grounds.mjs" ash tower inn southwood > "$STUDY/ground.json"
```

**What is available now?** The [compiled survey](../scripts/survey.mjs) joins catalog quests, links across areas, NPC homes, shops, species and nodes. Read `warnings` before `summary`. Check for missing or stale contacts, drafts, one-sided records and changed handoffs, requirements, journal text or rewards. The survey compares quest fields, prerequisites and ordered objectives, resolving named courses and approach coordinates. It also flags differences between authored and compiled camps. Resolve those before using a clear hunting report to describe the game. Check item sources, scripts, runtime gates and actual positions separately.

A catalog stamp identifies the input to this comparison. It cannot prove the running server uses that input. A linked job may bring a player home from another region. `summary` counts locally owned jobs and their contacts. `linked` shows direct outside dependencies and jobs touching local contacts. Survey the other owners too, follow the graph through to the start and check gates in code.

Try `node "$ROUTES/scripts/survey.mjs" emerald-office` for Slate. The north-gate build has 32 local records plus the inbound `By Hand` from `westgate`. One character cannot finish both answers to the storage offer. The 200 local actor rows represent 199 residents because Otmar has mutually exclusive posts. Confirm `phase` and the identity before merging records. Two people may simply have the same name. See [gated hubs](gated-hubs.md).

**What will the hunter run into?** [Hunting grounds](../scripts/hunting-grounds.mjs) uses authored camps and the available ground. A draft report or a missing model is provisional. Check `draft`, `warnings` and stderr. The tool needs `public/world/index.json` and its baked tiles. Without them, report which ground checks remain open. Review every home, the number of straight paths tested, their blockers and clearing conflicts. With valid JSON the tool exits 1 for an obstructed home, a tree hit between homes in a camp with `protectedHomes`, or a trunk in a protected clearing. Review `other` and unprotected camps even on exit 0. A shared circle lacks individual home assignments, so sample placements there separately. A pairwise obstruction can leave a longer route open. Confirm that route from the player's approach and check the retreat during combat.

Keep stale and edited outputs separate. Once compilation is in scope, refresh affected owners under [the route workflow](workflow.md), rerun into a new directory and compare prerequisites and available work alongside geometry. A marker on the map proves neither reachable dialogue nor enough targets for two groups. For streets, eye-level views or a settlement slope use the [site survey](../../building-cities/references/site-survey.md).
