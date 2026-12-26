import { CanvasTexture, type Material, MeshPhysicalMaterial, type Object3D, SRGBColorSpace } from "three";
import type { Keyframe } from "./timeline";

export type ProductModel = {
  object: Object3D;
  /** Materials that take the chosen color. */
  tinted: readonly { color: MeshPhysicalMaterial["color"] }[];
  setScreen: (power: number) => void;
  setOpen: (open: number) => void;
  intro: readonly Keyframe[];
  /** Distance from the center to the floor. */
  floor: number;
  shadow: { width: number; depth: number };
  /** Narrower stages move the camera back, so the product still fits. */
  minAspect: number;
};

export const metal = (roughness: number) => new MeshPhysicalMaterial({ metalness: 1, roughness });
/** Black glass with a weak reflection, so bright studio panels do not turn it gray. */
export const glass = (color: string) =>
  new MeshPhysicalMaterial({ color, metalness: 0, roughness: 0.08, specularIntensity: 0.22 });

/** Prevents flicker between a face and the surface right below it. */
export function onTop<T extends Material>(material: T): T {
  material.polygonOffset = true;
  material.polygonOffsetFactor = -1;
  return material;
}

type Paint = (context: CanvasRenderingContext2D, width: number, height: number) => void;

export function drawTexture(width: number, height: number, paint: Paint): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) paint(context, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** An own abstract wallpaper: soft bands of light on a dark ground. */
export const paintWallpaper: Paint = (context, width, height) => {
  context.fillStyle = "#0a0716";
  context.fillRect(0, 0, width, height);
  const size = Math.max(width, height);
  const glows = [
    [0.15, 0.95, 0.75, "#ff6a3d"],
    [0.95, 0.75, 0.7, "#c2307f"],
    [0.6, 0.35, 0.6, "#4a34c9"],
    [0.1, 0.35, 0.45, "#143a8c"],
  ] as const;
  context.globalCompositeOperation = "screen";
  for (const [x, y, radius, color] of glows) {
    const glow = context.createRadialGradient(x * width, y * height, 0, x * width, y * height, radius * size);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "transparent");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);
  }
  context.lineWidth = size * 0.05;
  for (let band = 0; band < 6; band++) {
    context.strokeStyle = `rgba(255, 255, 255, ${0.035 + band * 0.008})`;
    context.beginPath();
    context.arc(width * 0.05, height * 1.05, size * (0.35 + band * 0.12), 0, Math.PI * 2);
    context.stroke();
  }
  context.globalCompositeOperation = "source-over";
};
