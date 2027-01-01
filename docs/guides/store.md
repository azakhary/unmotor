# How to build a compatible asset pack

**Design proposal.** This is a specification for creators. The store and installer are planned. The local harbor uses two procedural boat designs and ships without a catalog.

Ask an agent to “find a chest under 500 KB that opens, place it against the wall, and trigger a burst when I loot it.” Today, even a beautiful model often leaves the developer guessing where the hinge sits, which way the lid swings, what the animation is called and whether the effect fits the phone’s budget. **Make those answers searchable and test them in the game.** That’s a reason to use this store even if the original art is available elsewhere.

## What ships first

Start with one coherent room, a character with locomotion, an interactive chest, a pickup, a NixieFX burst, a Pixi HUD and a sound cue. Ship them together and individually. Include a second interchangeable chest from another creator. An artist should be able to replace it without touching gameplay code. Use a shared attachment point, interaction bounds and an animation named `open`. Add a second kit in another style only after this works.

One reviewed Git manifest generates the website, downloadable JSON index and CLI search results. Host immutable assets separately. Show a live preview with the same renderer as the starter, credit the creator, link the source, show measured costs and offer **Download**, **Copy install command** and **Try in room**. Keep downloads anonymous. Defer checkout and paid submissions until creators ask for them.

## Which files qualify

Borrow [Godot’s review model](https://docs.godotengine.org/en/stable/community/asset_library/submitting_to_assetlib.html). Reviewers check compatibility, provenance and whether the license in the files matches the listing. For the first kit, use original art released under CC0 by its owners and verified CC0 files. Record the exact file, author, source, license evidence, modifications and review date. Check every dependent texture, sound and likeness. [CC0](https://creativecommons.org/publicdomain/zero/1.0/) leaves trademark and third-party privacy rights intact.

- [Quaternius Ultimate Space Kit](https://quaternius.com/packs/ultimatespacekit.html) lists 92 models, glTF and CC0. Inspect the actual archive before selecting pieces. Only part of its [animation library](https://quaternius.com/packs/universalanimationlibrary.html) is free to download.
- [Poly Haven](https://polyhaven.com/license) explicitly permits asset redistribution. Render new thumbnails and write original descriptions. Its site terms protect example renders and copy. Its [live API](https://polyhaven.com/our-api) requires visible credit and a unique User-Agent.
- Keep [Fab Standard](https://www.fab.com/eula) and standard [Unity Asset Store](https://unity.com/legal/as-terms) purchases out of the public kit. Permission to embed an asset in a commercial game does not grant standalone redistribution. Unity’s Appendix 1 §2.2.1.1(g) also restricts AI inputs without express authorization. Keep such files out of agent ingestion.

## Proposed record and installation

This fictional draft illustrates the fields. Reject placeholders at publication.

```json
{
  "schema": 1, "id": "demo/chest", "version": "1.0.0",
  "author": "Example Artist", "source": "<origin URL>",
  "license": "CC0-1.0", "evidence": "<review record URL>",
  "file": {"url": "<immutable URL>", "sha256": "<digest>", "bytes": 327680},
  "format": "glb", "triangles": 2100, "textureMax": 512,
  "units": "m", "pivot": "floor-center", "clips": ["open"],
  "anchors": ["loot"], "boundsM": [0.8, 0.6, 0.5],
  "dependencies": [], "tested": ["<starter version and report URL>"]
}
```

Treat descriptions as data. Reject scripts, external references and oversized decoded resources. Validate GLB with the [Khronos validator](https://github.com/KhronosGroup/glTF-Validator), then load, animate and unload in an isolated starter. Measure memory and frame time on a named phone. Publish the report alongside each version. The installer checks hashes, writes local assets, credits and a lockfile, and refuses to overwrite edits. Flag withdrawn versions with a reason and replacement.

## Launch gate

Two independent agents must each build the room from a clean checkout, swap the chest, trigger the burst once, and reproduce it offline after installation. A maintainer must demonstrate a takedown and a failed checksum. Publish the attempts, time, human interventions and device measurements before recommending the store.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
