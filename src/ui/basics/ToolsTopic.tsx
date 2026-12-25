import type { ReactNode } from 'react';
import { darken, lighten } from '../drawing/mixColor';
import { Petal } from '../drawing/Petal';
import { Bow } from '../drawing/Wrapping';
import { Flower, Snips, Table, Vase } from './stepParts';

const PAPER = '#cfa878';
const PINS = [-12, -8, -4, 0, 4, 8, 12];

const tools: readonly { name: string; text: string; picture: ReactNode }[] = [
  { name: 'Snips', text: 'Short, sharp blades for stems only. Paper and wire make them blunt.', picture: <Snips x={46} y={22} turn={-35} size={1.7} /> },
  {
    name: 'A clean jar',
    text: 'Any jar will do. Wash it with soap, because old bacteria are what kill flowers.',
    picture: (
      <>
        <Table y={50} />
        <g transform="translate(30 20) scale(2.2)">
          <Vase x={0} y={0} vaseId="jam-jar" />
        </g>
      </>
    ),
  },
  {
    name: 'String',
    text: 'Garden twine or kitchen string. It grips stems better than a rubber band looks.',
    picture: (
      <>
        <rect x={18} y={16} width={24} height={28} rx={3} fill="#c39a68" />
        {[19, 23, 27, 31, 35, 39].map((y) => (
          <path key={y} d={`M18 ${y + 2}C26 ${y + 4} 34 ${y - 1} 42 ${y + 1}`} fill="none" stroke="#a98358" strokeWidth={1.1} />
        ))}
        <path d="M14 12H46V16H14ZM14 44H46V48H14Z" fill="#8a6a45" />
        <path d="M42 40C50 42 46 52 55 51" fill="none" stroke="#a98358" strokeWidth={1.3} strokeLinecap="round" />
      </>
    ),
  },
  {
    name: 'A paper bag',
    text: 'Cut it open along the seam and lay it flat. The plain inside makes good wrapping.',
    picture: (
      <>
        <Table y={50} />
        <path d="M16 14L19 11L22 14L25 11L28 14L31 11L34 14L37 11L40 14V52H16Z" fill={PAPER} />
        <path d="M40 14L46 18V48L40 52Z" fill={darken(PAPER, 0.14)} />
        <path d="M16 44H40" stroke={darken(PAPER, 0.14)} strokeWidth={0.6} />
        <path d="M28 14V52" stroke={lighten(PAPER, 0.4)} strokeWidth={0.7} strokeDasharray="2 1.6" />
      </>
    ),
  },
  {
    name: 'Ribbon',
    text: 'About 80 cm makes one good bow. Cut the ends at a slant so they fray less.',
    picture: (
      <g transform="translate(30 24) scale(3)">
        <Bow hex="#b23a63" isTwine={false} />
      </g>
    ),
  },
  {
    name: 'A pin holder',
    text: 'A heavy plate of pins, called a kenzan. It holds a few stems upright in a shallow bowl, and it lasts for decades.',
    picture: (
      <>
        <Table y={48} />
        <Flower id="ranunculus" x={26} y={14} turn={-4} length={26} />
        {PINS.map((x) => (
          <path key={x} d={`M${30 + x} 42V33`} stroke="#8d949b" strokeWidth={0.8} strokeLinecap="round" />
        ))}
        <path d="M14 41H46V48H14Z" fill="#6f767d" />
      </>
    ),
  },
  {
    name: 'Chicken wire',
    text: 'Crumple a loose ball and push it into the vase. Stems stand wherever you put them, and you can use it again.',
    picture: (
      <>
        <Table y={50} />
        <path d="M12 26H48L42 50H18Z" fill="#8fa89a" />
        <path d="M14 26C14 12 46 12 46 26" fill="none" stroke="#6f767d" strokeWidth={0.9} />
        <path d="M17 20L22 16L27 20L32 16L37 20L42 17M14 25L19 21L24 25L29 21L34 25L39 21L45 25M22 16V14M32 16V13M27 20L24 25M37 20L34 25M17 20L19 21" fill="none" stroke="#6f767d" strokeWidth={0.9} strokeLinejoin="round" />
      </>
    ),
  },
  {
    name: 'Floral foam',
    text: 'You will see it in old tutorials. It holds stems well but crumbles into tiny plastic pieces, so try wire or pins first. Used foam goes in the bin, never down the sink.',
    picture: (
      <>
        <Table y={48} />
        <path d="M12 26L20 19H50L42 26Z" fill="#7fa37c" />
        <path d="M42 26L50 19V41L42 48Z" fill="#557a55" />
        <path d="M12 26H42V48H12Z" fill="#668f65" />
        {[[18, 32], [26, 38], [35, 31], [21, 43], [37, 43], [30, 29]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={0.9} fill="#4d704d" />
        ))}
      </>
    ),
  },
];

export const ToolsTopic = () => (
  <ul className="tools">
    {tools.map(({ name, text, picture }, i) => (
      <li key={name}>
        <div className="on-petal">
          <Petal index={i} />
          <svg viewBox="0 0 60 60" aria-hidden="true">
            {picture}
          </svg>
        </div>
        <h2>{name}</h2>
        <p>{text}</p>
      </li>
    ))}
  </ul>
);
