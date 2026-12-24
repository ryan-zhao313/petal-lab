import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { catalog } from '../../domain/catalog';
import { BouquetDrawing, BouquetScene } from './BouquetDrawing';
import { hasDrawing } from './Bloom';

test('describes the bouquet for people who cannot see it', () => {
  const rose = { stemId: 'rose', rimX: 0, tiltDeg: 0, cutLengthCm: 45 };
  render(
    <BouquetDrawing
      bouquet={{ vaseId: 'classic-cylinder', stems: [rose, { ...rose, tiltDeg: 20 }, { ...rose, stemId: 'ruscus' }] }}
    />,
  );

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
