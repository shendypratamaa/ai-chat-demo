import { type BufferGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { drawTexture, glass, metal, onTop, paintWallpaper, type ProductModel } from "./model";
import { face, slab } from "./shapes";

/** Centimeters, from Apple's specifications. The closed height is 1.13. */
const [WIDTH, DEPTH] = [30.41, 21.5];
const BASE = 0.75;
const LID = 0.38;
const TOP = BASE / 2;

/** Key widths per row, in units. Each row adds up to 14.5. */
const KEY_ROWS = [
  [1.5, ...Array<number>(13).fill(1)],
  [...Array<number>(13).fill(1), 1.5],
  [1.5, ...Array<number>(13).fill(1)],
  [1.75, ...Array<number>(11).fill(1), 1.75],
  [2.25, ...Array<number>(10).fill(1), 2.25],
  [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 1],
];
const UNIT = 1.84;

function keys(): BufferGeometry {
  const parts = KEY_ROWS.flatMap((row, line) => {
    let x = (-14.5 / 2) * UNIT;
    return row.map((units) => {
      const width = units * UNIT;
      const key = new RoundedBoxGeometry(width - 0.24, 0.12, UNIT - 0.3, 3, 0.05);
      key.translate(x + width / 2, 0, (line - 2.5) * (UNIT - 0.06));
      x += width;
      return key;
    });
  });
  return mergeGeometries(parts);
}

export function createMacbook(): ProductModel {
  const object = new Group();
  const body = metal(0.42);
  const pad = onTop(metal(0.3));

  /** Lays a flat face on top of the base. */
  const lay = (mesh: Mesh, height: number, z: number) => {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, TOP + height, z);
    object.add(mesh);
  };
  lay(new Mesh(slab(WIDTH, DEPTH, 1.2, BASE, 0.26), body), -TOP, 0);
  lay(new Mesh(face(27.2, 11.1, 0.5), onTop(new MeshStandardMaterial({ color: "#0b0b0d", roughness: 0.9 }))), 0.004, -3.7);
  lay(new Mesh(face(12.6, 7.4, 0.55), pad), 0.004, 6.2);

  const keyboard = new Mesh(keys(), new MeshPhysicalMaterial({ color: "#17181b", roughness: 0.55, clearcoat: 0.15 }));
  keyboard.position.set(0, TOP + 0.03, -3.7);
  object.add(keyboard);

  const lid = new Group();
  lid.position.set(0, TOP + 0.02, -DEPTH / 2 + 0.2);
  const height = DEPTH - 0.3;
  const shell = new Mesh(slab(WIDTH, height, 1.2, LID, 0.15), body);
  shell.position.set(0, height / 2, -LID / 2);
  const bezel = new Mesh(face(WIDTH - 0.4, height - 0.4, 1), onTop(glass("#040405")));
  bezel.position.set(0, height / 2, 0.004);
  const screen = onTop(new MeshBasicMaterial({ map: drawTexture(1600, 1040, paintWallpaper), toneMapped: false }));
  const display = new Mesh(face(28.9, 18.8, 0.55), screen);
  display.position.set(0, height / 2 + 0.35, 0.012);
  const notch = new Mesh(face(3.4, 0.7, 0.2), onTop(new MeshBasicMaterial({ color: "#040405" })));
  notch.position.set(0, height - 0.65, 0.018);
  lid.add(shell, bezel, display, notch);
  object.add(lid);
  object.scale.setScalar(0.5);

  const base = { lookX: 0, screen: 1, open: 1 };
  return {
    object,
    tinted: [body, pad],
    setScreen: (power) => screen.color.setScalar(power),
    setOpen: (open) => {
      lid.rotation.x = Math.PI / 2 - open * (Math.PI / 2 + 0.36);
    },
    floor: 0.2,
    shadow: { width: 21, depth: 16 },
    minAspect: 1.2,
    intro: [
      { ...base, at: 0, turn: -1.1, pitch: 0.1, distance: 19, lookY: 0.4, screen: 0, open: 0 },
      { ...base, at: 1.3, turn: -0.75, pitch: 0.16, distance: 21, lookY: 0.8, screen: 0, open: 0.04 },
      { ...base, at: 3.1, turn: 0.1, pitch: 0.2, distance: 28, lookY: 3.6, screen: 0.8, open: 0.96 },
      { ...base, at: 4.2, turn: 0.4, pitch: 0.26, distance: 30.5, lookY: 4 },
      { ...base, at: 6, turn: -0.42, pitch: 0.32, distance: 31.5, lookY: 3.9 },
    ],
  };
}
