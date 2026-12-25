# PetalLab progress

Working branch: `feat/overnight-mvp`. The task list is in [PRD.md](PRD.md).

## Where things stand

- Every page follows `DESIGN.md`. Read it before touching the UI.
- Still open in the PRD: 42 (name quiz), 43 (flower search), 56 (freshness game), and 70 to 74 (new ideas).
- Before launch, a person needs to: have a florist check the scoring bands and care notes, have a vet check the pet warnings, have an ikebana teacher check `docs/ikebana.md`, and choose a web host.

## Assumptions

- The name is PetalLab and the repo is `petal-lab`.
- `main` holds only the initial README. All other work goes to the feature branch.
- Vite and React were chosen over Next.js because the MVP needs no server.
- "LLM critique fallback" means the template critique is always available and a model can only reword it, never score.
- Lengths and scoring bands are sensible teaching defaults. A florist has not reviewed them.
- TypeScript stays on 6.0 until `typescript-eslint` supports 7.
- The user asked for work to continue past Task 2 in this session, so Phase 6 (more flowers, lessons and designs) was added to the PRD.
- There is no tracking.
- There is no social preview image, because that needs the final web address.
- Prices and budgets are gone from the challenges, because money signs made it feel like players had to pay.
- Everything is free. The paid packs were never sold, so their code was removed.
- The 3D view was dropped for flat drawings.
- Ikebana examples use willow, forsythia and rose, because the common choices are toxic to cats.
- The ikebana scoring weights and tolerances are our guess. Only the lengths and angles come from the schools.
- A florist in Singapore trades as Petalab. The name stays for now, but check it before launch.
- The season switch guesses north or south of the equator from the computer's time zone. One tap changes it.
- Flowers in a bouquet lose most of their leaves in the drawing, as florists strip them. The score does not count those leaves.

## Blockers

None.

## Log

**2026-12-24, Task 1: Project scaffold**
- Added the Vite, React and strict TypeScript app shell, with ESLint, Vitest and `npm run check`.
- Lint, typecheck, 1 test and build pass. The build uses relative asset paths.

**2026-12-24, Task 2: Domain types and seed catalog**
- Added the types, 15 stems, 4 vases, the default rubric and a catalog integrity check.
- Lint, typecheck, 11 tests and build pass. Each integrity rule was seen failing first.

**2026-12-24, Task 3: Geometry and proportion score**
- Added head positions, the `band` helper, and height and width scoring.
- Head height includes half the bloom, so trimming advice matches what the player sees.

**2026-12-24, Task 4: Balance and silhouette scores**
- Added role shares, left-right symmetry and gap coverage.
- Coverage uses the 140 degrees above the rim and allows for bouquets with few stems.

**2026-12-24, Task 5: Color harmony score**
- Added OKLCH conversion and four harmony templates, which also name the flower to swap.
- Greenery, white and cream are not judged as colors.

**2026-12-24, Task 6: Spiral solver and score**
- Added fixed-step disc packing and the consistency and spread scores.
- Repeated runs match exactly. Overlap stays under 0.5 mm in the 24-stem test.

**2026-12-24, Task 7: Score report and template critique**
- Added the weighted report, one measured tip per weak part, and a top tip.
- Vase bouquets skip the spiral part. Checks pass with 50 domain tests.

**2026-12-24, Task 8: SVG bouquet drawing**
- Added a drawing for each of the 15 stems, 4 vases and the hand-tied ribbon, with a text description.
- Looked at every flower and vase in a browser and fixed crowded waxflower and stems showing under the bowl.

**2026-12-24, Task 9: Builder controls**
- Added drag, keyboard, toolbar, undo and redo, and a saved bouquet that is checked before loading.
- Hand-tied stems start criss-crossed, so the Flip button has something to teach.

**2026-12-24, Task 10: Live score panel**
- Added the total, each part, the top fix and a view of stems at the tie. Screen readers hear it after a pause.
- Tips now compare rounded values, because some contradicted themselves.

**2026-12-24, Task 11: Playwright smoke tests**
- Added pointer, keyboard and overflow tests against the built site at desktop and phone sizes.
- All 6 browser runs and 99 unit tests pass.

**2026-12-24, Task 12: Lessons and the free daily lesson**
- Added five free lessons, a daily pick from the UTC date, a step-by-step guide and remembered passes.
- A small solver in the tests proves each lesson can be passed with only the stems it offers.

