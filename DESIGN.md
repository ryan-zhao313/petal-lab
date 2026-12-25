# PetalLab design rules

Direction: **a real flower shop, in the same cut paper as the flowers.** White pages, painted walls, one wooden table and lettering cut with scissors. Every session that touches the UI follows this file. If a screen needs to break a rule, change the rule here first.

It replaced the cream-and-sage look, which people said looked AI-made. The usual signs of that are listed under Never.

## What it should feel like

- Kind and unhurried. The app is a friend at the kitchen table. It is never a test or a dashboard.
- Simple at first glance. One thing to do on each screen. The rest is one click away.
- Pages have different layouts because they have different jobs. Never one template for all of them.

## Tokens

All of them live at the top of `src/styles.css`. Use the variable, never the raw value.

| Variable | Value | Use |
| --- | --- | --- |
| `--paper` | `#ffffff` | Page background |
| `--shade`, `--line` | `#edf0ec`, `#ccd4cd` | Plain buttons and hover, 1px hairlines |
| `--ink`, `--ink-soft` | `#16241c`, `#4d5b52` | Text, second-level text |
| `--green`, `--green-deep` | `#16573a`, see file | The main button, a passed rule |
| `--mark` | `#f6cf5e` | The chosen item and the current step |
| `--red` | `#c8371b` | Only for a rule that needs work, a crossed stem and an error |
| `--marigold`, `--sky`, `--blush` | see file | Light walls. Text may sit on them |
| `--table` | `#c48a57` | The table edge under anything that stands |

**Walls.** A picture stands on a painted wall. `src/ui/drawing/walls.ts` picks the wall: it keeps clear of the colors of the blooms, the bow and the mug. In a row, neighbors differ, and navy and wine join in. Walls touch each other and run to the edge of the page.

**Spacing** is a 4px scale from `--s1` 4 to `--s16` 64. `--edge` is the one page margin. More space above a heading than below it.

**Corners** are square. **Shadows** exist only inside the paper drawings.

## Type

Both faces are open source (OFL) and served by the app. Nothing loads from another site.

- **PetalLab Cut** for titles, names and the score. It is Alegreya Sans Black with every curve snipped straight, made by `scripts/cut-letters.py`. Repeated letters differ a little. Never for buttons or small text.
- **Alegreya Sans** 400 and 700 for everything else, at 18px for reading.
- Sizes are variables, from `--text-sm` to `--title-xl` 64px.
- `font-variant-numeric: lining-nums tabular-nums` on scores, heights and counts, so numbers do not jump.
- Lines of text stay under 65 characters.

## Layout

- Structure comes from space, scale and hairlines.
- **The studio** has a top bar (menu, stem count, Send as a gift), a shelf, the stage and one coach panel. Nothing else.
- **The shelf** has four sections (Flowers, Leaves, Vases, Wrap), each with a row of chips. Nine pictures to a page, on white. It never scrolls. Long lists get pages.
- **The coach** shows the score as a potted peony that grows and opens fully at 90, with the number on the pot, one thing to do next, and one row per rule with a word and a mark. When every rule says Good, it says "Nothing to fix". Clicking a rule opens the reason. Under a lesson or the gift form the plant gets small. It always says what to add, never what to take out unless blooms are hidden. Pointing at a rule lights up its stems on the stage.
- **Hand-tied stems** sweep one way below the tie. A crossed stem kicks out on the other side, and keeps its red ring while selected, so Flip always changes the picture.
- **Lessons** follow one path of six numbered levels. "Up next" is the first stop not passed yet, and nothing is locked. Each row shows a finished bouquet made from that lesson's stems.
- **A lesson about taking away** opens with a full vase and shows how many stems are left to take out.
- **A lesson** opens one step at a time, in order. Each step says what to add, with a live count, and gives the only tip on the page. A finished step stays checked, whatever happens to the bouquet later. On phones the current step stays at the bottom of the screen.
- **The challenge list** shows one possible answer for each story, from `src/domain/pictures.ts`. The challenge starts with the same vase. The bunches stand in named buckets along one wall.
- **A challenge** never ends by itself. From 70 points the player can press Finish challenge, and can keep arranging afterwards. The coach only asks for stems still left in the bunches, or points to Change bunches.
- **Actions are buttons.** Pages show no source links. The sources are in `docs/`.
- **A picker page** (Flowers, Vases) puts chips and sixteen pictures straight on the page, with no panel around them, and one walled picture beside them.
- **Designs** is the shop window: four bouquets to a row, all at one scale.
- **Flowers stand in three rows**, like a class photo: leaves and small flowers at the back, medium in the middle, big ones low in front. The back row is a little paler, and single blooms in front cast one soft shadow. A new flower goes to the roomiest spot in its row.
- **Any flower can be reached.** Tap one again for the flower behind it, or show one row at a time. Flowers that cover the chosen one turn see-through.
- **Surprise bunch** deals a vase, three bunches and one twist. Every set is checked to be passable first, and its link always gives the same set.
- **The color wheel** follows the hand exactly. Its flowers hang on springs: they trail, swing past and settle, and make room for the pointer. Facing flowers match, so each color is spread evenly. It only moves when the player moves it, so it also moves with reduced motion on.
- **Support me** sits at the right of the top bar on reading pages, never beside the bench or in a challenge.
- **How to** shows one subject at a time, with a plain text menu at the side.
- At 390px the stage stays on top, the shelf comes under it and the coach comes last.

