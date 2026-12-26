import {
  CapsuleGeometry,
  CircleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  RingGeometry,
  SphereGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { drawTexture, glass, metal, onTop, paintWallpaper, type ProductModel } from "./model";
import { face, slab } from "./shapes";

/** Centimeters, from Apple's specifications. */
const [WIDTH, HEIGHT, DEPTH] = [7.19, 15, 0.875];
const FRONT = DEPTH / 2;

function lens(rim: MeshPhysicalMaterial): Group {
  const group = new Group();
  const ring = new Mesh(new CylinderGeometry(0.9, 0.94, 0.24, 64), rim);
  const cover = new Mesh(new CylinderGeometry(0.8, 0.8, 0.04, 64), glass("#050608"));
  cover.position.y = 0.12;
  group.add(ring, cover);

  for (const [radius, color] of [
    [0.62, "#15171c"],
    [0.47, "#0c0d11"],
    [0.34, "#1c1f2a"],
  ] as const) {
    const barrel = new Mesh(new RingGeometry(radius - 0.05, radius, 64), onTop(metal(0.35)));
    barrel.material.color.set(color);
    barrel.rotation.x = -Math.PI / 2;
    barrel.position.y = 0.142;
    group.add(barrel);
  }
  const pupil = new Mesh(
    new SphereGeometry(0.27, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    new MeshPhysicalMaterial({
      color: "#0b1030",
      roughness: 0.04,
      clearcoat: 1,
      iridescence: 1,
      iridescenceIOR: 1.8,
      iridescenceThicknessRange: [180, 420],
    }),
  );
  pupil.scale.y = 0.35;
  pupil.position.y = 0.13;
  group.add(pupil);
  // Cylinders stand upright. This turns the lens towards the back of the phone.
  group.rotation.x = -Math.PI / 2;
  return group;
}

export function createIphone(): ProductModel {
  const phone = new Group();
  const body = metal(0.36);
  const plateau = metal(0.38);
  const rim = metal(0.18);
  const back = onTop(new MeshPhysicalMaterial({ metalness: 0.55, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.4 }));

  phone.add(new Mesh(slab(WIDTH, HEIGHT, 1.32, DEPTH, 0.2), body));

  const bezel = new Mesh(face(WIDTH - 0.3, HEIGHT - 0.3, 1.17), onTop(glass("#030304")));
  bezel.position.z = FRONT + 0.004;
  const wallpaper = drawTexture(804, 1748, (context, width, height) => {
    paintWallpaper(context, width, height);
    context.fillStyle = "#fff";
    context.textAlign = "center";
    context.font = "500 52px system-ui, sans-serif";
    context.fillText("Friday, December 26", width / 2, 250);
    context.font = "600 210px system-ui, sans-serif";
    context.fillText("9:41", width / 2, 450);
  });
  const screen = onTop(new MeshBasicMaterial({ map: wallpaper, toneMapped: false }));
  const display = new Mesh(face(WIDTH - 0.56, HEIGHT - 0.56, 1.04), screen);
  display.position.z = FRONT + 0.012;
  const island = new Mesh(new CapsuleGeometry(0.27, 1.05, 8, 32), new MeshBasicMaterial({ color: "#000" }));
  island.rotation.z = Math.PI / 2;
  island.scale.z = 0.02;
  island.position.set(0, HEIGHT / 2 - 0.95, FRONT + 0.016);
  phone.add(bezel, display, island);

  const panel = new Mesh(face(6.35, 9.5, 0.95), back);
  panel.rotation.y = Math.PI;
  panel.position.set(0, -2.15, -FRONT - 0.004);
  const bump = new Mesh(slab(6.85, 4.15, 1.2, 0.42, 0.17), plateau);
  bump.position.set(0, 5.15, -FRONT - 0.08);
  phone.add(panel, bump);

  const surface = -FRONT - 0.29;
  for (const [x, y] of [
    [2.2, 6.18],
    [2.2, 4.12],
    [0.38, 5.15],
  ]) {
    const eye = lens(rim);
    eye.position.set(x, y, surface - 0.1);
    phone.add(eye);
  }
  const flash = new Mesh(
    new CircleGeometry(0.36, 40),
    onTop(new MeshPhysicalMaterial({ color: "#fff3d6", roughness: 0.25, clearcoat: 1 })),
  );
  flash.position.set(-2.3, 6.15, surface - 0.006);
  const sensor = new Mesh(new CircleGeometry(0.36, 40), onTop(glass("#08080a")));
  sensor.position.set(-2.3, 4.15, surface - 0.006);
  const microphone = new Mesh(new CircleGeometry(0.07, 20), onTop(new MeshBasicMaterial({ color: "#050505" })));
  microphone.position.set(-2.3, 5.15, surface - 0.006);
  for (const part of [flash, sensor, microphone]) part.rotation.y = Math.PI;
  phone.add(flash, sensor, microphone);

  for (const [side, y, length] of [
    [1, 2.6, 1.9],
    [-1, 4.3, 0.75],
    [-1, 2.9, 1.15],
    [-1, 1.4, 1.15],
  ]) {
    const button = new Mesh(new RoundedBoxGeometry(0.14, length, 0.3, 4, 0.06), rim);
    button.position.set(side * (WIDTH / 2 + 0.02), y, 0);
    phone.add(button);
  }

  // The second phone waits behind the first one and shows the other side.
  const partner = phone.clone();
  partner.rotation.y = Math.PI;
  const object = new Group();
  object.add(phone, partner);

  const base = { pitch: 0.04, lookX: 0, lookY: 0, open: 0, screen: 1 };
  return {
    object,
    tinted: [body, plateau, rim, back],
    setScreen: (power) => screen.color.setScalar(power),
    setOpen: (apart) => {
      phone.position.set(apart * 3.5, 0, apart * -0.5);
      partner.position.set(apart * -4.1, 0, apart * 1.1 + 0.6);
      partner.visible = apart > 0.01;
    },
    floor: 8.6,
    shadow: { width: 20, depth: 6 },
    minAspect: 1.1,
    intro: [
      { ...base, at: 0, turn: Math.PI + 1.15, distance: 13, lookX: -0.4, lookY: 5, pitch: 0.2, screen: 0 },
      { ...base, at: 1.9, turn: Math.PI + 0.3, distance: 15, lookX: -0.9, lookY: 4.6, screen: 0 },
      { ...base, at: 3.3, turn: -0.35 + Math.PI * 2, distance: 34, screen: 1 },
      { ...base, at: 4.2, turn: 0.35 + Math.PI * 2, distance: 35 },
      { ...base, at: 5.6, turn: Math.PI * 3 - 0.5, distance: 34, open: 0.75 },
      { ...base, at: 6.8, turn: Math.PI * 3 - 0.3, distance: 34, open: 1 },
    ],
  };
}
