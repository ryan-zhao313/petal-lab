import { darken, lighten } from '../drawing/mixColor';
import { Bow } from '../drawing/Wrapping';
import { Arrow, Flower, Guide, Leaf, SkillSteps, Snips, Table, Vase, type Skill } from './stepParts';

const PAPER = '#cfa878';
const STRING = '#a98358';
const RIBBON = '#b23a63';

const TIE = { x: 30, y: 37 };
const spiral: readonly [id: string, turn: number, above: number][] = [
  ['ruscus', -40, 22],
  ['ruscus', 40, 22],
  ['carnation', -27, 25],
  ['carnation', 27, 25],
  ['spray-rose', -13, 28],
  ['spray-rose', 14, 28],
  ['peony', 0, 25],
];
const Spiral = ({ count = spiral.length, below = 17 }: { count?: number; below?: number }) => (
  <>
    {spiral.slice(-count).map(([id, turn, above]) => (
      <Flower key={`${id}${turn}`} id={id} x={TIE.x} y={TIE.y} turn={turn} length={above + below / Math.cos((turn * Math.PI) / 180)} pivotY={above} />
    ))}
  </>
);

const Bunch = ({ y, below = 15 }: { y: number; below?: number }) => (
  <g transform={`translate(30 ${y}) scale(.72) translate(-30 -37)`}>
    <Spiral below={below} />
  </g>
);

