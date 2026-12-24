import { useState } from 'react';
import { catalog } from '../../domain/catalog';
import { HARMONIES, hexToOklch, missBy, NEUTRAL_CHROMA, type Harmony } from '../../domain/scoreColor';

const PLAN_NAMES: Record<Exclude<Harmony, 'neutral'>, string> = {
  monochrome: 'One color',
  analogous: 'Neighbours',
  complementary: 'Opposites',
  triadic: 'Three evenly spaced',
};

const blooms = catalog.stems
  .filter(({ role }) => role !== 'greenery')
  .flatMap(({ name, colorHex, otherColors = [] }) => [
    { name, hex: colorHex },
    ...otherColors.map((color) => ({ name: `${name}, ${color.name.toLowerCase()}`, hex: color.hex })),
  ])
  .map((bloom) => ({ ...bloom, ...hexToOklch(bloom.hex) }))
  .filter(({ chroma }) => chroma >= NEUTRAL_CHROMA);

const SLICE_DEGREES = 10;
const slices = Array.from({ length: 360 / SLICE_DEGREES }, (_, i) => i * SLICE_DEGREES);

const pointAt = (hue: number, radius: number) => {
  const angle = ((hue - 90) * Math.PI) / 180;
  return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;
};

export function ColorWheel() {
  const [planName, setPlanName] = useState<(typeof HARMONIES)[number]['name']>('analogous');
  const [base, setBase] = useState(40);
  const plan = HARMONIES.find(({ name }) => name === planName)!;
  const fitting = blooms.filter(({ hue }) => missBy(hue, base, plan) === 0);

  return (
    <section className="wheel" aria-labelledby="wheel">
      <svg viewBox="-50 -50 100 100" aria-hidden="true">
        {slices.map((hue) => (
          <path
            key={hue}
            d={`M${pointAt(hue - 5.2, 48)}A48 48 0 0 1 ${pointAt(hue + 5.2, 48)}L${pointAt(hue + 5.2, 36)}A36 36 0 0 0 ${pointAt(hue - 5.2, 36)}Z`}
            fill={`oklch(0.74 0.13 ${hue})`}
            opacity={missBy(hue, base, plan) === 0 ? 1 : 0.18}
          />
        ))}
        {blooms.map(({ name, hex, hue, chroma }) => {
          const [cx, cy] = pointAt(hue, 8 + Math.min(chroma / 0.2, 1) * 22).split(' ');
          return <circle key={name} cx={cx} cy={cy} r={2.6} fill={hex} stroke="#fff" strokeWidth={0.6} opacity={missBy(hue, base, plan) === 0 ? 1 : 0.18} />;
        })}
      </svg>
      <div>
        <h2 id="wheel">Try a color plan</h2>
        <p>Choose a plan and turn the wheel. The flowers that fit light up. White, cream and leaves always fit.</p>
        <label>
          Plan
          <select value={planName} onChange={({ target }) => setPlanName(target.value as typeof planName)}>
            {HARMONIES.map(({ name }) => (
              <option key={name} value={name}>
                {PLAN_NAMES[name]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Turn
          <input type="range" min={0} max={359} step={5} value={base} aria-valuetext={`${fitting.length} flowers fit`} onChange={({ target }) => setBase(Number(target.value))} />
        </label>
        <p className="wheel-fits">{fitting.length ? fitting.map(({ name }) => name).join('; ') : 'No flowers here in this shop. Keep turning.'}</p>
      </div>
    </section>
  );
}
