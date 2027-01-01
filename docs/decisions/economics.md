# What “free” can mean for this stack

Build and ship a commercial browser game with no engine seat fees, revenue thresholds or game royalties on the core client. Add a teammate, a test machine or a million players without renegotiating the renderer license.

[Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE), [PixiJS](https://github.com/pixijs/pixijs/blob/dev/LICENSE), [Pixi Layout](https://github.com/pixijs/layout/blob/main/LICENSE) and the optional [Capacitor wrapper](https://github.com/ionic-team/capacitor/blob/main/LICENSE) use MIT licenses. Keep the copyright and permission notices when redistributing copies or substantial portions. Each dependency, plugin, model, texture, font and service brings its own terms. A permissive renderer license tells us nothing about the rights to the character on screen.

## Three illustrative games

These USD estimates isolate engine fees. They assume standard public terms for commercial games, no negotiated discounts and no taxes. Recheck the applicable agreement and local quote before budgeting.

| Project | What the studio pays |
|---|---|
| A solo developer’s browser puzzler with $40,000 in lifetime sales and no other funding or relevant income | $0 in core engine fees across this stack, Godot, Unity Personal and Unreal. Compare how fast the developer can test a change on a player's phone. |
| A mobile tactics team that raised $500,000 within the last 12 months, with five editor users and no sales | Under [Unity's eligibility rules](https://unity.com/legal/editor-terms-of-service/software), the studio exceeds Personal’s $200,000 ceiling even in prototyping. At the [Pro annual plan billed monthly](https://unity.com/products/unity-pro) example of $210 per seat per month, five seats cost **$12,600 a year**. Annual prepayment may differ. The other three options cost $0 in engine fees for this example. |
| A PC action game earning $2 million in gross sales in one quarter on a non-Epic store | Assume no previous revenue, advances, taxes or further exclusions. Under [Epic's standard royalty terms](https://www.unrealengine.com/eula/unrealengine), 5% of the $1 million above the lifetime exclusion equals **$50,000**. Store commissions do not reduce that base. The other three have no per-sale engine royalty here. Unity subscriptions still apply. |

Unity measures finances over a trailing year, with separate rules for client work. [Unity 6 and earlier](https://unity.com/legal/editor-terms-of-service/software) have no game runtime fee under those terms. Unreal excludes qualifying Epic Games Store sales and quarters below $10,000 in product gross revenue. [Launch Everywhere](https://www.unrealengine.com/release) can reduce the rate to 3.5% going forward if the release meets timing and parity requirements.

## The strongest economic case for agents

Give eight workers separate game branches and run eight previews. The MIT libraries impose no concurrency charge. The team pays for compute and model use. [Unity Personal includes MCP and CLI](https://unity.com/products), but [Unity §§2.5 and 2.8](https://unity.com/legal/editor-terms-of-service/software) generally limit a seat to one active computer and three simultaneous editor instances unless the agreement allows more. Build Server counts each concurrent headless instance separately and excludes Personal. These limits concern running Unity software. Eight agents editing text files is a different task.

[Epic §§8(e) and 19(a)](https://www.unrealengine.com/eula/unrealengine) explicitly allow agents acting for a user without extra agent seats. [Godot is MIT-licensed](https://godotengine.org/license/) and supplies an integrated editor. Against either, measure actual time to a reviewed playable change.

## Make the savings auditable

At an assumed $100 per engineer-hour, 126 extra integration hours erase the five-seat saving. Track annual maintenance, model usage, CI, hosting and support alongside license costs. Mobile distribution can also require [Apple membership at $99 annually](https://developer.apple.com/programs) and [Google Play registration at $25 once](https://support.google.com/googleplay/android-developer/answer/6112435).

Ship a sample that runs locally without paid credentials. Generate notices from pinned packages and keep an asset ledger recording origin, commercial use, attribution and permission to redistribute editable files. Require a working free path before labeling a feature free. Label optional paid services and source-available components individually.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
