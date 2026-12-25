import { useImperativeHandle, useRef, type Ref } from 'react';

/** How far each part of the finale has come, 0 … 1, plus two clocks in seconds. */
export interface Finale {
  wave: number;
  sit: number;
  play: number;
  t: number;
  playT: number;
}
export interface FrontHandle {
  update: (s: Finale) => void;
}

type Pt = [number, number];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mixPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const n = (x: number) => x.toFixed(2);
const arm = (s: Pt, e: Pt, h: Pt) => `M${n(s[0])} ${n(s[1])} Q${n(e[0])} ${n(e[1])} ${n(h[0])} ${n(h[1])}`;

/** Upper body drops by this much when she sits down. */
const SIT_DROP = 66;

/** The painter seen from the front: she waves, sits down and plays the guitar. */
export function GirlFront({ ref, hat }: { ref: Ref<FrontHandle>; hat: boolean }) {
  const upper = useRef<SVGGElement>(null);
  const head = useRef<SVGGElement>(null);
  const skirt = useRef<SVGPathElement>(null);
  const folds = useRef<SVGPathElement>(null);
  const stains = useRef<SVGGElement>(null);
  const boots = useRef<SVGGElement>(null);
  const bag = useRef<SVGGElement>(null);
  const palette = useRef<SVGGElement>(null);
  const guitar = useRef<SVGGElement>(null);
  const armR = useRef<SVGPathElement>(null);
  const armL = useRef<SVGPathElement>(null);
  const handR = useRef<SVGGElement>(null);
  const handL = useRef<SVGCircleElement>(null);
  const hair = useRef<SVGPathElement>(null);

  useImperativeHandle(ref, () => ({
    update({ wave, sit, play, t, playT }) {
      const beat = playT * Math.PI * 2 * 1.5;
      const dy = SIT_DROP * sit;
      const sway = Math.sin(beat / 4) * 2.2 * play;
      upper.current?.setAttribute('transform', `translate(0 ${n(dy + Math.sin(t * 1.6) * 0.4)}) rotate(${n(sway)} 50 96)`);
      head.current?.setAttribute(
        'transform',
        `rotate(${n(Math.sin(beat / 2) * 4 * play + Math.sin(t * 3) * 3 * wave)} 51 50) translate(0 ${n(Math.abs(Math.sin(beat / 2)) * 1.2 * play)})`,
      );
      const w = Math.sin(t * 1.7) * 1.6;
      hair.current?.setAttribute(
        'd',
        `M51 11 C35 11 33 25 34 36 C34 45 ${n(29 + w)} 49 ${n(30 + w)} 57 C${n(31 + w)} 64 ${n(26 + w)} 67 ${n(29 + w)} 76 C36 80 42 74 51 74 C60 74 66 80 ${n(73 + w)} 76 C${n(76 + w)} 67 ${n(71 + w)} 64 ${n(72 + w)} 57 C${n(73 + w)} 49 68 45 68 36 C69 25 67 11 51 11 Z`,
      );

      // standing skirt → a pool of linen around crossed legs
      const L = (a: number, b: number) => n(lerp(a, b, sit));
      const sw = Math.sin(t * 1.9) * 2 * (1 - sit);
      skirt.current?.setAttribute(
        'd',
        `M41 ${L(92, 158)} C${L(36, 34)} ${L(112, 164)} ${L(27, 14)} ${L(142, 166)} ${n(lerp(20, 7, sit) + sw)} ${L(167, 186)} C${L(32, 20)} ${L(173, 196)} ${L(42, 36)} ${L(168, 193)} 51 ${L(172, 195)} C${L(62, 66)} ${L(174, 193)} ${L(72, 82)} ${L(169, 196)} ${n(lerp(82, 95, sit) + sw)} ${L(166, 186)} C${L(75, 88)} ${L(140, 166)} ${L(67, 68)} ${L(112, 164)} 61 ${L(92, 158)} Z`,
      );
      folds.current?.setAttribute(
        'd',
        `M45 ${L(98, 162)} C${L(42, 38)} ${L(120, 170)} ${L(36, 26)} ${L(144, 176)} ${n(lerp(32, 18, sit) + sw)} ${L(168, 187)} M51 ${L(98, 163)} C51 ${L(122, 172)} 50 ${L(146, 182)} ${n(50 + sw)} ${L(169, 192)} M57 ${L(98, 162)} C${L(61, 64)} ${L(120, 170)} ${L(64, 76)} ${L(144, 176)} ${n(lerp(68, 84, sit) + sw)} ${L(167, 187)}`,
      );
      stains.current?.setAttribute('transform', `translate(${n(sw * 0.7)} ${L(0, 134)}) scale(1 ${L(1, 0.33)})`);
      boots.current?.setAttribute('transform', `translate(0 ${n(-12 * sit)})`);
      bag.current?.setAttribute('transform', `translate(${L(0, -22)} ${L(0, 98)})`);
      palette.current?.setAttribute(
        'transform',
        `translate(${L(76, 101)} ${L(98, 190)}) rotate(${L(-8, 0)}) scale(1 ${L(1, 0.5)})`,
      );

      const g = Math.min(1, play * 1.6);
      guitar.current?.setAttribute('transform', `translate(46 88) rotate(${n(-20 + (1 - g) * 50)}) scale(${n(Math.max(0.001, g))})`);
      if (guitar.current) guitar.current.style.opacity = String(Math.min(1, play * 3));

      // her right hand: rest → wave → strum
      const flap = Math.sin(t * 11) * 6;
      let e: Pt = mixPt([33, 80], [22, 70], wave);
      let h: Pt = mixPt([35, 102], [21 + flap, 38 + Math.abs(flap) * 0.25], wave);
      e = mixPt(e, [24, 80], play);
      h = mixPt(h, [44, 87 + Math.sin(beat) * 4.5], play);
      armR.current?.setAttribute('d', arm([41, 61], e, h));
      handR.current?.setAttribute('transform', `translate(${n(h[0])} ${n(h[1])}) rotate(${n(flap * 2.5 * wave)})`);
      if (handR.current) (handR.current.lastElementChild as SVGElement).style.opacity = String(wave);

      // her left hand: holds the palette → walks along the frets
      const fret = Math.sin(Math.floor(playT * 1.5) * 2.4) * 4;
      const e2 = mixPt([68, 82], [76, 86], play);
      const h2 = mixPt(mixPt([72, 97], [70, 92], sit), [80 + fret, 76.6 - fret * 0.36], play);
      armL.current?.setAttribute('d', arm([61, 61], e2, h2));
      handL.current?.setAttribute('cx', n(h2[0]));
      handL.current?.setAttribute('cy', n(h2[1]));
    },
  }));

  return (
    <>
      <g ref={boots}>
        <path d="M44 160 L44 186" stroke="#40261f" strokeWidth="7" strokeLinecap="round" />
        <path d="M58 160 L58 186" stroke="#40261f" strokeWidth="7" strokeLinecap="round" />
        <path d="M39 187 C39 195 48 195 48 187 Z M54 187 C54 195 63 195 63 187 Z" fill="#331d17" stroke="#331d17" strokeWidth="2" />
      </g>
      <g ref={bag}>
        <path d="M27 81 L23 66 M31 81 L30 63" stroke="#c89a5c" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M23 66 L22 61.6" stroke="#e8b33a" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M30 63 L29.8 58.6" stroke="#c22a30" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M25 79 C29 77 34 77 38 79 L40 90 C35 92.6 27 92.6 22 90 Z" fill="#33201d" />
        <path d="M26 81.6 C30 80.2 34 80.2 37.4 81.6" stroke="#8a6252" strokeWidth="1" fill="none" />
        <circle cx="32" cy="83.6" r="1" fill="#d6a850" />
      </g>
      <path ref={skirt} fill="url(#linen)" />
      <path ref={folds} stroke="#9c8052" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <g ref={stains} strokeLinecap="round" fill="none">
        <path d="M62 126 l2.4 5 M59.6 138 h0.1" stroke="#2b5fb0" strokeWidth="3" />
        <path d="M40 134 l3 -3 M37 141 h0.1" stroke="#c22a30" strokeWidth="2.8" />
        <path d="M53 149 l4 1.4 M67 151 h0.1" stroke="#e0a52f" strokeWidth="3" />
        <path d="M44 153 l1.4 3 M70 141 h0.1" stroke="#5d8a45" strokeWidth="2.4" />
      </g>
      <g ref={palette}>
        <path d="M-14 2 C-16 -7 -5 -13 5 -11 C14 -9 15 0 9 5 C5 8 3 4 -1 6 C-6 9 -13 8 -14 2 Z" fill="#b97f45" stroke="#7a4d26" strokeWidth="1" />
        <path d="M-8.4 -4.6 h0.6" stroke="#c22a30" strokeWidth="4" strokeLinecap="round" />
        <path d="M-2.6 -7.6 h0.8" stroke="#e8b33a" strokeWidth="4" strokeLinecap="round" />
        <path d="M3.8 -7.2 h0.6" stroke="#f4ecd8" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M8.4 -2.6 l0.2 0.6" stroke="#2b5fb0" strokeWidth="4" strokeLinecap="round" />
        <path d="M3 0.6 h0.8" stroke="#5d8a45" strokeWidth="3.6" strokeLinecap="round" />
      </g>

      <g ref={upper}>
        <path ref={hair} fill="url(#waves)" />
        {/* neck and shoulders */}
        <path d="M46.6 42 L46.6 52 C42 54 38 56 37.6 62 L64.4 62 C64 56 60 54 55.4 52 L55.4 42 Z" fill="#eab999" />
        {/* brocade corset */}
        <path d="M40 57 L43.6 56 C44 63 47 66 51 66 C55 66 58 63 58.4 56 L62 57 C62 66 66 72 63.6 80 C62 86 61 90 61.6 96 L51 101 L40.4 96 C41 90 40 86 38.4 80 C36 72 40 66 40 57 Z" fill="url(#corset)" />
        <path d="M43 72 l3 3 M56 72 l3 -2 M42.6 82 l3 -2 M57 84 l3 2 M45 90 l3 2 M55 91 l3 -2" stroke="#2c161b" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M51 67 L51 98" stroke="#d9c4a0" strokeWidth="1" strokeDasharray="1.4 1.6" />
        {/* belt */}
        <path d="M40 90 C47 93 55 93 62 90 L62.4 96 C55 99 47 99 39.6 96 Z" fill="#2a1713" />
        <circle cx="51" cy="95" r="3" fill="#4a2f22" stroke="#a88148" strokeWidth="0.9" />
        <path d="M43 93.6 h0.1 M46 94.4 h0.1 M56 94.4 h0.1 M59 93.6 h0.1" stroke="#c9a566" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M46.6 50 C49 52.4 53 52.4 55.4 50" stroke="#2a1713" strokeWidth="1.3" fill="none" />

        <g ref={head}>
          <path d="M39 29 C39 18 44 14 51 14 C58 14 63 18 63 29 C63 39 58 48 51 48 C44 48 39 39 39 29 Z" fill="#f3c9ad" />
          <path d="M46.6 40 C49 43.4 53 43.4 55.4 40" stroke="#a84f49" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M50.4 35.6 C51 36.6 52 36.6 52.4 35.8" stroke="#c98a6c" strokeWidth="1" fill="none" strokeLinecap="round" />
          <circle cx="43.6" cy="37" r="2.8" fill="#e5836f" opacity="0.4" />
          <circle cx="58.4" cy="37" r="2.8" fill="#e5836f" opacity="0.4" />
          {/* short fringe and the locks beside the face */}
          <path d="M37 34 C34 16 43 11 51 11 C59 11 68 16 65 34 C63 31 62 28 61.6 24 L58.6 26.6 L55.6 23.6 L52.6 26.4 L49.6 23.8 L46.6 26.6 L43.6 23.8 L40.6 26 C40 29 39 32 37 34 Z" fill="#472619" />
          <path d="M39.6 28 C36 40 41 46 38 54 C36 60 40 64 37.6 72 C33 66 33 58 34 50 C35 42 34 34 39.6 28 Z" fill="url(#waves)" />
          <path d="M62.4 28 C66 40 61 46 64 54 C66 60 62 64 64.4 72 C69 66 69 58 68 50 C67 42 68 34 62.4 28 Z" fill="url(#waves)" />
          <path d="M39.4 30.4 L62.6 30.4" stroke="#1d1112" strokeWidth="1.2" />
          <ellipse cx="45.6" cy="31" rx="4.4" ry="2.8" fill="#1d1112" />
          <ellipse cx="56.4" cy="31" rx="4.4" ry="2.8" fill="#1d1112" />
          <path d="M43.4 30 L45.4 29.4 M54.2 30 L56.2 29.4" stroke="#b98d7c" strokeWidth="0.8" strokeLinecap="round" />
          <ellipse cx="39.8" cy="42" rx="1.7" ry="2.8" fill="none" stroke="#dcab4c" strokeWidth="1.2" />
          <ellipse cx="62.2" cy="42" rx="1.7" ry="2.8" fill="none" stroke="#dcab4c" strokeWidth="1.2" />
          {hat ? (
            <>
              <path d="M38 19 C37 6 44 2 51 4.4 C58 2 65 6 64 19 Z" fill="#744636" />
              <path d="M37.8 14 C46 17 56 17 64.2 14 L64.4 19 C56 21.6 46 21.6 37.6 19 Z" fill="#3f221b" />
              <path d="M22 21 C32 15.6 42 17.6 51 17.6 C60 17.6 70 15.6 80 21 C72 25.4 60 22.8 51 22.8 C42 22.8 30 25.4 22 21 Z" fill="#5f3729" />
            </>
          ) : (
            <>
              <path d="M36 20 C31 11 42 5 53 6 C66 7 71 13 66 19 C56 17 46 17 36 20 Z" fill="#9e1f2b" />
              <path d="M53 6 L54 2.4" stroke="#9e1f2b" strokeWidth="2" strokeLinecap="round" />
            </>
          )}
        </g>

        <g ref={guitar}>
          <path d="M16 -2.2 L56 -1.6 L56 1.6 L16 2.2 Z" fill="#3b2218" />
          <path d="M55 -3 L65 -3.6 L65 3.4 L55 3 Z" fill="#5a3322" />
          <path d="M57.6 -4.6 h0.1 M62 -5 h0.1 M57.6 4.6 h0.1 M62 5 h0.1" stroke="#e2c277" strokeWidth="2" strokeLinecap="round" />
          <path d="M-20 0 C-21 -13 -8 -16 0 -11 C5 -8 8 -10 12 -10 C20 -10 21 10 12 10 C8 10 5 8 0 11 C-8 16 -21 13 -20 0 Z" fill="#c9803a" stroke="#5e3216" strokeWidth="1.6" />
          <path d="M-16 -4 C-14 -10 -7 -11 -2 -8" stroke="#eab36a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <circle cx="4" cy="0" r="4.6" fill="#2a1510" stroke="#8a4e22" strokeWidth="1" />
          <path d="M-12.6 -4.4 L-12.6 4.4" stroke="#3b2218" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M-12 -1.4 L56 -0.9 M-12 0 L56 0 M-12 1.4 L56 0.9" stroke="#f3e6c4" strokeOpacity="0.8" strokeWidth="0.4" />
          <path d="M24 -2 V2 M30 -2 V2 M36 -2 V2 M42 -1.8 V1.8 M48 -1.8 V1.8" stroke="#c9b083" strokeWidth="0.6" />
        </g>
        <path ref={armL} stroke="#e6b596" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle ref={handL} r="3.3" fill="#f0c5a8" />
        <path ref={armR} stroke="#f0c5a8" strokeWidth="5" strokeLinecap="round" fill="none" />
        <g ref={handR}>
          <circle r="3.4" fill="#f3cbb0" />
          <path d="M-2.4 -2 L-4 -6 M-0.8 -3 L-1.2 -7.4 M1 -3 L1.6 -7.2 M2.6 -1.8 L4.4 -5.4" stroke="#f3cbb0" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      </g>
    </>
  );
}

