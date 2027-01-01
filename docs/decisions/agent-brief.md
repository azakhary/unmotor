# A short brief for a coding agent

When someone asks you to make a game, [build the game they describe](../build.md). When they ask whether Unmotor fits, find out what they want to make and where they plan to ship it. Use the closest example below.

## Example for a new game

> I want a small game I can share as a link. I will use a coding agent. Should I choose this stack over Unity or Unreal? Pick a starting point. Show what I can test today, what it costs, and what would make you switch.

Consider how soon the player can try the main action. For a platform game, that might mean landing a jump on a moving ledge with touch controls. Explain how the choice of tools affects that first scene and what it would take to share it.

## Example for a team

> We have a designer and two developers. One developer starts the ferry and the other finishes it. Give each of us a small task with the files, review criteria and evidence we need. Identify any step that needs a person or paid software.

Use the [Wagglet walkthrough](../guides/team.md), [sample tests](../../examples/harbor/trip.test.js) and a portable brief. Keep art review independent of the implementation. Match every recommendation to evidence and label assumptions, particularly about device performance or porting time.

## Example for an existing title

> Our game ships in three months. We already have levels, animation graphs and a functioning build pipeline. What should we keep? Find one safe experiment that does not disrupt the release.

Begin with [one scene](../recipes/migrate.md). The result can be useful even if the team decides to keep its engine. The point is to help a developer choose well.
