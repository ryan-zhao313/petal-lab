import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { App } from './App';
import { markFinished } from './savedIds';

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.location.hash = '';
});

function open(route: string) {
  window.location.hash = route;
  render(<App />);
}

test('a lesson offers only its own stems and a fixed vase', () => {
  open('/lessons/right-height');
  expect(screen.getByRole('heading', { level: 1, name: 'Cut to the right height' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Rose' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Sunflower' })).toBeNull();
  expect(screen.queryByRole('combobox')).toBeNull();
});

test('a challenge gives out only the stems that were bought', () => {
  open('/store/corner-shop-trio');
  fireEvent.click(screen.getByRole('button', { name: /^Add Half dozen roses/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Start arranging' }));

  const addRose = () => screen.getByRole<HTMLButtonElement>('button', { name: /^Rose \d+ left$/ });
  expect(addRose().textContent).toContain('6 left');
  for (let i = 0; i < 6; i++) fireEvent.click(addRose());
  expect(addRose().disabled).toBe(true);
});

test('an unknown address offers a way back', () => {
  open('/lessons/nope');
  expect(screen.getByRole('link', { name: 'Build a bouquet instead' })).toBeTruthy();
});

test('moving to another lesson swaps the whole bench', () => {
  open('/lessons/right-height');
  fireEvent.click(screen.getByRole('button', { name: 'Rose' }));
  act(() => {
    window.location.hash = '/lessons/round-and-even';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  expect(screen.queryByRole('button', { name: /^Rose, / })).toBeNull();
});

test('passing a lesson raises the count of its group', () => {
  markFinished('right-height');
  open('/lessons');
  expect(screen.getByText('1 of 4 passed')).toBeTruthy();
});

test('lessons open on the first group that is not finished', () => {
  for (const id of ['right-height', 'every-stem-has-a-job', 'round-and-even', 'spiral-hand-tie']) markFinished(id);
  open('/lessons');
  expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Playing with color' }).checked).toBe(true);
});

test('a finished lesson step stays checked when the bouquet changes, and after coming back', async () => {
  open('/lessons/spiral-hand-tie');
  for (const name of ['Rose', 'Rose', 'Carnation', 'Carnation']) fireEvent.click(screen.getByRole('button', { name }));
  await screen.findByText('Done:');
  fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
  expect(screen.getByText('Done:')).toBeTruthy();

  cleanup();
  open('/lessons/spiral-hand-tie');
  expect(screen.getByText('Done:')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Start over' }));
  expect(screen.queryByText('Done:')).toBeNull();
});

test('a later lesson step does not get its check first', async () => {
  open('/lessons/one-color-three-sizes');
  fireEvent.click(screen.getByRole('button', { name: 'Carnation' }));
  fireEvent.click(screen.getByRole('button', { name: 'Spray rose' }));
  await new Promise((resolve) => setTimeout(resolve, 700));
  expect(screen.queryByText('Done:')).toBeNull();
});
