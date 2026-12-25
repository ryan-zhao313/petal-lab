import { useState } from 'react';
import { basin, ikebanaStyles, measure, SIDES } from '../../domain/ikebana';
import { findStem } from '../builder/builderReducer';
import { Chips } from '../Chips';
import { Bloom, Leaves, Stalk } from '../drawing/Bloom';
import { Petal } from '../drawing/Petal';
import { isBranch, stalkGapCm } from '../drawing/branchShapes';

const PIN_X = basin.pins!.x;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export function IkebanaTopic() {
  const [styleId, setStyleId] = useState('sogetsu-upright');
  const style = ikebanaStyles.find(({ id }) => id === styleId)!;
  const stems = measure(style);
  return (
    <>
      <Chips label="Style" options={ikebanaStyles} value={styleId} onChange={setStyleId} />
      <div className="ikebana">
        <div className="on-petal">
          <Petal index={1} />
          <svg viewBox="-46 -60 92 72" role="img" aria-label={`${style.name}: ${stems.map(({ name, angle, lengthCm }) => `${name} ${lengthCm} cm at ${angle} degrees`).join(', ')}`}>
            <path d="M-40 6.4C-26 3.6 22 3 38 6C42 10 18 11.6 -2 11.4C-24 11.2 -44 10 -40 6.4Z" fill="var(--table)" />
            <path d={`M${PIN_X} 0V-58`} stroke="#16241c" strokeWidth={0.25} strokeDasharray="1.2 1" />
            {stems.map(({ name, angle, lengthCm, stemId }, i) => {
              const stem = findStem(stemId)!;
              const turn = angle * SIDES[i]!;
              const along = (length: number) => [PIN_X + Math.sin(toRadians(turn)) * length, -Math.cos(toRadians(turn)) * length] as const;
              const [x, y] = along(lengthCm);
              // A stem that leans low keeps its leaves out near the bloom, so none dips into the basin.
              const clearCm = lengthCm - Math.max(5, Math.min(14, 3.6 / Math.cos(toRadians(turn))));
              const gap = Math.min(stalkGapCm(stemId), lengthCm * 0.5);
              const [stalkX, stalkY] = along(lengthCm - gap);
              const [labelX, labelY] = along(lengthCm + (isBranch(stemId) ? 1.5 : stem.headDiameterCm / 2 + 1.5));
              return (
                <g key={name}>
                  <Stalk stem={stem} d={`M${PIN_X} 2L${stalkX} ${stalkY}`} width={0.6} />
                  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
                    <Leaves stem={stem} clearCm={clearCm} />
                    <Bloom stem={stem} clearCm={clearCm} />
                  </g>
                  <text x={labelX} y={labelY} textAnchor={turn < -20 ? 'end' : turn > 20 ? 'start' : 'middle'}>
                    {name}
                  </text>
                </g>
              );
            })}
            <path d={`M${PIN_X - 3.8} 3.4H${PIN_X + 3.8}V5H${PIN_X - 3.8}Z`} fill="#8d949b" />
            <path d={`M${-basin.rimDiameterCm / 2} 0H${basin.rimDiameterCm / 2}L${basin.rimDiameterCm / 2 - 1.6} 6H${-basin.rimDiameterCm / 2 + 1.6}Z`} fill="#46585f" />
            <path d={`M${-basin.rimDiameterCm / 2} 0H${basin.rimDiameterCm / 2}`} stroke="#7d9098" strokeWidth={0.7} />
          </svg>
        </div>
        <div>
          <table>
            <thead>
              <tr>
                <th scope="col">Stem</th>
                <th scope="col">Length</th>
                <th scope="col">Lean</th>
              </tr>
            </thead>
            <tbody>
              {stems.map(({ name, lengthCm, angle }) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{lengthCm} cm</td>
                  <td>{angle === 0 ? 'upright' : `${angle}°`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{style.note}</p>
          <p className="row-note">
            For a basin {basin.rimDiameterCm} cm wide and {basin.heightCm} cm deep, seen flat from the front. In a real bowl the stems lean toward you too.
          </p>
          <a className="button" href={`#/ikebana/${styleId}`}>
            Build this one
          </a>
        </div>
      </div>
      <section className="advice" aria-labelledby="ikebana-start">
        <h2 id="ikebana-start">Before you start</h2>
        <ul>
          <li>
            <h3>Leave space</h3>
            <p>The empty part belongs to the design. Teachers often ask students to take a branch away, not to add one.</p>
          </li>
          <li>
            <h3>Set the pin holder</h3>
            <p>A kenzan is a heavy metal plate covered in pins. Place it in the basin first, then pour water over the pins.</p>
          </li>
          <li>
            <h3>Cut under water</h3>
            <p>Hold the end in a bowl of water while you cut. Push the stem onto the pins upright, then lean it.</p>
          </li>
          <li>
            <h3>Start upright, then lean</h3>
            <p>Sogetsu students usually learn the upright bowl first, then the slanting one. Tall vases and free work come after.</p>
          </li>
          <li>
            <h3>Expect different numbers</h3>
            <p>Teachers do not agree on every length and angle. Use these to begin, then trust the shape you see.</p>
          </li>
          <li>
            <h3>Hide the pins last</h3>
            <p>Cover the metal with short leaves or small flowers. These are helper stems, and they stay shorter than the main three.</p>
          </li>
        </ul>
      </section>
    </>
  );
}
