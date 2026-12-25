# PetalLab PRD

## 1. Vision

PetalLab teaches real floral design by letting people build bouquets in the browser and telling them, in plain words, why an arrangement works or doesn't. A player should finish a five-minute session able to make a better bouquet from three supermarket bunches.

### Target users

1. **Grocery-store arranger (primary).** Buys cheap mixed bunches, wants them to look good at home, has never taken a class.
2. **Gift sender.** Wants to make something personal and send it as a link in a couple of minutes.
3. **Workshop-curious hobbyist.** Is considering a paid class and wants to learn the basics first.

### Why it differs from cozy sticker-canvas apps

| Sticker-canvas apps | PetalLab |
| --- | --- |
| Flowers are flat stickers of any size | Stems have real lengths, head sizes and jobs in the design |
| Any result is equally fine | Every result gets a repeatable score with a reason and a fix |
| No constraints | Vase size, stem count, budget and bunch contents matter |
| The output is a picture | The output is a skill, plus a recipe you can buy and copy |

### Goals

- First stem placed within 15 seconds of page load, with no login.
- The same bouquet always gets the same score, on every device.
- Every score below full marks comes with one specific fix.
- The whole MVP is static files. No server is required.

### Not in the MVP

Accounts, cloud saves, public galleries, flower delivery, real store price feeds, 3D rendering, native apps.

## 2. Core mechanics

### Play loop

1. Pick a mode: free play, the lesson path, or a challenge.
2. Pick a vase, then add stems from the tray.
3. Move, tilt and trim each stem.
4. Read the live score and its top fix.
5. See what to buy and make it for real.

Every pointer action must also work from the keyboard.

### Coordinates and units

- All lengths are centimetres. Pixels exist only in the rendering layer.
- The origin is the centre of the vase rim. `x` grows right and `y` grows up.
- A stem is placed by where it crosses the rim (`rimX`), its tilt from vertical (`tiltDeg`, positive leans right) and its cut length (`cutLengthCm`).
- Stems rest on the vase floor. Length above the rim is `cutLengthCm - vase.heightCm / cos(tilt)`. The head sits at that length along the tilted stem.

### Scoring engine

The engine is a pure function: `score(bouquet, catalog, rubric) -> ScoreReport`. It uses no clock, randomness, network or DOM. Each part returns 0 to 1. The total is the weighted average times 100, rounded once at the end.

Shared helper, `band(value, [idealMin, idealMax], falloff)`: returns 1 inside the ideal range, then falls in a straight line to 0 at `falloff` beyond either edge.

The bands below are teaching defaults drawn from common floristry rules of thumb. They live in rubric data so a lesson can change them. They need review by a working florist before launch.

| Part | Weight | What it measures |
| --- | --- | --- |
| Proportion | 25 | Height and width against the vase |
| Balance | 25 | Share of focal, secondary, filler and greenery |
| Color | 20 | Fit to a known color harmony |
| Silhouette | 15 | Left-right balance and gaps in the outline |
| Spiral | 15 | Hand-tied stem technique |

**Proportion.** `heightRatio = tallest head above rim / vase height`, ideal set per vase (1.3 to 1.7 for a standard vase, falloff 0.8). `widthRatio = arrangement width / arrangement height`, also set per vase (0.8 to 1.2 for a standard vase, wider for a low bowl), falloff 0.6. The part is 70% height and 30% width. A hand-tied bouquet uses its 16 cm handle in place of the vase, with an ideal height ratio of 1.3 to 1.9.

**Balance.** Each stem's visual mass is `headCount * headDiameterCm^2`. A role's share is its mass over the total. Default ideal shares: focal 0.25 to 0.45, secondary 0.15 to 0.35, filler 0.10 to 0.25, greenery 0.15 to 0.35, falloff 0.2. The part is the average across the four roles.

**Color.** Convert each bloom color to OKLCH. Skip greenery and near-neutrals (chroma under 0.04), because white and cream go with anything. Weight the remaining hues by visual mass, then compare them with monochrome, analogous (within 60 degrees), complementary and triadic templates. Hues within 15 degrees of a template color fit perfectly. The score is the best template's fit, where fit falls to 0 at a mean hue error of 30 degrees. All-neutral bouquets score 1.

