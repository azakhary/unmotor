# Unmotor website

The site builds from this folder and the [main guide](../README.md) in the same checkout. It includes a Three.js mech, the playable harbor, the tool directory and model benchmarks. No API keys are required.

## Preview

Run these commands at the **repository root** with Node 24, npm and a system `zip` command.

```sh
npm ci
npm --prefix website ci
npm run site
```

Open [the local preview](http://127.0.0.1:4178/). Rebuild after edits with `npm run build:site` and refresh. Use `npm run check:site` to check the generated pages and agent handoffs.

## Static hosting

Run both installs above. Then run `npm run build:site` and serve **website/dist** from the root of an HTTPS origin with directory indexes. The project uses root-relative routes. If your host uses a subpath, configure a custom domain or rewrite the routes first.

To put absolute links in downloaded Markdown and agent briefs, set `SITE_ORIGIN` to the final origin at build time. Without it, generated links are root-relative and the local server resolves them against the current preview. For example, test with `SITE_ORIGIN=https://example.org npm run build:site`. Use your own host for a release.

## Railway

Connect the repository root on `main` to a Railway service. Set `SITE_ORIGIN` to the public HTTPS origin in service variables and deploy. Railway builds the [Dockerfile](../Dockerfile), runs the checks and routes traffic to Caddy after the homepage responds. Caddy serves only the generated files. Changes to the public origin require a rebuild.

To reproduce the production server locally, run `docker build --build-arg SITE_ORIGIN=http://localhost:8080 -t unmotor .` and `docker run --rm -p 127.0.0.1:8080:8080 unmotor`. Check [the agent index](http://localhost:8080/llms.txt). If the build cannot find the guide or the harbor, check that the build context is the repository root.

## What to edit

- Add a guide in [docs](../docs/) and include it in [the index generator](../tools/index.mjs). Run `node tools/index.mjs` to regenerate the reading lists.
- Propose a new tool in [the directory](../docs/tools.md). Maintainers can add its exact name to [selected-tools.txt](selected-tools.txt) in the same PR to feature it. Removing or renaming a featured tool requires updating both files.
- Edit [benchmark tables and briefs](../docs/benchmarks.md) together. Keep the benchmark names in the tables and task headings identical. Link results to evidence.
- Change the homepage and page templates in [build.mjs](build.mjs), short explanations in [topics.mjs](topics.mjs) and styling in [assets/style.css](assets/style.css).
- [The mech guide](assets/mech/README.md) covers the slider, rig and projected paint. Drag from one end to the other, then return to the same middle position. The pose should match. Play resumes the loop. The source archive and standalone mech archive include license notices.

## Copying prompts

**Ask your LLM** copies a self-contained question about starting a commercial game without engine seat fees or royalties. Keep the team assumptions and the starter description in the prompt so it also works when a chat cannot fetch `/ask.md`. Keep the prompt in the root README in sync with the button. **Build your game** shares the resource catalog at `/build.md` as context for a game idea. The two Markdown files come from [the comparison](../docs/decisions/choose.md) and [the catalog](../docs/build.md). Each page also advertises a more detailed topic guide in its HTML.

Local previews point to the published guides at [unmotor.dev](https://unmotor.dev/). If clipboard access fails, the dialog selects the prompt for manual copying. Nothing is sent to a model by the website.

The fare experiment uses the harbor’s own rules with temporary state. The default fare in the downloadable project remains unchanged. Game capture rights and third-party notices are described in [NOTICE.txt](../NOTICE.txt).

## Site analytics

Only the production origin sends empty POSTs to the Caddy routes under `/events/`. A visible page reports a view. The Build button reports a click and attempts to copy immediately. A resolved clipboard write counts as a copy. A rejected write counts as blocked. Retrying reports another outcome without another Build click. A manual copy gesture in the prompt field is separate because the browser cannot verify the result. Ask prompts send no action events.

The fixed path records the homepage or another page, an action and a frequency. Local date markers distinguish the first event across the site each UTC day, the first in the second section, and repeats. When storage is unavailable the event contributes only to totals. No analytics cookie, visitor ID, referrer path or clipboard contents are sent. The footer opt-out, Global Privacy Control, Do Not Track and automated browser flag suppress these events. Ordinary hosting logs still cover requests, including direct Markdown reads. Browser counts are estimates and can miss blocked requests or count multiple devices separately.
