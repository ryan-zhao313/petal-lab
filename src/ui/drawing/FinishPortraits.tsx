import type { ReactNode } from 'react';
import { arrangeDome } from '../../domain/arrange';
import { catalog } from '../../domain/catalog';
import type { ribbons } from '../../domain/finish';
import type { VasePreset } from '../../domain/types';
import { BouquetScene } from './BouquetDrawing';
import { Bloom } from './Bloom';
import { VaseBack, VaseFront } from './Vase';
import { Bow, wrapAround, WrapBack, WrapFront } from './Wrapping';

type Ribbon = (typeof ribbons)[number];

const Portrait = ({ viewBox, children }: { viewBox: string; children: ReactNode }) => (
  <svg className="portrait" viewBox={viewBox} aria-hidden="true">
    {children}
  </svg>
);

const VASE_FRAME_CM = 32;

/** Every vase is drawn at one scale and stands on the same line, so their sizes can be compared. */
export const VasePortrait = ({ vase }: { vase: VasePreset }) => (
  <Portrait viewBox={`${-VASE_FRAME_CM / 2} ${vase.heightCm + 1 - VASE_FRAME_CM} ${VASE_FRAME_CM} ${VASE_FRAME_CM}`}>
    <VaseBack vase={vase} />
    <VaseFront vase={vase} />
  </Portrait>
);

const handTied = arrangeDome(null, ['rose', 'carnation', 'carnation', 'ruscus', 'ruscus', 'waxflower']);

export const HandTiedPortrait = () => (
  <Portrait viewBox="-26 -36 52 52">
    <BouquetScene bouquet={handTied} />
  </Portrait>
);

const flowers = ['rose', 'carnation', 'ranunculus'].map((stemId) => catalog.stems.find(({ id }) => id === stemId)!);

const PORTRAIT_SHAPE = wrapAround(flowers.map((stem, i) => ({ stem, x: (i - 1) * 7, y: i === 1 ? 19 : 17 })));

export const PaperPortrait = ({ hex, ribbon }: { hex: string; ribbon: Ribbon }) => {
  return (
    <Portrait viewBox="-18 -22 36 36">
      <WrapBack hex={hex} shape={PORTRAIT_SHAPE} />
      {flowers.map((stem, i) => (
        <g key={stem.id} transform={`translate(${(i - 1) * 6} ${i === 1 ? -16 : -13.5})`}>
          <Bloom stem={stem} />
        </g>
      ))}
      <WrapFront hex={hex} shape={PORTRAIT_SHAPE} />
      <Bow hex={ribbon.hex} isTwine={ribbon.id === 'twine'} />
    </Portrait>
  );
};

export const BowPortrait = ({ ribbon }: { ribbon: Ribbon }) => (
  <Portrait viewBox="-8 -6 16 16">
    <Bow hex={ribbon.hex} isTwine={ribbon.id === 'twine'} />
  </Portrait>
);