**2026-12-24, Task 13: Budget challenges**
- Added ten store bunches, three challenges, a basket with bunch and budget limits, and a tray limited to what was bought.
- Prices are examples. Tests prove each challenge can be passed within its budget.

**2026-12-24, Task 14: Share payload codec**
- Added gift link packing and strict checks on everything that comes back out of a link.
- Round trips keep accents and emoji. A 25-stem gift with a full note stays under 2,000 characters.

**2026-12-24, Task 15: Gift card page**
- Added the gift form, copy link, the recipient page, and a way to rearrange a gift without losing your own bouquet.
- Leaves are now drawn behind flowers. A browser test makes a gift and opens it in a separate session.

**2026-12-24, Task 16: Workshop pack unlock**
- Added one sample paid pack with two lessons, signed unlock codes checked in the browser, and a script that makes them.
- Tests cover altered, moved and wrongly signed codes. The private key stays in the ignored secrets folder.

**2026-12-24, Task 17: Launch pass**
- Added page titles, icon, link preview text, a CI workflow, and accessibility scans of every page.
- All 30 browser runs and 147 unit tests pass, including one that serves the build from a subfolder.

**2026-12-24, Task 18: Flower library**
- Added 12 flowers for 27 in total, each with its own drawing, plus season, vase life, care and pet warnings.
- The notes come from general knowledge. A florist should check them, and a vet the pet warnings, before launch.

**2026-12-24, Task 19: More lessons and challenges**
- Added three free lessons, a second pack with two lessons, six store bunches and three challenges.
- Every lesson and challenge is proven passable by the test solver.

**2026-12-24, Task 20: Example designs**
- Added ten designs with shopping lists. Each opens on its own bench to rearrange.
- A test keeps every design at 85 points or more.

**2026-12-24, Task 21: Illustrated basics**
- Added a before and after picture for each of the five scored ideas, linked from the score panel.
- All 36 browser runs and 178 unit tests pass.

**2026-12-24, Task 22: Hidden blooms**
- Shape now loses marks for flowers covered by others, and ideal width belongs to each vase, because low bowls should be wide.
- The arranger gives each flower room. All ten designs score 85 or more with at most one in ten blooms hidden.

**2026-12-24, Task 23: Printable recipe card**
- Added a recipe page with a picture, shopping list, cut lengths, care steps and a print layout.
- Linked from the builder next to the gift button.

**2026-12-24, Task 25: Save as picture**
- Added a PNG download of the finished bouquet, made in the browser at 1200 by 1200.
- A browser test checks the file type, the size, and that flowers were really drawn. It shipped in the same commit as Task 23.

**2026-12-24, Task 24: Flower colors**
- Roses, tulips, carnations and hydrangeas come in 4 or 5 colors, which count in the score, recipe and gift links.
- Old gift links still open. Lessons and challenges keep usual colors, because choosing between colors is part of the task.

**2026-12-24, Task 26: In season now**
- Added season months for each flower and a tray filter for the northern and southern halves of the world.
- Tests cover both halves and a season that runs over the new year.

**2026-12-24, Task 27: Optional critique rewording**
- Added an off-by-default call that rewords the top tip, sending only the score report.
- Unset, slow, failed and unusable replies all fall back to the built-in tip.

**2026-12-24, Task 28: Designs in new colors**
- Added six designs, including one for the bud vase, and let the arranger take colors such as rose:white.
- Two first drafts scored too low, so a search over stem mixes picked better ones.

**2026-12-24, Task 29: Four more free lessons**
- Added lessons on one color, leaves, a meadow jar and evening blues. There are now 12 free lessons.
- The solver passes each one with only the stems it offers.

**2026-12-24, Task 30: Choosing and rescuing flowers**
- Added five shop tips and six fixes to the Flowers page, and moved the season picker above the flower row on phones.
- All 214 unit tests and 52 browser runs pass.

**2026-12-24, Task 31: Spot the problem**
- Added eight flawed bouquets with a before and after, linked from the Lessons page.
- Tests prove each has one clear fault. Cutting too short was dropped because it always spoils the shape too.

**2026-12-24, Task 32: Vases and hand skills**
- Added advice, sizes and an example for each vase, and six hand skills, to the Basics page.
- Sizes come from the catalog, and a test checks that each example scores 85 or more.

