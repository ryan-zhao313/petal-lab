import { buildReport, type Grade } from './buildReport';
import { catalog } from './catalog';
import { band } from './geometry';
import { basin, measure, type IkebanaStyle } from './ikebana';
import { RULES } from './rules';
import type { Bouquet, IkebanaPart, PlacedStem, Range, ScoreReport } from './types';

const { ikebana: rules } = RULES;

const weights: Record<IkebanaPart, number> = {
  length: rules.lengthWeight,
  angle: rules.angleWeight,
  rim: rules.rimWeight,
  pins: rules.pinsWeight,
};

const lengthInWords = ({ leastCm, lengthCm }: { leastCm: number; lengthCm: number }) =>
  leastCm === lengthCm ? `${lengthCm} cm` : `${leastCm} to ${lengthCm} cm`;

/** Pairs the longest stems in the bowl, longest first, with the main stems the school asks for. */
export function matchMainStems({ stems }: Bouquet, style: IkebanaStyle) {
  const longestFirst = stems.map((placed, index) => ({ placed, index })).sort((a, b) => b.placed.cutLengthCm - a.placed.cutLengthCm);
  return measure(style).map((target, i) => ({ target, match: longestFirst[i] ?? null }));
}

export function scoreIkebana(bouquet: Bouquet, style: IkebanaStyle): ScoreReport {
  if (bouquet.stems.length === 0) return { total: 0, parts: [], topTip: 'Add your first stem.' };

  const school = style.school.name;
  const mains = matchMainStems(bouquet, style);
  const placed = mains.flatMap(({ target, match }) => (match ? [{ target, ...match }] : []));
  const missing = mains.length - placed.length;
  const missingTip = `${school} builds on three main stems. Add ${missing} more.`;

  const grades: Partial<Record<IkebanaPart, Grade>> = {
    length: gradeMains(({ target, placed: { cutLengthCm } }) => {
      const range: Range = [target.leastCm * (1 - rules.lengthWithin), target.lengthCm * (1 + rules.lengthWithin)];
      return band(cutLengthCm, range, target.lengthCm * rules.lengthFalloff);
    }, lengthTip),
    angle: gradeMains(
      ({ target, placed: { tiltDeg } }) => band(Math.abs(tiltDeg), [target.angle - rules.angleWithin, target.angle + rules.angleWithin], rules.angleFalloff),
      angleTip,
    ),
  };
  if (style.keepsOffRim) grades.rim = gradeRim();
  grades.pins = gradePins();
  return buildReport(grades, weights);

  function gradeMains(scoreOf: (main: (typeof placed)[number]) => number, tipFor: (main: (typeof placed)[number]) => string): Grade {
    const scored = placed.map((main) => ({ main, score: scoreOf(main) }));
    const worst = scored.reduce((low, next) => (next.score < low.score ? next : low));
    const off = scored.filter(({ score }) => score < 1);
    return {
      score: scored.reduce((sum, { score }) => sum + score, 0) / mains.length,
      tip: missing > 0 && worst.score === 1 ? missingTip : tipFor(worst.main),
      stems: (off.length > 0 ? off : scored).map(({ main }) => main.index),
    };
  }

  function lengthTip({ target, placed: { stemId, cutLengthCm } }: (typeof placed)[number]): string {
    const now = `${target.name} is ${Math.round(cutLengthCm)} cm.`;
    const aim = lengthInWords(target);
    if (cutLengthCm > target.lengthCm) return `${now} ${school} would trim it to about ${aim}.`;
    const longestCm = catalog.stems.find(({ id }) => id === stemId)?.maxLengthCm ?? Infinity;
    const isTooSmall = longestCm < target.leastCm * (1 - rules.lengthWithin);
    return `${now} ${school} would have it about ${aim}${isTooSmall ? ', so swap it for a taller branch' : ''}.`;
  }

  function angleTip({ target, placed: { tiltDeg } }: (typeof placed)[number]): string {
    const lean = Math.round(Math.abs(tiltDeg));
    const now = lean === 0 ? `${target.name} stands upright.` : `${target.name} leans ${lean}°.`;
    if (target.angle === 0) return `${now} ${school} would stand it upright.`;
    return `${now} ${school} would ${lean < target.angle ? 'lean it further' : 'stand it straighter'}, at about ${target.angle}°.`;
  }

  function gradeRim(): Grade {
    const rests = ({ rimX }: PlacedStem) => Math.abs(rimX) > basin.rimDiameterCm / 2 - 0.5;
    const resting = bouquet.stems.flatMap((stem, index) => (rests(stem) ? [index] : []));
    return {
      score: Math.max(0, 1 - resting.length * rules.rimCostPerStem),
      tip: `${resting.length === 1 ? 'One stem rests' : `${resting.length} stems rest`} on the rim. ${school} would lean ${resting.length === 1 ? 'it' : 'them'} the other way, over the water.`,
      stems: resting.length > 0 ? resting : bouquet.stems.map((_, index) => index),
    };
  }

  function gradePins(): Grade {
    const mainIndexes = placed.map(({ index }) => index);
    const helpers = bouquet.stems.flatMap(({ cutLengthCm }, index) => (cutLengthCm <= rules.helperMaxCm && !mainIndexes.includes(index) ? [index] : []));
    const needed = rules.helperStems - helpers.length;
    return {
      score: Math.min(1, helpers.length / rules.helperStems),
      tip: `The pins still show. Add ${needed} ${helpers.length > 0 ? 'more ' : ''}short ${needed === 1 ? 'stem' : 'stems'} around the base, ${rules.helperMaxCm} cm or less.`,
      stems: helpers,
    };
  }
}