**Silhouette.** Symmetry is `1 - |leftMoment - rightMoment| / (leftMoment + rightMoment)`, where a moment is visual mass times distance from centre. Coverage splits the 140 degrees above the rim into 7 equal wedges and counts how many contain a head, out of 7 or the number of stems, whichever is smaller. That way a single stem in a bud vase isn't marked down. The part is 60% symmetry and 40% coverage, then loses the share of blooms that are hidden. A bloom is hidden when its centre sits inside a bloom of the same size or bigger. Leaves don't count, because they are meant to sit behind. If both moments are 0, symmetry is 1.

**Spiral.** Used only for hand-tied bouquets. For vase designs this part is left out and the other weights are rescaled to 100.

- Stems are added in order. Each has a lean direction, clockwise or counter-clockwise. A new stem moves an equal turn around the binding point in its lean direction, so one crossed stem doubles back over its neighbours.
- New stems start criss-crossed, as beginners hold them. The player flips stems until they all lean one way.
- *Consistency* is the share of stems leaning the majority way, rescaled so a 50/50 split is 0 and all one way is 1.
- *Spread* is how evenly stems are spaced around the binding point.
- A small constraint solver packs the stems as discs at the binding point: push overlapping pairs apart, pull all towards the centre, repeat for 60 steps in a fixed order, then 60 more that only push apart. Fixed steps keep it repeatable. Its output is the bundle diameter and disc positions for drawing.
- The part is 60% consistency and 40% spread.

**Edge cases.** An empty bouquet scores 0 with the message "Add your first stem". Every division guards against a zero total. No part may return `NaN`.

### Critique and the LLM fallback

- The score always comes from the engine. A language model never sets or changes a score.
- The default critique is a template: the weakest part, the measured value, the target, and one action. Example: "Your tallest stem is 2.3 times the vase height. Trim it by about 12 cm."
- An optional hosted model can reword that critique. It receives the `ScoreReport` only, never the gift note.
- If the endpoint is unset, slow (over 4 seconds) or returns an unusable response, the player sees the template with no error.
- A static site can't hide an API key, so no key may ship in the client. The optional endpoint is a separate small proxy and is not part of the MVP.

## 3. Data schemas

Types live beside the data they describe. Tasks add each type when it is first used.

```ts
type StemRole = 'focal' | 'secondary' | 'filler' | 'greenery';

interface StemAsset {
  id: string;
  name: string;
  role: StemRole;
  colorHex: string;          // main bloom or leaf color, #rrggbb
  otherColors?: { id: string; name: string; hex: string }[];
  headDiameterCm: number;
  headCount: number;         // blooms or leaf clusters per stem
  stemDiameterMm: number;    // used by the spiral solver
  minLengthCm: number;       // shortest sensible cut
  maxLengthCm: number;       // length as bought
}

interface VasePreset {
  id: string;
  name: string;
  heightCm: number;
  rimDiameterCm: number;
  maxStems: number;
  idealHeightRatio: Range;
  idealWidthRatio: Range;
}

type Range = readonly [min: number, max: number];
type ScorePart = 'proportion' | 'balance' | 'color' | 'silhouette' | 'spiral';

interface GradingRubric {
  id: string;
  weights: Record<ScorePart, number>;   // must total 100
  idealRoleShare: Record<StemRole, Range>;
  passScore: number;                    // 0 to 100
}

interface PlacedStem {
  stemId: string;
  colorId?: string;                     // left out for the usual color
  rimX: number;                         // cm from rim centre
  tiltDeg: number;
  cutLengthCm: number;
  lean?: 'cw' | 'ccw';                  // hand-tied only
}

interface Bouquet {
  vaseId: string | null;                // null means hand-tied
  stems: PlacedStem[];                  // in the order they were added
}

interface ScoreReport {
  total: number;                        // 0 to 100
  parts: { part: ScorePart; score: number; weight: number; tip: string | null }[];
}

interface Lesson {
  id: string;
  title: string;
  goal: string;
  steps: { text: string; focus: ScorePart }[];
  stemIds: string[];                    // the only stems on offer
  vaseId: string | null;
}

interface StoreBunch {
  id: string;
  name: string;
  priceCents: number;
  contents: { stemId: string; count: number }[];
}

interface BudgetChallenge {
  id: string;
  title: string;
  brief: string;
  budgetCents: number;
  maxBunches: number;                   // usually 3
  bunchIds: string[];
}

interface SharePayloadV1 {
  v: 1;
  b: Bouquet;
  to?: string;                          // up to 40 characters
  from?: string;                        // up to 40 characters
  note?: string;                        // up to 280 characters
}
```

### Share payload rules

