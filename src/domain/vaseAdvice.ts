/** What each vase in the catalog is good for, by vase id. */
export const vaseAdvice: Record<string, { bestFor: string; tip: string; exampleStemIds: readonly string[] }> = {
  'bud-vase': {
    bestFor: 'One to three special stems on a desk or bedside.',
    tip: 'The narrow neck does the arranging for you. Use an odd number and cut each stem to a different height.',
    exampleStemIds: ['chrysanthemum', 'silver-dollar-eucalyptus', 'gerbera'],
  },
  'jam-jar': {
    bestFor: 'Short garden flowers, or a row of small bunches along a table.',
    tip: 'Fill it snugly. Short stems flop when they have room to move.',
    exampleStemIds: ['peony', 'ranunculus', 'ranunculus', 'waxflower', 'waxflower', 'ranunculus', 'ranunculus', 'olive', 'olive', 'waxflower'],
  },
  'classic-cylinder': {
    bestFor: 'Most shop bouquets. If you own one vase, make it this one.',
    tip: 'Cross the leaf stems first. The net they make under the rim holds every flower you add next.',
    exampleStemIds: ['rose', 'rose', 'rose', 'carnation', 'carnation', 'waxflower', 'waxflower', 'carnation', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus'],
  },
  'low-bowl': {
    bestFor: 'The middle of a dinner table, where people need to see each other.',
    tip: 'The wide mouth gives stems nothing to lean on. Tape a grid across it or tuck in some chicken wire.',
    exampleStemIds: ['hydrangea', 'alstroemeria', 'alstroemeria', 'statice', 'statice', 'spray-rose', 'spray-rose', 'leatherleaf-fern', 'leatherleaf-fern', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus'],
  },
  'tall-cylinder': {
    bestFor: 'Long stems such as delphinium, snapdragon and sunflowers.',
    tip: 'Buy the longest stems you can. Short ones disappear inside the glass.',
    exampleStemIds: ['sunflower', 'delphinium', 'delphinium', 'goldenrod', 'goldenrod', 'sunflower', 'ruscus', 'ruscus', 'babys-breath', 'olive', 'olive'],
  },
  trumpet: {
    bestFor: 'A big, generous bouquet for a hallway or a party.',
    tip: 'The narrow waist grips the stems and the wide mouth lets them fan out, so it almost arranges itself.',
    exampleStemIds: ['lily', 'snapdragon', 'snapdragon', 'babys-breath', 'babys-breath', 'babys-breath', 'ruscus', 'ruscus', 'olive', 'olive'],
  },
  fishbowl: {
    bestFor: 'A round, full bunch of one or two kinds of flower.',
    tip: 'Tie the stems first and drop the bunch in whole. Loose stems slide around in a round bowl.',
    exampleStemIds: ['rose', 'rose', 'rose', 'lisianthus:pink', 'lisianthus:pink', 'waxflower', 'waxflower', 'waxflower', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus'],
  },
  pitcher: {
    bestFor: 'Garden flowers on a kitchen table.',
    tip: 'You cannot see the stems, so nobody will know if they cross. Let a few flowers lean over the handle.',
    exampleStemIds: ['sunflower', 'chrysanthemum', 'chrysanthemum', 'goldenrod', 'goldenrod', 'chrysanthemum', 'olive', 'olive', 'olive', 'leatherleaf-fern'],
  },
  compote: {
    bestFor: 'A centerpiece that looks grand and still sits low.',
    tip: 'Fix chicken wire or a pin holder inside before you add water. The bowl is too shallow to hold stems by itself.',
    exampleStemIds: ['garden-rose', 'garden-rose', 'ranunculus', 'ranunculus', 'waxflower', 'waxflower', 'spray-rose', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive'],
  },
  mug: {
    bestFor: 'A small bunch for a desk, from things you already own.',
    tip: 'Keep it under ten stems and cut them short. A mug tips over when the flowers are tall.',
    exampleStemIds: ['ranunculus', 'spray-rose', 'spray-rose', 'waxflower', 'waxflower', 'ranunculus', 'olive', 'olive', 'waxflower'],
  },
  'terracotta-pot': {
    bestFor: 'A loose, garden look outside or in the kitchen.',
    tip: 'Clay leaks. Stand a glass of water inside and arrange in that.',
    exampleStemIds: ['garden-rose', 'cosmos', 'cosmos', 'scabiosa:white', 'scabiosa:white', 'waxflower', 'waxflower', 'babys-breath', 'olive', 'olive', 'ruscus'],
  },
  'moon-jar': {
    bestFor: 'A few stems with lots of space around them.',
    tip: 'The neck is narrow and the body is wide, so stems lean by themselves. Let one branch reach far to one side.',
    exampleStemIds: ['peony', 'ranunculus:white', 'ranunculus:white', 'waxflower', 'waxflower', 'spray-rose', 'olive', 'olive', 'silver-dollar-eucalyptus', 'ruscus'],
  },
  bottle: {
    bestFor: 'One branch, or two or three tall stems.',
    tip: 'Wash out a wine or oil bottle. Pick stems that look good alone, because you will see every bit of them.',
    exampleStemIds: ['gerbera', 'olive', 'waxflower'],
  },
  'ginger-jar': {
    bestFor: 'White, pink or yellow flowers, which stand out against the blue.',
    tip: 'The jar is already busy, so keep the flowers to two or three kinds.',
    exampleStemIds: ['peony', 'peony', 'ranunculus:white', 'ranunculus:white', 'waxflower', 'waxflower', 'waxflower', 'olive', 'olive', 'ruscus', 'spray-rose'],
  },
  cube: {
    bestFor: 'A short, full block of flowers for a small table.',
    tip: 'Every stem shows through the glass. Strip the leaves and change the water every second day.',
    exampleStemIds: ['rose', 'rose', 'spray-rose', 'spray-rose', 'spray-rose', 'waxflower', 'waxflower', 'waxflower', 'ruscus', 'ruscus', 'silver-dollar-eucalyptus'],
  },
  urn: {
    bestFor: 'A grand arrangement for a doorway or a wedding.',
    tip: 'It is top heavy. Put a few stones in the bottom before the water.',
    exampleStemIds: ['garden-rose', 'garden-rose', 'lisianthus:pink', 'lisianthus:pink', 'waxflower', 'waxflower', 'waxflower', 'spray-rose', 'ruscus', 'ruscus', 'olive', 'olive'],
  },
  basket: {
    bestFor: 'A gift for someone in hospital or a new home, because it needs no vase.',
    tip: 'Line it with a bowl or plastic, then hold the stems with chicken wire. Leave the handle free to carry it.',
    exampleStemIds: ['gerbera', 'gerbera', 'chrysanthemum', 'chrysanthemum', 'spray-rose', 'goldenrod', 'goldenrod', 'chrysanthemum', 'leatherleaf-fern', 'leatherleaf-fern', 'olive', 'olive'],
  },
};