**2026-12-24, Task 33: Four more shop challenges**
- Added five bunches and four challenges: autumn, a cool summer lunch, a fifteen-dollar thank-you and a splurge.
- The solver passes each one within its budget.

**2026-12-24, Task 34: Bouquets by occasion**
- Gave every design one or more moments, such as Birthday or Sympathy, and added a filter.
- A browser test filters the page on desktop and phone.

**2026-12-24, Task 35: Color wheel**
- Added a wheel to the Basics page that lights up the flowers that fit a color plan.
- It shares its hue code with the color score, and a test turns it by keyboard.

**2026-12-24, Task 36: Hand-tie puzzles**
- Added a tangled spiral and an over-long hand-tie, so there are now ten puzzles.
- The view of the stems at the tie now tells screen readers how many are crossed.

**2026-12-24, Task 37: Five new flowers**
- Added five flowers with drawings, sizes, care notes and pet warnings for amaryllis and delphinium.
- Winter now has its own star flower, berries and greenery.

**2026-12-24, Task 38: Six designs with the new flowers**
- Added six designs, for 22 in total. Each scores 95 or more.
- Swapped the first mixes for two of them, because flowers were hidden or drooped into the vase.

**2026-12-24, Task 39: Four more free lessons**
- Added winter greens, tall flowers, one accent color and three colors at once, for 20 lessons in total.
- A test proves the three-color lesson can be passed with red, yellow and blue in the vase.

**2026-12-24, Task 41: Three winter shop challenges**
- Added three bunches and three challenges, for 13 challenges in total.
- The solver can pass each one within its budget.

**2026-12-24, Task 44: Researched sizes and varieties**
- Added seven kinds of flower, more colors, sourced sizes and fuller pet warnings.
- Task 45 (vases, paper, ribbon) and Task 46 (3D models) are in the same commit, because the models draw the new vases and paper.

**2026-12-24, Task 49: Floral rules**
- Wrote docs/research-notes.md and docs/floral-rules.md, and moved stems and lessons into data/ (this also finishes Task 48).
- New shape check for flowers cut level. A test found that one lesson could be passed with a single kind of flower, so it gained a step.

**2026-12-24, Task 57: Eucalyptus and branches**
- Drew baby blue, gunnii, seeded and willow eucalyptus, plus curly willow, red dogwood, pussy willow, forsythia, quince, cherry blossom and winterberry.
- Birch was drawn and dropped, because it looked like dogwood without the color. Leaf sizes are estimates.

**2026-12-24: 3D view dropped**
- Took out the 3D models and their library, because the flat drawings are easier on the eyes.
- The code is still in commit c314ace if it is ever wanted.

**2026-12-24, Task 58: Picture shelves**
- Free play became the Bouquet bar, with seven picture shelves and eight more vases. No dropdowns and no scrolling.
- A browser test checks that every shelf fits at 1280x800 and 390x844.

**2026-12-24, Tasks 40 and 50 to 53: Warm Editorial redesign**
- Wrote DESIGN.md and a new stylesheet, rebuilt every page, took money out of the challenges and drew a new favicon.
- White vases vanished on the linen ground, so they got real glaze colors. The Designs page shows 12 at a time, because drawing all 33 was slow.

**2026-12-24, Tasks 54 and 55: Hands, tools and holidays**
- Drew step pictures for strip, sort, cut, tie, wrap and bow, eight tools, four fresh-or-tired pairs and a true-size picture for each flower.
- Added eleven holiday designs, each scoring 85 or more, with a size filter.

**2026-12-24, Task 59: First ikebana**
- Added two Sogetsu styles and one Ohara style, drawn to scale. No official textbook could be opened, so a teacher should confirm the numbers.

**2026-12-24, Task 60: Ikebana you can build**
- Added a basin with a pin holder, a page at `#/ikebana`, and scoring by the chosen school.
- A bowl built for Sogetsu scores 100 there and 46 at Ohara. A test checks both directions.
- Fixed the ikebana bowl showing up in the Bouquet bar after switching pages.
- Lint, types, unit tests, build and 76 browser runs pass.

**2026-12-24, Tasks 62 and 63: Simple cut paper and a calmer Bouquet bar**
- Redrew all 50 stems and 18 vases as simple cut paper. A textured version came first and was dropped, because it looked crowded and dark.
- The shelf has four colored sections, the score is a flower, and tips start with what to do.
- Three reviewers critiqued it. Fixed: green on green, page arrows below the screen on phones, an unlabelled phone score and florist words in the coach. Menu and Designs page points are left for Task 64.
- Lint, types, 393 unit tests, build and 76 browser runs pass.