- The payload is compact JSON, packed as a list instead of named fields, base64url encoded, placed after `#g=` in the URL. Browsers don't send that part of a URL to the server, so notes stay out of server logs.
- Anyone with the link can read the note. The share screen must say so.
- Decoding treats the link as untrusted: check the version, known ids, finite numbers in range, stem count (60 at most) and text lengths. Render text as text, never as HTML.
- A bad or outdated link shows a friendly message and a "Build your own" button.
- Target size is under 2,000 characters for a 25-stem bouquet.

## 4. Tech stack

| Area | Choice | Why |
| --- | --- | --- |
| Language | TypeScript, strict | Shared types between engine and UI |
| App | React and Vite | Static output, no server features needed |
| Drawing | SVG | Accessible, sharp at any size, fine for up to 60 stems |
| Solver | Hand-written, fixed steps | A physics library would add size and make repeatable scores harder |
| Unit tests | Vitest and Testing Library | Runs with the Vite config |
| Browser tests | Playwright | Covers dragging, keyboard use and gift links |
| Hosting | Any static host | Relative asset paths, share data in the URL hash |

Folders: `src/domain` (types, catalog, pure engine, no React), `src/ui` (components), `e2e` (Playwright).

Checks: `npm run check` runs lint, typecheck, unit tests and build.

## 5. MVP roadmap

Tasks are in dependency order. Each should fit in one sitting. A task is done only when `npm run check` passes.

### Phase 1: Foundation

- [x] **Task 1: Project scaffold.** Vite, React, strict TypeScript, ESLint, Vitest, an app shell with the PetalLab heading, and `npm run check`. *Done when:* a test renders the shell and the build outputs static files with relative paths.
- [x] **Task 2: Domain types and seed catalog.** Types for stems, vases, rubrics and bouquets, 12 or more stems covering all four roles, 4 vases, the default rubric, and an integrity check. *Done when:* tests prove the shipped catalog is valid and that broken data is reported.

### Phase 2: Scoring engine

- [x] **Task 3: Geometry and proportion score.** Head positions from placement, the `band` helper, height and width ratios. *Done when:* tests cover ideal, too tall, too short and empty bouquets.
- [x] **Task 4: Balance and silhouette scores.** Role shares, symmetry and wedge coverage. *Done when:* tests cover a balanced, a one-sided and a single-role bouquet.
- [x] **Task 5: Color harmony score.** Hex to OKLCH, neutral handling and template fit. *Done when:* tests cover each harmony, a clashing set, an all-white bouquet and hues either side of 0 degrees.
- [x] **Task 6: Spiral solver and score.** Disc packing at the binding point, consistency and spread. *Done when:* tests prove repeated runs match exactly, discs don't overlap beyond a small tolerance, and mixed leans score lower.
- [x] **Task 7: Score report and template critique.** Combine parts with rubric weights, rescale for vase designs, and write one tip per weak part. *Done when:* tests cover weighting, rescaling, the empty case and tip text.

### Phase 3: Playable builder

- [x] **Task 8: SVG bouquet drawing.** Draw the vase and stems from a `Bouquet`, with a distinct look per flower. *Done when:* a sample bouquet renders and has a useful text alternative.
- [x] **Task 9: Builder controls.** Add, drag, tilt, trim, remove and undo, by pointer and by keyboard, saved in local storage. *Done when:* tests cover state changes and restoring a saved bouquet.
- [x] **Task 10: Live score panel.** Total, each part and the top fix, updating as stems move. *Done when:* changing a stem updates the panel and screen readers hear a calm, delayed update.
- [x] **Task 11: Playwright smoke tests.** Load, place stems by pointer and keyboard, and see a score, at phone and desktop sizes. *Done when:* `npm run e2e` passes against the built site.

### Phase 4: Reasons to return

- [x] **Task 12: Lessons and the free daily lesson.** Lesson data, a step-by-step view, and a daily pick from the UTC date. *Done when:* tests prove everyone gets the same lesson on a date and it changes the next day.
- [x] **Task 13: Budget challenges.** Store bunches, a three-bunch picker, a running total, and a tray limited to what was bought. *Done when:* tests cover over-budget, the bunch limit and stem counts.

### Phase 5: Sharing and launch

