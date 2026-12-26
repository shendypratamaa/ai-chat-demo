import { ExtrudeGeometry, type BufferGeometry, Shape, ShapeGeometry } from "three";

function roundedRect(width: number, height: number, radius: number): Shape {
  const [x, y] = [width / 2, height / 2];
  const shape = new Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0);
  shape.lineTo(x, y - radius);
  shape.absarc(x - radius, y - radius, radius, 0, Math.PI / 2);
  shape.lineTo(-x + radius, y);
  shape.absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI);
  shape.lineTo(-x, -y + radius);
  shape.absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5);
  return shape;
}

/** A plate with round corners and soft edges, centered on the origin. */
export function slab(width: number, height: number, radius: number, depth: number, edge: number): BufferGeometry {
  const inner = depth - edge * 2;
  return new ExtrudeGeometry(roundedRect(width - edge * 2, height - edge * 2, radius - edge), {
    depth: inner,
    bevelThickness: edge,
    bevelSize: edge,
    bevelSegments: 8,
    curveSegments: 32,
  }).translate(0, 0, -inner / 2);
}

/** A flat face with round corners. Its texture coordinates run from 0 to 1. */
export function face(width: number, height: number, radius: number): BufferGeometry {
  const geometry = new ShapeGeometry(roundedRect(width, height, radius), 32);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  }
  return geometry;
}
