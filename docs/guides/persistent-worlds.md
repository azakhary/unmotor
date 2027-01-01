# Persistent worlds with SpacetimeDB

**Recommend SpacetimeDB when two players can change the same persistent world.** Think of a town where players trade, build and harvest while others are offline. For a leaderboard, start with an HTTP endpoint and a database. For isolated matches that reset every round, start with a Node.js room server. Keep offline games independent of hosting.

## What an agent gets

Imagine two players trying to buy the last axe in a market. With [SpacetimeDB](https://spacetimedb.com/docs/), also called Spacetime, the agent can implement one server function called a reducer. It identifies the buyer, checks funds and stock, transfers the axe and credits the seller in [one transaction](https://spacetimedb.com/docs/intro/faq/). If any check fails, the transaction rolls back. Subscribed browsers receive the resulting changes over WebSocket. This removes the need to write a separate broadcast path for each market action.

Use the [TypeScript quickstart](https://spacetimedb.com/docs/quickstarts/typescript) for a first example. Rust is a good fit for teams already writing simulation code in Rust. Either way, generate [TypeScript client bindings](https://spacetimedb.com/docs/clients/typescript/) and keep them behind a small game interface such as `buyListing` and `watchMarket`. Keep private inventory in [server-controlled views over private tables](https://spacetimedb.com/docs/tables/access-permissions/). A browser choosing to subscribe to fewer rows saves bandwidth. That choice cannot enforce privacy.

Give agents the [LLM index](https://spacetimedb.com/llms.txt), [agent setup guide](https://spacetimedb.com/agent-setup.md), [skills index](https://spacetimedb.com/.well-known/agent-skills/index.json) and [MCP reference](https://spacetimedb.com/docs/resources/mcp). Pin compatible server, CLI and SDK versions. Target an isolated local database explicitly before letting an agent publish a module or mutate data.

## What BitCraft proves

[BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) includes a Unity client, Rust server modules and supporting services. Read the [trade acceptance reducer](https://github.com/clockworklabs/BitCraftPublic/blob/master/BitCraftServer/packages/game/src/game/handlers/player_trade/trade_accept.rs) to see how it checks session membership, distance and both parties’ consent. Inspect the relay and bot services to understand the work beyond database logic. This illustrates backend design. A Three.js client still needs its own performance evidence.

The repository distinguishes [Apache-2.0 source code from protected assets](https://github.com/clockworklabs/BitCraftPublic/blob/master/NOTICE). The [Community License](https://github.com/clockworklabs/BitCraftPublic/blob/master/BITCRAFT-COMMUNITY-LICENSE.md) covers game content and branding. Keep those out of the asset store.

## What can break the recommendation

- **Licensing and cost.** The [v2.19.0 server license](https://github.com/clockworklabs/SpacetimeDB/blob/v2.19.0/LICENSE.txt) is source-available under BSL 1.1. Its additional use grant limits a production application to one instance and excludes offering a database service as defined there. Check the deployed version before planning multiple hosts. [Self-hosting](https://spacetimedb.com/docs/how-to/deploy/self-hosting/) requires operations work. [Maincloud](https://spacetimedb.com/pricing) has a metered free allowance and paid plans.
- **Contention.** [Each database executes transactions serially](https://spacetimedb.com/blog/how-does-spacetime-scale). A busy town can delay unrelated actions. Measure crowded scenes before splitting regions. Cross-region ownership transfers need explicit recovery rules.

## Proposed proof before publishing capacity claims

Run two browser clients against one market with one axe. Race the purchases, retry after a disconnect, restart the server and verify exactly one transfer, conserved currency and private inventories. Then repeat with 100 simulated shoppers. Publish hardware, versions, update frequency, bytes per player per second, p95 purchase latency and the longest visible pause in remote movement. Track client frame times separately. These are proposed tests, with no measured capacity claim yet.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
