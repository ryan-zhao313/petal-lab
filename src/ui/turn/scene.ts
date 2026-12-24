import {
  Color, DirectionalLight, DoubleSide, Group, HemisphereLight, LatheGeometry, Mesh, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, ShadowMaterial, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer, CatmullRomCurve3,
  type BufferGeometry, type Material,
} from 'three';
import { catalog } from '../../domain/catalog';
import { depthsOf } from '../../domain/depth';
import { findRibbon, findWrap } from '../../domain/finish';
import { placeHeads } from '../../domain/geometry';
import { HAND_TIED_HANDLE } from '../../domain/scoreBouquet';
import type { Bouquet, StemAsset, VasePreset } from '../../domain/types';
import { stalkColor } from '../drawing/Bloom';
import { isBranch, stalkGapCm } from '../drawing/branchShapes';
import { darken } from '../drawing/mixColor';
import { footRadiusCm, vaseHex, vaseProfile } from '../drawing/vaseShapes';
import { buildStemTop } from './blooms';
import { addTube, MeshBuilder } from './petals';

export type Subject = { bouquet: Bouquet } | { stem: StemAsset };

const PORTRAIT_STEM_CM = 14;

const petalMaterial = () => new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.82 });
const solid = (hex: string, options: object = {}) => new MeshStandardMaterial({ color: hex, side: DoubleSide, roughness: 0.6, ...options });

function addMesh(group: Group, geometry: BufferGeometry, material: Material, hasShadow = true) {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = hasShadow;
  mesh.receiveShadow = hasShadow;
  group.add(mesh);
  return mesh;
}

function buildBouquet({ vaseId, stems, wrapId, ribbonId }: Bouquet): Group {
  const group = new Group();
  const vase = catalog.vases.find(({ id }) => id === vaseId) ?? null;
  const baseHeight = (vase ?? HAND_TIED_HANDLE).heightCm;
  const heads = placeHeads(stems, catalog.stems, baseHeight);
  const depths = depthsOf(heads);
  const petals = petalMaterial();
  const stalks = new MeshBuilder();
  const tops = new Map<string, BufferGeometry>();
  const rimRadius = vase ? vase.rimDiameterCm / 2 - 0.6 : 1.1;
  const footRadius = vase ? footRadiusCm(vase) : 5;

  heads.forEach(({ stem, x, y }, i) => {
    const placed = stems[i]!;
    const head = new Vector3(x, y, depths[i]);
    const flat = new Vector2(head.x, head.z);
    const reach = Math.min(1, flat.length() / Math.max(8, y * 0.9));
    const out = flat.lengthSq() > 0.01 ? flat.normalize() : new Vector2(0, 0);
    const rim = new Vector3(out.x, 0, out.y).multiplyScalar(rimRadius * reach);
    // Hand-tied stems twist as they pass the string, which is what makes the spiral.
    const twist = vase || !placed.lean ? 0 : placed.lean === 'cw' ? 0.75 : -0.75;
    const back = new Vector2(-out.x, -out.y).rotateAround(new Vector2(0, 0), twist);
    const foot = new Vector3(back.x * footRadius * reach, -baseHeight + 0.5, back.y * footRadius * reach);
    const direction = head.clone().sub(rim).normalize();
    const stalkTop = head.clone().addScaledVector(direction, -Math.min(stalkGapCm(stem.id), head.distanceTo(rim)));
    const points = new CatmullRomCurve3([foot, rim, rim.clone().lerp(stalkTop, 0.55), stalkTop]).getPoints(10);
    addTube(stalks, points, Math.max(0.16, stem.stemDiameterMm / 20), new Color(stalkColor(stem)));

    const key = stem.id + stem.colorHex;
    if (!tops.has(key)) tops.set(key, buildStemTop(stem));
    const top = addMesh(group, tops.get(key)!, petals);
    top.position.copy(head);
    top.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), direction.add(new Vector3(out.x * 0.35 * reach, 0, out.y * 0.35 * reach)).normalize());
    top.rotateY(i * 1.7);
  });
  addMesh(group, stalks.build(), petalMaterial());

  if (vase) addVase(group, vase);
  else if (stems.length > 0) {
    const halfWidth = Math.max(9, ...heads.map(({ x, stem }) => Math.abs(x) + stem.headDiameterCm / 2));
    const wrap = findWrap(wrapId);
    if (wrap) addWrap(group, wrap.hex, halfWidth, Math.max(12, ...heads.map(({ y }) => y)));
    const ribbon = findRibbon(ribbonId);
    addBow(group, ribbon.hex, ribbon.id === 'twine');
  }
  return group;
}