**2026-12-24, Task 64: The other pages match**
- The menu has small paper icons and one color per section, which carries into a band at the top of each page. All six items fit on a phone.
- Lessons show one group at a time, each challenge has its own picture, design notes are one short line, and How to steps stand in colored boxes.
- The coach never asks for the first flowers to be taken out. It says what to add next, with no percentages. With fewer than five stems, Variety and Shape say "Not yet". The points are the same as before.
- The score is now a potted peony that grows and opens at 90.
- Lint, types, 400 unit tests, build and 78 browser runs pass.

**2026-12-24: Flip changes the picture**
- Flip only changed the score, and the bouquet looked the same. Now a crossed stem kicks out below the tie and Flip tucks it back into the spiral. The points are the same as before.
- Lint, types, 401 unit tests, build and 78 browser runs pass.

**2026-12-24: Lessons that keep their checks**
- Checks were worked out from the live score, so they vanished when the next stem lowered it. In a trace, 14 of 20 lessons lost a check while building, and 18 gave one after a single stem.
- Steps now go in order, count the stems they ask for, and stay checked after a change or a reload. Every lesson ends with "Reach 70 points", then links to the next one. Start over empties the vase, and Undo brings it back.
- All 20 lessons were rewritten as short tasks. A test does what each step says and proves its check comes.
- Assumption: a finished step is not taken away if a later change breaks its rule. The pass score at the end covers that.
- Lint, types, 402 unit tests, build and 80 browser runs pass.

**2026-12-24: Fairer challenges, and buttons instead of underlines**
- The coach asked for flowers that were not in the player's bunches, and took points for them. Tips and Variety now follow the stock. With one kind only, Variety stays low and the coach points to Change bunches.
- A challenge passed by itself at 70. Now the player presses Finish challenge, and can keep arranging.
- Underlined actions became buttons on every page. Sources inside sentences keep the underline, so they can be told apart without color.
- The toolbar no longer runs off a 320 px screen when Flip is shown.
- Lint, types, 407 unit tests, build and 80 browser runs pass.

**2026-12-24: Leaves may reach wider**
- Width was measured over every stem with one limit, so leaves framing the flowers set off "Very wide". Leaves now get 1.4 times the room (our own estimate), and the tip says whether the flowers or the leaves are too wide.
- Lint, types, 411 unit tests, build and 80 browser runs pass.

**2026-12-24, Tasks 61 and 65 to 69: A path to follow**
- Read 189 more pages on 99 sites (14 are videos, read as descriptions or transcripts). The list is in docs/sources.md.
- Lessons are now five levels that end in ikebana, with "Up next". Two new lessons are about using less.
- Added 13 stems, five designs and a Styles page. Fatsia was drawn and dropped, because no care facts were found.
- Took out the lesson of the day, flower meanings, and the lessons Three of a kind, Evening blues and Meadow jar.
- Assumption: nothing is locked, so people can skip ahead. Checks already earned stay.
- Assumption: paid packs stay in the code and hidden until someone decides (Task 75).
- Lint, types, 440 unit tests, build and 88 browser runs pass.

**2026-12-24, Task 75: Every lesson is free**
- The four paid lessons are now level 4, Occasions. The unlock codes, the buy button and the script that made codes are gone.

**2026-12-24, Tasks 70, 71 and 76 to 79: Surprise bunch, opening flowers and a livelier wheel**
- Surprise bunch deals a vase, three bunches and one twist from a seed in its link. It checks that a passing bouquet exists before showing the set.
- The Flowers and Vases pages lost their colored panels. A new How to page shows how to open buds, and ten flowers have a short hint.
- The color wheel was rebuilt: drag, flick or keys, with flowers on springs and four short color lessons.
- Source links are gone from every page and moved to docs. Text now uses eight sizes.
- Assumption: the wheel moves even when a computer asks for less motion, because it only moves when the player turns it.
- Assumption: Support me stays out of the built site until a real link is set.
- Not confirmed by any page we opened: that hard peony buds and small lisianthus buds stay shut. The tips say "may".
- Opposites and Three apart now place matching flowers facing each other. No flower is teal, so the closest color stands in.
- Hydrangea, carnation and zinnia gained a green color. This is common florist stock, not taken from a page we opened.
- Bugs fixed: starting a challenge could open halfway down the page, the Flowers page had a duplicate key, and the menu was 2 px too wide at 320 px.
- Color scoring takes about a quarter of the time, and a drag redraws only the stem that moves.

