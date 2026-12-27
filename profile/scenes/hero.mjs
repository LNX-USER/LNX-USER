import { Scene, text, textWidth, move, turn, ease, INK } from '../lib/svg.mjs';
import { clawBack, clawFront, openAngle, GRIP } from '../lib/claw.mjs';

// The machine plays by itself: the claw drops the hero into the pile, shows two works
// from the capsules and takes the hero back.
const T = 24;
const LP = 3;
const AXIS = { x: 930, y: 185 };
const FRONT_Y = 905;
const CAPSULE = 196;
const MAN = { scale: 0.533, headTop: 40 * LP, pileDrop: 385 };

const PRIZES = [
  { sprite: 'arcade-machines', label: 'Arcade machines', x: 1025, grab: 7.2, open: 8.9, back: 12.5 },
  { sprite: 'angel-bears-giveaway', label: '5000 angel bears', x: 835, grab: 14.3, open: 16, back: 19.4 },
];
const FRONT = ['dashpoker-table', 'mortis-roulette', 'gates-of-redo-slot', 'creamy-bowl-giveaway'];
const BACK = ['creamy-bowl-giveaway', 'gates-of-redo-slot', 'arcade-machines', 'dashpoker-table', 'mortis-roulette', 'creamy-bowl-giveaway', 'gates-of-redo-slot'];

const capsuleDy = FRONT_Y - GRIP * LP - AXIS.y;
const showDy = 110;

function capsule(scene, name, x, y, size, angle = 0) {
  const image = scene.sprite(name, { x: -size / 2, y: -size / 2, width: size, height: size });
  const glass = scene.sprite('glass', { x: -size / 2, y: -size / 2, width: size, height: size });
  return `<g transform="translate(${x} ${y}) rotate(${angle})">${image}${glass}</g>`;
}

function motion(scene) {
  const [a, b] = PRIZES.map((prize) => prize.x - AXIS.x);
  scene.track('cx', T, [
    [5.3, move(0, 0), ease.soft],
    [6.2, move(a, 0)],
    [7.5, move(a, 0), ease.soft],
    [8.6, move(0, 0)],
    [11.4, move(0, 0), ease.soft],
    [12.3, move(a, 0)],
    [12.7, move(a, 0), ease.soft],
    [13.6, move(b, 0)],
    [14.6, move(b, 0), ease.soft],
    [15.7, move(0, 0)],
    [18.4, move(0, 0), ease.soft],
    [19.2, move(b, 0)],
    [19.6, move(b, 0), ease.soft],
    [20.3, move(0, 0)],
  ]);
  scene.track('cy', T, [
    [4.4, move(0, 0), ease.out],
    [4.7, move(0, -14), ease.soft],
    [6, move(0, 0), ease.soft],
    [7.1, move(0, capsuleDy)],
    [7.45, move(0, capsuleDy), ease.soft],
    [8.6, move(0, showDy)],
    [11.5, move(0, showDy), ease.soft],
    [12.5, move(0, capsuleDy)],
    [12.75, move(0, capsuleDy), ease.soft],
    [13, move(0, capsuleDy - 130), ease.soft],
    [13.35, move(0, capsuleDy - 25), ease.soft],
    [14.2, move(0, capsuleDy)],
    [14.55, move(0, capsuleDy), ease.soft],
    [15.7, move(0, showDy)],
    [18.5, move(0, showDy), ease.soft],
    [19.4, move(0, capsuleDy)],
    [19.65, move(0, capsuleDy), ease.soft],
    [20.25, move(0, MAN.pileDrop - 130), ease.soft],
    [20.9, move(0, MAN.pileDrop)],
    [21.15, move(0, MAN.pileDrop), ease.soft],
    [22.6, move(0, 0)],
  ]);
  // The pendulum comes to rest before every grab, so the load never jumps between layers
  const sway = [
    [0, 0], [0.9, -0.9], [2.7, 0.9], [4.3, 0], [7.5, 0], [8.2, -2], [9.1, 0.8], [10, -1.2], [10.9, 0.6],
    [11.5, 0], [14.6, 0], [15.3, 3], [16.2, -2], [17.1, 1.2], [18, -0.5], [18.5, 0], [21.2, 0],
    [22.1, 1], [23.1, -0.8], [24, 0],
  ];
  const swing = (keys, k) => keys.map(([at, deg]) => [at, turn(deg * k), ease.soft]);
  scene.track('sw', T, swing(sway, 1), { origin: '0 -900px' });
  scene.track('lag', T, swing(sway.map(([at, deg], i) => [i && at < T ? at + (deg ? 0.18 : 0) : at, deg]), 1.1));

  const open = (value) => turn(openAngle(value));
  scene.track('fg', T, [
    [0, open(0.1)],
    [4.2, open(0.1), ease.out],
    [4.4, open(0.7)],
    [5.2, open(0.7), ease.soft],
    [5.6, open(0.25)],
    [6.3, open(0.25), ease.soft],
    [6.8, open(0.8)],
    [7.12, open(0.8), ease.soft],
    [7.35, open(0.12)],
    [12.5, open(0.12), ease.out],
    [12.7, open(0.7)],
    [14.2, open(0.7), ease.soft],
    [14.45, open(0.12)],
    [19.4, open(0.12), ease.out],
    [19.6, open(0.85)],
    [20.9, open(0.85), ease.soft],
    [21.15, open(0.1)],
    [24, open(0.1)],
  ]);

  const show = (name, keys) => scene.track(name, T, keys.map(([at, on]) => [at, on, ease.hold]), { property: 'opacity' });
  show('mh', [[0, 1], [4.35, 0], [21.15, 1]]);
  show('mf', [[0, 0], [4.35, 1], [21.15, 0]]);
  scene.track('fall', T, [
    [4.35, move(0, 0), ease.fall],
    [4.95, move(0, MAN.pileDrop + 12), ease.out],
    [5.15, move(0, MAN.pileDrop - 16), ease.soft],
    [5.4, move(0, MAN.pileDrop)],
    [21.15, move(0, MAN.pileDrop), ease.hold],
    [21.2, move(0, 0)],
  ]);

  PRIZES.forEach(({ grab, open: at, back }, i) => {
    const until = back - 1.4;
    show(`pile${i}`, [[0, 1], [grab + 0.15, 0], [back + 0.05, 1]]);
    show(`held${i}`, [[0, 0], [grab + 0.15, 1], [at, 0], [until + 0.35, 1], [back + 0.05, 0]]);
    show(`parts${i}`, [[0, 0], [at, 1], [until + 0.35, 0]]);
    scene.track(`prize${i}`, T, [
      [at, 'translate(0,0) scale(.62)', ease.pop],
      [at + 0.5, 'translate(0,-52px) scale(.84)', ease.soft],
      [(at + until) / 2, 'translate(0,-62px) scale(.84)', ease.soft],
      [until, 'translate(0,-52px) scale(.84)', ease.soft],
      [until + 0.35, 'translate(0,0) scale(.62)'],
    ]);
    scene.track(`tag${i}`, T, [
      [at + 0.1, 'scale(0)', ease.pop],
      [at + 0.5, 'scale(1)'],
      [until, 'scale(1)', ease.soft],
      [until + 0.25, 'scale(0)'],
    ]);
  });
}