- [x] **Task 14: Share payload codec.** Encode, decode and validate. *Done when:* tests cover a round trip, accented text and emoji, damaged links, unknown ids and oversized input.
- [x] **Task 15: Gift card page.** A note form, copy link, the recipient view and "Build your own". *Done when:* a Playwright test creates a link and opens it in a fresh browser session.
- [x] **Task 16: Workshop pack unlock.** Pack labels, one sample paid pack, and offline checks of signed unlock codes. The buy button stays hidden until a checkout URL is set. *Done when:* tests cover valid, altered and wrong-pack codes, and free content never needs a code.
- [x] **Task 17: Launch pass.** Keyboard and contrast review, reduced-motion support, page title and social preview, and a GitHub Actions workflow that runs all checks. *Done when:* checks pass in CI and the built site works from a subfolder.

### Phase 6: More to learn

- [x] **Task 18: Flower library.** More stems, each with its own drawing, plus a page with season, vase life and care notes per flower. *Done when:* every stem has a complete entry, checked by a test.
- [x] **Task 19: More lessons and challenges.** Lessons on color, shape, seasonal and occasion bouquets, plus more store challenges. *Done when:* a test proves every lesson and challenge can be passed with what it provides.
- [x] **Task 20: Example designs.** Ready-made bouquets a player can open, study and remix. *Done when:* a test proves every example passes the default rubric.
- [x] **Task 21: Illustrated basics.** A page that explains the five scored ideas, each with a before and after picture, linked from the score. *Done when:* the page passes the accessibility scan at both sizes.
- [x] **Task 22: Hidden blooms.** Mark down bouquets where flowers cover each other, and space out the example designs. *Done when:* tests prove a covered bloom costs marks and names the problem, and no example design hides more than one in ten blooms.
### Phase 7: Next up

- [x] **Task 23: Printable recipe card.** A print view of any bouquet with its picture, shopping list, cut lengths and three care steps. *Done when:* a Playwright test opens it, and printing hides the navigation and buttons.
- [x] **Task 24: Flower colors.** Let roses, tulips, carnations and hydrangeas come in 3 or 4 colors each. Color becomes part of a placed stem. *Done when:* scoring uses the chosen color, old gift links still open, and new links reject unknown colors.
- [x] **Task 25: Save as picture.** Download the finished bouquet as a PNG, made in the browser. *Done when:* a Playwright test downloads a file and checks its size and type.
- [x] **Task 26: In season now.** Give each flower its season months for the northern and southern halves of the world, and filter the tray by them. *Done when:* tests cover both halves and a season that runs over the new year.
- [x] **Task 27: Optional critique rewording.** Send only the score report to a configurable endpoint, and show the template tip if it is unset, slow or wrong. *Done when:* tests cover unset, slow, failed and unusable replies, and the gift note is never sent.

### Phase 8: More to learn

- [x] **Task 28: Designs in new colors.** Six more example bouquets that use the rose, tulip, carnation and hydrangea colors, including one for the bud vase. *Done when:* every design scores 85 or more and unknown colors are rejected.
- [x] **Task 29: Four more free lessons.** One color in three sizes, leaves on a budget, a loose meadow look, and a soft evening palette. *Done when:* the solver can pass each one with only the stems it offers.
- [x] **Task 30: Choosing and rescuing flowers.** Tips for picking fresh flowers at the shop, and fixes for common problems such as drooping roses. *Done when:* the Flowers page shows both and passes the accessibility scan on desktop and phone.

- [x] **Task 31: Spot the problem.** A short game that shows a flawed bouquet and asks what to change, then shows the fix. *Done when:* tests prove each bouquet has one clear fault, and a browser test plays it to the end.
- [x] **Task 32: Vases and hand skills.** A guide to what each vase suits and how to cut, strip, tie and wrap. *Done when:* the Basics page shows it with sizes taken from the catalog.
- [x] **Task 33: Four more shop challenges.** New bunches and briefs for autumn, summer and small budgets. *Done when:* the solver can pass each one within its budget.

### Phase 9: Queue

- [x] **Task 34: Bouquets by occasion.** Let people filter the designs by moment, such as birthday, sympathy, thank-you and wedding. *Done when:* every design has at least one occasion and a browser test filters the page.
- [x] **Task 35: Color wheel.** An interactive wheel on the Basics page that shows which flowers fit each color plan. *Done when:* the wheel and the color score use the same hue code, and it works by keyboard.
- [x] **Task 36: Hand-tie puzzles.** Add spiral faults to Spot the problem. *Done when:* each new puzzle has one clear fault in the same test.

### Phase 10: Winter and names

