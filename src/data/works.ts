/**
 * ─────────────────────────────────────────────────────────────────────────
 *  THE ONE FILE TO EDIT.
 *
 *  Every scene of the site is driven from this list, in order. The painted
 *  scenery (`scene`) is only a backdrop; the works in front of it are Reyhan's.
 *
 *  To add a work:
 *    1. Put the photo in  /public/works/  (e.g. public/works/meadow.jpg)
 *    2. Set  image: '/works/meadow.jpg'  on its entry
 *    3. Fill in title / medium / year / size
 *  With `hang`, the work hangs inside the scenery (use a cut-out .webp with a
 *  transparent background). Without it, the photo replaces the scenery.
 * ─────────────────────────────────────────────────────────────────────────
 */

/** Procedural placeholder scenes available in the shader. */
export type SceneId = 'meadow' | 'lake' | 'sculpture' | 'glass' | 'night';

export const SCENE_INDEX: Record<SceneId, number> = {
  meadow: 0,
  lake: 1,
  sculpture: 2,
  glass: 3,
  night: 4,
};

export type Section = '' | 'Painting' | 'Sculpture' | 'Mosaic' | 'The artist';

export interface Work {
  id: string;
  section: Section;
  /** Painted backdrop. */
  scene: SceneId;
  /** ⬇ REAL PHOTO SLOT — e.g. '/works/my-painting.jpg' (file in /public/works). */
  image?: string;
  /** 'cover' fills the frame (may crop edges); 'contain' shows the whole work on a linen mat. */
  fit?: 'cover' | 'contain';
  /** Hangs the cut-out in the scenery. Units: 1 = height of the picture, y = 0 is its middle. */
  hang?: {
    /** width / height of the image file */
    ratio: number;
    /** largest height; narrow screens shrink it to fit */
    h: number;
    /** centre of the work, or its foot when it stands on the plinth */
    y: number;
    /** gold wires it hangs from; 0 = stands on the plinth */
    wires: 0 | 1 | 2;
  };
  title: string;
  medium: string;
  year: string;
  size?: string;
  /** Short line shown under the plaque. Optional. */
  note?: string;
  /** Tint applied to the walking girl so she sits in the light of the scene. */
  girlLight: string;
  /** Static CSS painting used when WebGL is unavailable. */
  fallback: string;
}

/** Size and centre of a hung work for a picture of this width / height. */
export function hangBox(hang: NonNullable<Work['hang']>, aspect: number) {
  const h = Math.min(hang.h, (aspect * 0.88) / hang.ratio);
  return { h, y: hang.wires ? hang.y : hang.y + h / 2 };
}

export const site = {
  title: 'My work – Reyhan Kaya',
  artist: 'Reyhan Kaya',
  // ⬇ PLACEHOLDERS — replace with Reyhan's own words. Nothing here is a real fact yet.
  about: '[A few sentences about Reyhan, in her own words: where she works, what she is drawn to, what she is working on now.]',
  email: '[email@example.com]',
  instagram: '@reyartis',
  instagramUrl: 'https://www.instagram.com/reyartis',
  // A private note from Yavuz. Change or delete it before sharing.
  dedication: 'For Reyhan, with love.',
};

export const works: Work[] = [
  {
    // the opening scene: scenery only, no work
    id: 'opening',
    section: '',
    scene: 'meadow',
    title: 'Welcome',
    medium: 'A walk through my work',
    year: '',
    girlLight: 'rgba(255, 214, 160, 0.10)',
    fallback: 'linear-gradient(180deg,#9fb8cf 0%,#f1d2a6 42%,#7c8f55 55%,#3f5a2a 100%)',
  },
  {
    id: 'relief',
    section: 'Sculpture',
    scene: 'lake',
    image: '/works/relief.webp',
    hang: { ratio: 0.659, h: 0.58, y: 0.1, wires: 1 },
    title: '[title]',
    medium: '[medium]',
    year: '[year]',
    size: '[size]',
    girlLight: 'rgba(255, 150, 90, 0.18)',
    fallback: 'linear-gradient(180deg,#3b3c6b 0%,#d9825a 40%,#f3b76a 48%,#5b4a6a 52%,#2a2c45 100%)',
  },
  {
    id: 'embrace',
    section: 'Sculpture',
    scene: 'sculpture',
    image: '/works/embrace.webp',
    hang: { ratio: 0.547, h: 0.36, y: -0.06, wires: 0 },
    title: '[title]',
    medium: '[medium]',
    year: '[year]',
    size: '[size]',
    girlLight: 'rgba(255, 200, 140, 0.12)',
    fallback: 'radial-gradient(ellipse at 50% 45%,#e9e2d4 0%,#a69780 30%,#3a2f25 70%,#1d1712 100%)',
  },
  {
    id: 'mirror',
    section: 'Mosaic',
    scene: 'glass',
    image: '/works/mirror.webp',
    hang: { ratio: 1.087, h: 0.46, y: 0.16, wires: 2 },
    title: '[title]',
    medium: '[medium]',
    year: '[year]',
    size: '[size]',
    girlLight: 'rgba(120, 140, 255, 0.20)',
    fallback: 'radial-gradient(ellipse at 50% 35%,#f5c04a 0%,#b3243a 18%,#1f3f8f 38%,#14110f 70%)',
  },
  {
    id: 'butterfly',
    section: 'Painting',
    scene: 'meadow',
    image: '/works/butterfly.webp',
    hang: { ratio: 0.806, h: 0.58, y: 0.09, wires: 2 },
    title: '[title]',
    medium: '[medium]',
    year: '[year]',
    size: '[size]',
    girlLight: 'rgba(255, 214, 160, 0.10)',
    fallback: 'linear-gradient(180deg,#9fb8cf 0%,#f1d2a6 42%,#7c8f55 55%,#3f5a2a 100%)',
  },
  {
    id: 'bubble',
    section: 'Painting',
    scene: 'lake',
    image: '/works/bubble.webp',
    hang: { ratio: 1.011, h: 0.48, y: 0.12, wires: 1 },
    title: '[title]',
    medium: '[medium]',
    year: '[year]',
    size: '[size]',
    girlLight: 'rgba(255, 150, 90, 0.18)',
    fallback: 'linear-gradient(180deg,#3b3c6b 0%,#d9825a 40%,#f3b76a 48%,#5b4a6a 52%,#2a2c45 100%)',
  },
  {
    id: 'artist',
    section: 'The artist',
    scene: 'night',
    image: undefined, // ⬅ e.g. a portrait: '/works/reyhan.jpg'
    title: 'Reyhan Kaya',
    medium: 'Painter · Sculptor · Stained glass',
    year: '',
    girlLight: 'rgba(80, 110, 200, 0.28)',
    fallback: 'linear-gradient(180deg,#0b1030 0%,#1d2552 55%,#0d1420 100%)',
  },
];