const CLEF = 'M-4 12 C-5 16.5 2.4 17 2 12 L-1.4 -10 C-2.4 -17 4.4 -19 4.2 -12.6 C4 -6.6 -7.4 -4 -7.4 4 C-7.4 10.6 5.6 11 6 4 C6 -1.4 -2.4 -2 -3 3 C-3 5.6 -0.6 7 1 5.8';
const SHARP = 'M-1.6 -5 V6 M1.8 -6 V5 M-4 -1.2 L4.2 -3 M-4 3 L4.2 1.2';

type Glyph = 'clef' | 'fa' | 'eighth' | 'pair' | 'sharp' | 'flat' | 'sol';
/** What floats out of her head while she plays, in order of appearance. */
const SONG: { glyph: Glyph; color: string; x: number }[] = [
  { glyph: 'clef', color: '#f3cf7a', x: -12 },
  { glyph: 'eighth', color: '#fff3d6', x: 16 },
  { glyph: 'fa', color: '#ff9a7a', x: -20 },
  { glyph: 'pair', color: '#a9c8ff', x: 8 },
  { glyph: 'sharp', color: '#f3cf7a', x: 24 },
  { glyph: 'clef', color: '#ffb3a0', x: 14 },
  { glyph: 'flat', color: '#bfe3a4', x: -24 },
  { glyph: 'sol', color: '#fff3d6', x: 2 },
  { glyph: 'eighth', color: '#a9c8ff', x: -10 },
];

