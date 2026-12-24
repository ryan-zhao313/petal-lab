# Floral rules

How PetalLab scores a bouquet. The same bouquet always gets the same score. Each rule scores from 0 to 1, and the total is their weighted sum out of 100.

Sources and guesses are in [research-notes.md](research-notes.md). The numbers live in `src/domain/rules.ts`. A test fails if this page and the code disagree.

In a challenge, `balance` is shared out between the kinds of stems in the bunches the player picked, so a missing kind costs nothing. With only one kind, the usual target stays.

## Weights

| Rule | Weight | Question it asks |
| --- | --- | --- |
| `proportion` | 25 | Do the flowers suit the size of the vase? |
| `balance` | 25 | Is every job filled: focal, secondary, filler, greenery? |
| `color` | 20 | Do the colors follow one plan? |
| `silhouette` | 15 | Is the outline even, with every bloom in view? |
| `spiral` | 15 | Do hand-tied stems all lean the same way? |

`spiral` counts only for hand-tied bouquets. In a vase, the other four weights are scaled up to 100.

## States

| State | From | What the player sees |
| --- | --- | --- |
| pass | 0.85 | A tick. A lesson step for this rule is done. |
| nudge | 0.5 | One thing to change. |
| clash | 0 | A clear problem. |

A bouquet passes at 70 points. A lesson is done one step at a time. Each step may ask for some stems, and for a pass on one rule. A finished step stays checked, and the last step is the pass score.

## Tolerances

A value inside its range scores 1. Outside the range the score falls in a straight line, and reaches 0 at the falloff distance.

| Number | Value | Meaning |
| --- | --- | --- |
| `proportion.heightWeight` | 0.7 | Height counts for most of the rule. |
| `proportion.widthWeight` | 0.3 | Width counts for the rest. |
| `proportion.heightFalloff` | 0.8 | Vase heights past the range before height scores 0. |
| `proportion.widthFalloff` | 0.6 | The same for width, as a share of bouquet height. |
| `proportion.leafReach` | 1.4 | Leaves frame the flowers, so they may spread this many times wider before it counts as too wide. |
| `balance.focal` | 0.25 to 0.45 | Share of the room taken up by focal flowers. |
| `balance.secondary` | 0.15 to 0.35 | Share for secondary flowers. |
| `balance.filler` | 0.1 to 0.25 | Share for filler. |
| `balance.greenery` | 0.15 to 0.35 | Share for greenery and branches. |
| `balance.shareFalloff` | 0.2 | How far past a range before that job scores 0. |
| `color.neutralChroma` | 0.04 | Paler than this counts as white, and white goes with every plan. |
| `color.tightReach` | 15 | Degrees of hue allowed each side in one-color, opposite and three-color plans. |
| `color.analogousReach` | 30 | Degrees allowed each side for neighbours. |
| `color.zeroAtDegrees` | 30 | Average miss, in degrees, that scores 0. |
| `silhouette.symmetryWeight` | 0.5 | Left and right weigh about the same. |
| `silhouette.coverageWeight` | 0.3 | The outline has no gaps. |
| `silhouette.layersWeight` | 0.2 | Blooms stand at different heights. |
| `silhouette.idealLayers` | 0.2 | The lowest bloom should be at least this share lower than the tallest. |
| `silhouette.layersFromBlooms` | 4 | Fewer blooms than this may stand level. |
| `spiral.consistencyWeight` | 0.6 | Every stem leans the same way. |
| `spiral.spreadWeight` | 0.4 | Stems spread evenly round the tie. |

## Ikebana

A basin with a pin holder uses these rules instead of the ones above, with the chosen school's own lengths and angles from `src/domain/ikebana.ts`. The lengths and angles are the schools'. The weights and tolerances are PetalLab's guess, and a teacher should check them.

| Name | Value | Meaning |
| --- | --- | --- |
| `ikebana.lengthWeight` | 45 | The three longest stems have the lengths the school asks for. |
| `ikebana.angleWeight` | 30 | They lean as far as the school asks for, to either side. |
| `ikebana.rimWeight` | 10 | No stem rests on the rim. Sogetsu only, so elsewhere its weight goes to the others. |
| `ikebana.pinsWeight` | 15 | Short helper stems hide the pin holder. |
| `ikebana.lengthWithin` | 0.1 | Full marks within this share of the length. |
| `ikebana.lengthFalloff` | 0.2 | No marks this much further off, as a share of the length. |
| `ikebana.angleWithin` | 10 | Full marks within this many degrees. |
| `ikebana.angleFalloff` | 30 | No marks this many degrees further off. |
| `ikebana.rimCostPerStem` | 0.5 | Each stem on the rim takes this much off. |
| `ikebana.helperStems` | 2 | Helper stems needed to hide the pins. |
| `ikebana.helperMaxCm` | 20 | A helper stem is this long or shorter. |

All stems start from one point on the pins, so they can't cross in the picture and crossing is not scored. The pin holder doesn't move, so its place is not scored either.

Each vase has its own target height and width, stored with the vase in `src/domain/catalog.ts`.

## Edge cases

- An empty vase scores 0 and says "Add your first stem."
- One flower can't be uneven, gappy or level, so its shape scores 1.
- Leaves may sit behind blooms. Only a flower can count as hidden.
- Two equal blooms in one spot hide one bloom, not two.
- Hidden blooms cut the whole silhouette score by their share of the bouquet.
- An all-white bouquet scores 1 for color. Greenery is never counted as a color.
- A stem that droops below the rim does not add height.

## Coaching copy

The app shows the tip for the rule that costs the most marks. A tip says what is wrong, then one thing to do.

| Mistake | Rule | Tip |
| --- | --- | --- |
| Straight from the shop | `proportion` | Trim the tallest stem by about 12 cm. |
| Cut too short | `proportion` | Use a stem about 5 cm longer, or a shorter vase. |
| Too narrow | `proportion` | Lean the outer stems further out. |
| All stars | `balance` | Remove some, or add more of the rest. |
| One odd color | `color` | Swap it for a closer shade, or for white. |
| Overcrowded | `silhouette` | The bunch is too crowded: take a stem or two out, or lean them apart. |
| All one height | `silhouette` | The flowers all stand level. Keep one tall, and trim the outer ones a few centimetres shorter. |
| Lopsided | `silhouette` | Move a flower to the lighter side. |
| Crossed stems | `spiral` | Select a circled stem and press Flip. |