- [x] **Task 37: Five new flowers.** Amaryllis, lisianthus, delphinium, hypericum berries and noble fir, so winter has more to offer. *Done when:* each has a drawing, sizes, a guide entry and any pet warning.
- [x] **Task 38: Six designs with the new flowers.** Winter tables, tall blues and berries. *Done when:* every design scores 85 or more.
- [x] **Task 39: Four more free lessons.** Winter greens, tall flowers, one accent color, and three colors at once. *Done when:* the solver can pass each one with only the stems it offers.
- [x] **Task 40: Lessons in groups.** Sort the free lessons into short groups with a count of how many are passed. *Done when:* every free lesson is in exactly one group and passing one raises the count.
- [x] **Task 41: Three winter shop challenges.** Holiday bunches and briefs. *Done when:* the solver can pass each one within its budget.
- [ ] **Task 42: Name that flower.** A short quiz that shows a drawing and asks for its name, then gives one fact. *Done when:* a round never repeats a flower, every question has one right answer, and a browser test plays it to the end.
- [ ] **Task 43: Flower search.** Add a search box to the Flowers page. *Done when:* searching a name narrows the list, and an empty result says what to do.

### Phase 11: Real flowers, all the way round

- [x] **Task 44: Researched sizes and varieties.** Seven more kinds, more colors, sourced sizes and fuller pet warnings. *Done when:* a test proves each flower with a sourced size is drawn inside it.
- [x] **Task 45: More vases, paper and ribbon.** Five vase shapes, five papers and six ribbons. *Done when:* paper and ribbon survive a gift link and every vase has an example that passes.
- [x] **Task 46: 3D flowers.** Built, then taken out again on 24 December 2026, because flat drawings are easier on the eyes. The code is in commit `c314ace`.
- **Task 47 was dropped** with the 3D view.

### Phase 12: Rules from research

- [x] **Task 48: Research notes.** Sources, takeaways and gaps on proportion, balance, mechanics, color and conditioning. *Done when:* `docs/research-notes.md` links every source.
- [x] **Task 49: Floral rules.** `docs/floral-rules.md`, plus stem and lesson data files that use the same rule ids. *Done when:* tests prove the document, the data and the scoring agree and every lesson can be passed.

- [x] **Task 57: Eucalyptus and branches.** Four more eucalyptus types and seven branches. *Done when:* each has its own leaf or twig shape and a guide entry.

- [x] **Task 58: Picture shelves.** Free play becomes the Bouquet bar: seven picture shelves (big, medium, small, leaves, branches, vases, wrap), twelve places a page, no dropdowns and no scrolling. Eight more vases. *Done when:* every shelf fits on one screen at 1280x800 and 390x844.

### Phase 13: The studio

- [x] **Task 50: Design rules and tokens.** `DESIGN.md` (Warm Editorial Studio) and one set of tokens in `src/styles.css`. *Done when:* every screen uses them.
- [x] **Task 51: Quiet studio.** Slim top bar, picture shelf, large stage and one coach panel. *Done when:* browser tests pass at desktop and phone size and each shelf fits at 1280x800 and 390x844.
- [x] **Task 52: Rules that point.** Hovering or focusing a rule lights up its stems, and the height rule shows the ideal band. *Done when:* a browser test covers it.
- [x] **Task 53: Simple secondary pages.** Lessons, challenges without money, designs, flowers and how-to pages, each on one subject. *Done when:* the console stays empty on every page.

### Phase 14: Hands and holidays

- [x] **Task 54: Tools and hands.** What foam, wire, pins, tape and snips are for, how to cut and trim, and how to wrap in paper and tie a bow.
- [x] **Task 55: Holiday designs in three sizes.** Eleven holiday bouquets and a size filter. Christmas and harvest have all three sizes. *Done when:* each scores 85 or more.
- [ ] **Task 56: Freshness game.** The fresh-or-tired pictures are done. Add a short practice game that shows two bunches and asks which to take. *Done when:* a browser test plays it to the end.

### Phase 15: Ikebana

