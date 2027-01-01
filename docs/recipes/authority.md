# Turn a local ferry into a shared service

The [example](../../examples/harbor/README.md) gives one player a browser save. To share a crossing, move inventory, route time and berth assignment to an authority. Keep camera, motion interpolation and button labels on the client. The protocol below is a design exercise.

## Agree on the contract

A request carries a unique request ID, stop ID and proposed sailing ID. Derive the player identity from the connection. The server selects the fare, allowed origin, ticket type and timestamp. It checks the player is close enough and the vessel has room.

Store a result keyed by player and request ID so retries return the same booking. A reservation belongs to one scheduled departure. At departure, recheck the ticket and consume it in the same transaction that marks the crossing paid. Ignore a delayed callback if its reservation or timer ID no longer matches. Freeze the paid trip’s destination until arrival.

## Ship the smallest observable test

| Event | Expected outcome |
|---|---|
| Two players request the final seat | Exactly one reservation succeeds |
| A client retries after losing its reply | Same reservation, same inventory |
| A rider has a ticket from the other pier | No ticket consumed, no sea spawn |
| Disconnect before payment | Recover at the origin |
| Disconnect after payment | Finish the paid leg once |
| Server restarts | Rebuild pending deadlines from durable records |

Render the authoritative outcome in the [HUD](interface.md). If the client predicts boarding, show it as pending. Do not grant a durable reward until confirmation. Test under jitter and compare server arrival, received state and the actual visible movement.

Use [Node rooms](../guides/networking.md) for isolated trips or [SpacetimeDB](../guides/persistent-worlds.md) when riders share inventory and a persistent town. [Rivetland](../games/rivetland.md) illustrates the latter.
