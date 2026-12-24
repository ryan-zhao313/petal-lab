const ROSE = 'Snip the end and stand it in warm water. Once it starts to open, gently roll the outer petals back.';
const TULIP = 'Snip the end and use water like a lukewarm bath, in a bright room. Change to cold water once it is open.';

/** How to coax a shut flower open. Only flowers we have a source for are here. */
export const openingTips: Record<string, string> = {
  rose: ROSE,
  'garden-rose': ROSE,
  'spray-rose': ROSE,
  tulip: TULIP,
  'parrot-tulip': TULIP,
  peony: 'Stand a soft bud in warm water. A bud that is still hard like a marble may stay shut.',
  lily: 'Use warm water and rest a loose bag over the buds, like a little greenhouse. Take it off as they open.',
  carnation: 'Let it drink first. Then fluff the petals with a fingertip, and never pull.',
  forsythia: 'Bring it into a warm room while it is in bud. It opens in a few days.',
  dahlia: 'Buy it open. A shut dahlia stays shut after it is cut.',
};
