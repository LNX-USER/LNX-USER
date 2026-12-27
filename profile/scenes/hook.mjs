import { Scene, text, move, turn, ease, INK, round } from '../lib/svg.mjs';
import { clawBack, clawFront } from '../lib/claw.mjs';

// A chart that hangs: the height over the floor is proportional to monthly users.
const T = 10;
const LP = 1.9;
const FLOOR = 1015;
const RAIL = 330;
const TOP_HEIGHT = 300;
const YELLOW = '#ffc91f';

// `grip` is the distance from the hub axis to the top of the load
const LOADS = {
  GiftBoostapp_bot: { name: 'GiftBoost', sprite: 'claw-machine', width: 108, height: 234, x: 220, open: 0.02, grip: 58 },
  Mortis_game_bot: { name: 'MortisGame', sprite: 'hat', width: 218, height: 192, x: 600, open: 0.2, grip: 66 },
  gocraft_app: { name: 'GoCraft', sprite: 'bear', width: 196, height: 201, x: 980, open: 0.2, grip: 66 },
};

const thousands = (users) => `${Math.floor(users / 1000)},000`;

function hanging(scene, { users, bot }, i, max) {
  const load = LOADS[bot];
  const level = FLOOR - (users / max) * TOP_HEIGHT;
  const axis = level - load.height - load.grip;
  const at = 2 + i * 2.4;
  scene.track(`hop${i}`, T, [
    [at, move(0, 0), ease.soft],
    [at + 0.3, move(0, 14), ease.soft],
    [at + 0.75, move(0, -30), ease.soft],
    [at + 1.3, move(0, 8), ease.soft],
    [at + 1.6, move(0, 0)],
  ]);
  const half = [2.5, 5 / 3, 1.25][i];
  const sway = Array.from({ length: Math.round(T / half) + 1 }, (_, k) => [k * half, turn(k % 2 ? 1.3 : -1.3), ease.soft]);
  // An odd number of half-swings would jump at the seam
  if (sway.length % 2 === 0) sway.pop();
  scene.track(`swing${i}`, T, sway, { origin: `0 ${round(RAIL - axis)}px` });

  const body = scene.sprite(load.sprite, { x: -load.width / 2, y: load.grip, width: load.width, height: load.height });
  const rail =
    `<rect x="${load.x - 52}" y="${RAIL - 20}" width="104" height="40" rx="14" fill="${INK}"/>` +
    `<circle cx="${load.x - 26}" cy="${RAIL}" r="9" fill="${YELLOW}"/><circle cx="${load.x + 26}" cy="${RAIL}" r="9" fill="${YELLOW}"/>`;
  const clip = `<clipPath id="under${i}"><rect x="${load.x - 200}" y="${RAIL}" width="400" height="900"/></clipPath>`;
  return (
    `<path d="M${load.x} ${round(level + 14)}V${FLOOR - 12}" stroke="${YELLOW}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 17"/>` +
    `${clip}<g clip-path="url(#under${i})"><g transform="translate(${load.x} ${round(axis)})"><g class="hop${i}"><g class="swing${i}">` +
    clawBack(scene, { lp: LP, rope: axis - RAIL + 60 }) +
    body +
    clawFront(scene, { lp: LP, open: load.open }) +
    '</g></g></g></g>' +
    rail +
    text(thousands(users), { x: load.x, y: FLOOR + 106, size: 114, fill: YELLOW, anchor: 'middle' }) +
    text(load.name, { x: load.x, y: FLOOR + 168, size: 46, fill: '#fff', font: 'body', anchor: 'middle' })
  );
}

export function hook({ audience }) {
  const max = Math.max(...audience.map((item) => item.users));
  const scene = new Scene({
    width: 1200,
    height: 1235,
    field: '#5a17d8',
    title: `People who open these apps every month: ${audience.map((item) => `${LOADS[item.bot].name} ${thousands(item.users)}`).join(', ')}`,
  });
  scene.add(
    text('The higher it hangs,', { x: 66, y: 146, size: 115, fill: '#fff' }),
    text('the more monthly users it has', { x: 66, y: 254, size: 115, fill: '#fff' }),
    `<rect x="0" y="${RAIL - 7}" width="1200" height="14" fill="${INK}"/>`,
    ...audience.map((item, i) => hanging(scene, item, i, max)),
    `<rect x="66" y="${FLOOR - 4}" width="1068" height="8" rx="4" fill="#fff"/>`,
  );
  return scene;
}
