import { Bloom } from '../drawing/Bloom';
import { Paper } from '../drawing/Paper';
import { petalPath, sheet } from '../drawing/paperShapes';
import { findStem } from '../builder/builderReducer';
import { Arrow, SkillSteps, Snips, Table, Vase, type Skill } from './stepParts';

const PINK = ['#f7b7c8', '#ee7f9b', '#d9607f'] as const;

/** A shut or half-open flower. `spread` runs from 0, tight, to 1, half open. */
function Bud({
  x,
  y,
  spread = 0,
  tones = PINK,
  length = 36,
  turn = 0,
}: {
  x: number;
  y: number;
  spread?: number;
  tones?: readonly [string, string, string];
  length?: number;
  turn?: number;
}) {
  const [light, main, deep] = tones;
  const lean = spread * 5.5;
  const top = -13 + spread * 1.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d={`M0 0V${length}`} stroke="#74b07a" strokeWidth={1.1} />
      <Paper
        pieces={[
          sheet(petalPath([0, 1], [0, top], 4.2 + spread * 1.5), deep),
          sheet(petalPath([-1, 1], [-2.4 - lean, top + 1.2], 3.4), main),
          sheet(petalPath([1, 1], [2.4 + lean, top + 1.2], 3.4), main),
          sheet(petalPath([0, 1.6], [0, top + 3.5], 3.2 + spread), light),
          sheet(petalPath([-0.6, 2], [-3.4 - lean / 2, -4], 1.3), '#84c088'),
          sheet(petalPath([0.6, 2], [3.4 + lean / 2, -4], 1.3), '#74b07a'),
        ]}
      />
    </g>
  );
}

const Sun = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r={5} fill="#f6c445" />;
const Steam = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x} ${y}q-2 -2.5 0 -5t0 -5M${x + 5} ${y}q-2 -2.5 0 -5t0 -5`} fill="none" stroke="#e08a5a" strokeWidth={0.9} strokeLinecap="round" />
);
const LILY = ['#fbc27a', '#f59a3c', '#dd7c22'] as const;

const skills: readonly Skill[] = [
  {
    title: 'Wake up a shut bud',
    text: 'Works for roses, tulips and soft peony buds.',
    steps: [
      {
        caption: 'Snip off about 2 cm at a slant, so it can drink.',
        picture: (
          <>
            <Bud x={26} y={20} length={24} />
            <Snips x={26} y={47} turn={-28} />
          </>
        ),
      },
      {
        caption: 'Stand it in water as warm as a bath. Never hot.',
        picture: (
          <>
            <Table y={42} />
            <Vase x={30} y={32} vaseId="jam-jar">
              <Bud x={0} y={-8} length={18} />
            </Vase>
            <Steam x={44} y={44} />
          </>
        ),
      },
      {
        caption: 'Leave it somewhere bright, but out of hot sun.',
        picture: (
          <>
            <Sun x={11} y={11} />
            <Table y={42} />
            <Vase x={32} y={32} vaseId="jam-jar">
              <Bud x={0} y={-8} spread={0.9} length={18} />
            </Vase>
          </>
        ),
      },
      {
        caption: 'Open enough? Change to cool water to slow it down.',
        picture: (
          <>
            <Table y={42} />
            <Vase x={30} y={32} vaseId="jam-jar">
              <g transform="translate(0 -11)">
                <path d="M0 0V21" stroke="#74b07a" strokeWidth={1.1} />
                <g transform="scale(2.1)">
                  <Bloom stem={findStem('rose')!} />
                </g>
              </g>
            </Vase>
          </>
        ),
      },
    ],
  },
  {
    title: 'Open lilies under a bag',
    text: 'They like it warm and a bit damp.',
    steps: [
      {
        caption: 'Stand the shut lilies in warm water.',
        picture: (
          <>
            <Table y={42} />
            <Vase x={30} y={32} vaseId="jam-jar">
              <Bud x={-4} y={-6} tones={LILY} length={16} turn={-10} />
              <Bud x={5} y={-9} tones={LILY} length={19} turn={10} />
            </Vase>
          </>
        ),
      },
      {
        caption: 'Rest a clean bag loosely over the buds.',
        picture: (
          <>
            <Table y={42} />
            <Vase x={30} y={32} vaseId="jam-jar">
              <Bud x={-4} y={-6} tones={LILY} length={16} turn={-10} />
              <Bud x={5} y={-9} tones={LILY} length={19} turn={10} />
            </Vase>
            <path d="M14 34C11 18 15 6 30 6S50 18 47 34L42 31 37 35 31 31 25 35 19 31Z" fill="#cfe3ec" fillOpacity={0.55} stroke="#a9cbe0" strokeWidth={0.8} />
          </>
        ),
      },
      {
        caption: 'Take it off as they open. Pull off the pollen tips, because they stain.',
        picture: (
          <>
            <Table y={42} />
            <Vase x={30} y={32} vaseId="jam-jar">
              <path d="M0 -8V10" stroke="#74b07a" strokeWidth={1.1} />
              <g transform="translate(0 -14) scale(1.15)">
                <Bloom stem={findStem('lily')!} />
              </g>
            </Vase>
          </>
        ),
      },
    ],
  },
  {
    title: 'Fold the petals back',
    text: 'A florist trick that makes a rose or tulip look twice as big. Try it on a cheap one first.',
    steps: [
      {
        caption: 'Let it drink for two hours. A cold, thirsty petal tears.',
        picture: (
          <>
            <Table y={42} />
            <Vase x={30} y={32} vaseId="jam-jar">
              <Bud x={0} y={-8} spread={1} length={18} />
            </Vase>
          </>
        ),
      },
      {
        caption: 'Hold an outer petal low down and roll it gently back.',
        picture: (
          <>
            <Bud x={30} y={36} spread={1} length={24} />
            <Arrow d="M20 24C14 24 11 29 12 35" head="M9.5 32.5L12 35.5L14.8 33" />
          </>
        ),
      },
      {
        caption: 'Go around once or twice. Leave the middle shut.',
        picture: (
          <>
            <path d="M30 28V60" stroke="#74b07a" strokeWidth={1.1} />
            <g transform="translate(30 26) scale(2.6)">
              <Bloom stem={findStem('rose')!} />
            </g>
          </>
        ),
      },
    ],
  },
];

const notes = [
  { title: 'Not ready yet?', text: 'Keep the vase cool and away from fruit. Ripe fruit gives off a gas that ages flowers.' },
  { title: 'Don’t start too early', text: 'Warmth hurries a flower along. Start a day or two before you need it, not a week.' },
  { title: 'Some buds stay shut', text: 'A dahlia cut in bud will not open. A peony bud as hard as a marble may not either.' },
  { title: 'Skip the penny', text: 'Pennies and aspirin do not help. Clean water and a fresh cut do.' },
];

export function OpenTopic() {
  return (
    <>
      {skills.map((skill) => (
        <SkillSteps key={skill.title} {...skill} />
      ))}
      <section className="advice" aria-labelledby="open-notes">
        <h2 id="open-notes">Good to know</h2>
        <ul>
          {notes.map(({ title, text }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
