import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { App } from './App';

test('shows the PetalLab heading inside the main landmark', () => {
  render(<App />);

  expect(screen.getByRole('main').contains(screen.getByRole('heading', { level: 1, name: 'PetalLab' }))).toBe(true);
});
