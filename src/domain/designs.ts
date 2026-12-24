import { arrangeDome } from './arrange';
import type { Bouquet } from './types';

export interface Design {
  id: string;
  name: string;
  /** When to make it. */
  occasion: string;
  /** What to notice and copy. */
  lesson: string;
  bouquet: Bouquet;
}

/** Lists the stems from the middle of the bouquet outwards. */
const design = (id: string, name: string, occasion: string, vaseId: string | null, stemIds: string[], lesson: string): Design => ({
  id,
  name,
  occasion,
  lesson,
  bouquet: arrangeDome(vaseId, stemIds),
});

export const designs: readonly Design[] = [
  design(
    'first-dates', 'Soft pinks', 'A first date, or no reason at all', 'classic-cylinder',
    ['rose', 'rose', 'rose', 'carnation', 'carnation', 'waxflower', 'waxflower', 'carnation', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus'],
    'One color in three sizes. The change in size does the work that contrast would do elsewhere.',
  ),
  design(
    'late-summer', 'Late summer', 'A kitchen table in August', 'classic-cylinder',
    ['sunflower', 'snapdragon', 'snapdragon', 'goldenrod', 'goldenrod', 'sunflower', 'snapdragon', 'olive', 'olive', 'olive', 'olive'],
    'Tall spikes lift the eye and stop heavy round sunflowers from looking like a wall.',
  ),
  design(
    'grandmas-garden', "Grandma's garden", 'A visit to someone you love', 'low-bowl',
    ['hydrangea', 'alstroemeria', 'spray-rose', 'statice', 'statice', 'alstroemeria', 'spray-rose', 'leatherleaf-fern', 'silver-dollar-eucalyptus', 'leatherleaf-fern', 'silver-dollar-eucalyptus', 'statice'],
    'A single hydrangea gives a full look for the price of one stem.',
  ),
  design(
    'spring-morning', 'Spring morning', 'The first warm weekend', 'jam-jar',
    ['peony', 'ranunculus', 'ranunculus', 'waxflower', 'waxflower', 'ranunculus', 'ranunculus', 'olive', 'olive', 'waxflower'],
    'Short stems in a small jar. Peach beside pink is a small step around the color wheel.',
  ),
  design(
    'white-linen', 'White linen', 'A calm dinner, or a hard week', 'classic-cylinder',
    ['chrysanthemum', 'chrysanthemum', 'chrysanthemum', 'babys-breath', 'babys-breath', 'rose', 'rose', 'rose', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'ruscus'],
    'White calms a strong color without fighting it. Leaves become part of the palette.',
  ),
  design(
    'harvest', 'Harvest table', 'Autumn dinners', 'low-bowl',
    ['dahlia', 'dahlia', 'dahlia', 'carnation', 'carnation', 'waxflower', 'waxflower', 'carnation', 'carnation', 'salal', 'salal', 'waxflower'],
    'Deep red in the middle, lighter pinks outside. Dark flowers pull a design together.',
  ),
  design(
    'market-gold', 'Market gold', 'A thank-you', null,
    ['gerbera', 'ranunculus', 'ranunculus', 'goldenrod', 'goldenrod', 'gerbera', 'ranunculus', 'olive', 'olive', 'ruscus', 'ranunculus'],
    'Hand-tied, with every stem leaning the same way. Set it on a table and it should stand.',
  ),
  design(
    'blue-hour', 'Blue hour', 'An evening by the window', 'classic-cylinder',
    ['hydrangea', 'anemone', 'anemone', 'lavender', 'lavender', 'anemone', 'anemone', 'thistle', 'thistle', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive', 'tulip'],
    'Blue recedes, so this one looks best against a pale wall in good light.',
  ),
  design(
    'opposites', 'Opposites attract', 'A birthday with some noise', 'classic-cylinder',
    ['sunflower', 'tulip', 'tulip', 'statice', 'statice', 'tulip', 'tulip', 'leatherleaf-fern', 'leatherleaf-fern', 'ruscus'],
    'Yellow and purple sit across the color wheel. Let one lead, or they argue.',
  ),
  design(
    'hand-tied-romance', 'Hand-tied romance', 'An anniversary', null,
    ['peony', 'rose', 'rose', 'spray-rose', 'spray-rose', 'waxflower', 'waxflower', 'spray-rose', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'waxflower', 'carnation'],
    'The biggest bloom sits in the middle and slightly high. Everything else steps down from it.',
  ),
];
