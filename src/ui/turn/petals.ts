import { BufferGeometry, Color, Float32BufferAttribute, Matrix4, Quaternion, Vector3 } from 'three';

/** Collects many small shapes into one mesh, because hundreds of separate petals would be slow to draw. */
export class MeshBuilder {
  private positions: number[] = [];
  private colors: number[] = [];
  private indices: number[] = [];

  /** Adds a grid of points, `rows + 1` by `columns + 1`. */
  addGrid(rows: number, columns: number, pointAt: (along: number, across: number) => Vector3, colorAt: (along: number, across: number) => Color) {
    const first = this.positions.length / 3;
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        const along = row / rows;
        const across = (column / columns) * 2 - 1;
        this.positions.push(...pointAt(along, across).toArray());
        this.colors.push(...colorAt(along, across).toArray());
      }
    }
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const a = first + row * (columns + 1) + column;
        const b = a + columns + 1;
        this.indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }

  /** Adds another shape, moved into place. */
  addShape(shape: BufferGeometry, matrix: Matrix4) {
    const first = this.positions.length / 3;
    const position = shape.getAttribute('position');
    const color = shape.getAttribute('color');
    const point = new Vector3();
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(matrix);
      this.positions.push(point.x, point.y, point.z);
      this.colors.push(color.getX(i), color.getY(i), color.getZ(i));
    }
    const index = shape.getIndex()!;
    for (let i = 0; i < index.count; i++) this.indices.push(first + index.getX(i));
  }

  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    return geometry;
  }
}

const UP = new Vector3(0, 1, 0);

/** Turns the y axis to face `direction` and moves to `at`. */
export const placeAt = (at: Vector3, direction: Vector3, scale = 1) =>
  new Matrix4().compose(at, new Quaternion().setFromUnitVectors(UP, direction.clone().normalize()), new Vector3(scale, scale, scale));

type Outline = 'round' | 'pointed' | 'strap' | 'notched';

export interface Petal {
  length: number;
  width: number;
  /** Degrees from the flower's axis at the base: 0 points straight up and 90 lies flat. */
  open: number;
  /** Degrees added by the tip. Positive folds the petal back and negative curls it in. */
  bend?: number;
  /** How much the sides lift, like a spoon. */
  cup?: number;
  ruffle?: number;
  outline?: Outline;
  /** Distance from the axis to the petal's base. */
  inset?: number;
  height?: number;
  base: Color;
  tip: Color;
}

function halfWidthAt(along: number, outline: Outline): number {
  switch (outline) {
    case 'pointed':
      return Math.sin(Math.PI * Math.min(1, along * 0.93 + 0.06)) ** 0.85;
    case 'strap':
      return Math.min(1, 0.45 + along * 1.3) * Math.sqrt(Math.max(0, 1 - Math.max(0, (along - 0.8) / 0.2) ** 2 * 0.96));
    case 'notched':
      return Math.min(1, 0.18 + along * 1.05);
    default:
      return Math.sqrt(Math.max(0.02, Math.sin(Math.PI * Math.min(1, 0.1 + along * 0.86))));
  }
}

/** Adds one petal, turned `angle` radians around the axis. */
export function addPetal(mesh: MeshBuilder, petal: Petal, angle: number, detail = 5) {
  const { length, width, open, bend = 0, cup = 0, ruffle = 0, outline = 'round', inset = 0, height = 0, base, tip } = petal;
  const toRadians = Math.PI / 180;
  const spine: { r: number; y: number; slope: number }[] = [{ r: inset, y: height, slope: open * toRadians }];
  const rows = detail + 1;
  for (let i = 1; i <= rows; i++) {
    const before = spine[i - 1]!;
    const slope = (open + (bend * i) / rows) * toRadians;
    spine.push({ r: before.r + (Math.sin(slope) * length) / rows, y: before.y + (Math.cos(slope) * length) / rows, slope });
  }
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  mesh.addGrid(
    rows,
    Math.max(2, detail - 1),
    (along, across) => {
      const { r, y, slope } = spine[Math.round(along * rows)]!;
      const side = across * halfWidthAt(along, outline) * (width / 2);
      const notch = outline === 'notched' && along === 1 ? Math.abs(Math.sin(across * 4.7)) * -0.06 * length : 0;
      const lift = cup * across * across * width * Math.sin(Math.PI * Math.min(1, along + 0.15)) + ruffle * Math.sin(across * 8 + angle * 5) * along * along * width;
      const out = r - Math.cos(slope) * lift + notch;
      const up = y + Math.sin(slope) * lift;
      return new Vector3(out * sin + side * cos, up, out * cos - side * sin);
    },
    (along, across) => base.clone().lerp(tip, Math.min(1, along * 1.1)).multiplyScalar(1 - 0.05 * Math.abs(across)),
  );
}

export function addRing(mesh: MeshBuilder, count: number, petal: Petal, phase = 0, detail = 5) {
  for (let i = 0; i < count; i++) {
    // Tiny differences between petals stop the flower looking stamped out.
    const wobble = Math.sin(i * 12.9 + phase * 7) * 0.5;
    addPetal(mesh, { ...petal, open: petal.open + wobble * 6, length: petal.length * (1 + wobble * 0.06) }, phase + (i / count) * Math.PI * 2, detail);
  }
}

/** A ball, or an egg when `stretch` is not 1. */
export function addBall(mesh: MeshBuilder, at: Vector3, radius: number, color: Color, stretch = 1, axis = UP, detail = 6) {
  const matrix = placeAt(at, axis);
  mesh.addGrid(
    detail,
    detail + 2,
    (along, across) => {
      const theta = along * Math.PI;
      const phi = across * Math.PI;
      return new Vector3(radius * Math.sin(theta) * Math.sin(phi), radius * stretch * Math.cos(theta), radius * Math.sin(theta) * Math.cos(phi)).applyMatrix4(matrix);
    },
    () => color,
  );
}

const GOLDEN_ANGLE = 2.39996;

/** Calls `draw` for points spread evenly over the top of a dome, from the middle outwards. */
export function onDome(count: number, radius: number, coverage: number, flatness: number, draw: (at: Vector3, outward: Vector3, share: number) => void) {
  for (let i = 0; i < count; i++) {
    const share = (i + 0.5) / count;
    const theta = Math.acos(1 - share * (1 - Math.cos(coverage)));
    const phi = i * GOLDEN_ANGLE;
    const outward = new Vector3(Math.sin(theta) * Math.sin(phi), Math.cos(theta), Math.sin(theta) * Math.cos(phi));
    draw(new Vector3(outward.x * radius, outward.y * radius * flatness, outward.z * radius), outward, share);
  }
}

/** A tapering tube through the points. */
export function addTube(mesh: MeshBuilder, points: readonly Vector3[], radius: number, color: Color, taper = 1) {
  const last = points.length - 1;
  mesh.addGrid(
    last,
    6,
    (along, across) => {
      const i = Math.round(along * last);
      const direction = points[Math.min(last, i + 1)]!.clone().sub(points[Math.max(0, i - 1)]!);
      const side = new Vector3(Math.sin(across * Math.PI), 0, Math.cos(across * Math.PI)).multiplyScalar(radius * (1 - along * (1 - taper)));
      return points[i]!.clone().add(side.applyQuaternion(new Quaternion().setFromUnitVectors(UP, direction.normalize())));
    },
    () => color,
  );
}
