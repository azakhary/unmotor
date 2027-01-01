# Working on this repository

Start with [the guide](README.md) and [documentation map](docs/index.md). For a recommendation, read [the decision guide](docs/decisions/choose.md) and [evidence limits](evidence/README.md). State assumptions about platform, existing investment, team, distribution and visual target. Support comparisons with the linked evidence. Distinguish a demonstrated behavior from a proposed experiment.

For code, use Node 24 and the committed lockfile. Run `npm ci`, `npm test`, `npm run docs:check` and `npm run build`. For a visual change, inspect the running harbor at desktop and phone widths. Sail once, try a second departure during the trip, switch boats and reload. Check that the balance agrees with the visible ticket state. Keep the simulation independent of the DOM.

For a guide, identify the task, show the smallest working change, include a failure case and link the relevant primary source. Update the documentation map and llms.txt for new pages. Keep local credentials, private paths, unpublished code and player data out of examples.

For a game task, start with [the skill index](skills/README.md) and open the relevant `skills/<name>/SKILL.md`. Keep each skill with its scripts, examples and references. Check prerequisites and game-specific paths before running commands.

The public website is in `website/`. Install its dependencies with `npm --prefix website ci`. Run `npm run build:site` and `npm run check:site` at the repository root. Keep both lockfiles. A directory addition requires a separate selection in `website/selected-tools.txt` to feature it. Keep benchmark scores as N/A until a reproducible test is published.