const skills: readonly Skill[] = [
  {
    title: 'Strip',
    text: 'Leaves rot under water and make it cloudy. Bare stems drink better and last longer.',
    steps: [
      {
        caption: 'Hold the stem beside the vase and see where the rim sits.',
        picture: (
          <>
            <Table y={54} />
            <Vase x={18} y={34} />
            <Flower id="rose" x={42} y={9} length={45} leaves={[12, 18, 30, 36]} />
            <Guide d="M8 34H56" />
          </>
        ),
      },
      {
        caption: 'Pull off every leaf below that line.',
        picture: (
          <>
            <Flower id="rose" x={30} y={9} length={45} leaves={[12, 18]} />
            <Guide d="M6 34H54" />
            <Leaf x={37} y={45} turn={50} />
            <Leaf x={22} y={51} turn={-38} side={-1} />
            <Arrow d="M32 38C35 37.5 38 38.5 39.5 41.5" head="M37.2 40.6L39.7 41.7L40.6 39.2" />
            <Arrow d="M28 43C25 42.5 22 43.5 20.5 46.5" head="M22.8 45.6L20.3 46.7L19.4 44.2" />
          </>
        ),
      },
      {
        caption: 'Only bare stem goes in the water.',
        picture: (
          <>
            <Table y={54} />
            <Vase x={30} y={34}>
              <Flower id="rose" x={0} y={-25} length={43} leaves={[12, 18]} />
            </Vase>
          </>
        ),
      },
    ],
  },
  {
    title: 'Sort',
    text: 'Two minutes of sorting shows you what you have before you cut anything.',
    steps: [
      {
        caption: 'Untie the bunch and lay everything flat.',
        picture: (
          <>
            <Table y={0} />
            <Flower id="ruscus" x={13} y={16} turn={-38} length={32} />
            <Flower id="carnation" x={24} y={11} turn={-14} length={38} />
            <Flower id="waxflower" x={48} y={13} turn={34} length={34} />
            <Flower id="carnation" x={39} y={24} turn={20} length={28} />
            <Flower id="peony" x={34} y={13} turn={8} length={38} />
            <Flower id="ruscus" x={50} y={29} turn={58} length={30} />
            <Flower id="waxflower" x={12} y={33} turn={-62} length={30} />
          </>
        ),
      },
      {
        caption: 'Make four piles: big, medium, small and leaves.',
        picture: (
          <>
            <Table y={0} />
            <Flower id="peony" x={9} y={16} length={34} />
            {[-1, 1].map((side) => (
              <Flower key={side} id="carnation" x={23.5 + side * 2.6} y={17 + side * 2} turn={side * 4} length={32} />
            ))}
            {[-1, 1].map((side) => (
              <Flower key={side} id="waxflower" x={38 + side * 2.6} y={15 + side * 2} turn={side * 4} length={33} />
            ))}
            {[-1, 1].map((side) => (
              <Flower key={side} id="ruscus" x={52 + side * 2.4} y={13 + side * 2} turn={side * 4} length={35} />
            ))}
          </>
        ),
      },
      {
        caption: 'Look for a gap. A missing pile is what your bouquet needs.',
        picture: (
          <>
            <Table y={0} />
            <Flower id="peony" x={9} y={16} length={34} />
            {[-1, 1].map((side) => (
              <Flower key={side} id="carnation" x={23.5 + side * 2.6} y={17 + side * 2} turn={side * 4} length={32} />
            ))}
            <Guide d="M38 10a5 5 0 1 1 -.01 0M38 20V50" />
            {[-1, 1].map((side) => (
              <Flower key={side} id="ruscus" x={52 + side * 2.4} y={13 + side * 2} turn={side * 4} length={35} />
            ))}
          </>
        ),
      },
    ],
  },
  {
    title: 'Cut',
    text: 'A fresh cut opens the stem so it can drink. Use sharp snips, because blunt scissors crush it.',
    steps: [
      {
        caption: 'Cut 2 cm off the end, at a slant.',
        picture: (
          <>
            <path d="M22 0H32V40L22 47Z" fill="#6c9a68" />
            <path d="M22 0H25V45L22 47Z" fill="#83ae7e" />
            <path d="M22 51L32 44V56H22Z" fill="#a9c3a4" />
            <Guide d="M14 54.5L40 36.5" />
            <Snips x={34} y={41} turn={145} size={1.3} />
          </>
        ),
      },
      {
        caption: 'A slanted end can drink. A flat one can sit on the glass and seal.',
        picture: (
          <>
            <path d="M4 14V52H56V14" fill="none" stroke="#8b9fb5" strokeWidth={1.2} strokeLinejoin="round" />
            <rect x={4.6} y={24} width={50.8} height={27.4} fill="#a9cbe0" fillOpacity={0.5} />
            <path d="M14 4H22V44L14 51Z" fill="#6c9a68" />
            <path d="M38 4H46V51.4H38Z" fill="#6c9a68" />
            <Arrow d="M27 40C24 40.5 21.5 43 20 46.5" head="M20 43.6L19.8 46.8L22.6 45.4" />
            <circle cx={18} cy={33} r={3.6} fill="#3f5e4d" />
            <path d="M16.3 33l1.3 1.4l2.3 -2.8" fill="none" stroke="#fff" strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={42} cy={33} r={3.6} fill="#a14a32" />
            <path d="M40.6 31.6l2.8 2.8M43.4 31.6l-2.8 2.8" stroke="#fff" strokeWidth={0.8} strokeLinecap="round" />
          </>
        ),
      },
      {
        caption: 'Straight into water, before the end dries.',
        picture: (
          <>
            <Table y={54} />
            <Vase x={30} y={34}>
              <Flower id="tulip" x={0} y={-22} length={40} />
              <Flower id="tulip" x={5} y={-19} turn={14} length={36} />
              <Flower id="tulip" x={-5} y={-19} turn={-14} length={36} />
            </Vase>
          </>
        ),
      },
    ],
  },
  {
    title: 'Tie',
    text: 'The spiral is a florist’s secret. Every stem leans the same way, so the bunch stands by itself.',
    steps: [
      {
        caption: 'Hold one stem straight. Lay the next one across it at a slant.',
        picture: <Spiral count={2} />,
      },
      {
        caption: 'Add each stem at the same slant. Turn the bunch a little every time.',
        picture: (
          <>
            <Spiral />
            <Arrow d="M20 53C25 58 35 58 40 53" head="M36.8 53.4L40.2 52.8L40.4 56.2" />
          </>
        ),
      },
      {
        caption: 'Wrap string three times where the stems cross.',
        picture: (
          <>
            <Spiral />
            <path d="M25.5 35.4H34.5M25.4 37H34.6M25.5 38.6H34.5C41 39 42 44 49 42" fill="none" stroke={STRING} strokeWidth={1.1} strokeLinecap="round" />
          </>
        ),
      },
      {
        caption: 'Knot it and trim the ends level. Now let go. It stands!',
        picture: (
          <>
            <Table y={51} />
            <Spiral below={15} />
            <g transform={`translate(${TIE.x} ${TIE.y})`}>
              <Bow hex={STRING} isTwine />
            </g>
          </>
        ),
      },
    ],
  },
  {
    title: 'Wrap',
    text: 'A cut-open paper bag works as well as florist paper. Put a damp paper towel around the stem ends first.',
    steps: [
      {
        caption: 'Lay the paper like a diamond, with the bunch on top.',
        picture: (
          <>
            <path d="M30 3L57 31L30 58L3 31Z" fill={PAPER} />
            <path d="M30 3L57 31H3Z" fill={lighten(PAPER, 0.1)} />
            <Bunch y={34} />
          </>
        ),
      },
      {
        caption: 'Fold the bottom corner up over the stem ends.',
        picture: (
          <>
            <path d="M30 3L57 31L44 45H16L3 31Z" fill={PAPER} />
            <Bunch y={34} below={11} />
            <path d="M16 45H44L30 31Z" fill={lighten(PAPER, 0.24)} />
            <Arrow d="M30 57V49" head="M27.6 51.4L30 48.8L32.4 51.4" />
          </>
        ),
      },
      {
        caption: 'Fold one side across, then the other.',
        picture: (
          <>
            <path d="M30 3L57 31L44 45H16L3 31Z" fill={PAPER} />
            <Bunch y={34} below={5} />
            <path d="M16 45H36L42 31L7 24L3 31Z" fill={lighten(PAPER, 0.24)} />
            <path d="M42 31L7 24" stroke={darken(PAPER, 0.16)} strokeWidth={0.4} />
            <Arrow d="M56 39C52 42 48 42 45 39" head="M48.4 39L44.8 38.8L45.2 42.2" />
          </>
        ),
      },
      {
        caption: 'Tie a ribbon around the middle and fluff the loops.',
        picture: (
          <>
            <path d="M30 2L52 14L47 27L36 40H24L13 27L8 14Z" fill={darken(PAPER, 0.08)} />
            <Bunch y={34} below={2} />
            <path d="M8 14L42 32L36 40L38 57H22L24 40L13 27Z" fill={lighten(PAPER, 0.2)} />
            <path d="M52 14L24 30L24 40H36L47 27Z" fill={lighten(PAPER, 0.06)} />
            <g transform="translate(30 40)">
              <Bow hex={RIBBON} isTwine={false} />
            </g>
          </>
        ),
      },
    ],
  },
  {
    title: 'Bow',
    text: 'A soft bow hides the string. Cut about 80 cm of ribbon, a little longer than your arm.',
    steps: [
      {
        caption: 'Pass the ribbon around the string and cross the ends in front.',
        picture: (
          <>
            <path d="M8 24C20 32 40 32 52 24" fill="none" stroke={RIBBON} strokeWidth={4} />
            <path d="M30 29C24 38 20 44 14 54M30 29C36 38 40 44 46 54" fill="none" stroke={darken(RIBBON, 0.12)} strokeWidth={4} />
          </>
        ),
      },
      {
        caption: 'Make one loop with each end, like two ears.',
        picture: (
          <>
            <path d="M29 34C14 8 2 24 28 36M31 34C46 8 58 24 32 36" fill="none" stroke={RIBBON} strokeWidth={4} />
            <path d="M28 36C26 44 24 48 20 56M32 36C34 44 36 48 40 56" fill="none" stroke={darken(RIBBON, 0.12)} strokeWidth={4} />
          </>
        ),
      },
      {
        caption: 'Cross the loops. Tuck one behind the other and through the gap.',
        picture: (
          <>
            <path d="M34 36C8 26 8 12 18 12C28 12 30 26 32 38" fill="none" stroke={RIBBON} strokeWidth={4} />
            <path d="M26 36C52 26 52 12 42 12C32 12 30 26 28 38" fill="none" stroke={lighten(RIBBON, 0.14)} strokeWidth={4} />
            <path d="M28 38C26 45 24 49 20 56M32 38C34 45 36 49 40 56" fill="none" stroke={darken(RIBBON, 0.12)} strokeWidth={4} />
            <Arrow d="M49 32C48 42 40 44 35 41" head="M38.4 40L34.6 40.8L36.6 44" />
          </>
        ),
      },
      {
        caption: 'Pull both loops, then open them with a finger.',
        picture: (
          <g transform="translate(30 26) scale(3.2)">
            <Bow hex={RIBBON} isTwine={false} />
          </g>
        ),
      },
    ],
  },
];

export const HandsTopic = () => skills.map((skill) => <SkillSteps key={skill.title} {...skill} />);
