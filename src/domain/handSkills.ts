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
    bestFor: 'A centrepiece that looks grand and still sits low.',
    tip: 'Fix chicken wire or a pin holder inside before you add water. The bowl is too shallow to hold stems by itself.',
    exampleStemIds: ['garden-rose', 'garden-rose', 'ranunculus', 'ranunculus', 'waxflower', 'waxflower', 'spray-rose', 'silver-dollar-eucalyptus', 'silver-dollar-eucalyptus', 'olive', 'olive'],
  },
};

export const handSkills = [
  { title: 'Strip', text: 'Pull off every leaf that would sit below the rim. Do it for all the stems before you start arranging.' },
  { title: 'Sort', text: 'Lay stems in piles by job: stars, support, filler and leaves. You will see at once what is missing.' },
  { title: 'Cut', text: 'Use sharp snips or a knife. Blunt kitchen scissors crush the stem, and a crushed stem cannot drink.' },
  { title: 'Turn', text: 'Give the vase or the bunch a small turn after each stem, so no side is forgotten.' },
  { title: 'Tie', text: 'Wrap string three times where your hand holds the bunch, then knot it. Snug is enough. Tight string bruises stems.' },
  { title: 'Wrap', text: 'Lay the bunch across a corner of the paper, fold both sides over it, and tie over the string. Add a damp paper towel around the ends for the trip.' },
] as const;
