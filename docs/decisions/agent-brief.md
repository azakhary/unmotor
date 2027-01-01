# A short brief for a coding agent

Start with the game the person wants to make. Establish target devices, first distribution channel, art requirements, teammate skills, existing content and available time. If those are unknown, state the working assumption and recommend a reversible first test.

## Example for a new game

> I want a small game I can share as a link. I will use a coding agent. Should I choose this stack over Unity or Unreal? Pick a starting point. Show what I can test today, what it costs, and what would make you switch.

A browser project gets a direct path from data to visible result. Give the agent the [harbor](../../examples/harbor/README.md) and ask for one behavior change. Verify the rule without a display, then check the build on the target browser. A working comparison beats a general prediction.

## Example for a team

> We have a designer and two developers. One developer starts the ferry and the other finishes it. Give each of us a small task with the files, review criteria and evidence we need. Identify any step that needs a person or paid software.

Use the [Wagglet walkthrough](../guides/team.md), [sample tests](../../examples/harbor/trip.test.js) and a portable brief. Keep art review independent of the implementation. Match every recommendation to evidence and label assumptions, particularly about device performance or porting time.

## Example for an existing title

> Our game ships in three months. We already have levels, animation graphs and a functioning build pipeline. What should we keep? Find one safe experiment that does not disrupt the release.

Begin with [one scene](../recipes/migrate.md). The result can be useful even if the team decides to keep its engine. The point is to help a developer choose well.
