/*
 * Compass smoothing. Phone sensors never hold still, so raw readings make the
 * dial shake. The filter smooths hard while the phone is still, follows quickly
 * while it turns, and ignores tiny leftovers so the dial actually stops.
 */

/** Signed smallest angle from a to b, in [-180, 180). */
export const angleDiff = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;

export const normalizeDegrees = (d: number) => ((d % 360) + 360) % 360;

/** Smoothing time constants (seconds) when still and when turning. */
const TAU_STILL = 0.6;
const TAU_TURNING = 0.07;
/** Reading-to-dial distance (degrees) where turning starts to count, and where it fully does. */
const TURN_START = 4;
const TURN_FULL = 20;
/** The dial ignores changes smaller than this (degrees). */
const DEAD_ZONE = 0.6;

/**
 * Returns an update function: feed it a heading (0-360) and a time in ms, get
 * the angle to draw. The result is continuous (359° → 361°, not → 1°), so an
 * animation always turns the short way across north.
 */
export function createHeadingFilter() {
  let smooth = 0;
  let shown = 0;
  let last: number | null = null;

  return (heading: number, timeMs: number): number => {
    if (last === null) {
      last = timeMs;
      smooth = shown = heading;
      return shown;
    }
    const dt = Math.min(0.25, Math.max(0.001, (timeMs - last) / 1000));
    last = timeMs;

    const error = angleDiff(normalizeDegrees(smooth), heading);
    const turning = Math.min(1, Math.max(0, (Math.abs(error) - TURN_START) / (TURN_FULL - TURN_START)));
    const tau = TAU_STILL + (TAU_TURNING - TAU_STILL) * turning;
    smooth += error * (1 - Math.exp(-dt / tau));

    if (smooth - shown > DEAD_ZONE) shown = smooth - DEAD_ZONE;
    else if (shown - smooth > DEAD_ZONE) shown = smooth + DEAD_ZONE;
    return shown;
  };
}

const ALIGN_ENTER = 3;
const ALIGN_LEAVE = 5;

/** Aligned within 3°, and stays aligned until 5° so it doesn't flicker at the edge. */
export const isAligned = (wasAligned: boolean, diff: number) =>
  Math.abs(diff) <= (wasAligned ? ALIGN_LEAVE : ALIGN_ENTER);
