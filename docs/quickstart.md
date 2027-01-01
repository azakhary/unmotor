# Change a rule in the harbor demo

Start with a **gameplay rule** and one **visual decision**. You should be able to change either without rewriting the other. The harbor is a small JavaScript example so you can run it directly in Node. For a growing project we recommend TypeScript for contracts across modules.

## Run it locally

Use Node 24, npm and a WebGL2 browser. Download the source and extract it. On GitHub, use **Code → Download ZIP**. From the directory containing package.json run these commands.

```sh
npm ci
npm test
npm run dev
```

Open the URL Vite prints. Expect two docks, a red ferry and twelve coins. Buy one ticket. The balance should fall to nine. Depart. Swap the boat while crossing. Reload while underway. The other pier should be selected, the balance should stay at nine and the ticket should be gone.

## Give this to a coding agent

> Read the harbor README. Change the trip to cost four coins and take two seconds. Replace the red ferry’s hull with a green one. Keep both pier names, the save key and the second boat. Test the change without a browser, then play through three crossings and show the before and after. Explain any test you could not perform.

The first change belongs in [route.json](../examples/harbor/route.json). The hull is in [scene.js](../examples/harbor/scene.js). No fare rule belongs in the mesh. Use **Reset** before counting trips with the new fare. A balance of zero should still allow the third paid departure.

## Check that the ferry rejects a zero-second trip

Change the duration to 0. Run `npm test`. Expect the route validation to fail before a renderer starts. Restore a valid value and rerun. A duplicate pier name should fail too. Review the diff and restore the original values when finished.

## Troubleshooting the harbor demo

- **No image.** Check the browser's WebGL2 support, hardware acceleration and developer console. A valid rules test alone cannot verify a render.
- **Unexpected starting balance.** The lab restores a previous trip. Reset the lab using its button. Avoid clearing unrelated site storage.
- **Dependency mismatch.** Use the committed lockfile with the same Node major. Check that the current directory is the repository root.
- **Ready to share.** Run `npm run build` and serve the generated dist directory. The [file map](../examples/harbor/README.md) explains the moving parts. See [shipping](guides/shipping.md) for phones.
