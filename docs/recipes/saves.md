# Keep an old save working

An update changes the meaning of existing data. Make that change explicit. Keep a schema version separate from the app version, a small fixture for each supported format and a stable ID for every inventory item and quest.

## A concrete upgrade

The [ferry](../../examples/harbor/trip.js) currently stores a boolean ticket. Suppose the next version adds two destinations. Replace a true ticket with one voucher for the original route from the saved pier. A paid crossing has already consumed its voucher. Recover that trip under the old rule before converting it. Do not silently turn an interrupted paid trip into an extra voucher.

1. Read a copy of the old value and validate it. Distinguish a missing save, malformed data and an unknown newer version. Keep the original when an upgrade fails.
2. Convert one version at a time without network calls or UI events. Store the target version with the result. Preserve unrelated progress.
3. Write a separate candidate, read it back, validate invariants, then atomically select it using the storage system's transaction support. Keep an explicit rollback path.
4. Run the conversion twice. The second run must leave the first result unchanged. Interrupt after writing the candidate and verify that the old state is still recoverable.

For shared inventory, keep the server authoritative and require a revision check before committing an update. Distinguish balance from animation. A reward already granted should survive a closed screen without paying again.

See [Repopulation](../games/repopulation.md) for examples of migration and client/server catalog checks. The harbor’s Reset button is a lab convenience. A production reset needs a separate user decision.
