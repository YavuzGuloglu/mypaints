import { useEffect, useRef } from 'react';
import { journey, segment, LAST, SCROLL_PER_WORK } from './journey';
import { works } from '../data/works';
import { GirlFront, Notes, type FrontHandle } from './GirlFront';

/**
 * The little painter who walks through every work. Her steps are driven by the
 * scroll: she walks while the camera travels and rests while you look. At the
 * last work she turns to you, waves, sits down and plays; scroll back and she
 * gets up and walks home the way she came. She also follows you around the
 * picture: she walks to the mouse, or to where you tap or drag sideways. Lead
 * her off the edge and she walks into the next picture.
 */
const STRIDES_PER_WORK = 3.5;

const shade: Record<string, number> = { meadow: 1, lake: 0.88, sculpture: 0.86, glass: 0.72, night: 0.72 };

export default function Girl() {
  const root = useRef<HTMLDivElement>(null);
  const legF = useRef<SVGGElement>(null);
  const legB = useRef<SVGGElement>(null);
  const shinF = useRef<SVGGElement>(null);
  const shinB = useRef<SVGGElement>(null);
  const armF = useRef<SVGGElement>(null);
  const armB = useRef<SVGGElement>(null);
  const body = useRef<SVGGElement>(null);
  const hair = useRef<SVGPathElement>(null);
  const lock = useRef<SVGPathElement>(null);
  const skirt = useRef<SVGPathElement>(null);
  const folds = useRef<SVGPathElement>(null);
  const strap = useRef<SVGPathElement>(null);
  const stains = useRef<SVGGElement>(null);
  const side = useRef<SVGGElement>(null);
  const front = useRef<SVGGElement>(null);
  const shadow = useRef<SVGEllipseElement>(null);
  const figure = useRef<FrontHandle>(null);
  const notes = useRef<FrontHandle>(null);

  useEffect(() => {
    let raf = 0;
    let t = 0;
    let last = performance.now();
    let lastShade = '';
    // finale: seconds since she arrived, and how far each move has come (0 … 1)
    let arrived = 0;
    let turn = 0;
    let wave = 0;
    let sit = 0;
    let play = 0;
    let playT = 0;
    let face = 1; // 1 walks right, -1 walks back left
    let heading = 1;
    let lag = 0; // keeps her in place until she is back on her feet
    let aim: number | null = null; // where the visitor points, in px from the left of the picture
    let roam = 0; // how far she has strolled from her place on the journey (same unit as `along`)
    let going = false;
    let steps = 0;
    let lastTarget = journey.target;

    let edge: 1 | -1 | 0 = 0; // the visitor is pointing at the edge of the picture
    /** Walking to another picture: out on one side, the scene changes, in on the other. */
    let trip: { dir: 1 | -1; to: number; inside: boolean; from: number; t: number } | null = null;

    const scrollFor = (k: number) =>
      Math.min(k * SCROLL_PER_WORK * window.innerHeight, document.documentElement.scrollHeight - window.innerHeight);
    journey.go = (dir) => {
      const to = Math.round(journey.target) + dir;
      if (trip || to < 0 || to > LAST) return;
      aim = null;
      edge = 0;
      if (journey.reduced) window.scrollTo(0, scrollFor(to));
      else trip = { dir, to, inside: false, from: 0, t: 0 };
    };
    const point = (clientX: number) => {
      const box = root.current?.parentElement?.getBoundingClientRect();
      if (!box || trip) return;
      aim = clientX - box.left;
      const x = aim / box.width;
      edge = x > 0.9 && x <= 1 ? 1 : x < 0.1 && x >= 0 ? -1 : 0;
    };
    const onLeave = () => (edge = 0); // the mouse is only passing through on its way out
    const takeOver = () => (trip = null); // the visitor scrolls by hand
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('wheel', takeOver, { passive: true });
    window.addEventListener('touchmove', takeOver, { passive: true });
    let mouseX: number | null = null;
    let touch: { id: number; x: number; y: number; dragging: boolean } | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        if (mouseX !== null && Math.abs(e.clientX - mouseX) < 6) return;
        if (mouseX !== null) point(e.clientX);
        mouseX = e.clientX;
      } else if (touch && e.pointerId === touch.id) {
        const dx = Math.abs(e.clientX - touch.x);
        if (dx > 10 && dx > Math.abs(e.clientY - touch.y)) touch.dragging = true;
        if (touch.dragging) point(e.clientX);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.isPrimary) touch = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false };
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || !touch || e.pointerId !== touch.id) return;
      const tapped = Math.hypot(e.clientX - touch.x, e.clientY - touch.y) < 10;
      if (tapped && !(e.target as Element | null)?.closest?.('a, button')) point(e.clientX);
      touch = null;
    };
    const onCancel = () => (touch = null); // the finger is scrolling the page
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onCancel, { passive: true });
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!journey.reduced) t += dt;
      const { i, f, mix, next } = segment(journey.g);
      const along = (i + f) / LAST;

      // strolling after the visitor's mouse or finger; scrolling calls her back to the path
      const wide = root.current?.parentElement?.clientWidth || 1;
      const her = root.current?.clientWidth || 1;
      if (Math.abs(journey.target - lastTarget) > 0.002) aim = null;
      lastTarget = journey.target;
      const at = (left: number) => (left - 6) / 68;
      if (trip?.inside) {
        trip.t += dt;
        const k = Math.min(1, trip.t / 1.9);
        window.scrollTo(0, trip.from + (scrollFor(trip.to) - trip.from) * k * k * (3 - 2 * k));
        // she waits outside until the new picture has opened
        if (trip.t < 1.1) roam = at(trip.dir > 0 ? -14 : 114) - along - lag;
      }
      const stand = along + lag + roam;
      const goal = trip ? (trip.inside ? (trip.t < 1.1 ? stand : along + lag) : at(trip.dir > 0 ? 114 : -14)) : aim === null ? stand : (Math.min(88, Math.max(6, (aim / wide) * 100)) - 6) / 68;
      const far = (Math.abs(goal - stand) * 0.68 * wide) / her; // in her own widths
      // start only for a real move (more so when she is busy waving or playing), stop when she is there
      going = trip ? far > 0.06 : aim !== null && far > (going ? 0.06 : turn > 0 ? 0.9 : 0.35);
      if (trip && !going) {
        if (!trip.inside) {
          trip.inside = true;
          trip.from = window.scrollY;
        } else if (trip.t > 1.9) trip = null;
      } else if (!trip && edge && !going && far < 1) journey.go(edge);
      let stroll = 0;
      if (journey.reduced) {
        if (going) roam += goal - stand;
        else if (aim === null) roam = 0;
      } else if (turn <= 0.5) {
        if (going) {
          const step = Math.min(far, dt * Math.min(4.5, Math.max(trip ? 2.4 : 1.3, far * 1.3))) * Math.sign(goal - stand);
          stroll = step;
          roam += (step * her) / (0.68 * wide);
        } else if (aim === null && !trip) roam *= Math.exp(-dt * 2.5);
      }
      steps += stroll * 1.25;

      const atEnd = journey.target > LAST - 0.03 && journey.g > LAST - 0.03;
      const busy = going || trip !== null;
      arrived = atEnd && !busy ? arrived + dt : 0;
      const go = (v: number, on: boolean, up: number, down: number) =>
        journey.reduced ? (on ? 1 : 0) : Math.min(1, Math.max(0, v + (on ? dt / up : -dt / down)));
      if (journey.reduced) {
        turn = sit = play = atEnd && !busy ? 1 : 0;
        wave = 0;
        playT = 5;
      } else {
        turn = go(turn, atEnd && !busy ? arrived > 0.25 : sit > 0.35, 0.5, 0.25);
        wave = go(wave, arrived > 0.6 && arrived < 3, 0.35, 0.3);
        sit = go(sit, arrived > 3.2, 0.7, 0.35);
        play = go(play, arrived > 3.9, 0.5, 0.2);
        playT = play > 0 ? playT + dt : 0;
      }
      const wasAt = lag;
      lag = turn > 0.5 && !journey.reduced ? 1 - along : lag * Math.exp(-dt * 5);
      const pos = along + lag + roam;
      const catching = turn > 0.5 ? 0 : Math.min(1, Math.abs(wasAt) * 30);

      const delta = journey.target - journey.g;
      if (going) heading = Math.sign(goal - stand) || heading;
      else if (Math.abs(delta) > 0.004) heading = Math.sign(delta);
      if (atEnd && !busy && turn > 0.5) heading = 1;
      face = journey.reduced ? heading : face + Math.max(-dt * 7, Math.min(dt * 7, heading - face));

      const phase = ((along + lag) * LAST * STRIDES_PER_WORK + steps) * Math.PI * 2;
      const walking = journey.reduced ? 0 : Math.max(catching, stroll ? 1 : 0, Math.min(1, Math.abs(delta) * 12) * (f > 0 && f < 1 ? 1 : 0.3));
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      const amp = 24 * walking + 0;
      const r = (el: SVGGElement | null, a: number, x: number, y: number) =>
        el?.setAttribute('transform', `rotate(${a.toFixed(2)} ${x} ${y})`);
      r(legF.current, s * amp, 50, 112);
      r(legB.current, -s * amp, 50, 112);
      r(shinF.current, Math.max(0, -c) * 34 * walking, 50, 150);
      r(shinB.current, Math.max(0, c) * 34 * walking, 50, 150);
      r(armF.current, -s * amp * 0.8 - 8, 50, 64);
      r(armB.current, s * amp * 0.22, 50, 64); // steady: this hand carries the palette
      const bob = -Math.abs(c) * 2.4 * walking + Math.sin(t * 1.6) * 0.5;
      body.current?.setAttribute('transform', `translate(0 ${bob.toFixed(2)})`);

      // wind in hair and dress
      const w = Math.sin(t * 1.7) * 3 + Math.sin(t * 3.1) * 1.5;
      // long loose waves down the back, and one lock over the shoulder
      hair.current?.setAttribute(
        'd',
        `M52 13 C38 11 32 21 33 33 C34 42 ${28 + w * 0.2} 47 ${28 + w * 0.3} 55 C${28 + w * 0.4} 61 ${21 + w * 0.6} 63 ${23 + w * 0.8} 70 C${24 + w * 0.9} 74 ${19 + w} 76 ${20 + w * 1.1} 81 C${24 + w} 82 ${27 + w * 0.8} 80 ${28 + w * 0.8} 77 C${29 + w * 0.8} 81 ${28 + w * 0.8} 84 ${30 + w * 0.8} 86 C${35 + w * 0.5} 83 ${34 + w * 0.4} 77 ${39 + w * 0.2} 73 C46 64 48 52 50 40 Z`,
      );
      lock.current?.setAttribute(
        'd',
        `M43 27 C41 38 46 44 44 52 C42 59 ${46 + w * 0.2} 63 ${44 + w * 0.3} 71 C${47 + w * 0.3} 70 ${49 + w * 0.2} 68 50 64 C52 57 48 51 49 44 C50 38 49 32 50 27 Z`,
      );
      const sw = Math.sin(t * 1.9) * 2 + s * 2 * walking;
      skirt.current?.setAttribute(
        'd',
        `M41 92 C36 112 ${27 + sw * 0.4} 142 ${20 + sw} 167 C32 ${173 + sw * 0.3} 42 ${168 - sw * 0.2} 51 172 C62 ${174 - sw * 0.3} 72 169 ${82 + sw} 166 C${76 + sw * 0.4} 140 67 112 61 92 Z`,
      );
      folds.current?.setAttribute(
        'd',
        `M45 98 C42 120 ${36 + sw * 0.5} 144 ${32 + sw} 168 M51 98 C51 122 ${50 + sw * 0.5} 146 ${49 + sw} 169 M57 98 C61 120 ${64 + sw * 0.5} 144 ${68 + sw} 167`,
      );
      stains.current?.setAttribute('transform', `translate(${(sw * 0.7).toFixed(2)} 0)`);
      strap.current?.setAttribute('d', `M56 95 C58 106 ${57 + sw * 0.5} 118 ${58 + sw} 132`);

      // turning is a quick paper-doll flip: side view closes, front view opens
      const flip = (g: SVGGElement | null, x: number) => {
        if (!g) return;
        g.style.display = Math.abs(x) < 0.02 ? 'none' : '';
        g.setAttribute('transform', `translate(50 0) scale(${x.toFixed(3)} 1) translate(-50 0)`);
      };
      const sideX = Math.max(0, 1 - turn * 2);
      flip(side.current, (Math.abs(face) < 0.12 ? 0.12 * heading : face) * sideX);
      flip(front.current, Math.max(0, turn * 2 - 1));
      const ease = (x: number) => x * x * (3 - 2 * x);
      const state = { wave: ease(wave), sit: ease(sit), play: ease(play), t, playT };
      if (turn > 0.5) figure.current?.update(state);
      notes.current?.update(state);
      shadow.current?.setAttribute('rx', String(34 + 16 * state.sit));

      const el = root.current;
      if (el) {
        el.style.left = `${6 + pos * 68}%`;
        const k = mix > 0.5 ? next : i;
        const key = works[k].scene;
        if (key !== lastShade) {
          lastShade = key;
          el.style.setProperty('--shade', String(shade[key] ?? 1));
          el.style.setProperty('--glow', works[k].girlLight);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      journey.go = () => {};
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('wheel', takeOver);
      window.removeEventListener('touchmove', takeOver);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, []);

  return (
    <div ref={root} className="girl" aria-hidden="true">
      <svg className="girl-figure" viewBox="0 0 100 200" width="100%" height="100%">
        <defs>
          <filter id="brushy" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" />
          </filter>
          <linearGradient id="linen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b79c6c" />
            <stop offset="0.5" stopColor="#e6d3a6" />
            <stop offset="1" stopColor="#f6e9c8" />
          </linearGradient>
          <linearGradient id="corset" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3a2024" />
            <stop offset="0.6" stopColor="#64403f" />
            <stop offset="1" stopColor="#7d5550" />
          </linearGradient>
          <linearGradient id="waves" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3d2119" />
            <stop offset="0.55" stopColor="#5a3020" />
            <stop offset="1" stopColor="#87522f" />
          </linearGradient>
          <linearGradient id="skin" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#d3987b" />
            <stop offset="1" stopColor="#f6cfb4" />
          </linearGradient>
          <radialGradient id="shadow">
            <stop offset="0" stopColor="rgba(0,0,0,0.45)" />
            <stop offset="1" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>
        <ellipse ref={shadow} cx="52" cy="196" rx="34" ry="5" fill="url(#shadow)" />
        <g filter="url(#brushy)">
          <g ref={side}>
          <g ref={body}>
            {/* back arm */}
            <g ref={armB}>
              <path d="M53 63 C56 74 59 82 62 86 L76 82" stroke="#cf9678" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              {/* wooden palette with fresh paint */}
              <path d="M70 82 C68 73 79 67 89 69 C98 71 99 80 93 85 C89 88 87 84 83 86 C78 89 71 88 70 82 Z" fill="#b97f45" stroke="#7a4d26" strokeWidth="1" />
              <path d="M75.6 81.4 h0.1" stroke="#cf9678" strokeWidth="4.4" strokeLinecap="round" />
              <path d="M75.6 75.4 h0.6" stroke="#c22a30" strokeWidth="4" strokeLinecap="round" />
              <path d="M81.4 72.4 h0.8" stroke="#e8b33a" strokeWidth="4" strokeLinecap="round" />
              <path d="M87.8 72.8 h0.6" stroke="#f4ecd8" strokeWidth="3.6" strokeLinecap="round" />
              <path d="M92.4 77.4 l0.2 0.6" stroke="#2b5fb0" strokeWidth="4" strokeLinecap="round" />
              <path d="M87 80.6 h0.8" stroke="#5d8a45" strokeWidth="3.6" strokeLinecap="round" />
            </g>
            {/* legs, mostly hidden by the long skirt */}
            <g ref={legB}>
              <path d="M50 112 L50 150" stroke="#8d6552" strokeWidth="6" strokeLinecap="round" />
              <g ref={shinB}>
                <path d="M50 150 L50 186" stroke="#2c1a18" strokeWidth="7" strokeLinecap="round" />
                <path d="M46 184 C46 192 52 194 61 193 C62 189 57 187 53 186 Z" fill="#22130f" />
              </g>
            </g>
            <g ref={legF}>
              <path d="M51 112 L51 150" stroke="#a87a63" strokeWidth="6" strokeLinecap="round" />
              <g ref={shinF}>
                <path d="M51 150 L51 186" stroke="#40261f" strokeWidth="7" strokeLinecap="round" />
                <path d="M47 184 C47 192 53 194 63 193 C64 189 59 187 54 186 Z" fill="#331d17" />
              </g>
            </g>
            {/* hair behind */}
            <path ref={hair} fill="url(#waves)" />
            {/* neck and shoulders */}
            <path d="M47 42 L47 53 C43 55 40 57 40 62 L62 66 C63 60 60 56 56 53 L56 42 Z" fill="url(#skin)" />
            {/* long linen skirt */}
            <path ref={skirt} fill="url(#linen)" />
            <path ref={folds} stroke="#9c8052" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            {/* studio paint on the linen */}
            <g ref={stains} strokeLinecap="round" fill="none">
              <path d="M62 126 l2.4 5 M59.6 138 h0.1" stroke="#2b5fb0" strokeWidth="3" />
              <path d="M40 134 l3 -3 M37 141 h0.1" stroke="#c22a30" strokeWidth="2.8" />
              <path d="M53 149 l4 1.4 M67 151 h0.1" stroke="#e0a52f" strokeWidth="3" />
              <path d="M44 153 l1.4 3 M70 141 h0.1" stroke="#5d8a45" strokeWidth="2.4" />
            </g>
            {/* brocade corset */}
            <path d="M41 56 L45 56 C46 61 51 64 57 63 L58 57 L61 58 C61 62 65 68 64 75 C63 83 60 88 61 96 L54 100 L41 96 C42 84 39 72 41 56 Z" fill="url(#corset)" />
            <path d="M46 68 l3 3 M52 74 l3 -3 M45 80 l3 2 M52 86 l3 -2 M57 78 l2 2 M48 90 l2 -2" stroke="#2c161b" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M59 64 C61 75 57 86 57 97" stroke="#d9c4a0" strokeWidth="0.9" strokeDasharray="1.4 1.6" fill="none" />
            {/* wide leather belt with its hanging end */}
            <path ref={strap} stroke="#2a1713" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M40.5 90 C47 93 55 93 61.5 90 L62 96 C55 99 47 99 40 96 Z" fill="#2a1713" />
            <circle cx="56" cy="94.5" r="3" fill="#4a2f22" stroke="#a88148" strokeWidth="0.9" />
            <path d="M43 94 h0.1 M46.5 95 h0.1 M50 95.4 h0.1" stroke="#c9a566" strokeWidth="1.4" strokeLinecap="round" />
            {/* choker */}
            <path d="M46.6 50 C50 52.4 54 52.4 56.6 50" stroke="#2a1713" strokeWidth="1.3" fill="none" />
            {/* face in three-quarter profile */}
            <path
              d="M40 30 C40 19 47 14 55 15 C62 16 65 22 65 28 C65.4 30 66 31 67.6 34 C68 35.4 66.4 35.8 65.6 36 C66.4 37.4 66.6 38.6 65.6 39.6 C66 41 65.4 42 64.8 43 C64 46.6 59 48.6 54 47 C46 45 40 39 40 30 Z"
              fill="url(#skin)"
            />
            <path d="M60.4 40.2 C62 41.2 64 41 65.4 39.6" stroke="#a84f49" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <circle cx="57" cy="37.6" r="3" fill="#e5836f" opacity="0.4" />
            {/* hair top, short fringe */}
            <path d="M40 38 C34 22 42 11 54 12 C62 12.6 66.4 18 66 25 L63.6 23.6 L62 26 L59.6 23.8 L57.4 26.4 L54.6 24.4 C52 27 50 30 49 35 C47 38 43 40 40 38 Z" fill="#472619" />
            <path d="M43 21 C46 16 52 14.6 58 16" stroke="#87553a" strokeOpacity="0.7" strokeWidth="1.3" fill="none" strokeLinecap="round" />
            <path ref={lock} fill="url(#waves)" />
            {/* oval sunglasses */}
            <path d="M48 30 L57 30.4" stroke="#1d1112" strokeWidth="1.5" />
            <ellipse cx="59.4" cy="31" rx="4" ry="2.7" fill="#1d1112" />
            <ellipse cx="65.6" cy="31" rx="1.7" ry="2.4" fill="#1d1112" />
            <path d="M57.6 30 L59.6 29.4" stroke="#b98d7c" strokeWidth="0.8" strokeLinecap="round" />
            {/* gold hoop */}
            <ellipse cx="50.4" cy="41.6" rx="1.7" ry="2.8" fill="none" stroke="#dcab4c" strokeWidth="1.2" />
            {/* red beret */}
            <g>
              <path d="M36 21 C34 10 49 4 61 8 C70 11 70 17 64 18.6 C54 19 45 21 36 21 Z" fill="#9e1f2b" />
              <path d="M56 5.6 L57 2" stroke="#9e1f2b" strokeWidth="2" strokeLinecap="round" />
            </g>
            {/* brushes sticking out of the shoulder bag */}
            <path d="M35 82 L29 66 M38.6 82 L36 63" stroke="#c89a5c" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M29 66 L27.4 61.6" stroke="#e8b33a" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M36 63 L35.4 58.6" stroke="#c22a30" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M46 57 C40 64 36 71 35 79 M48 57 C46 66 44 73 43 79" stroke="#241311" strokeWidth="1.4" fill="none" />
            <path d="M32 79 C36 77 41 77 45 79 L47 90 C42 92.6 34 92.6 28 90 Z" fill="#33201d" />
            <path d="M33 81.6 C37 80.2 41 80.2 44.4 81.6" stroke="#8a6252" strokeWidth="1" fill="none" />
            <circle cx="39" cy="83.6" r="1" fill="#d6a850" />
            {/* front arm with a paintbrush */}
            <g ref={armF}>
              <path d="M51 61 C51 78 53 92 56 104" stroke="#f0c5a8" strokeWidth="5" strokeLinecap="round" fill="none" />
              <path d="M54.6 100 L58.4 99.6" stroke="#8fb35a" strokeWidth="1.1" />
              <circle cx="56.5" cy="106" r="3.5" fill="#f0c5a8" />
              <path d="M55 108 L70 92" stroke="#5c3a1e" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M69 93 L74 87" stroke="#2b5fb0" strokeWidth="3.2" strokeLinecap="round" />
            </g>
          </g>
          </g>
          <g ref={front} style={{ display: 'none' }}>
            <GirlFront ref={figure} />
          </g>
        </g>
      </svg>
      <svg className="girl-notes" viewBox="0 0 100 200" width="100%" height="100%">
        <Notes ref={notes} />
      </svg>
    </div>
  );
}