function addVase(group: Group, vase: VasePreset) {
  const hex = vaseHex(vase);
  const profile = vaseProfile(vase).map(([radius, depth]) => new Vector2(radius, -depth));
  if (hex) {
    const inside = profile.toReversed().map(({ x, y }) => new Vector2(Math.max(0.1, x - 0.35), y + 0.05));
    addMesh(group, new LatheGeometry([new Vector2(0, -vase.heightCm), ...profile.toReversed(), ...inside.toReversed()], 56), solid(hex, { roughness: 0.4 }));
    if (vase.id === 'pitcher') {
      const r = vase.rimDiameterCm / 2;
      const h = vase.heightCm;
      const handle = new CatmullRomCurve3([new Vector3(r * 0.84, -h * 0.14, 0), new Vector3(r * 1.7, -h * 0.12, 0), new Vector3(r * 1.85, -h * 0.4, 0), new Vector3(r * 1.02, -h * 0.66, 0)]);
      addMesh(group, new TubeGeometry(handle, 28, 0.5, 10), solid(hex, { roughness: 0.4 }));
      addMesh(group, new TorusGeometry(r, 0.2, 8, 56), solid('#47578c')).rotateX(Math.PI / 2);
    }
    return;
  }
  const water = profile.filter(({ y }) => y < -vase.heightCm * 0.3).map(({ x, y }) => new Vector2(x - 0.3, y + 0.2));
  const waterMaterial = solid('#9fc6de', { transparent: true, opacity: 0.26, depthWrite: false, roughness: 0.1 });
  addMesh(group, new LatheGeometry([new Vector2(0, water[0]!.y), ...water, new Vector2(0, -vase.heightCm + 0.3)], 56), waterMaterial, false).renderOrder = 1;
  const glass = solid('#e4f0f6', { transparent: true, opacity: 0.24, depthWrite: false, roughness: 0.05 });
  addMesh(group, new LatheGeometry([...profile, new Vector2(0, -vase.heightCm)], 64), glass, false).renderOrder = 2;
  for (const { x, y } of [profile[0]!, profile.at(-1)!]) {
    const edge = addMesh(group, new TorusGeometry(x, 0.14, 8, 64), solid('#a9bccb', { transparent: true, opacity: 0.85 }), false);
    edge.rotateX(Math.PI / 2);
    edge.position.y = y;
  }
}

/** A cone of paper with a pleated top edge, open at the front. */
function addWrap(group: Group, hex: string, halfWidth: number, height: number) {
  const paper = new MeshBuilder();
  const base = new Color(darken(hex, 0.1));
  const edge = new Color(hex);
  const addSheet = (turn: number, sweep: number, top: number, spread: number) =>
    paper.addGrid(
      8,
      36,
      (along, across) => {
        const angle = turn + across * sweep;
        const fold = 1 + 0.045 * Math.sin(angle * 11) * along;
        const radius = (1.6 + (halfWidth * spread - 1.6) * along ** 0.85) * fold;
        const lift = height * top * along * (1 - 0.18 * Math.abs(across) ** 2 + 0.05 * Math.sin(across * 9));
        return new Vector3(Math.sin(angle) * radius, lift, Math.cos(angle) * radius);
      },
      (along) => base.clone().lerp(edge, along),
    );
  addSheet(Math.PI, 2.5, 0.6, 1);
  addSheet(-0.75, 1.25, 0.4, 0.98);
  addSheet(0.75, 1.25, 0.38, 1.02);
  paper.addGrid(
    3,
    36,
    (along, across) => {
      const radius = (1.6 + along * 3.4) * (1 + 0.07 * Math.sin(across * 24) * along);
      return new Vector3(Math.sin(across * Math.PI) * radius, -along * 12.5, Math.cos(across * Math.PI) * radius);
    },
    (along) => base.clone().lerp(edge, along * 0.7),
  );
  addMesh(group, paper.build(), petalMaterial());
}

function addBow(group: Group, hex: string, isTwine: boolean) {
  const front = 2;
  const ribbon = new MeshBuilder();
  const [width, light, dark] = [isTwine ? 0.22 : 1.5, new Color(hex), new Color(darken(hex, 0.18))];
  const addStrip = (points: Vector3[], fromWidth: number, toWidth: number) => {
    const curve = new CatmullRomCurve3(points);
    ribbon.addGrid(
      22,
      2,
      (along, across) => curve.getPoint(along).add(new Vector3(0, (across * (fromWidth + (toWidth - fromWidth) * along)) / 2, across * 0.12)),
      (along) => light.clone().lerp(dark, Math.abs(Math.sin(along * Math.PI)) * 0.5),
    );
  };
  for (const side of [-1, 1]) {
    addStrip([new Vector3(0, 0, front), new Vector3(side * 3, 1.8, front + 1.2), new Vector3(side * 6, 1.2, front + 0.3), new Vector3(side * 4.4, -0.7, front - 0.3), new Vector3(0, 0, front)], width, width);
    const tail = new CatmullRomCurve3([new Vector3(side * 0.2, 0, front), new Vector3(side * 1.4, -3, front + 1), new Vector3(side * 2.2, -5.4, front + 0.6), new Vector3(side * 3.4, -8, front + 1.2)]);
    ribbon.addGrid(14, 2, (along, across) => tail.getPoint(along).add(new Vector3((across * width) / 2, along === 1 ? Math.abs(across) * -0.6 : 0, 0)), (along) => dark.clone().lerp(light, along));
  }
  addMesh(group, ribbon.build(), petalMaterial());
  const band = addMesh(group, new TorusGeometry(1.75, isTwine ? 0.25 : 0.42, 10, 36), solid(hex));
  band.rotateX(Math.PI / 2);
  band.scale.z = isTwine ? 2 : 2.2;
  const knot = new TorusGeometry(0.42, isTwine ? 0.16 : 0.4, 8, 16);
  addMesh(group, knot, solid(hex)).position.set(0, 0, front + 0.35);
}

