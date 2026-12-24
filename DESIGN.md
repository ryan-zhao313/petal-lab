# PetalLab design rules

Direction: **Warm Editorial Studio**. A botanical book you can hold, with a quiet instrument inside it. Every session that touches the UI follows this file. If a screen needs to break a rule, change the rule here first.

## What it should feel like

- Kind and unhurried. The app is a friend at the kitchen table. It is never a shop, a test or a dashboard.
- Simple at first glance. One thing to do on each screen. The rest is one click away.
- The flowers carry the color. Everything around them stays quiet.

## Tokens

All of them live at the top of `src/styles.css`. Use the variable, never the raw value.

| Variable | Value | Use |
| --- | --- | --- |
| `--paper` | `#fbf9f5` | Page background |
| `--linen` | `#f4f0e8` | The stage, picture backgrounds, open drawers |
| `--table` | `#eae3d6` | The table a vase stands on, and pressed controls |
| `--ink` | `#1f1d1a` | Text |
| `--ink-soft` | `#645d53` | Second-level text, at least 4.5:1 on linen |
| `--line` | `#ddd6c9` | 1px hairlines |
| `--sage` | `#3f5e4d` | The one accent: main button, active state, a passed rule |
| `--sage-deep` | `#2f4a3b` | Hover on sage |
| `--sage-tint` | `#e4eae2` | A chosen item |
| `--clay` | `#a14a32` | Only for a rule that needs work, a crossed stem and an error |
| `--rose-tint`, `--leaf-tint`, `--water-tint`, `--honey-tint`, `--lilac-tint`, `--peach-tint` | see file | One color per shelf section: flowers, leaves, vases, wrap. Honey is also the coach's tip, and the tints mark rule states |

**Section colors.** Each menu item owns one tint: Bouquet bar rose, Lessons honey, Challenges water, Designs lilac, Flowers peach, How to leaf. `data-section` sets `--tint`, and the menu tab, the band at the top of the page and its tiles all use it. Pictures with leaves never stand on the leaf tint.

**Spacing** is a 4px scale: `--s1` 4, `--s2` 8, `--s3` 12, `--s4` 16, `--s6` 24, `--s8` 32, `--s12` 48, `--s16` 64. More space above a heading than below it.

**Corners:** 8px on controls, 4px on pictures. **Shadows:** only inside the paper drawings, never on buttons or panels.

## Type

Both faces are open source (OFL) and served by the app. Nothing loads from another site.

```ts
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/dm-sans';
```

- **Fraunces**, with `SOFT` at 100, for page titles, section titles and the score. Weight 500. Never for buttons or small text.
- **DM Sans** for everything else. Weight 400, or 600 to stand out.
- Eight sizes, as variables: `--text-xs` 12, `--text-sm` 14 for labels and notes, 16 for reading, `--text-lg` 18 for a lead line, `--title-sm` 22, `--title` 26, `--title-lg` 36 and `--title-xl` 40 for page titles. The gift card's greeting is the one exception.
- `font-variant-numeric: tabular-nums` on scores, heights and counts, so numbers do not jump.
- Lines of text stay under 65 characters.

## Layout

- Structure comes from space, scale and hairlines.
- **The studio** has a top bar (menu, stem count, Send as a gift), a shelf, the stage and one coach panel. Nothing else.
- **The shelf** has four sections (Flowers, Leaves, Vases, Wrap), each with its own color and a row of chips. Nine pictures to a page, always on white, because green leaves vanish on a green panel. It never scrolls. Long lists get pages.
- **The coach** shows the score as a potted peony that grows and opens fully at 90, with the number on the pot, one thing to do next, and one icon per rule. Clicking a rule opens the reason. Under a lesson or the gift form the plant gets small. It always says what to add, never what to take out unless blooms are hidden. Pointing at a rule lights up its stems on the stage.
- **Hand-tied stems** sweep one way below the tie. A crossed stem kicks out on the other side, and keeps its clay ring while selected, so Flip always changes the picture.
- **Lessons** follow one path of six numbered levels. "Up next" is the first stop not passed yet, and nothing is locked.
- **A lesson about taking away** opens with a full vase and shows how many stems are left to take out.
- **A lesson** opens one step at a time, in order. Each step says what to add, with a live count, and gives the only tip on the page. A finished step stays checked, whatever happens to the bouquet later. On phones the current step stays at the bottom of the screen.
- **A challenge** never ends by itself. From 70 points the player can press Finish challenge, and can keep arranging afterwards. The coach only asks for stems still left in the bunches, or points to Change bunches.
- **Actions are buttons.** Pages show no source links. The sources are in `docs/`.
- **A picker page** (Flowers, Vases) puts chips and nine pictures straight on the page, with no panel around them, and one tinted picture beside them.
- **Flowers stand in three rows**, like a class photo: leaves and small flowers at the back, medium in the middle, big ones low in front. The back row is a little paler, and single blooms in front cast one soft shadow. A new flower goes to the roomiest spot in its row.
- **Any flower can be reached.** Tap one again for the flower behind it, or show one row at a time. Flowers that cover the chosen one turn see-through.
- **Surprise bunch** deals a vase, three bunches and one twist. Every set is checked to be passable first, and its link always gives the same set.
- **The color wheel** follows the hand exactly. Its flowers hang on springs: they trail, swing past and settle, and make room for the pointer. Facing flowers match, so each color is spread evenly. It only moves when the player moves it, so it also moves with reduced motion on.
- **Support me** sits at the right of the top bar on reading pages, never beside the bench or in a challenge.
- **Other pages** show one subject at a time. Long subjects are split with a row of chips.
- At 390px the stage stays on top, the shelf comes under it and the coach comes last.

## Words

- American spelling: practice, color, neighbor.
- Short, warm and direct. "Trim the tallest rose 3 cm", never "Proportion suboptimal".
- No prices and no currency signs. A challenge gives you bunches to pick, never money to spend.
- Every state has words or an icon as well as a color.

## Pictures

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
| `PageHead` | `src/ui/PageHead.tsx` | The colored band with the title on every page |
| `PaperIcon` | `src/ui/PaperIcon.tsx` | Colored icons for menus. `Icon` is for buttons and facts |
| `.tiles` | `src/styles.css` | A picture on a tinted box with a name and one line |
| `Chips` | `src/ui/Chips.tsx` | One choice from a few. Used in place of a dropdown |
| `.button`, `.button.primary` | `src/styles.css` | Actions. One primary button per screen |
| `PassedMark` | `src/ui/PassedMark.tsx` | A finished lesson, bowl or challenge |
| `SkillSteps` | `src/ui/basics/stepParts.tsx` | Teaching one job in a row of pictures |
| `BouquetDrawing`, `StemPortrait`, `VasePortrait` | `src/ui/drawing/` | Every picture of a flower or vase |

## States every screen covers

Empty, in use, nothing to fix, needs work, not allowed (say why, such as "This vase is full"), keyboard focus, and 390px wide.

## Never

- Inter, Roboto, Open Sans, Arial or a bare system font.
- Purple or indigo gradients, neon glows, heavy shadows, blurred glass, gradient text.
- A bordered card around every rule, number or item.
- Dropdowns for things that can be shown as pictures or chips.
- A small label above a heading, or a colored bar down one side of a box.
- Filler text.
- 3D views. They were tried and dropped.

## Check before calling a screen done

Look at it at 1280x800 and 390x844 with a full vase and with an empty one. `npm run test:e2e` checks that shelves fit, nothing overlaps, contrast passes and the console stays clean.
