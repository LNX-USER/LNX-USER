import { Scene, text, turn, move, ease, INK } from '../lib/svg.mjs';
import { clawBack, clawFront, openAngle } from '../lib/claw.mjs';

const T = 7.2;
const LP = 2.3;
const AXIS = { x: 955, y: 150 };
const PILL = { width: 400, height: 124, top: 78 * LP };

export function contact() {
  const scene = new Scene({ width: 1200, height: 640, field: '#ff5a2b', title: 'Got an idea? Message me on Telegram: @LNX_USR' });
  const swing = (deg) => [0, 1, 2, 3, 4].map((k) => [k * 1.8, turn(k % 2 ? deg : -deg), ease.soft]);
  scene.track('sw', T, swing(0.9), { origin: '0 -700px' });
  scene.track('lag', T, swing(1.2), { origin: `0 ${PILL.top}px` });
  const open = (value) => turn(openAngle(value));
  scene.track('fg', T, [
    [4.6, open(0.12), ease.out], [4.8, open(0.3), ease.soft], [5.1, open(0.06), ease.soft], [5.4, open(0.12)],
  ]);
  scene.track('nudge', T, [
    [4.6, move(0, 0), ease.soft], [4.85, move(0, 12), ease.soft], [5.2, move(0, -4), ease.soft], [5.5, move(0, 0)],
  ]);
  const { width, height, top } = PILL;
  scene.add(
    text('Got an', { x: 66, y: 318, size: 212 }),
    text('idea?', { x: 66, y: 506, size: 212 }),
    `<g>${scene.drawing('man-point', { x: 486, y: 166, scale: 0.42 })}</g>`,
    `<g transform="translate(${AXIS.x} ${AXIS.y})"><g class="sw">`,
    clawBack(scene, { lp: LP, rope: 200 }),
    `<g class="nudge"><g class="lag"><rect x="${-width / 2}" y="${top}" width="${width}" height="${height}" rx="${height / 2}" fill="${INK}"/>`,
    text('Message me', { x: 0, y: top + 82, size: 56, font: 'body', fill: '#fff', anchor: 'middle' }),
    '</g></g>',
    clawFront(scene, { lp: LP, left: 'fg', right: 'fg' }),
    '</g></g>',
  );
  return scene;
}
