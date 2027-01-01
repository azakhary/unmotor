# Can a fresh agent make a change from one link?

**Yes, for the harbor trial.** On 1 January 2027 a fresh coding agent received the site's start guide link and an assignment. It followed the download link, extracted the project into a new temporary directory, changed only the route data, and ran the tests and a production build. It had no prior conversation or project checkout.

| Step | Observation |
|---|---|
| Environment | Node 24.3.0, npm 11.7.0, local ZIP, warm npm cache used offline |
| Starting condition | All ten sample tests passed before the edit |
| Change | Fare from 3 to 4 coins, duration from 3,600 to 2,000 milliseconds |
| Outcome | Three arrivals changed piers and left 8, 4 and 0 coins. A fourth purchase was refused. All ten sample tests passed again. |
| From archive download through extra assertions | 36.3 seconds of elapsed wall time in this single session |
| Including link checks and Vite build | 40.9 seconds total. Vite warned about a large main bundle. |

Timing started after the agent read the guide. This is a single demonstration of an agent completing a specific edit. It excludes reading time, a cold dependency install, external hosting, visual verification and a comparison run in other tools. A rendered 2-second trip was not timed. The sample has since received documentation edits. These numbers are not a setup-time guarantee.

## Repeat the exercise

Give a new agent the [source repository](https://github.com/azakhary/unmotor) and the following brief.

> Download the source archive to a new working directory. Test the sample unchanged. Set the fare to four and the duration to two seconds. Show three successful crossings from twelve coins and a refused fourth purchase. Report your environment and what you could not check.

Run the checks in an isolated copy. Use `npm ci` on a new machine. For the recorded run the agent used `npm ci --offline --ignore-scripts` with a populated cache. After the edit, run `npm test` and the following from the repository root.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {fresh,step} from './examples/harbor/trip.js'
import route from './examples/harbor/route.json' with {type:'json'}
assert.equal(route.crossingMs,2000)
let s=fresh()
for (const coins of [8,4,0]) {
  const pier=s.pier
  for (const action of ['buy','depart','arrive']) s=step(s,action,route)
  assert.equal(s.coins,coins)
  assert.equal(s.pier,1-pier)
  console.log(s)
}
assert.deepEqual(step(s,'buy',route),s)
JS
npm run docs:check
npm run build
```

Then open the game, reset progress, and check that the price, arrival and last permitted trip agree visually. A separate test on the default build exercised a win, a timeout, a restart, a boat swap and reload in Chromium.

[Why this is useful](../docs/decisions/choose.md) · [How to run a matched comparison](../docs/decisions/measurement.md)
