# PetalLab design rules

Direction: **every page is laid out from a flower, and no two pages the same way.** The home page is one stem that you follow down. Lessons grow in a meadow, challenges sit on a wreath, designs stand along a counter. Where things stand matters more than their color. Read this before changing the UI. If a screen needs to break a rule, change the rule here first.

Looks that were tried and dropped, so do not bring them back: cream and sage (looked like a template), square painted walls (boxy), pictures on petals (did not blend in), and 3D. Who it is for: young men and women who want to make something pretty and have never arranged flowers.

## What it should feel like

- Kind and unhurried. The app is a friend at the kitchen table. It is never a test or a dashboard.
- Simple at first glance. One thing to do on each screen. The rest is one click away.
- Pages have different layouts because they have different jobs. Never one template for all of them.

## Tokens

All of them live at the top of `src/styles.css`. Use the variable, never the raw value.

| Variable                            | Use                                                           |
| ----------------------------------- | ------------------------------------------------------------- |
| `--ground`                          | The page itself, one color per page. Never white, never cream |
| `--paper`                           | Small labels and plain buttons                                |
| `--ink`, `--ink-soft`               | Plum text, second-level text                                  |
| `--berry`, `--berry-deep`           | The main button                                               |
| `--green`                           | A passed rule and guide lines, never decoration               |
| `--mark`                            | The chosen item and the current step                          |
| `--red`                             | Only for a rule that needs work, a crossed stem and an error  |
| `--table`, `--stem`, `--leaf-green` | Wood, stems and leaves in a layout                            |

**Behind a flower's portrait** `src/ui/drawing/walls.ts` picks a paper that keeps clear of its colors. The portrait itself is framed by measuring the drawing, so no petal or leaf is ever cut off.

**Spacing** is a 4px scale from `--s1` 4 to `--s16` 64. `--edge` is the one page margin. More space above a heading than below it.

**Edges.** Pictures stand straight on the page, with no frame, tile or backing. Buttons are leaves (`--leaf`: two round corners, two pointed). Panels that need a ground use `--round`. **Shadows** are one soft shadow under a sheet of paper.

**Motion** has a job: the home bloom turns as you scroll, the wreath turns to the challenge you pick, the How to flower turns to the topic, and the counter glides. A leaf that is pulled off bends, lets go, sways down and settles (`FallingLeaf`), on its own time and never tied to the scroll. With reduced motion on, the big turns stop and small moves stay.

## Type

All three are open source (OFL) and served by the app. Nothing loads from another site.

- **Yeseva One** for titles, names and the score. Chosen for its curves. Never for buttons or small text.
- **Lora** for the line under a title. It has the same soft curves, and is large enough (`--text-xl`) to belong to the title.
- **Figtree** 400 and 700 for everything else, at 18px for reading.
- Sizes are variables, from `--text-sm` to `--title-xl`.
- `font-variant-numeric: lining-nums tabular-nums` on scores, heights and counts, so numbers do not jump.
- Lines of text stay under 65 characters.

## Layout

- **The menu** is centered in the window and never moves between pages. The name is on the left, and the bench puts its stem count on the right.
- **One set of margins.** Titles, shelves, buckets and the bench all start at `--edge`. Page titles sit at the top left.
- **The chosen one** of a few always gets a plum pill behind its name: tabs, pictures, lesson levels. In tabs it slides over from the last choice. The menu uses a pale pill, so it stays quieter. Never an underline, and never a shape behind a picture. A chosen picture grows a little.
- **Names under pictures** start on one line and wrap to two, so a long name never pushes its picture up.
- **The home peony** starts under the menu. Nothing on a page touches the menu.

Page layouts live in `src/layouts.css`, one block per page. Shared pieces live in `src/styles.css`.