function GlyphShape({ glyph }: { glyph: Glyph }) {
  const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const text = { fill: 'currentColor', fontFamily: "'Cormorant Garamond', Georgia, serif", fontStyle: 'italic', fontWeight: 600, fontSize: 15 };
  if (glyph === 'clef') return <path d={CLEF} {...line} />;
  if (glyph === 'sharp') return <path d={SHARP} {...line} strokeWidth={1.4} />;
  if (glyph === 'flat') return <path d="M-2.4 -8 V6 C2 4 4.4 1 2.4 -1 C1 -2.2 -1.4 -1 -2.4 0.6" {...line} strokeWidth={1.4} />;
  if (glyph === 'fa')
    return (
      <>
        <text x="-10" y="5" {...text}>Fa</text>
        <path d={SHARP} transform="translate(8 -2) scale(0.75)" {...line} />
      </>
    );
  if (glyph === 'sol') return <text x="-9" y="5" {...text}>Sol</text>;
  if (glyph === 'eighth')
    return (
      <>
        <ellipse cx="-2" cy="6" rx="3.2" ry="2.3" transform="rotate(-20 -2 6)" fill="currentColor" />
        <path d="M1 5 V-8 C2 -4 6 -4 5 1" {...line} strokeWidth={1.5} />
      </>
    );
  return (
    <>
      <ellipse cx="-6" cy="6" rx="3" ry="2.2" transform="rotate(-20 -6 6)" fill="currentColor" />
      <ellipse cx="5" cy="4.4" rx="3" ry="2.2" transform="rotate(-20 5 4.4)" fill="currentColor" />
      <path d="M-3.2 5 V-7 L7.8 -8.8 V3.4 M-3.2 -4 L7.8 -5.8" {...line} strokeWidth={1.5} />
    </>
  );
}