## Words

- American spelling: practice, color, neighbor.
- Short, warm and direct. "Trim the tallest rose 3 cm", never "Proportion suboptimal".
- No prices and no currency signs. A challenge gives you bunches to pick, never money to spend.
- Every state has words or an icon as well as a color.

## Pictures

- **A picture must show what its words say.** "One big bloom" shows one. Tests check that lessons and challenges only show flowers the player can get.
- Ready-made bouquets are a little uneven (`BY_HAND`), as if cut by hand. Mirror-image bouquets look computed.
- Simple cut paper: flat shapes, few pieces, one soft shadow. No paper grain, veins or outlines. They were tried and looked crowded.
- Leaves are light and few. Every flower's portrait has its own leaves. In a bouquet only the biggest flowers keep a set, and fewer do when there is greenery.
- Bold flower colors. `paperColor` and `leafColor` brighten them for drawing only. The catalog keeps the real color, which the score reads.
- Everything is made from the app's own flowers and vases. Real sizes, 1 unit is 1 cm.
- Teaching pictures come in steps. One action and one short sentence per picture.
- Vases on a shelf are all drawn to one scale, so sizes can be compared.

## Shared pieces, use these first

| Piece | File | For |
| --- | --- | --- |
| `PictureGrid` | `src/ui/PictureGrid.tsx` | Any set of flowers, vases or papers to pick from |
| `PageHead` | `src/ui/PageHead.tsx` | The title, its lead line and Support me in the bar |
| `.wall`, `wallFor`, `wallsFor` | `src/styles.css`, `src/ui/drawing/walls.ts` | The painted wall behind a picture |
| `lessonPicture`, `challengePicture` | `src/domain/pictures.ts` | The finished bouquet for a lesson or challenge |
| `Icon` | `src/ui/Icon.tsx` | Tool buttons and rule marks only. Menus and facts are plain words |
| `Chips` | `src/ui/Chips.tsx` | One choice from a few. Used in place of a dropdown |
| `.button`, `.button.primary` | `src/styles.css` | Actions. One primary button per screen, and only that one has hand-cut edges |
| `PassedMark` | `src/ui/PassedMark.tsx` | A finished lesson, bowl or challenge |
| `SkillSteps` | `src/ui/basics/stepParts.tsx` | Teaching one job in a row of pictures |
| `BouquetDrawing`, `StemPortrait`, `VasePortrait` | `src/ui/drawing/` | Every picture of a flower or vase |

## States every screen covers

Empty, in use, nothing to fix, needs work, not allowed (say why, such as "This vase is full"), keyboard focus, and 390px wide.

## Never

- What makes a site look AI-made: a cream page with a serif title, pastel tints in turn, rounded cards in a grid, an icon beside every label, the same page head everywhere.
- Praise that fits anything ("Beautiful work"). Say what is true.
- Inter, Roboto, Open Sans, Arial or a bare system font.
- Purple or indigo gradients, neon glows, heavy shadows, blurred glass, gradient text.
- A bordered card around every rule, number or item.
- Dropdowns for things that can be shown as pictures or chips.
- A small label above a heading, or a colored bar down one side of a box.
- Filler text.
- 3D views. They were tried and dropped.

## Check before calling a screen done

Look at it at 1280x800 and 390x844 with a full vase and with an empty one. `npm run test:e2e` checks that shelves fit, nothing overlaps, contrast passes and the console stays clean.