**2026-12-24, Tasks 80 and 81: Ko-fi link and rows in the vase**
- Support me opens the owner's Ko-fi page, now also in the built site.
- Flowers stand in a back, middle and front row. New ones take the roomiest spot in their row. In a 24-stem test, 8 stems were mostly hidden before and 1 is now.
- Back and Front move the chosen flower. Tapping again picks the one behind, and the row buttons show one row at a time.
- The bench view zooms to fit the bouquet, but never while a flower is held.
- Assumption: the row is saved in the bouquet and in gift links. Old links still open.

**2026-12-24, Task 82: A look of its own**
- The owner heard that the site looked AI-made. The cream pages, serif titles, pastel bands, rounded cards and menu icons are gone. The new look is a flower shop: white pages, painted walls, a wooden table and scissor-cut lettering made for this app. `DESIGN.md` has the rules.
- Three outside reviews of the screenshots, each followed by fixes. The first review listed what gave the old look away. The next two scored the new one 4 and then 3 out of 10, where 10 is obviously AI.
- Every lesson and challenge now shows a bouquet that fits its words and uses only flowers the player can get. A challenge starts with the vase in its picture.
- Ready-made bouquets and new stems on the bench are slightly uneven instead of mirrored.
- The height rule now says "above the rim". Before, the text could be read as half of what the drawings and the score use.
- The score grows with the first five stems (fewer in tiny vases). Two stems used to be able to finish a challenge.
- Assumption: menu icons were asked for earlier, but they were among the main reasons the site looked generated, so the menus are plain words now. The flower shelves keep their pictures.
- Assumption: the five-stem start and the wall colors are our own choices, not from a source.
- When every rule is good, the coach says there is nothing to fix.
- Lint, types, 448 unit tests, build and 101 browser runs pass (1 skipped).

**2026-12-24, Task 83: The page is a flower**
- The owner found the shop look too boxy and regular, with harsh picture edges, white gaps between tiles and less color than before.
- Three directions were mocked up with the real flowers: rolling hills, pictures on loose petals, and a page shaped like one big flower. The third became the look, and the hills became Designs.
- Every page now sits on its own colored paper. No picture has a frame. Steps, lessons and challenges are petals around a heart.
- Cut: one-line descriptions in the lesson and challenge lists (each page still has its own), the square walls, and the lines around the bench.
- Assumption: with a flower per level, a passed petal turns its full color, so progress shows without more words.
- Assumption: designs are planted on the hill whose color shows them best, so their order on the page changes a little.

- Lint, types, 449 unit tests, build and 101 browser runs pass (1 skipped).

**2026-12-25, Task 84: One stem**
- The owner did not like the petal look: it did not blend in, and placement mattered more than color. From new samples they chose the curvy font and the one-stem layout for the home page, with a different layout on every other page.
- Home, Lessons, Challenges, Designs, Flowers and How to were laid out again. `DESIGN.md` describes each one.
- Designs draws twelve bouquets at a time as you slide.
- Cut: petals, hills, the scissor-cut font and its script.
- Assumption: the bench moved from `#/` to `#/bar`, because the home page needs the first address. Gift links and lesson links are unchanged.
- Assumption: with reduced motion on, only the big turns stop. The owner's own computer asks for less motion, and they asked for more of it.
- Lint, types, unit tests, build and the browser tests on desktop and phone sizes pass.

**2026-12-25, Task 85: Tidy placement**
- The owner liked the new layouts and asked for better placement, tabs without underlines, picture names that fit, and no Support me or Send as a gift.
- The menu is centered in the window on every page. The bench, buckets and shelves now share the page margins.
- The chosen tab, flower, vase or level gets a plum pill behind its name instead of an underline or a colored shape.
- Moved: the wreath to the middle, the mug picture under the flower facts, and Spot the problem and Surprise bunch onto full-width tables.
- Assumption: links from gifts already sent keep working, so the page that opens them stays. Only the form that makes them is gone.
- The bucket list (See what to buy) stays, because it is not a gift.
- Lint, types, unit tests, build and the browser tests pass.