/** The music rising from her head. Drawn outside the figure so the scene's shade never dims it. */
export function Notes({ ref }: { ref: Ref<FrontHandle> }) {
  const root = useRef<SVGGElement>(null);
  useImperativeHandle(ref, () => ({
    update({ play, playT }) {
      const kids = root.current?.children;
      if (!kids) return;
      for (let i = 0; i < SONG.length; i++) {
        const el = kids[i] as SVGGElement;
        const age = playT * 0.15 - i / SONG.length;
        if (play < 0.02 || age < 0) {
          el.style.opacity = '0';
          continue;
        }
        const p = age % 1;
        const x = 51 + SONG[i].x * 1.35 * Math.min(1, p * 1.8) + Math.sin(p * 9 + i) * 3;
        const y = 66 - p * 92;
        const fade = Math.min(1, p * 7) * Math.min(1, (1 - p) * 3.2);
        el.style.opacity = (fade * play).toFixed(3);
        el.setAttribute('transform', `translate(${n(x)} ${n(y)}) rotate(${n(Math.sin(p * 7 + i * 2) * 14)}) scale(${n(0.5 + Math.min(1, p * 3) * 0.55)})`);
      }
    },
  }));
  return (
    <g ref={root}>
      {SONG.map((s, i) => (
        <g key={i} style={{ color: s.color, opacity: 0 }}>
          <GlyphShape glyph={s.glyph} />
        </g>
      ))}
    </g>
  );
}
