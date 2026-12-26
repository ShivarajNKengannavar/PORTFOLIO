import { BAY, CAR_BODY, CAR_GLASS, COLOR, LETTERS, MARK } from './mark';
import { add, back, blend, drawGround, during, inOut, mix, out, set } from './stage';

/**
 * The opening film, as one function of time.
 * A car drives up the aisle and paints a P behind it, then parks inside it.
 * It is night: you see only what the headlights reach. The line fills out into the mark, which lights up
 * like a sign, and the rest of the name parks beside it.
 */
export const FILM = {
  /** The whole story, in seconds. */
  end: 6,
  /** Where the short version begins: the mark is finished and still on the asphalt. */
  shortStart: 2.95,
  shortEnd: 4.7,
};
/** Moments that use an effect for the first time. The first drawing of each is slow. */
const FIRSTS = [0.4, 2.55, 2.7, 2.9, 3.2, 3.8, 4.9];

/** The line the car paints: up the stem, round the bowl and into the hole. */
const ROUTE = 'M21.5 440V44A30.5 30.5 0 1 1 67.2 70.4C52 79 52 66 52 44';
const STEM = 440 - 116;
/** The finished name: scale of the mark, and where everything sits around the middle of the screen. */
const NAME = { mark: 1.09, scale: 0.8, x: -208, y: 40 };

export interface Film {
  seek: (t: number) => void;
  /** Draw each effect once, unseen, so nothing stutters later. Call it once a frame until it returns true. */
  warm: () => boolean;
  /** Fit the drawing to the size of its box. */
  resize: () => void;
  /** Where the hole of the P is, in pixels from the corner of the box. The app opens out of it. */
  bay: () => { x: number; y: number };
}

