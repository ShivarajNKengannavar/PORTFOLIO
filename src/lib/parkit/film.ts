import { BAY, CAR_BODY, CAR_GLASS, COLOR, LETTERS, MARK } from './mark';
import { add, back, blend, drawGround, during, inOut, mix, out, set } from './stage';

/**
 * The opening film, as one function of time.
 * A car drives up the aisle and paints a P behind it, then parks inside it.
 * The line fills out into the mark, the ground turns green and the rest of the name parks beside it.
 */
export const FILM = {
  /** The whole story, in seconds. */
  end: 5.5,
  /** Where the short version begins: the mark is finished and still on the asphalt. */
  shortStart: 2.95,
  shortEnd: 4.5,
};

/** The line the car paints: up the stem, round the bowl and into the hole. */
const ROUTE = 'M21.5 440V44A30.5 30.5 0 1 1 67.2 70.4C52 79 52 66 52 44';
const STEM = 440 - 116;
/** The finished name: scale of the mark, and where everything sits around the middle of the screen. */
const NAME = { mark: 1.09, scale: 0.8, x: -208, y: 40 };

export interface Film {
  seek: (t: number) => void;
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

  const sky = add(svg, 'rect', { x: -2000, y: -2000, width: 4000, height: 4000, fill: COLOR.asphalt });
  const world = add(svg, 'g');
  drawGround(add(world, 'g'));

  // The painted line, the flood of green and the mark
  const line = add(world, 'path', { d: ROUTE, fill: 'none', stroke: COLOR.paint, 'stroke-width': 3.2 }) as SVGPathElement;
  const length = line.getTotalLength();
  const flood = add(svg, 'circle', { fill: COLOR.green });
  const ring = add(svg, 'circle', { fill: 'none', stroke: COLOR.green, 'stroke-width': 3 });
  const mark = add(svg, 'g');
  const fill = add(add(mark, 'g', { 'clip-path': `url(#${id}-mark)` }), 'path', { d: ROUTE, fill: 'none' });
  const edge = add(mark, 'path', { d: MARK, fill: 'none', 'stroke-width': 4, 'stroke-linejoin': 'round' });
  const hole = add(mark, 'circle', { cx: BAY.x, cy: BAY.y });
  const car = add(mark, 'g');
  const beams = add(car, 'path', { d: 'M-8.5 -15L-20 -66H-1.5L-2.5 -15ZM8.5 -15L20 -66H1.5L2.5 -15Z', fill: `url(#${id}-beam)` });
  const body = add(car, 'path', { d: CAR_BODY });
  const glass = add(car, 'path', { d: CAR_GLASS });
  const brakes = add(car, 'path', {
    d: 'M-7.6 15.6H-3.4M3.4 15.6H7.6', stroke: '#ff4b3a', 'stroke-width': 2.4, 'stroke-linecap': 'round',
  });

  // The rest of the name, each letter in its own bay
  const name = add(svg, 'g');
  let x = 90;
  const letters = LETTERS.map((l) => {
    const at = x;
    x += l.w;
    return { at, node: add(name, 'path', { d: l.d, fill: COLOR.ink }) };
  });
  const lines = [...letters.map((l) => l.at), x].map((at) => ({
    at: at + 1,
    node: add(name, 'path', { stroke: COLOR.paint, 'stroke-width': 5, 'stroke-linecap': 'round' }),
  }));
  const motto = options.motto === false ? [] : ['Park.', 'Find.', 'Go.'].map((word, i) => {
    const node = add(svg, 'text', {
      x: [-84, 4, 82][i], 'text-anchor': 'middle', fill: COLOR.ink, 'font-size': 30, 'font-weight': 800,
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

    // The thin line wipes itself up into the letter while the letter fills out
    const wipe = out(during(t, 2.5, 2.8)) * STEM;
    set(line, {
      'stroke-dasharray': `0 ${wipe} ${Math.max(0, s - 12 - wipe)} ${length}`,
      visibility: t < 2.85 ? 'visible' : 'hidden',
    });
    const dark = during(t, 3.0, 3.14);
    const markColor = dark
      ? blend(COLOR.green, COLOR.ink, dark)
      : blend(COLOR.paint, COLOR.green, during(t, 2.45, 2.65));
    const holeColor = blend(COLOR.asphalt, COLOR.green, during(t, 2.95, 3.0));
    const filling = t > 2.45 ? 'visible' : 'hidden';
    set(fill, { 'stroke-width': mix(3.2, 90, out(during(t, 2.45, 2.9))), stroke: markColor, visibility: filling });
    set(edge, { stroke: markColor, visibility: t > 2.86 ? 'visible' : 'hidden' });
    set(hole, { r: BAY.r * Math.max(0, back(during(t, 2.45, 2.8))), fill: holeColor, visibility: filling });

    // The car, its lights, and two blinks as it locks
    set(car, { transform: `translate(${p.x} ${p.y}) rotate(${angle}) scale(${mix(0.86, 1, settle)})` });
    set(body, { fill: blend('#ffffff', COLOR.ink, dark) });
    set(glass, { fill: holeColor });
    const blink = (t > 2.6 && t < 2.68) || (t > 2.76 && t < 2.86);
    set(beams, { opacity: t < 2.4 ? 1 : blink ? 0.7 : 0 });
    set(brakes, { opacity: (t > 1.75 && t < 2.5) || blink ? 1 : 0 });

    // Green floods out from the car
    const wave = during(t, 2.95, 3.5);
    set(flood, { cx: centre.x, cy: centre.y, r: (wave * wave * Math.hypot(width, height)) / scale });
    set(sky, { fill: wave >= 1 ? COLOR.green : COLOR.asphalt });
    set(world, { visibility: wave >= 1 ? 'hidden' : 'visible' });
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
    motto.forEach((node, i) => {
      const shown = during(t, 4.35 + i * 0.22, 4.65 + i * 0.22);
      set(node, { y: 104 + (1 - out(shown)) * 16, opacity: shown });
    });
  };

  resize();
  return { seek, resize, bay: () => bayAt };
}
