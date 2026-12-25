import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { levels, pathStop } from '../domain/lessons';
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

test('passing a lesson raises the count of its level', () => {
  markFinished('right-height');
  open('/lessons');
  expect(screen.getByText(/1 of 4 passed/)).toBeTruthy();
});

test('the lessons page offers the first lesson not finished yet', () => {
  for (const id of ['right-height', 'every-stem-has-a-job', 'round-and-even', 'spiral-hand-tie']) markFinished(id);
  open('/lessons');
  expect(screen.getByRole('link', { name: /^Up next/ }).getAttribute('href')).toBe(pathStop(levels[1]!.ids[0]!).href);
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

test('in a challenge the coach suggests a flower from the bunches that were picked', () => {
  open('/store/dinner-in-an-hour');
  fireEvent.click(screen.getByRole('button', { name: /^Add Sunflower trio/ }));
  fireEvent.click(screen.getByRole('button', { name: /^Add Mixed greens/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Start arranging' }));
  for (let i = 0; i < 2; i++) fireEvent.click(screen.getByRole('button', { name: /^Sunflower \d+ left$/ }));
  fireEvent.click(screen.getByRole('button', { name: /^Variety/ }));
  expect(screen.getAllByText('Now add a few leaves around them.')).toBeTruthy();
});

test('a challenge ends when the player finishes it, not by itself', () => {
  open('/store/dinner-in-an-hour');
  fireEvent.click(screen.getByRole('button', { name: /^Add Sunflower trio/ }));
  fireEvent.click(screen.getByRole('button', { name: /^Add Mixed greens/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Start arranging' }));
  const finish = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Finish challenge' });
  expect(finish().disabled).toBe(true);
  for (const name of [/^Sunflower \d/, /^Sunflower \d/, /^Sunflower \d/, /^Italian ruscus \d/, /^Silver dollar eucalyptus \d/])
    fireEvent.click(screen.getByRole('button', { name }));
  expect(finish().disabled).toBe(false);
  expect(localStorage.getItem('petal-lab:finished')).toBeNull();

  fireEvent.click(finish());
  expect(screen.getByRole('link', { name: 'Choose a new challenge' })).toBeTruthy();
  expect(localStorage.getItem('petal-lab:finished')).toBe('dinner-in-an-hour');
  fireEvent.click(screen.getByRole('button', { name: 'Keep arranging' }));
  expect(finish()).toBeTruthy();
});