export function createFilm(svg: SVGSVGElement, options: { motto?: boolean } = {}): Film {
  svg.textContent = '';
  const id = `film-${Math.random().toString(36).slice(2, 8)}`;
  const defs = add(svg, 'defs');
  add(add(defs, 'clipPath', { id: `${id}-mark` }), 'path', { d: MARK });
  const beam = add(defs, 'linearGradient', { id: `${id}-beam`, x1: 0, y1: 1, x2: 0, y2: 0 });
  add(beam, 'stop', { offset: 0, 'stop-color': '#fff6d6', 'stop-opacity': 0.75 });
  add(beam, 'stop', { offset: 1, 'stop-color': '#fff6d6', 'stop-opacity': 0 });

  const fade = (tag: string, name: string, attrs: Record<string, string | number>, stops: [number, string, number][]) => {
    const node = add(defs, tag, { id: `${id}-${name}`, ...attrs });
    stops.forEach(([offset, color, opacity]) => add(node, 'stop', { offset, 'stop-color': color, 'stop-opacity': opacity }));
    return node;
  };
  // Darkness with a pool of light in it. The pool moves with the car.
  const pool = fade('radialGradient', 'pool', { gradientUnits: 'userSpaceOnUse', cx: 0, cy: 0, r: 1 },
    [[0, '#060a08', 0], [0.35, '#060a08', 0.12], [0.7, '#060a08', 0.62], [1, '#060a08', 0.95]]);
  fade('radialGradient', 'spill', {},
    [[0, COLOR.green, 0.5], [0.3, COLOR.green, 0.24], [0.65, COLOR.green, 0.07], [1, COLOR.green, 0]]);
  fade('linearGradient', 'paint', { gradientUnits: 'userSpaceOnUse', x1: 20, y1: 0, x2: 60, y2: 120 },
    [[0, '#8dffc4', 1], [0.4, COLOR.green, 1], [1, '#0fa257', 1]]);
  fade('linearGradient', 'metal', { x1: 0, y1: 0, x2: 1, y2: 0 },
    [[0, '#aab8b1', 1], [0.22, '#ffffff', 1], [0.62, '#f1f5f1', 1], [1, '#93a29a', 1]]);
  const sheen = fade('linearGradient', 'sheen', { gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 34, y2: 12 },
    [[0, '#ffffff', 0], [0.5, '#ffffff', 0.85], [1, '#ffffff', 0]]);

  add(svg, 'rect', { x: -2000, y: -2000, width: 4000, height: 4000, fill: COLOR.night });
  const world = add(svg, 'g');
  drawGround(add(world, 'g'));
  add(world, 'rect', { x: -1500, y: -1500, width: 3000, height: 3000, fill: `url(#${id}-pool)` });
  const halo = add(world, 'path', { d: ROUTE, fill: 'none', stroke: '#fff6d6', 'stroke-width': 9, opacity: 0.1 });

  // The painted line, the green light on the ground and the mark
  const line = add(world, 'path', { d: ROUTE, fill: 'none', stroke: COLOR.paint, 'stroke-width': 3.2 }) as SVGPathElement;
  const length = line.getTotalLength();
  const cover = add(svg, 'rect', { x: -2000, y: -2000, width: 4000, height: 4000, fill: COLOR.night });
  const glow = add(svg, 'circle', { fill: `url(#${id}-spill)` });
  const ring = add(svg, 'circle', { fill: 'none', stroke: COLOR.green, 'stroke-width': 3 });
  const mark = add(svg, 'g');
  const fill = add(add(mark, 'g', { 'clip-path': `url(#${id}-mark)` }), 'path', { d: ROUTE, fill: 'none' });
  const solid = add(mark, 'path', {
    d: MARK, fill: `url(#${id}-paint)`, stroke: `url(#${id}-paint)`, 'stroke-width': 4, 'stroke-linejoin': 'round' });
  // A last glint of light that runs across the sign
  const glint = add(mark, 'path', { d: MARK, fill: `url(#${id}-sheen)` });
  const hole = add(mark, 'circle', { cx: BAY.x, cy: BAY.y, fill: COLOR.night });
  const car = add(mark, 'g');
  const beams = add(car, 'path', { d: 'M-8.5 -15L-20 -66H-1.5L-2.5 -15ZM8.5 -15L20 -66H1.5L2.5 -15Z', fill: `url(#${id}-beam)` });
  add(car, 'path', { d: CAR_BODY, fill: '#000', opacity: 0.4, transform: 'translate(1.6 2.4) scale(1.06)' });
  add(car, 'path', { d: CAR_BODY, fill: `url(#${id}-metal)` });
  add(car, 'path', { d: CAR_GLASS, fill: '#121a17' });
  const brakes = add(car, 'path', {
    d: 'M-7.6 15.6H-3.4M3.4 15.6H7.6', stroke: '#ff4b3a', 'stroke-width': 2.4, 'stroke-linecap': 'round',
  });

  // The rest of the name, each letter in its own bay
  const name = add(svg, 'g');
  let x = 90;
  const letters = LETTERS.map((l) => {
    const at = x;
    x += l.w;
    return { at, node: add(name, 'path', { d: l.d, fill: COLOR.paint }) };
  });
  const lines = [...letters.map((l) => l.at), x].map((at) => ({
    at: at + 1,
    node: add(name, 'path', { stroke: COLOR.paint, 'stroke-width': 5, 'stroke-linecap': 'round' }),
  }));
  const motto = options.motto === false ? [] : ['Park.', 'Find.', 'Go.'].map((word, i) => {
    const node = add(svg, 'text', {
      x: [-84, 4, 82][i], 'text-anchor': 'middle', fill: '#a9ecc6', 'font-size': 28, 'font-weight': 700,
    });
    node.textContent = word;
    return node;
  });

  let scale = 1, width = 0, height = 0, bayAt = { x: 0, y: 0 };

  const resize = () => {
    width = svg.clientWidth || 1;
    height = svg.clientHeight || 1;
    scale = Math.min(width, height * 0.8, 760) / 400;
    svg.setAttribute('viewBox', `${-width / 2 / scale} ${-height / 2 / scale} ${width / scale} ${height / scale}`);
  };

  const seek = (t: number) => {
    // The drive: quick up the aisle, gentle into the bay
    const go = 1 - Math.pow(1 - during(t, 0.15, 2.45), 2.1);
    const s = Math.max(0.01, go * length);
    const p = line.getPointAtLength(s);
    const q = line.getPointAtLength(Math.max(0, s - 1.5));
    const angle = go >= 1 ? 0 : (Math.atan2(p.x - q.x, q.y - p.y) * 180) / Math.PI;

    // The camera follows the car, then settles on the whole letter
    const settle = inOut(during(t, 0.5, 2.1));
    const named = inOut(during(t, 3.2, 3.72));
    const zoom = mix(3.1, 2, settle);
    const cx = mix(p.x, 52, settle), cy = mix(p.y - 26, 59, settle);
    const landed = zoom * (1 + Math.sin(during(t, 2.5, 2.95) * Math.PI) * 0.09);
    const markScale = mix(landed, NAME.mark * NAME.scale, named);
    const mx = mix(-cx * landed, (NAME.x - 13) * NAME.scale, named);
    const my = mix(-cy * landed, (NAME.y - 104) * NAME.scale, named);
    set(world, { transform: `translate(${-cx * zoom} ${-cy * zoom}) scale(${zoom})` });
    set(mark, { transform: `translate(${mx} ${my}) scale(${markScale})` });
    const centre = { x: mx + BAY.x * markScale, y: my + BAY.y * markScale };
    bayAt = { x: width / 2 + centre.x * scale, y: height / 2 + centre.y * scale };

    // The headlights reach ahead of the car, then the lamps come on, and the ground goes dark as the sign lights
    const lamps = out(during(t, 2.4, 3));
    const reach = mix(1, 3.4, lamps);
    set(pool, {
      gradientTransform:
        `translate(${p.x} ${p.y}) rotate(${angle}) translate(0 ${mix(-34, 0, lamps)}) scale(${62 * reach} ${92 * reach})`,
    });
    const ground = 1 - during(t, 3.02, 3.4);
    set(world, { visibility: ground > 0 ? 'visible' : 'hidden' });
    // A dark sheet over the ground is much cheaper to draw than a see-through ground
    set(cover, { opacity: 1 - ground, visibility: ground > 0 && ground < 1 ? 'visible' : 'hidden' });

    // The thin line wipes itself up into the letter while the letter fills out
    const wipe = out(during(t, 2.5, 2.8)) * STEM;
    const drawn = {
      'stroke-dasharray': `0 ${wipe} ${Math.max(0, s - 12 - wipe)} ${length}`,
      visibility: t < 2.85 ? 'visible' : 'hidden',
    };
    set(line, drawn);
    set(halo, drawn);
    const markColor = blend(COLOR.paint, COLOR.green, during(t, 2.45, 2.65));
    const filling = t > 2.45 ? 'visible' : 'hidden';
    set(fill, { 'stroke-width': mix(3.2, 90, out(during(t, 2.45, 2.9))), stroke: markColor, visibility: filling });
    set(solid, { opacity: during(t, 2.8, 2.92) });
    set(hole, { r: BAY.r * Math.max(0, back(during(t, 2.45, 2.8))), visibility: filling });

    // The car, its lights, and two blinks as it locks
    set(car, { transform: `translate(${p.x} ${p.y}) rotate(${angle}) scale(${mix(0.86, 1, settle)})` });
    const blink = (t > 2.6 && t < 2.68) || (t > 2.76 && t < 2.86);
    set(beams, { opacity: t < 2.4 ? 1 : blink ? 0.7 : 0 });
    set(brakes, { opacity: (t > 1.75 && t < 2.5) || blink ? 1 : 0 });

    // The sign lights up: one flicker, then its green light spreads over the ground
    const lit = out(during(t, 2.86, 3.7));
    const flicker = t > 2.94 && t < 3 ? 0.35 : 1;
    set(glow, { cx: centre.x, cy: centre.y, r: 60 + lit * 330, opacity: lit * flicker * mix(1, 0.8, during(t, 3.8, 4.6)) });
    const pulse = during(t, 2.62, 3.1);
    set(ring, {
      cx: centre.x, cy: centre.y, r: 40 + out(pulse) * 170, opacity: pulse > 0 && pulse < 1 ? 1 - pulse : 0,
    });

    // The letters park, one from below and the next from above
    set(name, {
      transform: `scale(${NAME.scale}) translate(${NAME.x} ${NAME.y})`,
      visibility: t > 3.4 ? 'visible' : 'hidden',
    });
    letters.forEach((l, i) => {
      const parked = during(t, 3.5 + i * 0.085, 4.0 + i * 0.085);
      const from = i % 2 ? -210 : 210;
      set(l.node, { transform: `translate(${l.at} ${(1 - back(parked)) * from})`, opacity: during(parked, 0, 0.25) });
    });
    lines.forEach((l, i) => {
      const grow = out(during(t, 3.42 + i * 0.05, 3.8 + i * 0.05));
      const leave = inOut(during(t, 4.25, 4.6));
      const bottom = mix(-50, 38, grow);
      const top = mix(mix(-50, -138, grow), bottom, leave);
      set(l.node, { d: `M${l.at} ${top}V${bottom}`, opacity: grow * (1 - leave) });
    });
    const run = during(t, 4.55, 5.35);
    set(sheen, { gradientTransform: `translate(${mix(-40, 110, inOut(run))} 0)` });
    set(glint, { visibility: run > 0 && run < 1 ? 'visible' : 'hidden' });
    motto.forEach((node, i) => {
      const shown = during(t, 4.4 + i * 0.2, 4.8 + i * 0.2);
      set(node, { y: 104 + (1 - out(shown)) * 16, opacity: shown });
    });
  };

  let warmed = 0, began = 0;
  const warm = () => {
    began = began || performance.now();
    // Never keep anyone waiting in the dark for long
    if (warmed >= FIRSTS.length || performance.now() - began > 600) {
      svg.style.opacity = '';
      return true;
    }
    svg.style.opacity = '0.01';
    seek(FIRSTS[warmed++]);
    return false;
  };

  resize();
  return { seek, warm, resize, bay: () => bayAt };
}
