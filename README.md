# PetalLab

Learn real floral design by building bouquets in the browser. Free, with no login.

![The PetalLab home page: one big peony on a long stem](docs/screenshot.png)

- **Bouquet bar:** arrange flowers in a vase and get a score for height, variety, color and shape, with one tip at a time.
- **Lessons:** six levels, from a first jar of flowers to ikebana.
- **Challenges:** pick a few shop bunches and turn them into one bouquet.
- **Designs and flowers:** ready-made bouquets to change, and what to know about each flower.
- **How to:** strip, sort, cut, tie and wrap, one picture at a time.

## Run it

You need Node 22 or newer.

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run check` | Lint, types, unit tests and the build |
| `npm run e2e` | Browser tests. Run `npx playwright install chromium` once first |
| `npm run build` | Makes `dist/`, plain files that work on any static host, in any folder |

## Find your way around

| Folder | What is in it |
| --- | --- |
| `src/domain` | Flowers, vases, scoring, lessons and challenges. No drawing |
| `src/ui` | The pages, and the drawings in `src/ui/drawing` |
| `data` | The flower and lesson lists |
| `docs` | The floral rules behind the score, and the sources |

[DESIGN.md](DESIGN.md) explains how the app should look. Built with React, TypeScript and Vite. Every flower is drawn in code.

## Reword tips with a model (optional)

Build with `VITE_CRITIQUE_URL` set to your own small server. It receives `{ "report": … }` as a POST and answers `{ "tip": "…" }`. Keep any API key on that server, because everything in this app is public. Without it, or if it fails, players see the built-in tips.
