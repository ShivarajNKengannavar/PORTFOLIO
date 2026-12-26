import { CAR_BODY, CAR_GLASS, COLOR } from './mark';

/** Small helpers for drawing the film, and the car park it starts in. */
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const during = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const out = (x: number) => 1 - Math.pow(1 - x, 3);
export const back = (x: number) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
export const mix = (a: number, b: number, x: number) => a + (b - a) * x;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const blend = (a: string, b: string, x: number) => {
  const q = rgb(b);
  return `rgb(${rgb(a).map((v, i) => Math.round(mix(v, q[i], x))).join(',')})`;
};

type Attrs = Record<string, string | number>;
export const set = (node: Element, attrs: Attrs) =>
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
export const add = (parent: Element, tag: string, attrs: Attrs = {}) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  set(node, attrs);
  parent.appendChild(node);
  return node;
};

/** Placed by fixed rules, so the ground is the same every time. */
export function drawGround(ground: Element) {
  add(ground, 'rect', { x: -1500, y: -1500, width: 3000, height: 3000, fill: '#29322e' });
  for (let i = 0; i < 170; i++) {
    const x = ((i * 73.7) % 420) - 160, y = ((i * 131.3) % 720) - 180;
    add(ground, 'circle', { cx: x, cy: y, r: 0.35 + (i % 4) * 0.18, fill: i % 3 ? '#3d4843' : '#151b19' });
  }
  const paints = ['#8fa39a', '#5d6f67', '#c3cec7', '#46554e'];
  for (let row = 0; row < 11; row++) {
    const y = 158 + row * 30;
    [[-62, -10], [53, 105]].forEach(([a, b], side) => {
      add(ground, 'path', { d: `M${a} ${y}H${b}`, stroke: COLOR.paint, 'stroke-width': 1.6, opacity: 0.8 });
      if ((row * 2 + side) % 3 === 0 || row === 10) return;
      const at = `translate(${(a + b) / 2 + (side ? 2 : -2)} ${y + 15}) rotate(${side ? 90 : -90}) scale(1.05)`;
      const parked = add(ground, 'g', { transform: at });
      add(parked, 'path', { d: CAR_BODY, fill: '#000', opacity: 0.45, transform: 'translate(2 2) scale(1.08)' });
      add(parked, 'path', { d: CAR_BODY, fill: paints[(row + side) % 4] });
      add(parked, 'path', { d: CAR_GLASS, fill: '#1a201e' });
    });
  }
}
