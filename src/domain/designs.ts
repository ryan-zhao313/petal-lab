import { arrangeDome } from './arrange';
import type { Bouquet } from './types';

export const MOMENTS = ['Birthday', 'Thank you', 'Romance', 'Sympathy', 'Dinner table', 'At home', 'Holiday'] as const;
export type Moment = (typeof MOMENTS)[number];

export const SIZES = ['Small', 'Medium', 'Large'] as const;
export type Size = (typeof SIZES)[number];

/** Small sits on a desk, medium on a table and large in a hall. */
export const sizeOf = ({ stems }: Bouquet): Size => (stems.length <= 8 ? 'Small' : stems.length <= 14 ? 'Medium' : 'Large');

export interface Design {
  id: string;
  name: string;
  /** When to make it. */
  occasion: string;
  /** What people can filter by. */
  moments: readonly Moment[];
  /** What to notice and copy. */
  lesson: string;
  bouquet: Bouquet;
}

/** Lists the stems from the middle of the bouquet outward. */
const design = (id: string, name: string, occasion: string, moments: Moment[], vaseId: string | null, stemIds: string[], lesson: string): Design => ({
  id,
  name,
  occasion,
  moments,
  lesson,
  bouquet: arrangeDome(vaseId, stemIds),
});

export const designs: readonly Design[] = [
  design(
    'first-dates', 'Soft pinks', 'A first date, or no reason at all', ['Romance', 'Birthday'], 'classic-cylinder',
    ['rose', 'rose', 'rose', 'carnation', 'carnation', 'waxflower', 'waxflower', 'carnation', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus'],
    'One color in three sizes. The change in size does the work that contrast would do elsewhere.',
  ),
  design(
    'late-summer', 'Late summer', 'A kitchen table in August', ['Dinner table', 'At home'], 'classic-cylinder',
    ['sunflower', 'snapdragon', 'snapdragon', 'goldenrod', 'goldenrod', 'sunflower', 'snapdragon', 'olive', 'olive', 'olive', 'olive'],
    'Slim spikes between heavy round sunflowers keep the bunch from looking like a wall.',
  ),
  design(
    'grandmas-garden', "Grandma's garden", 'A visit to someone you love', ['Birthday', 'Thank you', 'Dinner table'], 'low-bowl',
    ['hydrangea', 'alstroemeria', 'alstroemeria', 'statice', 'statice', 'spray-rose', 'spray-rose', 'leatherleaf-fern', 'leatherleaf-fern', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus'],
    'One hydrangea fills the middle by itself. Everything else only has to dress the edge.',
  ),
  design(
    'spring-morning', 'Spring morning', 'The first warm weekend', ['At home', 'Thank you'], 'jam-jar',
    ['peony', 'ranunculus', 'ranunculus', 'waxflower', 'waxflower', 'ranunculus', 'ranunculus', 'olive', 'olive', 'waxflower'],
    'Short stems in a small jar. Peach beside pink is a small step around the color wheel.',
  ),
  design(
    'white-linen', 'White linen', 'A calm dinner, or a hard week', ['Sympathy', 'Dinner table'], 'classic-cylinder',
    ['chrysanthemum', 'chrysanthemum', 'chrysanthemum', 'babys-breath', 'babys-breath', 'rose', 'rose', 'rose', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'ruscus'],
    'White daisies cool down pink roses without fighting them. The gray-green leaves join the palette too.',
  ),
  design(
    'harvest', 'Harvest table', 'Autumn dinners', ['Dinner table'], 'low-bowl',
    ['dahlia', 'dahlia', 'carnation', 'carnation', 'carnation', 'waxflower', 'waxflower', 'carnation', 'salal', 'salal'],
    'Deep red in the middle, lighter pinks outside. Dark flowers pull a design together.',
  ),
  design(
    'market-gold', 'Market gold', 'A thank-you', ['Thank you', 'Birthday'], null,
    ['gerbera', 'ranunculus', 'ranunculus', 'goldenrod', 'goldenrod', 'gerbera', 'ranunculus', 'olive', 'olive', 'ruscus', 'ranunculus'],
    'Hand-tied, with every stem leaning the same way. Set it on a table and it should stand.',
  ),
  design(
    'blue-hour', 'Blue hour', 'An evening by the window', ['At home', 'Sympathy'], 'classic-cylinder',
    ['hydrangea', 'anemone', 'anemone', 'lavender', 'lavender', 'thistle', 'thistle', 'anemone', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive'],
    'Blue recedes, so this one looks best against a pale wall in good light.',
  ),
  design(
    'opposites', 'Opposites attract', 'A birthday with some noise', ['Birthday'], 'classic-cylinder',
    ['sunflower', 'tulip', 'tulip', 'statice', 'statice', 'tulip', 'tulip', 'leatherleaf-fern', 'leatherleaf-fern', 'ruscus'],
    'Yellow and purple sit across the color wheel. Let one lead, or they argue.',
  ),
  design(
    'hand-tied-romance', 'Hand-tied romance', 'An anniversary', ['Romance'], null,
    ['peony', 'rose', 'rose', 'spray-rose', 'spray-rose', 'waxflower', 'waxflower', 'spray-rose', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'waxflower', 'carnation'],
    'The biggest bloom sits in the middle and slightly high. Everything else steps down from it.',
  ),
  design(
    'red-letter-day', 'Red letter day', "Valentine's Day, or a big yes", ['Romance'], 'classic-cylinder',
    ['rose:red', 'rose:red', 'rose:red', 'carnation:red', 'carnation:red', 'babys-breath', 'babys-breath', 'carnation:red', 'salal', 'salal', 'ruscus'],
    'Three roses, not twelve. Red carnations carry the color outward, and white filler lets the red glow.',
  ),
  design(
    'first-snow', 'First snow', 'A winter table or a small wedding', ['Sympathy', 'Dinner table'], 'low-bowl',
    ['hydrangea:white', 'carnation:white', 'carnation:white', 'babys-breath', 'babys-breath', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive'],
    'With only one color, texture does the talking. Ruffled, starry and smooth all sit side by side.',
  ),
  design(
    'lemon-cake', 'Lemon cake', 'A new home, or a Sunday lunch', ['Thank you', 'Birthday', 'At home'], 'classic-cylinder',
    ['rose:yellow', 'rose:yellow', 'rose:yellow', 'tulip:yellow', 'tulip:yellow', 'chrysanthemum', 'chrysanthemum', 'babys-breath', 'babys-breath', 'olive', 'olive', 'ruscus'],
    'Yellow looks brightest beside white. Too many yellow flowers together start to blur into one shape.',
  ),
  design(
    'violet-hour', 'Violet hour', 'A quiet present for yourself', ['At home', 'Dinner table'], 'low-bowl',
    ['hydrangea:purple', 'tulip', 'tulip', 'lavender', 'lavender', 'statice', 'statice', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'leatherleaf-fern', 'leatherleaf-fern'],
    'Purples that do not quite match look richer than purples that do.',
  ),
  design(
    'peach-tea', 'Peach tea', 'An afternoon with an old friend', ['Thank you', 'Birthday'], null,
    ['rose:peach', 'rose:peach', 'spray-rose', 'spray-rose', 'waxflower', 'waxflower', 'rose:peach', 'spray-rose', 'spray-rose', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive'],
    'Big roses and spray roses are the same flower in two sizes, so they always look right together.',
  ),
  design(
    'three-stems', 'Three stems', 'A desk, a shelf or a bedside', ['At home'], 'bud-vase',
    ['chrysanthemum', 'silver-dollar-eucalyptus', 'gerbera'],
    'One star, one small flower and one leaf. A small vase makes three stems look like a choice, not a leftover.',
  ),
  design(
    'winter-berries', 'Winter berries', 'A holiday table', ['Dinner table', 'At home', 'Holiday'], 'classic-cylinder',
    ['rose:red', 'rose:red', 'rose:red', 'carnation:white', 'carnation:white', 'hypericum', 'hypericum', 'carnation:white', 'noble-fir', 'noble-fir', 'hypericum'],
    'Berries add shine where petals are matte. Fir smells of the season and lasts for weeks.',
  ),
  design(
    'amaryllis-blaze', 'Amaryllis blaze', 'A gift in the darkest week', ['Birthday', 'Thank you'], 'classic-cylinder',
    ['amaryllis', 'carnation:red', 'carnation:red', 'carnation:red', 'hypericum', 'hypericum', 'hypericum', 'noble-fir', 'noble-fir', 'salal', 'carnation:red'],
    'One huge flower needs no rivals. The small red ones echo it and stay out of its way.',
  ),
  design(
    'lakeside', 'Lakeside', 'A long lunch by the water', ['Birthday', 'At home'], 'classic-cylinder',
    ['delphinium', 'hydrangea', 'delphinium', 'babys-breath', 'babys-breath', 'babys-breath', 'olive', 'olive', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus'],
    'The round hydrangea sits low like calm water. The blue spikes stand above it like reeds.',
  ),
  design(
    'quiet-garden', 'Quiet garden', 'A note that is hard to write', ['Sympathy', 'Thank you'], 'classic-cylinder',
    ['rose:white', 'rose:white', 'rose:white', 'lisianthus', 'lisianthus', 'babys-breath', 'babys-breath', 'babys-breath', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive'],
    'White roses carry it and soft purple gives it warmth. Nothing here raises its voice.',
  ),
  design(
    'ballet-shoes', 'Ballet shoes', 'After the big performance', ['Romance', 'Birthday', 'Thank you'], null,
    ['peony', 'lisianthus:pink', 'lisianthus:pink', 'waxflower', 'waxflower', 'peony', 'lisianthus:pink', 'waxflower', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'ruscus', 'ruscus'],
    'Lisianthus ruffles like a rose and lasts twice as long as the peonies beside it.',
  ),
  design(
    'copper-kettle', 'Copper kettle', 'Tea on a rainy day', ['At home', 'Dinner table'], 'jam-jar',
    ['rose:peach', 'rose:peach', 'ranunculus', 'ranunculus', 'hypericum:peach', 'hypericum:peach', 'ranunculus', 'olive', 'olive'],
    'Peach berries tie peach petals together. Repeating a color in a new texture is an easy trick.',
  ),
  design(
    'little-red-cube', 'Little red cube', 'A bedside table in December', ['Holiday', 'At home'], 'cube',
    ['rose:red', 'rose:red', 'carnation:red', 'carnation:red', 'hypericum', 'salal', 'salal'],
    'Salal leaves look polished, so a tiny bunch still feels dressed up.',
  ),
  design(
    'stocking-morning', 'Stocking morning', 'The table on Christmas morning', ['Holiday', 'Dinner table'], 'ginger-jar',
    ['rose:red', 'amaryllis', 'carnation:red', 'carnation:white', 'carnation:red', 'carnation:white', 'hypericum', 'babys-breath', 'hypericum', 'salal', 'noble-fir', 'salal'],
    'Stripe the red and white by taking turns. Two of one color side by side make a blob.',
  ),
  design(
    'front-hall', 'Front hall', 'Where guests hang their coats', ['Holiday'], 'urn',
    ['rose:red', 'amaryllis', 'rose:red', 'carnation:white', 'carnation:red', 'carnation:white', 'carnation:red', 'carnation:white', 'babys-breath', 'hypericum', 'babys-breath', 'hypericum', 'noble-fir', 'silver-dollar-eucalyptus', 'noble-fir', 'silver-dollar-eucalyptus'],
    'A big vase needs repeats, not more kinds. Four sorts of flower carry the whole thing.',
  ),
  design(
    'three-word-note', 'Three-word note', 'A desk on Valentine’s Day', ['Holiday', 'Romance'], 'cube',
    ['rose:red', 'rose:red', 'carnation', 'carnation', 'waxflower', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus'],
    'Keep red to the two roses. Pink around them makes the red look deeper.',
  ),
  design(
    'walk-you-home', 'Walk you home', 'A bunch to carry on Valentine’s Day', ['Holiday', 'Romance'], null,
    ['rose:red', 'peony', 'rose:red', 'carnation', 'lisianthus:pink', 'carnation', 'waxflower', 'waxflower', 'ruscus', 'silver-dollar-eucalyptus', 'ruscus'],
    'Tie it low and let the peony sit just off the middle. It looks picked, not posed.',
  ),
  design(
    'sunday-for-mom', 'Sunday for Mom', 'Mother’s Day', ['Holiday', 'Thank you'], 'urn',
    ['rose', 'peony', 'rose', 'peony', 'carnation', 'lisianthus:pink', 'carnation', 'lisianthus:pink', 'carnation', 'lisianthus:pink', 'waxflower', 'waxflower', 'waxflower', 'waxflower', 'silver-dollar-eucalyptus', 'ruscus', 'silver-dollar-eucalyptus', 'ruscus', 'silver-dollar-eucalyptus'],
    'Peonies open in the warm, so leave them room. A bunch that is loose today is full tomorrow.',
  ),
  design(
    'egg-hunt', 'Egg hunt', 'Breakfast at Easter', ['Holiday', 'At home'], 'mug',
    ['gerbera', 'daffodil', 'daffodil', 'goldenrod', 'olive'],
    'Rest cut daffodils alone in water for a few hours first. Their sap harms other flowers.',
  ),
  design(
    'spring-lunch', 'Spring lunch', 'A long table in April', ['Holiday', 'Dinner table'], 'pitcher',
    ['hydrangea', 'peony', 'anemone', 'daffodil', 'anemone', 'daffodil', 'babys-breath', 'lavender', 'babys-breath', 'ruscus', 'olive', 'ruscus'],
    'Anemones follow the light and move after you place them. Leave a gap and let them.',
  ),
  design(
    'porch-mug', 'Porch mug', 'Halloween, or any cold evening', ['Holiday', 'At home'], 'mug',
    ['gerbera', 'gerbera', 'chrysanthemum', 'chrysanthemum', 'hypericum:peach', 'hypericum:peach', 'olive', 'olive'],
    'Orange needs a quiet partner. Gray-green olive leaves calm it down.',
  ),
  design(
    'thanksgiving-basket', 'Thanksgiving basket', 'The middle of a full table', ['Holiday', 'Dinner table', 'Thank you'], 'basket',
    ['gerbera', 'sunflower', 'ranunculus', 'zinnia', 'ranunculus', 'hypericum:peach', 'goldenrod', 'hypericum:peach', 'seeded-eucalyptus', 'olive', 'seeded-eucalyptus'],
    'Put a jar inside the basket for the water. Keep the flowers low enough to talk over.',
  ),
  design(
    'harvest-hall', 'Harvest hall', 'A sideboard at a big gathering', ['Holiday'], 'urn',
    ['gerbera', 'sunflower', 'gerbera', 'sunflower', 'snapdragon', 'ranunculus', 'snapdragon', 'ranunculus', 'snapdragon', 'ranunculus', 'hypericum:peach', 'goldenrod', 'hypericum:peach', 'goldenrod', 'seeded-eucalyptus', 'olive', 'seeded-eucalyptus', 'olive'],
    'Let the snapdragons stand taller than the round flowers. Spikes stop a wide shape looking flat.',
  ),
];
