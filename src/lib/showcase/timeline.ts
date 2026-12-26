export type Pose = {
  /** Turn of the product around its vertical axis, in radians. */
  turn: number;
  /** Height angle of the camera, in radians. */
  pitch: number;
  distance: number;
  lookX: number;
  lookY: number;
  /** How far the screen is lit, from 0 to 1. */
  screen: number;
  /** How far a lid is open, or a pair has moved apart, from 0 to 1. */
  open: number;
};
export type Keyframe = Pose & { at: number };

const KEYS = ["turn", "pitch", "distance", "lookX", "lookY", "screen", "open"] as const;

/** A smooth curve through all keyframes, so the movement never stops halfway. */
export function poseAt(frames: readonly Keyframe[], time: number): Pose {
  const last = frames.length - 1;
  if (time >= frames[last].at) return frames[last];
  const index = Math.max(0, frames.findIndex((frame) => frame.at > time) - 1);
  const [from, to] = [frames[index], frames[index + 1]];
  const span = to.at - from.at;
  const s = Math.max(0, (time - from.at) / span);

  /** Speed at a keyframe, taken from its neighbours. It is zero at the end, for a soft landing. */
  const speed = (i: number, key: keyof Pose) =>
    i === 0 || i === last ? 0 : (frames[i + 1][key] - frames[i - 1][key]) / (frames[i + 1].at - frames[i - 1].at);

  const pose = { ...from };
  for (const key of KEYS) {
    pose[key] =
      (2 * s ** 3 - 3 * s ** 2 + 1) * from[key] +
      (s ** 3 - 2 * s ** 2 + s) * span * speed(index, key) +
      (3 * s ** 2 - 2 * s ** 3) * to[key] +
      (s ** 3 - s ** 2) * span * speed(index + 1, key);
  }
  pose.screen = Math.min(1, Math.max(0, pose.screen));
  pose.open = Math.min(1, Math.max(0, pose.open));
  return pose;
}
