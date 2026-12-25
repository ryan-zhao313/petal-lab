import type { Range } from './types';

interface GuideEntry {
  /** When it is cheapest and best. Many are sold all year. */
  season: string;
  /** First and last month of its season north of the equator. Left out when it is sold all year. */
  northernMonths?: Range;
  vaseLifeDays: Range;
  care: string;
  petWarning?: string;
}

export const flowerGuide: Record<string, GuideEntry> = {
  rose: { season: 'All year, best in early summer', vaseLifeDays: [7, 10], care: 'Pull off the bruised outer petals. They are there to protect the bud.' },
  sunflower: {
    season: 'Summer to autumn',
    northernMonths: [6, 10],
    vaseLifeDays: [6, 10],
    care: 'Very thirsty. Top up the water daily, and use a heavy vase so it does not tip.',
  },
  hydrangea: {
    season: 'Summer',
    northernMonths: [6, 9],
    vaseLifeDays: [5, 8],
    care: 'If it wilts, sink the whole head in cool water for half an hour. It drinks through its petals.',
    petWarning: 'Toxic to cats and dogs. It can cause vomiting and diarrhea.',
  },
  gerbera: { season: 'All year', vaseLifeDays: [7, 10], care: 'Use only a few centimeters of water. The furry stems rot when they stand deep.' },
  lily: {
    season: 'Summer, sold all year',
    vaseLifeDays: [10, 14],
    care: 'Pinch off the pollen tips as each bloom opens, because the pollen stains.',
    petWarning: 'Dangerous to cats. Every part can cause kidney failure, even the pollen. Leave lilies out of a home with a cat.',
  },
  peony: {
    season: 'Late spring',
    northernMonths: [4, 6],
    vaseLifeDays: [5, 7],
    care: 'Buy buds that feel like a soft marshmallow. Hard buds may never open.',
    petWarning: 'Toxic to cats and dogs. It can cause vomiting and diarrhea.',
  },
  dahlia: {
    season: 'Late summer to autumn',
    northernMonths: [7, 10],
    vaseLifeDays: [4, 6],
    care: 'Buy them open, because the buds do not open after cutting.',
    petWarning: 'Toxic to cats and dogs, though usually mild. It can upset the stomach and the skin.',
  },
  amaryllis: {
    season: 'Winter',
    northernMonths: [11, 3],
    vaseLifeDays: [7, 14],
    care: 'The stem is a hollow tube. Slide a thin stick inside it so the heavy blooms do not fold it over.',
    petWarning: 'Poisonous to cats and dogs, most of all the bulb.',
  },
  'garden-rose': {
    season: 'Early summer to autumn',
    northernMonths: [5, 10],
    vaseLifeDays: [5, 7],
    care: 'Buy it half open. It has far more petals than a shop rose, so a tight bud may never finish opening.',
  },
  'king-protea': {
    season: 'All year',
    vaseLifeDays: [7, 14],
    care: 'Very thirsty and heavy. Give it deep water and a vase that will not tip. It dries well too.',
  },
  carnation: {
    season: 'All year',
    vaseLifeDays: [14, 21],
    care: 'Cut between the bumps on the stem, where it drinks best.',
    petWarning: 'Toxic to cats and dogs, though usually mild. It can upset the stomach and the skin.',
  },
  alstroemeria: { season: 'All year', vaseLifeDays: [10, 14], care: 'Strip the leaves early. They turn yellow long before the flowers fade.' },
  'spray-rose': { season: 'All year', vaseLifeDays: [7, 10], care: 'Snip off each bloom as it fades and the next ones keep opening.' },
  tulip: {
    season: 'Spring',
    northernMonths: [3, 5],
    vaseLifeDays: [5, 7],
    care: 'Tulips keep growing in the vase and bend to the light. Turn them daily and trim them again.',
    petWarning: 'Can upset the stomachs of cats and dogs, most of all the bulb.',
  },
  ranunculus: {
    season: 'Late winter to spring',
    northernMonths: [2, 5],
    vaseLifeDays: [7, 10],
    care: 'The stems are hollow and bend easily, so use shallow water and give them neighbors to lean on.',
    petWarning: 'A problem for cats and dogs. The sap burns the mouth and stomach.',
  },
  snapdragon: {
    season: 'Spring to early summer',
    northernMonths: [4, 6],
    vaseLifeDays: [7, 10],
    care: 'Keep it upright. The tip curves toward the light if it lies on its side.',
  },
  chrysanthemum: {
    season: 'Autumn, sold all year',
    vaseLifeDays: [14, 21],
    care: 'The leaves wilt first. Strip most of them and the flowers look fresh for weeks.',
    petWarning: 'Can make cats and dogs sick if they chew it.',
  },
  daffodil: {
    season: 'Early spring',
    northernMonths: [2, 4],
    vaseLifeDays: [4, 6],
    care: 'Its sap clogs the stems of other flowers. Stand it alone in water for a few hours first, then do not cut it again.',
    petWarning: 'Poisonous to cats and dogs, most of all the bulb. The vase water is harmful too.',
  },
  anemone: { season: 'Winter to spring', northernMonths: [11, 4], vaseLifeDays: [5, 8], care: 'Blooms open by day and close at night. That is normal.' },
  lisianthus: {
    season: 'Summer, sold all year',
    vaseLifeDays: [10, 14],
    care: 'Looks like a rose but outlasts it. The small green buds rarely open, so enjoy them as they are.',
  },
  delphinium: {
    season: 'Summer',
    northernMonths: [6, 8],
    vaseLifeDays: [5, 7],
    care: 'Drops petals when it is thirsty or near fruit. Keep the water deep and the fruit bowl away.',
    petWarning: 'Poisonous to cats and dogs. Do not let them chew any part of it.',
  },
  zinnia: {
    season: 'Summer to autumn',
    northernMonths: [7, 10],
    vaseLifeDays: [7, 10],
    care: 'Shake the stem before you buy or cut. If it wobbles, the flower is too young and will flop.',
  },
  cosmos: {
    season: 'Summer to autumn',
    northernMonths: [6, 10],
    vaseLifeDays: [5, 7],
    care: 'Pick it just as the petals open. Take off faded blooms and the buds below keep going.',
  },
  scabiosa: {
    season: 'Summer to autumn',
    northernMonths: [6, 10],
    vaseLifeDays: [5, 8],
    care: 'The stems are thin and the heads are heavy, so lean them on sturdier neighbors.',
  },
  'pompon-dahlia': {
    season: 'Late summer to autumn',
    northernMonths: [7, 10],
    vaseLifeDays: [5, 7],
    care: 'Check the back of the bloom. Firm petals there mean it is fresh.',
    petWarning: 'Toxic to cats and dogs, though usually mild. It can upset the stomach and the skin.',
  },
  'parrot-tulip': {
    season: 'Late spring',
    northernMonths: [4, 5],
    vaseLifeDays: [5, 8],
    care: 'The big ruffled head bends the stem as it opens. Let it. The curve is the charm.',
    petWarning: 'Can upset the stomachs of cats and dogs, most of all the bulb.',
  },
  'babys-breath': { season: 'All year', vaseLifeDays: [7, 14], care: 'Hang leftovers upside down to dry. They keep for months.' },
  waxflower: {
    season: 'Late winter to spring',
    northernMonths: [1, 5],
    vaseLifeDays: [10, 14],
    care: 'Shake it gently before arranging, so loose petals fall outside and not on the table.',
  },
  statice: { season: 'Summer, sold all year', vaseLifeDays: [14, 21], care: 'Dries by itself in an empty vase and keeps its color.' },
  lavender: {
    season: 'Summer',
    northernMonths: [6, 8],
    vaseLifeDays: [7, 10],
    care: 'Cut it while only the lower buds are open. That is when the scent is strongest.',
  },
  goldenrod: {
    season: 'Late summer to autumn',
    northernMonths: [8, 10],
    vaseLifeDays: [7, 10],
    care: 'Often blamed for hay fever, but ragweed is the usual cause. Goldenrod pollen is too heavy to blow far.',
  },
  thistle: { season: 'Summer', northernMonths: [6, 9], vaseLifeDays: [10, 14], care: 'Wear gloves, or add it last. It dries well.' },
  hypericum: {
    season: 'All year',
    vaseLifeDays: [10, 14],
    care: 'Pull off the leaves, which blacken first. The berries stay glossy long after.',
    petWarning: "A relative of St John's wort, which is toxic to cats and dogs. Treat the berries the same way.",
  },
  'silver-dollar-eucalyptus': {
    season: 'All year',
    vaseLifeDays: [14, 21],
    care: 'Strip the lowest leaves. They turn the water cloudy.',
    petWarning: 'Toxic to cats and dogs. The oil can cause drooling, vomiting and weakness.',
  },
  ruscus: { season: 'All year', vaseLifeDays: [14, 21], care: 'One of the toughest greens. Save the stems and use them again next week.' },
  'leatherleaf-fern': { season: 'All year', vaseLifeDays: [14, 21], care: 'Mist it now and then, because it dries out from the tips.' },
  salal: { season: 'All year', vaseLifeDays: [10, 14], care: 'Also sold as lemon leaf. Wipe the big leaves with a damp cloth to bring back the shine.' },
  olive: { season: 'All year', vaseLifeDays: [7, 14], care: 'Split the woody end with a short upward cut so it can drink.' },
  'baby-blue-eucalyptus': {
    season: 'All year',
    vaseLifeDays: [7, 28],
    care: 'Stiff and upright, so use it for height. It dries well: stand it in an empty vase.',
    petWarning: 'Eucalyptus is toxic to cats and dogs.',
  },
  'gunnii-eucalyptus': {
    season: 'All year',
    vaseLifeDays: [7, 21],
    care: 'Snip the side twigs off and use them one by one to fill small gaps.',
    petWarning: 'Eucalyptus is toxic to cats and dogs.',
  },
  'seeded-eucalyptus': {
    season: 'All year',
    vaseLifeDays: [7, 21],
    care: 'Break off the lower twigs and let them hang over the rim. The sap is sticky, so wear gloves.',
    petWarning: 'Eucalyptus is toxic to cats and dogs.',
  },
  'willow-eucalyptus': {
    season: 'All year',
    vaseLifeDays: [7, 21],
    care: 'Let it trail to one side. It looks stiff when it is made to stand up.',
    petWarning: 'Eucalyptus is toxic to cats and dogs.',
  },
  'curly-willow': { season: 'All year', vaseLifeDays: [14, 28], care: 'Two branches are plenty. It may grow roots and leaves in the vase, which is fine.' },
  'red-dogwood': {
    season: 'Autumn and winter',
    northernMonths: [11, 3],
    vaseLifeDays: [14, 28],
    care: 'The red fades as the bark ages, so choose the youngest, brightest stems.',
  },
  'pussy-willow': {
    season: 'Late winter to spring',
    northernMonths: [1, 4],
    vaseLifeDays: [12, 21],
    care: 'Leave it dry once the catkins open and it will keep for months.',
  },
  forsythia: {
    season: 'Late winter to spring',
    northernMonths: [2, 4],
    vaseLifeDays: [5, 10],
    care: 'Buy it in bud. A warm room opens the flowers in a few days.',
  },
  quince: { season: 'Late winter to spring', northernMonths: [2, 4], vaseLifeDays: [7, 14], care: 'Watch for thorns. Snip them off before you arrange.' },
  'cherry-blossom': {
    season: 'Spring',
    northernMonths: [2, 5],
    vaseLifeDays: [5, 10],
    care: 'Buy it when the buds show color but are still shut. Open petals drop on the way home.',
    petWarning: 'Cherry twigs and leaves are toxic to cats and dogs.',
  },
  winterberry: {
    season: 'Autumn and winter',
    northernMonths: [10, 1],
    vaseLifeDays: [14, 28],
    care: 'Strip every leaf. Leaves pull water away from the berries and they shrivel.',
    petWarning: 'Holly berries are toxic to cats and dogs.',
  },
  iris: {
    season: 'Spring, sold all year',
    vaseLifeDays: [3, 9],
    care: 'Buy it while the bud shows just a line of color. It opens fast and does not stay long.',
    petWarning: 'Toxic to cats and dogs, most of all the bulb.',
  },
  'calla-lily': {
    season: 'Summer, sold all year',
    vaseLifeDays: [4, 10],
    care: 'Touch the bloom as little as you can, because it bruises. Stroke the stem and it will curve.',
    petWarning: 'Toxic to cats and dogs. It burns the mouth and causes drooling.',
  },
  cymbidium: {
    season: 'Winter to spring',
    northernMonths: [11, 4],
    vaseLifeDays: [21, 42],
    care: 'Keep it well away from ripe fruit. The gas from fruit ages orchids fast.',
  },
  stock: {
    season: 'Spring to summer',
    northernMonths: [3, 7],
    vaseLifeDays: [5, 10],
    care: 'It smells of cloves. Change the water often, because the soft stems cloud it.',
  },
  'sweet-pea': {
    season: 'Spring to summer',
    northernMonths: [4, 7],
    vaseLifeDays: [4, 6],
    care: 'Buy it with half the flowers open. The stems are short, so use a small jar.',
  },
  hellebore: {
    season: 'Winter to spring',
    northernMonths: [1, 4],
    vaseLifeDays: [10, 17],
    care: 'Choose older blooms that have started to form seeds. Young ones droop within hours.',
    petWarning: 'Poisonous to cats and dogs, and the sap can bother your skin. Wear gloves.',
  },
  craspedia: {
    season: 'Summer, sold all year',
    vaseLifeDays: [10, 12],
    care: 'Also called billy buttons. It dries by itself in an empty vase and stays yellow.',
  },
  allium: {
    season: 'Early summer',
    northernMonths: [5, 7],
    vaseLifeDays: [10, 21],
    care: 'It belongs to the onion family. Change the water every day and nobody will notice.',
    petWarning: 'A kind of onion, and onions are toxic to cats and dogs.',
  },
  astilbe: {
    season: 'Late spring to summer',
    northernMonths: [5, 8],
    vaseLifeDays: [3, 14],
    care: 'Very thirsty. Give it deep water and top it up daily, or the plume shrivels.',
  },
  camellia: {
    season: 'Autumn to spring',
    northernMonths: [9, 4],
    vaseLifeDays: [2, 5],
    care: 'Pick a bud that is just opening. The glossy leaves outlast the flower.',
  },
  pine: { season: 'All year', vaseLifeDays: [14, 28], care: 'Keep the cut end in water and the branch away from heaters. Dry needles catch fire easily.' },
  aspidistra: { season: 'All year', vaseLifeDays: [21, 28], care: 'One leaf is enough. Curl it, fold it or let it stand as a single line.' },
  'bells-of-ireland': {
    season: 'Summer, sold all year',
    vaseLifeDays: [7, 10],
    care: 'It grows toward the light, even in the vase. Watch for tiny thorns when you strip it.',
  },
  'noble-fir': {
    season: 'Winter',
    northernMonths: [11, 1],
    vaseLifeDays: [14, 28],
    care: 'Keep it away from candles and heaters. Dry needles catch fire easily.',
  },
};