/** The site logo: the little man's head on a dark disc */
function badge(scene, x, y, size) {
  const r = size / 2;
  return (
    `<clipPath id="badge"><circle cx="${r}" cy="${r}" r="${r}"/></clipPath>` +
    `<g transform="translate(${x} ${y})" clip-path="url(#badge)"><circle cx="${r}" cy="${r}" r="${r}" fill="${INK}"/>` +
    `${scene.drawing('head', { scale: size / 400 })}</g>`
  );
}

function prizeInClaw(scene, { sprite }, i) {
  const s = CAPSULE;
  const at = (name, size = s) => scene.sprite(name, { x: -size / 2, y: -size / 2, width: size, height: size });
  return (
    `<g transform="translate(0 ${GRIP * LP})">` +
    `<g class="held${i}">${at(sprite)}${at('glass')}</g>` +
    `<g class="parts${i}">${at('cup')}<g class="prize${i}">${at(`${sprite}-content`, 300)}</g>${at('cup-front')}</g></g>`
  );
}

function tag({ label }, i) {
  const size = 40;
  const width = textWidth(label, size, 'body') + 60;
  return (
    `<g transform="translate(${AXIS.x} ${AXIS.y + showDy + GRIP * LP + 150})"><g class="tag${i}">` +
    `<rect x="${-width / 2}" y="-40" width="${width}" height="80" rx="40" fill="#fff"/>` +
    text(label, { x: 0, y: 15, size, font: 'body', anchor: 'middle' }) +
    '</g></g>'
  );
}

export function hero() {
  const scene = new Scene({
    width: 1200,
    height: 960,
    field: '#b9a5ff',
    title: 'LNX_USR: Telegram Mini Apps and beyond. An arcade claw drops a little man into a pile of capsules and shows works from them.',
  });
  motion(scene);

  const man = (cls, inner = '') =>
    `<g class="${cls}"><g class="${inner}">${scene.drawing('man-point', {
      x: -225 * MAN.scale,
      y: -MAN.scale,
      scale: MAN.scale,
    })}</g></g>`;
  const claw = (inner) =>
    `<g transform="translate(${AXIS.x} ${AXIS.y})"><g class="cx"><g class="cy"><g class="sw">${inner}</g></g></g></g>`;

  scene.add(
    badge(scene, 70, 50, 84),
    text('LNX_USR', { x: 172, y: 118, size: 76 }),
    ...['Telegram', 'Mini Apps', '& beyond'].map((line, i) => text(line, { x: 68, y: 356 + i * 190, size: 224 })),
    ...BACK.map((name, i) => capsule(scene, name, -15 + i * 190, 846 + (i % 2) * 12, 176, (i % 3) * 9 - 9)),
    claw(clawBack(scene, { lp: LP }) + `<g transform="translate(0 ${MAN.headTop})">${man('mh', 'lag')}</g>`),
    `<g transform="translate(${AXIS.x} ${AXIS.y + MAN.headTop})">${man('mf', 'fall')}</g>`,
    ...FRONT.map((name, i) => capsule(scene, name, 75 + i * 190, FRONT_Y + (i % 2) * 14, CAPSULE, 8 - (i % 3) * 10)),
    capsule(scene, 'mortis-roulette', 1214, FRONT_Y + 6, CAPSULE, -8),
    ...PRIZES.map((prize, i) => `<g class="pile${i}">${capsule(scene, prize.sprite, prize.x, FRONT_Y, CAPSULE)}</g>`),
    claw(
      clawFront(scene, { lp: LP, left: 'fg', right: 'fg' }) +
        PRIZES.map((prize, i) => prizeInClaw(scene, prize, i)).join(''),
    ),
    ...PRIZES.map(tag),
  );
  return scene;
}
