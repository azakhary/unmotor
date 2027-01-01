# Build an editor for one question

A ferry designer needs to know whether passengers can walk onto the deck. Start by showing the actual boat in the actual game. Add a development-only panel for pier position, heading, reach and tide. Keep the full world editor out of the player download.

## Store the decision

Give a pier a permanent ID, position in metres, rotation in radians and a reference to its supporting geometry. Keep an edit history of changed fields and the previous values. Both drag operations and agent edits must call the same validator. Snap only on the axes the designer controls.

**First useful button · Test boarding.** Project a sample passenger from the approach path to the deck. Check slope, width and headroom at the turn. Draw a red mark at the first obstruction and show the offending asset ID. A CLI invocation should return the same failing step. A second button should run both directions.

Write accepted changes in stable order. Group a drag into one undo step. Reject a save when a teammate has changed the same object since it was loaded. Make references portable. A model that exists only in the designer's browser database is invisible to the next checkout.

## Try to break it

Rotate the pier 180 degrees, shrink its reach and put a crate across the approach. Confirm that the live preview and the build fail for the same reason. Undo the changes and run the crossing again. Rebuild both server and client geometry when the deck moves.

The [geometry guide](../guides/geometry.md) covers the model handoff. [Production gaps](../guides/production.md) covers navigation and collaboration. This design is an extension to the simple route fixture in the harbor.
