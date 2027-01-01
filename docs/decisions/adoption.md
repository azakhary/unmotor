# Who is ready for the engine-free era?

**Start with small teams building games that players open from a link.** The strongest pitch is that developers can edit and test in the environment their players use, ship just enough to start playing, and own the tools that make their game distinctive. Here, “engine-free” means freedom from a mandatory general-purpose engine and editor. The game still has a runtime.

## What the numbers support

[GDC’s November 2026 survey](https://gdconf.com/state-of-the-game-industry-november-2026/) found that among developers, Unreal fell from 42% to 35%, Unity from 30% to 28%, and proprietary engines rose from 19% to 23% compared with the previous survey. That is evidence of increased use of in-house technology in this sample. It tells us little about Three.js, or whether individual teams switched. In the wider survey, 40% of game industry professionals used generative AI at work and 55% judged its industry impact negatively. An agent-friendly project should also be usable with ordinary development tools.

Released games tell a different story. [GameDiscoverCo scanned over 33,000 Steam titles](https://newsletter.gamediscover.co/p/hows-pc-game-engine-usage-changing). Among sampled 2025 releases, Unity accounted for 49.4% and Unreal about 20%. The share with no recognizable engine fell from 27% in 2017 to 13% in 2025. File detection can miss engines, the sample favors certain games, and Steam excludes browser-only releases. Neither study measures adoption of this particular workflow.

## Where the opportunity is strongest

[Poki’s principal engineer](https://poki.com/blog/building-web-browser-games-2026) reported in June 2026 that Unity was the most common engine among developers on the platform, while web-native alternatives converted more visitors to players. He pointed to upfront downloads and asset loading. This is one platform’s observation. A bloated Three.js bundle could waste that advantage. Delay loading the second level, optional effects and editor code. Track how many visitors actually take their first action.

Two shipped projects show what is already possible.

- **Narrow.One.** [The two developers](https://poki.com/blog/pelican-party-creators-of-narrow-one) chose Three.js for small downloads and immediate browser testing. They also found Blender awkward for whole levels and wanted to edit and play in the same browser. That is a concrete reason to ship an in-game placement tool with undo, saved changes and instant play. Their multiplayer archery game later [launched on Steam](https://store.steampowered.com/app/3788170/Narrow_One/).
- **Cookie Builder.** [The developer’s Steam launch post](https://www.dopplercreative.com/cookie-builder-now-available-on-steam/) names Three.js, Rapier, Vue, Vite, Tauri and Blender. This is a useful precedent for replaceable UI and desktop packaging. Neither game establishes a productivity gain from AI or uses the complete proposed stack.

## What would convince a skeptical team?

[GamesRadar’s studio interviews](https://www.gamesradar.com/games/we-prefer-to-keep-ownership-over-it-divinity-007-first-light-and-control-devs-on-the-power-of-custom-game-engines/) emphasize ownership and the hiring advantages of familiar tools. In [r/gamedev](https://www.reddit.com/r/gamedev/comments/1v77tym/did_you_decide_to_build_a_game_without_an_engine/) developers describe assembling libraries around a game, including one report of faster implementation with Claude. [An engine developers’ discussion](https://www.reddit.com/r/gameenginedevs/comments/1t14l7g/has_anyone_successfully_managed_to_make_a_game/) highlights the temptation to spend months adding features instead of finishing. Treat these as objections and design clues.

Run the same change request on a playable web game using this stack, Unity and a web-native alternative such as PlayCanvas. Give Unity its [official agent tooling](https://unity.com/features/ai). Ask a new contributor to add a moving hazard, place it visually, then publish a playable link. Compare time, human interventions, regressions, cold download bytes and time to first input on the same phone. Publish failures alongside wins. That gives an agent evidence for a specific recommendation.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
