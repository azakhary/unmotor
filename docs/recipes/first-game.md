# Make a game you can judge without reading code

Open the harbor and press **Beat the tide**. You have twelve coins. A ride costs three. Get the boat across three times before the tide comes in. Do nothing on the second attempt and wait for the loss. Restart, then return to the lab. The original sandbox trip should still be there.

## Ask for one visible change

> Give me a relaxed mode. Add two extra seconds of decision time per crossing. Keep the ticket price and boat speed. Show the original and new countdown. Run the tests and show me the exact files you edited.

At the default settings the timer starts at 20 displayed seconds. Two extra seconds per crossing should make that 26. The ride still takes 3.6 seconds and the balance after three paid rides is three coins. Those are observations you can check yourself. [The clock](../../examples/harbor/challenge.js) and [the trip](../../examples/harbor/trip.js) have separate responsibilities.

## How to get back to safety

Keep a known-working copy of the extracted project or create a local Git checkpoint first. Give the agent a new working copy. Compare both versions before keeping the edit. When the result breaks, keep your original intact and ask for the smallest change that explains the difference. The Reset button clears lab progress only. It does not undo code.

If a change introduces accounts, billing, real player data, public multiplayer authority or an unfamiliar dependency, bring in an experienced reviewer. A passing UI check does not establish correct server behavior.

## Share with another person

Run `npm run build`. Give the built folder to a trusted static host when you are ready to publish. Open its HTTPS address on a second device and make sure it works without your development server. A localhost link only works on the machine serving it. For a private rehearsal, send the source archive to a teammate and ask them to follow [the quickstart](../quickstart.md).

The sample includes the goal, cost, deadline, win, loss and restart. The design work still belongs to you. Decide whether the rhythm is fun before adding more systems.
