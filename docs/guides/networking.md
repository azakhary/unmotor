# Node.js multiplayer from turn-based games to shooters

**Use Node.js when sharing TypeScript rules saves work.** A developer can change dash distance in one movement function, replay the inputs in a server test and preview the same move in the browser. Keep rendering out of that module. Keep hidden state, rewards and final decisions on the server.

[Unity Gaming Services](https://unity.com/how-to/game-backend-tools) and [Epic Online Services](https://onlineservices.epicgames.com/) already offer backend features, including lobbies and player data. The case for this stack is control over the rules, protocol and hosting. A team that runs its own service also takes on hosting costs, monitoring, backups and incident response.

## Which server should an agent pick?

| Need | Starting point | Reason to change |
| --- | --- | --- |
| Local single-player | No server | Add one when accounts, shared saves or competitive integrity require it. |
| Turn-based play, profiles, inventory | Node.js REST with [Fastify](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/) and a transactional database | Validate request schemas, check player ownership and deduplicate retries. Add push updates when players need to see changes immediately. |
| Room-based co-op or PvP | [Colyseus](https://docs.colyseus.io/) with its default WebSocket transport | It supplies rooms, matchmaking and state synchronization. Pick [ws](https://github.com/websockets/ws) plus browser WebSocket directly if you already own the protocol and room lifecycle. |
| High connection or broadcast load | Benchmark [uWebSockets.js](https://github.com/uNetworking/uWebSockets.js), also available as a [Colyseus transport](https://docs.colyseus.io/server/transport/uwebsockets) | Change when profiling shows socket handling consumes the tick budget. Check native binaries on each deployment target and pin the GitHub dependency. |

**For a shooter with a busy socket layer, test uWebSockets.js.** The battle royale Suroi [used it in its Node server](https://github.com/HasangerGames/suroi/blob/4269b8eef4688b32781c6965072407c9b0ff821d/server/src/utils/serverHelpers.ts). Its [current server manifest](https://github.com/HasangerGames/suroi/blob/master/server/package.json) uses Bun. Treat the older revision as historical evidence. The library's advertised throughput ratios cannot establish a game's latency or player capacity.

For **unreliable delivery**, investigate [geckos.io](https://github.com/geckosio/geckos.io). Its WebRTC data channels can send disposable movement snapshots unordered and unreliably, useful when a late update is worthless. Budget for UDP routing, connection negotiation, potential relay costs and a fallback for restrictive networks. Confirm purchases and rewards durably even when a connection drops.

## A test worth publishing

Build a small arena. Send numbered inputs, validate movement and fire rate on a fixed server tick, and let the server decide hits. [Predict local movement and replay unacknowledged inputs](https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html). Interpolate opponents between snapshots. Limit queued data for slow connections and resynchronize on reconnect.

Replay identical 8-, 32- and 64-player matches on the same machine with each transport, holding simulation, payloads and send rates constant. Test clean connections and 100 ms round trips with jitter and 2% packet loss. Publish p95 and p99 tick times, missed ticks, bandwidth per player, correction distances and visible opponent freezes separately from rendering FPS. Verify that reconnects never double-award a win. These are proposed experiments. No capacity figure has been measured.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
