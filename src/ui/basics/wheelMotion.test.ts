import { expect, test } from 'vitest';
import { WheelMotion } from './wheelMotion';

test('flowers trail a flick, swing past the wheel and come to rest on it', () => {
  const motion = new WheelMotion(0);
  motion.flick(800);
  motion.advance(0.05);
  expect(motion.pose(0).turn).toBeLessThan(motion.angle * 0.5);

  let hasSwungPast = false;
  let frames = 0;
  while (motion.advance(1 / 60) && frames < 1200) {
    frames++;
    hasSwungPast ||= motion.pose(0).turn > motion.angle + 2;
  }
  expect(hasSwungPast).toBe(true);
  expect(frames).toBeLessThan(600);
  expect(motion.pose(0).turn).toBeCloseTo(motion.angle, 0);
});

test('a flower makes room for the pointer and comes back', () => {
  const motion = new WheelMotion(0);
  const home = motion.pose(1);
  motion.pointAt({ x: home.x - 2, y: home.y });
  for (let i = 0; i < 120; i++) motion.advance(1 / 60);
  expect(motion.pose(1).x).toBeGreaterThan(home.x + 2);
  motion.pointAt(null);
  for (let i = 0; i < 200; i++) motion.advance(1 / 60);
  expect(motion.pose(1).x).toBeCloseTo(home.x, 1);
});
