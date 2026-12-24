interface Spring {
  at: number;
  speed: number;
}

const FLOWER_COUNT = 7;
const RING_RADIUS = 14.4;
const SLICE_DEGREES = 15;
/** How long a spin takes to lose about two thirds of its speed. */
const GLIDE_S = 0.95;
/** Degrees each second. */
const FASTEST = 1000;
const STOPPED = 5;
/** Below this the wheel is caught softly. A long slow crawl would leave the flowers nothing to swing from. */
const CATCH_BELOW = 110;
const CATCH_S = 0.13;
const NUDGE_S = 0.07;
/** Springs go wrong with long steps, so a slow frame is split into short ones. */
const STEP_S = 1 / 240;

const spring = (at = 0): Spring => ({ at, speed: 0 });

/** Moves a spring one step. Low damping swings past the target before it settles. */
function pull(each: Spring, target: number, stiffness: number, damping: number, step: number) {
  each.speed += ((target - each.at) * stiffness - each.speed * damping) * step;
  each.at += each.speed * step;
}

const isStill = ({ at, speed }: Spring, target: number, near: number) => Math.abs(speed) < near * 10 && Math.abs(at - target) < near;

export interface FlowerPose {
  x: number;
  y: number;
  turn: number;
  size: number;
}

/**
 * The movement of the color wheel, with no drawing in it. The disc follows the hand exactly. The flowers hang on springs,
 * so they trail behind, swing past and settle. Lengths are in the wheel's own units, with 0,0 in the middle.
 */
export class WheelMotion {
  angle: number;
  private speed = 0;
  private isHeld = false;
  /** Degrees still to go after a key press. */
  private owed = 0;
  /** Where the pointer rests over the flowers. They move out of its way. */
  private pointer: { x: number; y: number } | null = null;
  readonly leaves: Spring;
  /** The marker at the top flicks as slices pass under it. */
  readonly marker = spring();
  private readonly flowers: { turn: Spring; out: Spring; size: Spring; x: Spring; y: Spring }[];

  constructor(angle: number) {
    this.angle = angle;
    this.leaves = spring(angle);
    this.flowers = Array.from({ length: FLOWER_COUNT }, () => ({ turn: spring(angle), out: spring(), size: spring(1), x: spring(), y: spring() }));
  }

  /** A new flower starts small and springs open. */
  pop(place: number) {
    this.flowers[place]!.size = { at: 0.3, speed: 0 };
  }

  pointAt(pointer: { x: number; y: number } | null) {
    this.pointer = pointer;
  }

  hold() {
    this.isHeld = true;
    this.speed = 0;
    this.owed = 0;
  }

  nudge(degrees: number) {
    this.speed = 0;
    this.owed += degrees;
  }

  flick(speed: number) {
    this.isHeld = false;
    this.owed = 0;
    this.speed = Math.max(-FASTEST, Math.min(FASTEST, speed));
  }

  /** Turns the disc by hand. */
  turnBy(degrees: number) {
    this.passSlices(this.angle, this.angle + degrees);
    this.angle += degrees;
  }

  /** Returns false once everything has come to rest. */
  advance(seconds: number): boolean {
    for (let left = Math.min(seconds, 0.05); left > 1e-6; left -= STEP_S) this.step(Math.min(left, STEP_S));
    return this.isHeld || this.speed !== 0 || this.owed !== 0 || !this.isSettled();
  }

  pose(place: number): FlowerPose {
    const { turn, out, size, x, y } = this.flowers[place]!;
    if (place === 0) return { x: x.at, y: y.at, turn: turn.at, size: size.at };
    const around = ((turn.at + (place - 1) * 60 + 17) * Math.PI) / 180;
    const radius = RING_RADIUS + out.at;
    // Half of the trailing shows as a twist of the flower itself.
    return { x: Math.sin(around) * radius + x.at, y: -Math.cos(around) * radius + y.at, turn: turn.at + (turn.at - this.angle) * 0.5, size: size.at };
  }

  private step(step: number) {
    if (this.owed !== 0) {
      const part = Math.abs(this.owed) < 0.05 ? this.owed : this.owed * (1 - Math.exp(-step / NUDGE_S));
      this.owed -= part;
      this.turnBy(part);
    }
    if (!this.isHeld && this.speed !== 0) {
      const before = this.angle;
      this.angle += this.speed * step;
      this.speed *= Math.exp(-step / (Math.abs(this.speed) < CATCH_BELOW ? CATCH_S : GLIDE_S));
      if (Math.abs(this.speed) < STOPPED) this.speed = 0;
      this.passSlices(before, this.angle);
    }
    pull(this.leaves, this.angle, 60, 6.5, step);
    pull(this.marker, 0, 520, 20, step);
    this.flowers.forEach(({ turn, out, size, x, y }, place) => {
      // Slightly different springs, so the flowers jostle and do not move as one plate.
      pull(turn, this.angle, place === 0 ? 70 : 105 + (place % 3) * 22, place === 0 ? 7 : 8.5, step);
      pull(out, place === 0 ? 0 : Math.min(3, Math.abs(turn.speed) / 220), 130, 11, step);
      pull(size, 1, 380, 15, step);
      const away = this.awayFromPointer(place);
      pull(x, away.x, 170, 10, step);
      pull(y, away.y, 170, 10, step);
    });
  }

  private awayFromPointer(place: number) {
    if (!this.pointer || this.isHeld) return { x: 0, y: 0 };
    const { x, y } = this.flowers[place]!;
    const pose = this.pose(place);
    const dx = pose.x - x.at - this.pointer.x;
    const dy = pose.y - y.at - this.pointer.y;
    const distance = Math.hypot(dx, dy) || 1;
    const push = Math.max(0, 1 - distance / 15) * 4.5;
    return { x: (dx / distance) * push, y: (dy / distance) * push };
  }

  private passSlices(from: number, to: number) {
    const passed = Math.floor(to / SLICE_DEGREES) - Math.floor(from / SLICE_DEGREES);
    if (passed !== 0) this.marker.speed = Math.sign(passed) * 260;
  }

  private isSettled() {
    return (
      isStill(this.leaves, this.angle, 0.05) &&
      isStill(this.marker, 0, 0.05) &&
      this.flowers.every(({ turn, out, size, x, y }, place) => {
        const away = this.awayFromPointer(place);
        return isStill(turn, this.angle, 0.05) && isStill(out, 0, 0.02) && isStill(size, 1, 0.002) && isStill(x, away.x, 0.01) && isStill(y, away.y, 0.01);
      })
    );
  }
}
