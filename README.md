# PetalLab

Learn real floral design by building bouquets in the browser. No login.

- Arrange stems in a vase and get scored on proportion, balance, color, silhouette and spiral technique.
- Pick a few shop bunches and turn them into one bouquet in the challenges.
- Learn to strip, sort, cut, tie and wrap from step-by-step pictures, and try a first ikebana.
- Send the finished bouquet to someone as a gift link.

See [DESIGN.md](DESIGN.md) for how it should look, [PRD.md](PRD.md) for the plan and [progress.md](progress.md) for what is done.

## Run it

```sh
npm install
npm run dev
```

`npm run check` runs lint, types, unit tests and the build. `npm run e2e` runs the browser tests, after `npx playwright install chromium` the first time. The build in `dist/` is plain files that work on any static host, in any folder.

## Reword tips with a model (optional)

Build with `VITE_CRITIQUE_URL` set to your own small server. It receives `{ "report": … }` as a POST and answers `{ "tip": "…" }`. Keep any API key on that server, because everything in this app is public. Without it, or if it fails, players see the built-in tips.

## Sell a pack

1. Run `npm run pack-codes -- keys` once. Back up the private key it saves in `secrets/`, and paste the public key into `src/domain/packs.ts`.
2. Set the pack's `checkoutUrl` in the same file.
3. After a sale, run `npm run pack-codes -- sign <packId> <orderId>` and send the buyer the code.

## Work through the PRD overnight

`scripts/overnight.sh` gives Claude one unchecked PRD task at a time and skips every permission prompt, so it only runs inside the dev container. With Docker running:

1. Build it: `docker build -t petal-lab-dev .devcontainer`
2. Open a shell in it:

   ```sh
   docker run -it --rm -v "${PWD}:/work" -v petal-lab-modules:/work/node_modules -v petal-lab-claude:/home/node/.claude -v petal-lab-cache:/home/node/.cache petal-lab-dev bash
   ```

3. Inside, the first time only: `npm ci && npx playwright install chromium`, then `claude` to sign in.
4. Start it: `scripts/overnight.sh 20`

The container can change this folder and use the internet, but it has no GitHub login. Push the commits from your own machine in the morning.
