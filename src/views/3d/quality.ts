/** From sharpest to lightest. `snow` is the share of the flakes that is drawn. */
const LEVELS = [
  { pixelRatio: 2, snow: 1 },
  { pixelRatio: 1.5, snow: 0.7 },
  { pixelRatio: 1, snow: 0.5 },
  { pixelRatio: 0.7, snow: 0.3 },
];
const SLOW_FRAME_MS = 26; // below about 38 frames a second
const SAMPLE = 45;

export type Quality = (typeof LEVELS)[number];

/**
 * Watches frame times and steps the quality down while the device can't keep up.
 * If a step doesn't help, something else limits the frame rate, such as a battery
 * saver, so it goes back up a step and stops trying.
 */
export function createQualityControl(apply: (quality: Quality) => void) {
  const { deviceMemory = 8 } = navigator as Navigator & { deviceMemory?: number };
  const weak = deviceMemory <= 4 || navigator.hardwareConcurrency <= 2;
  let level = weak ? 1 : 0;
  let before = 0;
  let total = 0;
  let frames = -20; // the first frames include loading work
  let settled = false;
  apply(LEVELS[level]);

  return (frameMs: number) => {
    // A long gap means the tab was in the background, not that drawing is slow.
    if (settled || frameMs > 250) return;
    if (++frames <= 0) return;
    total += frameMs;
    if (frames < SAMPLE) return;
    const average = total / frames;
    total = 0;
    frames = -5;

    if (average < SLOW_FRAME_MS) {
      before = 0;
    } else if (before && average > before * 0.9) {
      settled = true;
      apply(LEVELS[--level]);
    } else if (level < LEVELS.length - 1) {
      before = average;
      apply(LEVELS[++level]);
    }
  };
}
