import { expect, test } from 'vitest';
import { builderReducer, startBuilder, type BuilderAction } from './builderReducer';

const run = (...actions: BuilderAction[]) => actions.reduce(builderReducer, startBuilder({ vaseId: 'classic-cylinder', stems: [] }));
const add = (stemId: string): BuilderAction => ({ type: 'add', stemId });

test('adding a stem selects it', () => {
  const state = run(add('rose'), add('tulip'));
  expect(state.bouquet.stems.map(({ stemId }) => stemId)).toEqual(['rose', 'tulip']);
  expect(state.selected).toBe(1);
});

test('a full vase takes no more stems', () => {
  const state = run({ type: 'setVase', vaseId: 'bud-vase' }, add('rose'), add('rose'), add('rose'), add('rose'));
  expect(state.bouquet.stems).toHaveLength(3);
});

test('a vase that is too small for the bouquet is refused', () => {
  const state = run(add('rose'), add('rose'), add('rose'), add('rose'), { type: 'setVase', vaseId: 'bud-vase' });
  expect(state.bouquet.vaseId).toBe('classic-cylinder');
});

test('nudges tilt and trim the selected stem', () => {
  const state = run(add('rose'), { type: 'nudge', tiltDeg: 5 }, { type: 'nudge', lengthCm: -10 });
  expect(state.bouquet.stems[0]).toMatchObject({ tiltDeg: 5, cutLengthCm: 45 });
});

test('one drag is undone in one step, however many moves it had', () => {
  const state = run(
    add('rose'),
    { type: 'aim', index: 0, target: { x: 3, y: 20 }, isNewDrag: true },
    { type: 'aim', index: 0, target: { x: 9, y: 18 }, isNewDrag: false },
    { type: 'undo' },
  );
  expect(state.bouquet.stems[0]).toMatchObject({ tiltDeg: 0, cutLengthCm: 55 });
  expect(builderReducer(state, { type: 'undo' }).bouquet.stems).toHaveLength(0);
});

test('redo brings back an undone change until something new happens', () => {
  const undone = run(add('rose'), add('tulip'), { type: 'undo' });
  expect(builderReducer(undone, { type: 'redo' }).bouquet.stems).toHaveLength(2);
  expect(builderReducer(builderReducer(undone, add('lily')), { type: 'redo' }).bouquet.stems[1]?.stemId).toBe('lily');
});

test('a new stem of the same flower copies the last color', () => {
  const state = run(add('rose'), { type: 'recolor', colorId: 'white' }, add('tulip'), add('rose'));
  expect(state.bouquet.stems.map(({ colorId }) => colorId)).toEqual(['white', undefined, 'white']);
  expect(builderReducer(state, { type: 'recolor', colorId: undefined }).bouquet.stems[2]).not.toHaveProperty('colorId');
});

test('removing a stem selects its neighbor', () => {
  const state = run(add('rose'), add('tulip'), { type: 'remove' });
  expect(state.selected).toBe(0);
  expect(builderReducer(state, { type: 'remove' }).selected).toBeNull();
});

test('a flower steps between rows, and stops at the front', () => {
  const state = run(add('tulip'), { type: 'moveRow', step: -1 });
  expect(state.bouquet.stems[0]?.row).toBe('back');
  const forward: BuilderAction = { type: 'moveRow', step: 1 };
  expect([forward, forward, forward].reduce(builderReducer, state).bouquet.stems[0]?.row).toBe('front');
});

test('a step that changes nothing is not one to undo', () => {
  const wrapped = run(add('rose'), { type: 'finish', wrapId: 'brown-bag' }, { type: 'finish', wrapId: 'brown-bag' });
  expect(wrapped.past).toHaveLength(2);

  const shortest = run(add('rose'), { type: 'nudge', lengthCm: -100 }, { type: 'nudge', lengthCm: -2 });
  expect(shortest.past).toHaveLength(2);
});

test('a drag that begins with no change can still be undone', () => {
  const start = run(add('rose'));
  const aimed = [
    { x: 9, y: 18 },
    { x: 9, y: 18 },
    { x: 0, y: 25 },
  ].reduce((state, target, i) => builderReducer(state, { type: 'aim', index: 0, target, isNewDrag: i < 2 }), start);
  expect(builderReducer(aimed, { type: 'undo' }).bouquet.stems[0]).toMatchObject(
    builderReducer(start, { type: 'aim', index: 0, target: { x: 9, y: 18 }, isNewDrag: true }).bouquet.stems[0]!,
  );
});
