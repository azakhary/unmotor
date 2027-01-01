# Why the stack works

A game engine usually answers two questions at once. What runs the game? What environment will the team use to make it? Unmotor lets a team choose those answers separately.

Imagine building a port town. The designer needs to place a pier. The programmer needs to sell a ticket. The artist needs to know where a passenger’s feet land when the boat turns. Give them one small, reliable world they can all inspect. Let an agent build the controls that answer those three questions.

## Own the decisions that make this a game

A general scene editor can move the pier. Your own lab can tell the designer whether a boat still reaches it. A human gets a red marker on the deck. A coding agent gets a failing check naming the same pier. Both use the same geometry and rule.

You still borrow a great deal. Three.js draws 3D geometry. Pixi draws menus. Blender creates models. A backend handles shared state. The value of the agent is its ability to connect those parts at the scale of a feature. Start with the simplest possible connection and write a check before asking it to automate more work.

## Make each tool earn its place

Competition between tools helps when a replacement has a clear job and a test it can pass. A second artist can supply a boat if the game specifies its scale, seating points, animation names and budget. A new VFX editor is useful when it can produce a burst that appears on the correct frame. A new transport is worth keeping if remote players move better under the same network conditions.

A collection of packages alone gives no such guarantee. Pin versions, keep the source art, record migrations and publish small compatibility exercises. Record the cost of repairing the connections after an upgrade. A stack with fifty unowned integrations will quickly consume the time an agent saves.

## Give people a way to say yes

A first-time developer can [play the example and request a visible change](../recipes/first-game.md). An experienced team can [test a second agent taking over](../guides/team.md). A technical lead can [compare the cost and result](measurement.md) against the team's current pipeline.

Start here if you want the fastest route **to a decision you can reverse**. Try a small interaction in your target browser. Keep the portable models, rules and tests even if you later choose a different host. A team with an existing shipping pipeline should run that test outside the critical path.
