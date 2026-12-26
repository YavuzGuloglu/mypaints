import { works } from '../data/works';

/**
 * Shared, mutable journey state. Written by the scroll/RAF loop in Gallery,
 * read every frame by the canvas and the overlays (no React re-renders per frame).
 */
export const journey = {
  /** Raw target from scroll, 0 … works.length - 1 */
  target: 0,
  /** Smoothed position */
  g: 0,
  reduced: false,
  /** Walk on to the next (1) or back to the previous (-1) picture. Set by Girl. */
  go: (_dir: 1 | -1): void => {},
};

/** How far you scroll per work, in viewport heights. */
export const SCROLL_PER_WORK = 1.6;

export const LAST = works.length - 1;

/** Each segment rests on a work for a moment before zooming in. */
const DWELL = 0.16;

/** The inverse of `segment`: the scroll position at which she has walked `v` works far. */
export function journeyAt(v: number) {
  const i = Math.floor(v);
  const f = v - i;
  return f < 1e-4 ? i : i + DWELL + f * (1 - DWELL);
}

export function segment(g: number) {
  const i = Math.min(Math.floor(g), LAST);
  const raw = i >= LAST ? 0 : g - i;
  const f = Math.min(1, Math.max(0, (raw - DWELL) / (1 - DWELL)));
  // transition into the next work during the second half of the zoom
  const s = Math.min(1, Math.max(0, (f - 0.5) / 0.5));
  const mix = s * s * (3 - 2 * s);
  return { i, f, mix, next: Math.min(i + 1, LAST) };
}
