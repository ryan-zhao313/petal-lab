import { ikebanaStyles, type IkebanaStyle } from '../../domain/ikebana';
import { matchMainStems } from '../../domain/scoreIkebana';
import type { Bouquet } from '../../domain/types';
import { Chips } from '../Chips';

interface Props {
  bouquet: Bouquet;
  style: IkebanaStyle;
  onChange: (styleId: string) => void;
}

/** Picks whose rules score the bowl, and compares its main stems with what that school asks for. */
export function SchoolGuide({ bouquet, style, onChange }: Props) {
  return (
    <section className="guide school-guide" aria-label="School">
      <Chips label="Scored by" options={ikebanaStyles} value={style.id} onChange={onChange} />
      <table>
        <thead>
          <tr>
            <th scope="col">Stem</th>
            <th scope="col">{style.school.name}</th>
            <th scope="col">Yours</th>
          </tr>
        </thead>
        <tbody>
          {matchMainStems(bouquet, style).map(({ target, match }) => (
            <tr key={target.name}>
              <th scope="row">{target.name}</th>
              <td>
                {target.leastCm === target.lengthCm ? target.lengthCm : `${target.leastCm}–${target.lengthCm}`} cm, {target.angle}°
              </td>
              <td>{match ? `${Math.round(match.placed.cutLengthCm)} cm, ${Math.round(Math.abs(match.placed.tiltDeg))}°` : 'not yet'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="guide-note">Your three longest stems count as the main ones. PetalLab is not part of any school.</p>
    </section>
  );
}
