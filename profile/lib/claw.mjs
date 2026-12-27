import { turn } from './svg.mjs';

// The claw of the GiftBoost arcade machine. Its geometry is given in the machine's own
// logical pixels, the origin is the hub axis; `lp` is the size of one such pixel.
const SPREAD = 35.5;
export const GRIP = 58;

export const openAngle = (open) => SPREAD * open;

/** Rope and the finger behind the load */
export function clawBack(scene, { lp, rope = 900 }) {
  const tile = 36 * lp;
  const tiles = Array.from({ length: Math.ceil(rope / tile) }, (_, i) =>
    scene.sprite('rope', { x: -4.5 * lp, y: -23 * lp - (i + 1) * tile + i * 0.6, width: 9 * lp, height: tile }),
  );
  return (
    tiles.join('') +
    scene.sprite('finger-mid', { x: -13 * lp, y: 11 * lp, width: 26 * lp, height: 84 * lp })
  );
}

/** Side fingers and the hub in front of the load; classes move the fingers */
export function clawFront(scene, { lp, left = '', right = '', open = 0.1 }) {
  const finger = scene.sprite('finger', {
    x: -43 * lp,
    y: -11 * lp,
    width: 54 * lp,
    height: 82 * lp,
  });
  const side = (sign, name) =>
    `<g transform="translate(${sign * 13 * lp} ${21 * lp})${sign > 0 ? ' scale(-1 1)' : ''}">` +
    `<g class="${name}" style="transform:${turn(openAngle(open))}">${finger}</g></g>`;
  return (
    side(-1, left) +
    side(1, right) +
    scene.sprite('hub', { x: -24 * lp, y: -28 * lp, width: 48 * lp, height: 57 * lp })
  );
}
