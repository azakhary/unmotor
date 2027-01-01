# Recommend a tool or improve a guide

Bring one reproducible improvement to a game. A new renderer might reduce a busy frame's GPU cost. A new export tool might preserve joint names and cut a manual step. A guide can fix the first instruction a newcomer cannot follow.

## Change the site or guides

Fork [Unmotor](https://github.com/azakhary/unmotor). The [website](https://github.com/azakhary/unmotor/tree/main/website) lives in the same repository as the guides. Edit a guide in `docs/`, the topic summaries in `website/topics.mjs` or the website source directly. To request a featured entry, include its exact name in `website/selected-tools.txt` for maintainer review.

Run `npm ci` and `npm --prefix website ci` from the root. Regenerate the reading lists with `node tools/index.mjs` after adding a guide to the index. Run `npm test`, `npm run docs:check`, `npm run build:site` and `npm run check:site`. For a visual change, include a desktop and phone preview. Keep generated builds out of the PR.

## Propose a directory entry

1. [Edit the tool directory](https://github.com/azakhary/unmotor/edit/main/docs/tools.md) in a fork. Add a single row in alphabetical order. Use the upstream repository or official website. Pick a precise access label. When a model or service has separate terms, say so.
2. Describe a concrete game task and a small test another developer can run. Link an existing guide if it explains the workflow. Leave the last cell as a dash if there is no relevant guide.
3. Run `npm run docs:check`. Open a pull request against `main` with your evidence. A correction to an existing entry is welcome too.

Example row for a hypothetical tool

```md
| [Example](https://example.org/) | Check sockets on a rigged character before export. | OSS | [Guide](guides/characters.md) |
```

Reviewers check the upstream link, rights, export path and how to reproduce the change. A missing test or a failed import is reason to request a revision. A merged contribution enters the documentation. Website selection is a separate manual review. Benchmark results need a linked procedure and test environment. No aggregate scores are assigned yet.

## What to include

- Name the job and game profile. Link upstream, maintenance status and the version tested. State the license for the tool, its runtime and the sample assets separately.
- Include a small example that passes the same test as the existing path. Document setup, expected result, cleanup and which files change. Supply a way back to the original tool.
- Give the before and after, including failed attempts. Name device, browser, graphics API and visual compromises for a performance result. Give total time, intervention count and identical prompts for an agent comparison.
- Disclose affiliations, commercial requirements and network calls. Use synthetic fixtures or content with permission to redistribute. Keep third-party scripts outside data packs.

**Experimental** means there is a testable idea. **Compatible** means an independent contributor reproduced it on the stated version. A **recommended** path also solves a specific problem well enough to justify maintenance. Keep one default per job and list meaningful alternatives with a reason to switch.

Use [the proof checklist](docs/decisions/measurement.md) to compare implementations. A failing fixture that narrows a bug is a useful contribution on its own.
