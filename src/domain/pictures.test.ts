import { expect, test } from 'vitest';
import { levels, lessons } from './lessons';
import { challengePicture, lessonPicture } from './pictures';
import { challenges, stockFrom } from './store';

test('a lesson is pictured with its own stems', () => {
  for (const { id, stemIds } of lessons) {
    for (const { stemId } of lessonPicture(id).stems) expect(stemIds, id).toContain(stemId);
  }
  for (const id of levels.flatMap(({ ids }) => ids)) expect(lessonPicture(id).stems.length, id).toBeGreaterThan(0);
});

test('a challenge is pictured with a bouquet the player could make', () => {
  for (const { id, bunchIds, maxBunches } of challenges) {
    const used = [...new Set(challengePicture(id).stems.map(({ stemId }) => stemId))];
    const basket = bunchIds.filter((bunchId) => Object.keys(stockFrom([bunchId])).every((stemId) => used.includes(stemId)));
    expect(basket.length, id).toBeLessThanOrEqual(maxBunches);
    for (const stemId of used) {
      const count = challengePicture(id).stems.filter((stem) => stem.stemId === stemId).length;
      expect(stockFrom(basket)[stemId] ?? 0, `${id}: ${stemId}`).toBeGreaterThanOrEqual(count);
    }
  }
});