- **Home** is one peony stem from top to bottom. Four designs stand on its leaves, two on a phone, and the stem ends in a vase the visitor can fill. It invites and never teaches: chores and warnings belong in How to. "Keep arranging" opens those flowers at the bench. On phones the stem bends out of the bloom and runs down the left side.
- **Lessons** is a meadow. Six flowers, one per level, stand at rising heights and grow as lessons are passed. The chosen level's lessons are in the ground below.
- **Challenges** is a wreath in the middle of the page, with the title in the corner it leaves free. It has one flower per challenge and a bow for Surprise bunch. The middle shows the chosen one.
- **Designs** is one long counter that slides sideways, all at one scale. It draws twelve at a time.
- **Flowers** is one giant portrait beside its facts, with a row of small pictures to pick from.
- **How to** has a dahlia at the left edge with the topics around it. On phones the topics are two rows of words.
- **The bench** is at `#/bar`: shelf, stage, coach.
- **The studio** has a top bar (menu, stem count), a shelf, the stage and one coach panel. Nothing else.
- **Paper and bow** are shaped by the flowers inside them: each side reaches past its widest bloom, the rim rises and dips with the heads, and a bigger bunch gets a bigger bow. No bloom ever hangs below the paper. They rustle a little when they change.
- **Say it once.** A page never repeats a tip, a link or a count that another part of it shows, and a count of zero is not shown.
- **The shelf** has four sections (Flowers, Leaves, Vases, Wrap), each with a row of chips. Nine pictures to a page, or eight on a phone. It never scrolls. Long lists get pages.
- **The coach** shows the score as a potted peony that grows and opens fully at 90, with the number on the pot, one thing to do next, and one row per rule with a word and a mark. When every rule says Good, it says "Nothing to fix". Clicking a rule opens the reason. Under a lesson the plant gets small. It always says what to add, never what to take out unless blooms are hidden. Pointing at a rule lights up its stems on the stage.
- **Hand-tied stems** sweep one way below the tie. A crossed stem kicks out on the other side, and keeps its red ring while selected, so Flip always changes the picture.
- **Lessons** follow one path of six numbered levels. "Up next" is the first stop not passed yet, and nothing is locked. Each lesson shows a finished bouquet.
- **A lesson about taking away** opens with a full vase and shows how many stems are left to take out.
- **A lesson** opens one step at a time, in order. Each step says what to add, with a live count, and gives the only tip on the page. A finished step stays checked, whatever happens to the bouquet later. On phones the current step stays above the vase.
- **A challenge** shows one possible answer, from `src/domain/pictures.ts`, and starts with the same vase. The bunches stand in named buckets on one long table, and the basket is at its front.
- **It** never ends by itself. From 70 points the player can press Finish challenge, and can keep arranging afterwards. The coach only asks for stems still left in the bunches, or points to Change bunches.
- **Actions are buttons.** Pages show no source links. The sources are in `docs/`.
- **A picker page** (Flowers, Vases) puts chips and sixteen pictures straight on the page, with no panel around them, and one big picture beside them.
- **Flowers stand in three rows**, like a class photo: leaves and small flowers at the back, medium in the middle, big ones low in front. The back row is a little paler, and single blooms in front cast one soft shadow. A new flower goes to the roomiest spot in its row.
- **Any flower can be reached.** Tap one again for the flower behind it, or show one row at a time. Flowers that cover the chosen one turn see-through.
- **Surprise bunch** deals a vase, three bunches and one twist. Every set is checked to be passable first, and its link always gives the same set.
- **The color wheel** follows the hand exactly. Its flowers hang on springs: they trail, swing past and settle, and make room for the pointer. Facing flowers match, so each color is spread evenly. It only moves when the player moves it, so it also moves with reduced motion on.
- **A job in How to** is one big picture with its steps beside it. Pressing a step, or Next step, changes the picture.
- At 390px the stage and its tools stay on top, the shelf comes under them and the coach comes last.
- **On a phone nobody places a flower by hand**, because the vase is smaller than a thumb. The flowers arrange themselves after every change, as one step to undo, and a bouquet someone opened stays as it is until they change it. Tap a flower to recolor it or take it out. The coach only talks about which flowers to choose. Lessons keep Left, Right and Flip, because that is what they teach. Only an ikebana bowl can be dragged, because three stems on three lines are the whole task.
- **Phone browsers float their own buttons over the bottom of the page.** Nothing is fixed there, the bench fits above them, and every page can scroll its last button clear of them (5.5rem).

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

| Piece                                            | File                             | For                                                               |
| ------------------------------------------------ | -------------------------------- | ----------------------------------------------------------------- |
| `PictureGrid`                                    | `src/ui/PictureGrid.tsx`         | Any set of flowers, vases or papers to pick from                  |
| `PageHead`                                       | `src/ui/PageHead.tsx`            | The title and its lead line                                       |
| `HeadPicture`                                    | `src/ui/drawing/HeadPicture.tsx` | One bloom without its stem                                        |
| `useGlide`                                       | `src/ui/useGlide.ts`             | A row that slides sideways by wheel or buttons                    |
| `wallFor`                                        | `src/ui/drawing/walls.ts`        | The paper color behind a flower's portrait                        |
| `lessonPicture`, `challengePicture`              | `src/domain/pictures.ts`         | The finished bouquet for a lesson or challenge                    |
| `Icon`                                           | `src/ui/Icon.tsx`                | Tool buttons and rule marks only. Menus and facts are plain words |
| `Chips`                                          | `src/ui/Chips.tsx`               | One choice from a few. Used in place of a dropdown                |
| `.button`, `.button.primary`                     | `src/styles.css`                 | Actions. One primary button per screen                            |
| `PassedMark`                                     | `src/ui/PassedMark.tsx`          | A finished lesson, bowl or challenge                              |
| `SkillSteps`                                     | `src/ui/basics/stepParts.tsx`    | Teaching one job, one picture at a time                           |
| `BouquetDrawing`, `StemPortrait`, `VasePortrait` | `src/ui/drawing/`                | Every picture of a flower or vase                                 |

## Coming back

Back and a reload show a page as it was left. Keep a choice that would be annoying to make twice with `useVisitState` (`src/ui/visit.ts`). A link always opens its page fresh.

## States every screen covers

Empty, in use, nothing to fix, needs work, not allowed (say why, such as "This vase is full"), keyboard focus, and 390px wide.

## Never

- Square picture tiles, white pages, or tiles that touch with a gap line.
- The same layout on two pages, or a petal, card or blob behind a picture.
- Template looks: a cream page with a serif title, rounded cards in a grid, an icon beside every label, the same page head everywhere.
- Praise that fits anything ("Beautiful work"). Say what is true.
- Inter, Roboto, Open Sans, Arial or a bare system font.
- Purple or indigo gradients, neon glows, heavy shadows, blurred glass, gradient text.
- A bordered card around every rule, number or item.
- Dropdowns for things that can be shown as pictures or chips.
- A small label above a heading, or a colored bar down one side of a box.
- Filler text.
- 3D views. They were tried and dropped.

## Check before calling a screen done

Look at it at 1280x800 and 390x844 with a full vase and with an empty one. `npm run e2e` checks that shelves fit, nothing overlaps, contrast passes and the console stays clean.
