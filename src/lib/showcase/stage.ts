import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
} from "three";
import { createIphone } from "./iphone";
import { createMacbook } from "./macbook";
import { drawTexture } from "./model";
import type { ShowcaseId } from "./products";
import { poseAt } from "./timeline";

const MODELS = { "iphone-18-pro": createIphone, "macbook-air": createMacbook };
const COLOR_SPIN_SECONDS = 1.4;
/** After the intro the product sways, then rests, so an old message costs no battery. */
const SWAY_SECONDS = 16;

export type Stage = {
  setColor: (hex: string) => void;
  replay: () => void;
  turnBy: (radians: number) => void;
  dispose: () => void;
};

/** A dark studio with a few bright panels. Metal looks real when it has something to reflect. */
function studio(): Scene {
  const scene = new Scene();
  const room = new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: "#1b1c20", side: BackSide }));
  scene.add(room);
  const panels = [
    { size: [14, 5], at: [0, 17, 4], power: 9 },
    { size: [3, 22], at: [-17, 3, 5], power: 12 },
    { size: [3, 22], at: [17, 3, 2], power: 7 },
    { size: [16, 3], at: [0, 9, -18], power: 6 },
    { size: [18, 10], at: [9, 7, 16], power: 3.2 },
    { size: [6, 16], at: [-9, 0, 17], power: 2.2 },
  ] as const;
  for (const { size, at, power } of panels) {
    const panel = new Mesh(new PlaneGeometry(size[0], size[1]), new MeshBasicMaterial({ color: new Color().setScalar(power) }));
    panel.position.set(at[0], at[1], at[2]);
    panel.lookAt(0, 0, 0);
    scene.add(panel);
  }
  return scene;
}

function release(scene: Scene) {
  scene.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.geometry.dispose();
    node.material.map?.dispose();
    node.material.dispose();
  });
}

const easeInOut = (s: number) => (s < 0.5 ? 4 * s ** 3 : 1 - (2 - 2 * s) ** 3 / 2);

type StageOptions = { product: ShowcaseId; color: string; still: boolean };

/** Draws one product into the canvas. Throws when the browser has no WebGL. */
export function createStage(canvas: HTMLCanvasElement, { product, color, still }: StageOptions): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new Scene();
  const generator = new PMREMGenerator(renderer);
  const room = studio();
  const surroundings = generator.fromScene(room, 0.02);
  scene.environment = surroundings.texture;
  release(room);
  generator.dispose();
  const key = new DirectionalLight("#ffffff", 1.6);
  key.position.set(-8, 12, 14);
  scene.add(key);

  const model = MODELS[product]();
  const turntable = new Group();
  turntable.add(model.object);
  scene.add(turntable);
  const shadow = new Mesh(
    new PlaneGeometry(model.shadow.width, model.shadow.depth),
    new MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: drawTexture(256, 256, (context) => {
        const spot = context.createRadialGradient(128, 128, 0, 128, 128, 128);
        spot.addColorStop(0, "rgba(0, 0, 0, 0.75)");
        spot.addColorStop(1, "rgba(0, 0, 0, 0)");
        context.fillStyle = spot;
        context.fillRect(0, 0, 256, 256);
      }),
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -model.floor;
  scene.add(shadow);

  const camera = new PerspectiveCamera(30, 1, 0.5, 200);
  const introEnd = model.intro[model.intro.length - 1].at;
  let clock = still ? introEnd : 0;
  let turned = 0;
  let speed = 0;
  let paint = { from: new Color(color), to: new Color(color), progress: 1 };
  const current = new Color(color);
  let frame = 0;
  let before = 0;
  let visible = true;

  function draw(seconds: number) {
    clock += still ? 0 : seconds;
    turned += speed * seconds;
    speed *= Math.exp(-3.5 * seconds);
    paint.progress = Math.min(1, paint.progress + seconds / COLOR_SPIN_SECONDS);

    const pose = poseAt(model.intro, clock);
    const idle = Math.max(0, clock - introEnd);
    const sway = Math.sin(idle * 0.7) * 0.2 * Math.min(1, idle / 2) * Math.max(0, 1 - idle / SWAY_SECONDS);
    const spin = easeInOut(paint.progress);
    turntable.rotation.y = pose.turn + turned + sway + spin * Math.PI * 2;
    current.lerpColors(paint.from, paint.to, spin);
    for (const material of model.tinted) material.color.copy(current);
    model.setScreen(pose.screen);
    model.setOpen(pose.open);

    const distance = pose.distance * Math.max(1, model.minAspect / camera.aspect);
    camera.position.set(
      pose.lookX,
      pose.lookY + Math.sin(pose.pitch) * distance,
      Math.cos(pose.pitch) * distance,
    );
    camera.lookAt(pose.lookX, pose.lookY, 0);
    renderer.render(scene, camera);
  }

  function loop(now: number) {
    // A long gap, such as a hidden tab, must not skip a part of the animation.
    draw(Math.min(0.05, (now - before) / 1000));
    before = now;
    const resting = still || clock > introEnd + SWAY_SECONDS;
    const settled = resting && Math.abs(speed) < 0.01 && paint.progress === 1;
    frame = visible && !settled ? requestAnimationFrame(loop) : 0;
  }
  function wake() {
    if (frame || !visible) return;
    before = performance.now();
    frame = requestAnimationFrame(loop);
  }

  const resizing = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    draw(0);
  });
  resizing.observe(canvas);
  const watching = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  watching.observe(canvas);

  let grabbed: number | null = null;
  const grab = (event: PointerEvent) => {
    grabbed = event.clientX;
    speed = 0;
    canvas.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent) => {
    if (grabbed === null) return;
    const moved = (event.clientX - grabbed) * 0.011;
    grabbed = event.clientX;
    turned += moved;
    speed = moved * 30;
    wake();
  };
  const drop = () => {
    grabbed = null;
  };
  canvas.addEventListener("pointerdown", grab);
  canvas.addEventListener("pointermove", drag);
  canvas.addEventListener("pointerup", drop);
  canvas.addEventListener("pointercancel", drop);

  return {
    setColor(hex) {
      paint = { from: current.clone(), to: new Color(hex), progress: still ? 1 : 0 };
      wake();
    },
    replay() {
      clock = still ? introEnd : 0;
      turned = 0;
      speed = 0;
      wake();
    },
    turnBy(radians) {
      speed += radians * 3.5;
      wake();
    },
    dispose() {
      cancelAnimationFrame(frame);
      visible = false;
      resizing.disconnect();
      watching.disconnect();
      canvas.removeEventListener("pointerdown", grab);
      canvas.removeEventListener("pointermove", drag);
      canvas.removeEventListener("pointerup", drop);
      canvas.removeEventListener("pointercancel", drop);
      release(scene);
      surroundings.dispose();
      renderer.dispose();
    },
  };
}
