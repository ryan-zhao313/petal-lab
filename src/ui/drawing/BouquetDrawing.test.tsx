import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { catalog } from '../../domain/catalog';
import { StemPortrait } from './StemPortrait';
import { BouquetDrawing, BouquetScene } from './BouquetDrawing';
import { hasDrawing } from './Bloom';
import { isBranch } from './branchShapes';
import { leafNodes } from './stemLeaves';

test('describes the bouquet for people who cannot see it', () => {
  const rose = { stemId: 'rose', rimX: 0, tiltDeg: 0, cutLengthCm: 45 };
  render(<BouquetDrawing bouquet={{ vaseId: 'classic-cylinder', stems: [rose, { ...rose, tiltDeg: 20 }, { ...rose, stemId: 'ruscus' }] }} />);

  expect(screen.getByRole('img', { name: 'Bouquet in a classic cylinder: Rose (2), Italian ruscus (1)' })).toBeTruthy();
});

test('describes an empty hand-tied bouquet', () => {
  render(<BouquetDrawing bouquet={{ vaseId: null, stems: [] }} />);
  expect(screen.getByRole('img', { name: 'Hand-tied bouquet: no stems yet' })).toBeTruthy();
});

test.each(catalog.stems.map(({ id }) => id))('%s has its own drawing', (id) => {
  expect(hasDrawing(id)).toBe(true);
});

test('leaves sit behind flowers, whatever order they were added in', () => {
  const placed = { rimX: 0, tiltDeg: 0, cutLengthCm: 45 };
  const drawnOrder: string[] = [];
  render(
    <svg>
      <BouquetScene
        bouquet={{ vaseId: null, stems: ['rose', 'ruscus', 'carnation'].map((stemId) => ({ ...placed, stemId })) }}
        renderHead={(_head, _placed, stem) => {
          drawnOrder.push(stem.id);
          return null;
        }}
      />
    </svg>,
  );
  expect(drawnOrder).toEqual(['ruscus', 'carnation', 'rose']);
});

const BARE_IN_SHOPS = ['gerbera', 'amaryllis', 'calla-lily', 'cymbidium', 'craspedia', 'allium'];

test.each(catalog.stems.filter(({ id, role }) => role !== 'greenery' && !BARE_IN_SHOPS.includes(id) && !isBranch(id)))('$id has leaves of its own', (stem) => {
  expect(leafNodes(stem, 0).length).toBeGreaterThan(0);
});

test('a full bouquet does not fill up with flower leaves', () => {
  const leavesOn = (roses: number) => {
    const stems = Array.from({ length: roses }, () => ({ stemId: 'rose', rimX: 0, tiltDeg: 0, cutLengthCm: 45 }));
    const { container } = render(<BouquetDrawing bouquet={{ vaseId: 'classic-cylinder', stems }} />);
    return container.querySelectorAll('path[fill="#84c088"]').length;
  };

  expect(leavesOn(1)).toBeGreaterThan(0);
  expect(leavesOn(12)).toBe(leavesOn(5));
});

test('a crossed stem kicks out past the bunch until it is flipped', () => {
  const widestFoot = (lean: 'cw' | 'ccw') => {
    const stems = [-20, 0, 20].map((tiltDeg, i) => ({ stemId: 'rose', rimX: 0, tiltDeg, cutLengthCm: 40, lean: i === 0 ? lean : ('cw' as const) }));
    const { container } = render(<BouquetDrawing bouquet={{ vaseId: null, stems }} />);
    const feet = [...container.querySelectorAll('path[stroke-linejoin="round"]')].flatMap((path) => /^M(\S+) 15.4L/.exec(path.getAttribute('d')!)?.[1] ?? []);
    return Math.max(...feet.map(Number));
  };

  expect(widestFoot('ccw')).toBeGreaterThan(widestFoot('cw') + 4);
});

test.each(catalog.stems.map((stem) => [stem.name, stem] as const))('the picture of %s is not cut off', (_, stem) => {
  const { container } = render(<StemPortrait stem={stem} />);
  const [left, top, size] = container.querySelector('svg')!.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number];
  const points = [...container.querySelectorAll('path')].flatMap((path) =>
    [...path.getAttribute('d')!.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)] as const),
  );
  expect(points.filter(([x, y]) => x < left || x > left + size || y < top || y > top + size)).toEqual([]);
});
