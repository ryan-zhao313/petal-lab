import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { App } from './App';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});

const addStem = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const total = () => Number(document.querySelector('.score-total strong')!.textContent);

test('adding a flower puts it in the vase and changes the score', () => {
  render(<App />);
  expect(total()).toBe(0);

  addStem('Rose');

  expect(screen.getByRole('button', { name: 'Rose, upright, 55 cm long' })).toBeTruthy();
  expect(total()).toBeGreaterThan(0);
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
  fireEvent.change(screen.getByLabelText('Show'), { target: { value: 'north' } });
  expect(screen.queryByRole('button', { name: 'Sunflower' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Anemone' })).toBeTruthy();
});
