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
    'One color in three sizes.',
  ),
  design(
    'late-summer', 'Late summer', 'A kitchen table in August', ['Dinner table', 'At home'], 'classic-cylinder',
    ['sunflower', 'snapdragon', 'snapdragon', 'goldenrod', 'goldenrod', 'sunflower', 'snapdragon', 'olive', 'olive', 'olive', 'olive'],
    'Slim spikes break up the round sunflowers.',
  ),
  design(
    'grandmas-garden', "Grandma's garden", 'A visit to someone you love', ['Birthday', 'Thank you', 'Dinner table'], 'low-bowl',
    ['hydrangea', 'alstroemeria', 'alstroemeria', 'statice', 'statice', 'spray-rose', 'spray-rose', 'leatherleaf-fern', 'leatherleaf-fern', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus'],
    'One hydrangea fills the middle by itself.',
  ),
  design(
    'spring-morning', 'Spring morning', 'The first warm weekend', ['At home', 'Thank you'], 'jam-jar',
    ['peony', 'ranunculus', 'ranunculus', 'waxflower', 'waxflower', 'ranunculus', 'ranunculus', 'olive', 'olive', 'waxflower'],
    'Short stems suit a small jar.',
  ),
  design(
    'white-linen', 'White linen', 'A calm dinner, or a hard week', ['Sympathy', 'Dinner table'], 'classic-cylinder',
    ['chrysanthemum', 'chrysanthemum', 'chrysanthemum', 'babys-breath', 'babys-breath', 'rose', 'rose', 'rose', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'ruscus'],
    'White flowers calm the pink ones down.',
  ),
  design(
    'harvest', 'Harvest table', 'Autumn dinners', ['Dinner table'], 'low-bowl',
    ['dahlia', 'dahlia', 'carnation', 'carnation', 'carnation', 'waxflower', 'waxflower', 'carnation', 'salal', 'salal'],
    'Dark flowers in the middle, lighter ones outside.',
  ),
  design(
    'market-gold', 'Market gold', 'A thank-you', ['Thank you', 'Birthday'], null,
    ['gerbera', 'ranunculus', 'ranunculus', 'goldenrod', 'goldenrod', 'gerbera', 'ranunculus', 'olive', 'olive', 'ruscus', 'ranunculus'],
    'Every stem leans the same way, so it stands up.',
  ),
  design(
    'blue-hour', 'Blue hour', 'An evening by the window', ['At home', 'Sympathy'], 'classic-cylinder',
    ['hydrangea', 'anemone', 'anemone', 'lavender', 'lavender', 'thistle', 'thistle', 'anemone', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive'],
    'Blue looks best against a pale wall.',
  ),
  design(
    'opposites', 'Opposites attract', 'A birthday with some noise', ['Birthday'], 'classic-cylinder',
    ['sunflower', 'tulip', 'tulip', 'statice', 'statice', 'tulip', 'tulip', 'leatherleaf-fern', 'leatherleaf-fern', 'ruscus'],
    'Yellow and purple are opposites. Let one lead.',
  ),
  design(
    'hand-tied-romance', 'Hand-tied romance', 'An anniversary', ['Romance'], null,
    ['peony', 'rose', 'rose', 'spray-rose', 'spray-rose', 'waxflower', 'waxflower', 'spray-rose', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'waxflower', 'carnation'],
    'The biggest bloom sits in the middle, a little high.',
  ),
  design(
    'red-letter-day', 'Red letter day', "Valentine's Day, or a big yes", ['Romance'], 'classic-cylinder',
    ['rose:red', 'rose:red', 'rose:red', 'carnation:red', 'carnation:red', 'babys-breath', 'babys-breath', 'carnation:red', 'salal', 'salal', 'ruscus'],
    'Three roses are enough. White makes the red glow.',
  ),
  design(
    'first-snow', 'First snow', 'A winter table or a small wedding', ['Sympathy', 'Dinner table'], 'low-bowl',
    ['hydrangea:white', 'carnation:white', 'carnation:white', 'babys-breath', 'babys-breath', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive'],
    'With one color, mix the textures.',
  ),
  design(
    'lemon-cake', 'Lemon cake', 'A new home, or a Sunday lunch', ['Thank you', 'Birthday', 'At home'], 'classic-cylinder',
    ['rose:yellow', 'rose:yellow', 'rose:yellow', 'tulip:yellow', 'tulip:yellow', 'chrysanthemum', 'chrysanthemum', 'babys-breath', 'babys-breath', 'olive', 'olive', 'ruscus'],
    'Yellow looks brightest beside white.',
  ),
  design(
    'violet-hour', 'Violet hour', 'A quiet present for yourself', ['At home', 'Dinner table'], 'low-bowl',
    ['hydrangea:purple', 'tulip', 'tulip', 'lavender', 'lavender', 'statice', 'statice', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'leatherleaf-fern', 'leatherleaf-fern'],
    'Purples that don’t quite match look richer.',
  ),
  design(
    'peach-tea', 'Peach tea', 'An afternoon with an old friend', ['Thank you', 'Birthday'], null,
    ['rose:peach', 'rose:peach', 'spray-rose', 'spray-rose', 'waxflower', 'waxflower', 'rose:peach', 'spray-rose', 'spray-rose', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive'],
    'Big roses and small roses always go together.',
  ),
  design(
    'three-stems', 'Three stems', 'A desk, a shelf or a bedside', ['At home'], 'bud-vase',
    ['chrysanthemum', 'silver-dollar-eucalyptus', 'gerbera'],
    'One star, one small flower and one leaf.',
  ),
  design(
    'winter-berries', 'Winter berries', 'A holiday table', ['Dinner table', 'At home', 'Holiday'], 'classic-cylinder',
    ['rose:red', 'rose:red', 'rose:red', 'carnation:white', 'carnation:white', 'hypericum', 'hypericum', 'carnation:white', 'noble-fir', 'noble-fir', 'hypericum'],
    'Berries add shine next to soft petals.',
  ),
  design(
    'amaryllis-blaze', 'Amaryllis blaze', 'A gift in the darkest week', ['Birthday', 'Thank you'], 'classic-cylinder',
    ['amaryllis', 'carnation:red', 'carnation:red', 'carnation:red', 'hypericum', 'hypericum', 'hypericum', 'noble-fir', 'noble-fir', 'salal', 'carnation:red'],
    'One huge flower needs no rivals.',
  ),
  design(
    'lakeside', 'Lakeside', 'A long lunch by the water', ['Birthday', 'At home'], 'classic-cylinder',
    ['delphinium', 'hydrangea', 'delphinium', 'babys-breath', 'babys-breath', 'babys-breath', 'olive', 'olive', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus'],
    'Round and low in the middle, blue spikes above.',
  ),
  design(
    'quiet-garden', 'Quiet garden', 'A note that is hard to write', ['Sympathy', 'Thank you'], 'classic-cylinder',
    ['rose:white', 'rose:white', 'rose:white', 'lisianthus', 'lisianthus', 'babys-breath', 'babys-breath', 'babys-breath', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive'],
    'White leads, and soft purple warms it up.',
  ),
  design(
    'ballet-shoes', 'Ballet shoes', 'After the big performance', ['Romance', 'Birthday', 'Thank you'], null,
    ['peony', 'lisianthus:pink', 'lisianthus:pink', 'waxflower', 'waxflower', 'peony', 'lisianthus:pink', 'waxflower', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'ruscus', 'ruscus'],
    'Lisianthus ruffles like a rose and lasts longer.',
  ),
  design(
    'copper-kettle', 'Copper kettle', 'Tea on a rainy day', ['At home', 'Dinner table'], 'jam-jar',
    ['rose:peach', 'rose:peach', 'ranunculus', 'ranunculus', 'hypericum:peach', 'hypericum:peach', 'ranunculus', 'olive', 'olive'],
    'Berries and petals in the same peach.',
  ),
  design(
    'little-red-cube', 'Little red cube', 'A bedside table in December', ['Holiday', 'At home'], 'cube',
    ['rose:red', 'rose:red', 'carnation:red', 'carnation:red', 'hypericum', 'salal', 'salal'],
    'Shiny leaves dress up a tiny bunch.',
  ),
  design(
    'stocking-morning', 'Stocking morning', 'The table on Christmas morning', ['Holiday', 'Dinner table'], 'ginger-jar',
    ['rose:red', 'amaryllis', 'carnation:red', 'carnation:white', 'carnation:red', 'carnation:white', 'hypericum', 'babys-breath', 'hypericum', 'salal', 'noble-fir', 'salal'],
    'Red and white take turns.',
  ),
  design(
    'front-hall', 'Front hall', 'Where guests hang their coats', ['Holiday'], 'urn',
    ['rose:red', 'amaryllis', 'rose:red', 'carnation:white', 'carnation:red', 'carnation:white', 'carnation:red', 'carnation:white', 'babys-breath', 'hypericum', 'babys-breath', 'hypericum', 'noble-fir', 'silver-dollar-eucalyptus', 'noble-fir', 'silver-dollar-eucalyptus'],
    'A big vase needs repeats, not more kinds.',
  ),
  design(
    'three-word-note', 'Three-word note', 'A desk on Valentine’s Day', ['Holiday', 'Romance'], 'cube',
    ['rose:red', 'rose:red', 'carnation', 'carnation', 'waxflower', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus'],
    'Pink makes two red roses look deeper.',
  ),
  design(
    'walk-you-home', 'Walk you home', 'A bunch to carry on Valentine’s Day', ['Holiday', 'Romance'], null,
    ['rose:red', 'peony', 'rose:red', 'carnation', 'lisianthus:pink', 'carnation', 'waxflower', 'waxflower', 'ruscus', 'silver-dollar-eucalyptus', 'ruscus'],
    'The peony sits just off the middle.',
  ),
  design(
    'sunday-for-mom', 'Sunday for Mom', 'Mother’s Day', ['Holiday', 'Thank you'], 'urn',
    ['rose', 'peony', 'rose', 'peony', 'carnation', 'lisianthus:pink', 'carnation', 'lisianthus:pink', 'carnation', 'lisianthus:pink', 'waxflower', 'waxflower', 'waxflower', 'waxflower', 'silver-dollar-eucalyptus', 'ruscus', 'silver-dollar-eucalyptus', 'ruscus', 'silver-dollar-eucalyptus'],
    'Peonies open in the warm, so leave them room.',
  ),
  design(
    'egg-hunt', 'Egg hunt', 'Breakfast at Easter', ['Holiday', 'At home'], 'mug',
    ['gerbera', 'daffodil', 'daffodil', 'goldenrod', 'olive'],
    'Rest daffodils alone in water first. Their sap harms other flowers.',
  ),
  design(
    'spring-lunch', 'Spring lunch', 'A long table in April', ['Holiday', 'Dinner table'], 'pitcher',
    ['hydrangea', 'peony', 'anemone', 'daffodil', 'anemone', 'daffodil', 'babys-breath', 'lavender', 'babys-breath', 'ruscus', 'olive', 'ruscus'],
    'Anemones keep moving, so leave a gap.',
  ),
  design(
    'porch-mug', 'Porch mug', 'Halloween, or any cold evening', ['Holiday', 'At home'], 'mug',
    ['gerbera', 'gerbera', 'chrysanthemum', 'chrysanthemum', 'hypericum:peach', 'hypericum:peach', 'olive', 'olive'],
    'Gray-green leaves calm the orange down.',
  ),
  design(
    'thanksgiving-basket', 'Thanksgiving basket', 'The middle of a full table', ['Holiday', 'Dinner table', 'Thank you'], 'basket',
    ['gerbera', 'sunflower', 'ranunculus', 'zinnia', 'ranunculus', 'hypericum:peach', 'goldenrod', 'hypericum:peach', 'seeded-eucalyptus', 'olive', 'seeded-eucalyptus'],
    'Keep it low enough to talk over.',
  ),
  design(
    'harvest-hall', 'Harvest hall', 'A sideboard at a big gathering', ['Holiday'], 'urn',
    ['gerbera', 'sunflower', 'gerbera', 'sunflower', 'snapdragon', 'ranunculus', 'snapdragon', 'ranunculus', 'snapdragon', 'ranunculus', 'hypericum:peach', 'goldenrod', 'hypericum:peach', 'goldenrod', 'seeded-eucalyptus', 'olive', 'seeded-eucalyptus', 'olive'],
    'Tall spikes stop a wide shape looking flat.',
  ),
  design(
    'garden-spires', 'Garden spires', 'A hall table for guests', ['At home', 'Birthday'], 'classic-cylinder',
    ['stock', 'iris', 'iris', 'lisianthus', 'lisianthus', 'iris', 'craspedia', 'craspedia', 'bells-of-ireland', 'bells-of-ireland', 'olive'],
    'Tall spires draw the lines. Round flowers fill in low.',
  ),
  design(
    'cottage-gate', 'Cottage gate', 'Flowers picked on a walk', ['At home', 'Thank you'], 'jam-jar',
    ['garden-rose', 'sweet-pea', 'sweet-pea', 'astilbe', 'astilbe', 'sweet-pea', 'sweet-pea', 'olive', 'silver-dollar-eucalyptus'],
    'Nothing matches exactly, and everything looks picked today.',
  ),
  design(
    'old-master', 'Old master', 'A big evening', ['Dinner table', 'Romance'], 'urn',
    ['peony', 'garden-rose', 'tulip:red', 'tulip:red', 'astilbe', 'astilbe', 'camellia', 'ranunculus', 'tulip:red', 'hypericum', 'hypericum', 'salal', 'salal', 'salal', 'leatherleaf-fern'],
    'Many kinds of flower, held together by one warm color.',
  ),
  design(
    'sunny-buttons', 'Sunny buttons', 'A desk that needs cheering up', ['Birthday', 'Thank you'], 'jam-jar',
    ['rose:yellow', 'craspedia', 'craspedia', 'chrysanthemum', 'chrysanthemum', 'rose:yellow', 'craspedia', 'chrysanthemum', 'olive', 'olive', 'silver-dollar-eucalyptus'],
    'Little yellow balls lead your eye around.',
  ),
  design(
    'winter-camellia', 'Winter camellia', 'New Year at home', ['Holiday', 'At home'], 'moon-jar',
    ['camellia', 'carnation:red', 'carnation:red', 'camellia', 'babys-breath', 'babys-breath', 'carnation:red', 'camellia', 'pine', 'pine', 'carnation:red'],
    'Pine for a long life, camellia for the cold months.',
  ),
];
