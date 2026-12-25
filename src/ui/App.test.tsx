import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { designs } from '../domain/designs';
import { bouquetLink } from '../domain/gift';
import { App } from './App';

beforeEach(() => {
  window.location.hash = '#/bar';
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  window.location.hash = '';
});

const addStem = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const openSection = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const openShelf = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));
const total = () => Number(document.querySelector('.score-total strong')!.textContent);

test('adding a flower puts it in the vase and changes the score', () => {
  render(<App />);
  expect(total()).toBe(0);

  addStem('Rose');

  expect(screen.getByRole('button', { name: 'Rose, upright, 55 cm long' })).toBeTruthy();
  expect(total()).toBeGreaterThan(0);
});

test('one flower is only a start, and the mix is not judged yet', () => {
  render(<App />);
  addStem('Sunflower');
  expect(screen.getByText('Just started')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Variety: Not yet' })).toBeTruthy();
});

test('arrow keys lean and trim a stem, and Delete removes it', () => {
  render(<App />);
  addStem('Rose');
  const stem = screen.getByRole('button', { name: /^Rose, upright/ });

  fireEvent.keyDown(stem, { key: 'ArrowRight' });
  fireEvent.keyDown(stem, { key: 'ArrowDown' });
  expect(stem.getAttribute('aria-label')).toBe('Rose, leaning 3 degrees right, 54 cm long');

  fireEvent.keyDown(stem, { key: 'Delete' });
  expect(screen.queryByRole('button', { name: /^Rose, / })).toBeNull();
});

test('the bouquet is still there after a reload', () => {
  const { unmount } = render(<App />);
  openShelf('Medium');
  addStem('Tulip');
  unmount();

  render(<App />);
  expect(screen.getByRole('button', { name: /^Tulip, / })).toBeTruthy();
});

test('a damaged save starts a fresh bouquet', () => {
  localStorage.setItem('petal-lab:bouquet:free', '{"vaseId":"nope"');
  render(<App />);
  expect(total()).toBe(0);
});

test('screen readers hear the score only after a pause', () => {
  vi.useFakeTimers();
  render(<App />);
  addStem('Rose');
  expect(screen.getByRole('status').textContent).toBe('');

  act(() => void vi.advanceTimersByTime(1000));
  expect(screen.getByRole('status').textContent).toContain(`Score ${total()} out of 100`);
});

test('the season filter hides flowers that are out of season this month', () => {
  vi.useFakeTimers({ now: new Date(2027, 0, 15) });
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'In season only' }));
  // The first guess comes from this computer's time zone.
  const goNorth = screen.queryByRole('button', { name: 'Switch to north' });
  if (goNorth) fireEvent.click(goNorth);
  expect(screen.getByText(/January, north of the equator/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Sunflower' })).toBeNull();
  openShelf('Medium');
  expect(screen.getByRole('button', { name: 'Anemone' })).toBeTruthy();
});

test('a shelf with more than one page shows the rest on the next page', () => {
  render(<App />);
  openSection('Vases');
  openShelf('Pots and jugs');
  expect(screen.queryByRole('button', { name: 'Flower basket' })).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
  fireEvent.click(screen.getByRole('button', { name: 'Flower basket' }));

  expect(screen.getByRole('group', { name: 'Bouquet in a flower basket: no stems yet' })).toBeTruthy();
});

test('picking a paper lifts the flowers out of the vase, and one undo puts them back', () => {
  render(<App />);
  addStem('Rose');
  openSection('Wrap');
  fireEvent.click(screen.getByRole('button', { name: 'Brown paper bag' }));
  expect(screen.getByRole('group', { name: 'Hand-tied bouquet in brown paper bag: Rose (1)' })).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
  expect(screen.getByRole('group', { name: 'Bouquet in a classic cylinder: Rose (1)' })).toBeTruthy();
});

test('the coach finds no fault when every rule is good', () => {
  const bouquet = designs.find(({ id }) => id === 'first-dates')!.bouquet;
  window.location.hash = bouquetLink('remix', bouquet);
  render(<App />);
  expect(screen.getAllByText('Good', { selector: '.rule-state' })).toHaveLength(4);
  expect(screen.getByText('Nothing to fix.')).toBeTruthy();
});

test('flowers picked on the home page come along to the bouquet bar', () => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  window.location.hash = '';
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Sunflower' }));
  fireEvent.click(screen.getByRole('button', { name: 'Dahlia' }));
  fireEvent.click(screen.getByRole('button', { name: 'Take one out' }));
  fireEvent.click(screen.getByRole('button', { name: 'Hydrangea' }));
  window.location.hash = screen.getByRole('link', { name: 'Keep arranging' }).getAttribute('href')!;
  cleanup();
  render(<App />);
  const names = screen.getByRole('group', { name: /^Bouquet in a classic cylinder: / }).getAttribute('aria-label')!;
  for (const name of ['Peony (1)', 'Sunflower (1)', 'Hydrangea (1)']) expect(names).toContain(name);
  expect(names).not.toContain('Dahlia');
});