export const careSteps = [
  { title: 'Start clean', text: 'Wash the vase with hot soapy water. Bacteria block stems and are the main reason flowers droop.' },
  { title: 'Cut at a slant', text: 'Take one or two centimeters off every stem with a sharp blade. A slanted end cannot sit flat and seal itself.' },
  { title: 'Clear the waterline', text: 'Remove any leaf that would sit under water. It rots within days.' },
  { title: 'Refresh every two days', text: 'Change the water, rinse the vase and take another thin slice off the stems.' },
  { title: 'Find a cool spot', text: 'Keep the vase out of the sun and away from heaters and ripe fruit. Fruit gives off a gas that ages flowers.' },
] as const;

export const buyingTips = [
  { title: 'Squeeze a rose', text: 'Press gently just below the petals. Firm is fresh, and soft is already old.' },
  { title: 'Look at the leaves', text: 'Leaves age before flowers do. Yellow or slimy leaves mean the bunch has stood too long.' },
  { title: 'Choose buds that show color', text: 'Half-open flowers give you the most days. Tight green buds may never open.' },
  { title: 'Check the bucket', text: 'Cloudy water in the bucket means blocked stems. Pick a bunch from a clean one.' },
  { title: 'Buy them last', text: 'Get flowers at the end of the trip, and never leave them in a hot car.' },
] as const;

export const rescues = [
  {
    problem: 'A rose hangs its head',
    fix: 'Air is trapped in the stem. Cut off three centimeters, wrap the rose upright in paper and stand it in lukewarm water for an hour.',
  },
  { problem: 'The water turns cloudy', fix: 'Bacteria are growing. Wash the vase, cut every stem again and start with fresh water.' },
  { problem: 'Everything falls to the edges', fix: 'The mouth of the vase is too wide. Tape a grid across it, or cross the leaf stems first to make a net.' },
  { problem: 'Buds will not open', fix: 'Cut the stems again and use warm water for a few hours in a bright room, away from direct sun.' },
  { problem: 'One flower dies early', fix: 'Take it out the same day. Fading flowers give off a gas that ages the rest.' },
  { problem: 'The stems are now too short', fix: 'Move the bouquet to a smaller vase. A big bunch often ends its life as two pretty jars.' },
] as const;
