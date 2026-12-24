import { deepen } from './mixColor';
import type { Piece } from './paperShapes';

export const SHADOW = '#4a2a20';

function PaperPiece({ piece }: { piece: Piece }) {
  if ('stroke' in piece) return <path d={piece.d} fill="none" stroke={piece.stroke} strokeWidth={piece.width} strokeLinecap="round" strokeLinejoin="round" />;
  const { d, fill, lift, fold } = piece;
  return (
    <>
      {lift > 0 && <path d={d} fill={SHADOW} opacity={0.2} transform={`translate(${lift * 0.25} ${lift * 0.6})`} />}
      <path d={d} fill={fill} />
      {fold && <path d={fold} fill={deepen(fill, 0.16)} />}
    </>
  );
}

/** Pieces of cut paper, the lowest first. */
export const Paper = ({ pieces }: { pieces: readonly Piece[] }) => pieces.map((piece, i) => <PaperPiece key={i} piece={piece} />);