/** Leafy stems and branches carry their leaves a long way down, so they need a longer cut to look like themselves. */
const portraitLength = ({ id, role, headDiameterCm }: StemAsset) => {
  if (isBranch(id)) return 34;
  return role === 'greenery' ? 24 : Math.max(PORTRAIT_STEM_CM, headDiameterCm * 1.4);
};

function buildPortrait(stem: StemAsset): Group {
  const group = new Group();
  addMesh(group, buildStemTop(stem), petalMaterial());
  const stalk = new MeshBuilder();
  const top = -stalkGapCm(stem.id);
  const length = portraitLength(stem);
  addTube(stalk, [new Vector3(0, -length, 0), new Vector3(0.2, (top - length) / 2, 0), new Vector3(0, top, 0)], Math.max(0.16, stem.stemDiameterMm / 20), new Color(stalkColor(stem)));
  addMesh(group, stalk.build(), petalMaterial());
  return group;
}

export interface TurnScene {
  /** Both in degrees. Zero is the front, and a higher tilt looks further down. */
  show(turn: number, tilt: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

/** Throws when the browser has no WebGL. */
export function createTurnScene(canvas: HTMLCanvasElement, subject: Subject): TurnScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const isPortrait = 'stem' in subject;
  const model = isPortrait ? buildPortrait(subject.stem) : buildBouquet(subject.bouquet);
  scene.add(model);

  const reachOf = (heads: { x: number; y: number; stem: StemAsset }[]) => heads.map(({ x, y, stem }) => [Math.abs(x) + stem.headDiameterCm, y + stem.headDiameterCm] as const);
  let floor: number;
  let top: number;
  let halfWidth: number;
  if (isPortrait) {
    const { id, role, headDiameterCm: size, headCount } = subject.stem;
    const isLong = role === 'greenery' || isBranch(id);
    halfWidth = isBranch(id) ? 12 : headCount > 1 ? Math.max(size * 1.4, 5) : size * 0.62;
    top = size * 0.6;
    floor = isLong ? 2 - portraitLength(subject.stem) : -Math.max(size * 1.1, 9);
  } else {
    const base = (catalog.vases.find(({ id }) => id === subject.bouquet.vaseId) ?? HAND_TIED_HANDLE).heightCm;
    const extents = reachOf(placeHeads(subject.bouquet.stems, catalog.stems, base));
    halfWidth = Math.max(12, ...extents.map(([x]) => x));
    top = Math.max(10, ...extents.map(([, y]) => y));
    floor = -base;
  }
  const centre = (top + floor) / 2;
  const size = Math.max((top - floor) / 2, halfWidth) * 1.08;

  scene.add(new HemisphereLight('#ffffff', '#e2d8d6', 2.9));
  const sun = new DirectionalLight('#fff6ea', 1.9);
  sun.position.set(-size * 1.4, centre + size * 2.2, size * 2.2);
  sun.target.position.set(0, centre, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.12;
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -size * 1.6, right: size * 1.6, top: size * 1.6, bottom: -size * 1.6, near: 1, far: size * 7 });
  scene.add(sun, sun.target);

  if (!isPortrait) {
    const table = new Mesh(new PlaneGeometry(size * 8, size * 8), new ShadowMaterial({ opacity: 0.16 }));
    table.rotateX(-Math.PI / 2);
    table.position.y = floor;
    table.receiveShadow = true;
    scene.add(table);
  }

  const camera = new PerspectiveCamera(24, 1, 1, size * 20);
  const spin = new Quaternion();

  return {
    show(turn, tilt) {
      const distance = (size / Math.tan((camera.fov * Math.PI) / 360) / Math.min(1, camera.aspect)) * 1.06;
      const pitch = (tilt * Math.PI) / 180;
      camera.position.set(0, centre + Math.sin(pitch) * distance, Math.cos(pitch) * distance);
      camera.lookAt(0, centre, 0);
      model.quaternion.copy(spin.setFromAxisAngle(new Vector3(0, 1, 0), (turn * Math.PI) / 180));
      renderer.render(scene, camera);
    },
    resize(width, height) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    dispose() {
      scene.traverse((item) => {
        if (!(item instanceof Mesh)) return;
        (item.geometry as BufferGeometry).dispose();
        (item.material as Material).dispose();
      });
      sun.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