- [x] **Task 59: First ikebana.** Three styles from two schools, drawn to scale, with sources in `docs/ikebana.md`. *Done when:* a test proves the stem lengths.
- [x] **Task 60: Ikebana you can build.** A shallow basin and pin holder in the Bouquet bar, scored by the chosen school's own rules. *Done when:* the same bowl passes under one school and gets advice under the other.
- [x] **Task 61: Remove one thing.** A lesson that starts with a crowded bouquet and asks the learner to take stems away. *Done when:* the solver can pass it only by removing stems.
- [x] **Task 62: One art style, with real leaves.** Redraw every flower with its own stem and leaves in the style the user picked, simple cut paper. *Done when:* every stem in the catalog has leaves that match its plant. Gerbera, amaryllis and most branches stay bare, as shops sell them.
- [x] **Task 63: A calmer Bouquet bar.** Four colored sections, a season switch in plain words and a score flower. *Done when:* every section fits on one screen at both sizes.
- [x] **Task 64: Match the other pages.** Bring the new color, icons and shorter text to the menu, Lessons, Challenges, Designs, Flowers and How to.

### Phase 16: A path to follow

- [x] **Task 65: Five levels.** One path from the first jar to ikebana, with "Up next". *Done when:* every free lesson and ikebana shape is on the path once, and passing one leads to the next.
- [x] **Task 66: Less is more.** Two lessons on taking away and on three stems. *Done when:* the first can only be solved by taking stems out.
- [x] **Task 67: Styles page.** Five ways to see a bouquet, each with one picture, one idea and one thing to try.
- [x] **Task 68: Thirteen more stems.** Iris, calla lily, cymbidium, stock, sweet pea, hellebore, billy buttons, allium, astilbe, camellia, pine, aspidistra and bells of Ireland, with five designs that use them.
- [x] **Task 69: Cut what does not help.** Out: the lesson of the day, flower meanings and three lessons that repeated others.
- [x] **Tasks 70 and 71: folded into Surprise bunch.** Season and stem count are now twists there.
- [ ] **Task 72: A quick look back.** A few days after a lesson, ask one short question about it. *Done when:* a passed lesson comes back once, and never blocks the next one.
- [ ] **Task 73: Start without a pin holder.** Pictures for a sponge, a bottle, tape and chicken wire.
- [ ] **Task 74: The tall ikebana vase.** The step between the bowl and free work. A teacher should check the numbers first.
- [x] **Task 75: Free packs.** The four paid lessons became the Occasions level, and the code for selling them is gone.
- [x] **Task 76: Surprise bunch.** A random vase, three bunches and one twist. *Done when:* the same link deals the same set, and every set tested can be passed.
- [x] **Task 77: Help a flower open.** A How to page and a hint on ten flowers. *Done when:* every tip has a source in docs.
- [x] **Task 78: A calmer Flowers page.** *Done when:* it fits 320, 390 and 1280 px with no boxes inside boxes.
- [x] **Task 79: Color wheel.** *Done when:* it can be dragged, flicked and turned by keyboard, and the flowers follow it.
- [x] **Task 80: Donation link.** Support me opens the owner's Ko-fi page.
- [x] **Task 81: Rows in the vase.** *Done when:* new flowers take the roomiest spot, and every flower can be chosen.
- [x] **Task 82: A look of its own.** *Done when:* no page shares a template it does not need, pictures match their words, and every page has been seen at phone and desktop size.
- [x] **Task 83: The page is a flower.** *Done when:* no picture has a hard edge or a gap line, every page has its own color, and lessons, steps and challenges sit on petals at 320 to 1920 px. Replaced by Task 84.
- [x] **Task 84: One stem.** A home page that follows one stem down to a vase, and a different layout for every other page. *Done when:* flowers picked on the home page open at the bench, and every page fits from 320 to 1920 px.
- [x] **Task 85: Tidy placement.** A centered menu that never moves, one tab style, one set of margins, and no Support me or Send as a gift (Tasks 15 and 80). *Done when:* a test finds the menu in the same place on every page, and gift links sent earlier still open.

## 6. Price and distribution

### Everything is free

The Bouquet bar, every lesson and every challenge. Lessons form a path of six levels, and none of them is locked. Paid packs were built, never sold and then removed.

### Distribution

- **Recipe view.** Budget results list what to buy, which suits photos of the real bouquet.

### What to measure

There is no tracking in the MVP. When it is added, use a cookie-free tool and count: first stem placed, lesson finished, gift link created and gift link opened. Never record notes or names.

## 7. Risks

| Risk | Plan |
| --- | --- |
| Scoring feels arbitrary | Always show the measured value and target, and have a florist review the bands |
| Dragging is fiddly on phones | Large touch targets, plus buttons for tilt and trim |
| Gift links get too long | Compact encoding, a stem limit and a size test |
| Drawings look generic | Give each flower its own SVG shape in Task 8 |
