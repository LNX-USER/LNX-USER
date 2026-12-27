import { Scene, text, move, turn, ease, round } from '../lib/svg.mjs';
import { settle } from '../lib/pack.mjs';

// The "1000 bears" machine of GoCraft holds the year: one capsule is one week.
const T = 14;
const K = 1.96; // machine pixels (390 wide) to the canvas
const LEFT = 462;
const TOP = 62;
const at = (x, y) => [LEFT + x * K, TOP + y * K];
const RADII = [17, 22, 28, 35, 44];
const LIMITS = [0, 15, 50, 150];
const YELLOW = '#ffc91f';

const levelOf = (count) => LIMITS.filter((limit) => count > limit).length;

function pile(scene, weeks) {
  const best = weeks.indexOf(Math.max(...weeks));
  const [cx, cy] = at(195, 162);
  const balls = settle(weeks.map((count) => RADII[levelOf(count)]), { cx, cy, r: 134 * K, floor: cy + 78 * K });
  return balls.map(({ x, y, r }, i) => {
    const level = levelOf(weeks[i]);
    const name = i === best ? 'cap-gold' : level === 0 ? 'cap-empty' : level > 2 ? 'cap-light' : 'cap-blue';
    // The capsule takes 95% of its sprite
    const size = (r * 2) / 0.95;
    const capsule = (sprite) => scene.sprite(sprite, { x: -size / 2, y: -size / 2, width: size, height: size });
    const glass = i === best ? capsule('cap-empty') : '';
    return `<g transform="translate(${round(x)} ${round(y)}) rotate(${((i * 47) % 70) - 35})">${capsule(name)}${glass}</g>`;
  });
}

function prize(scene) {
  const [x, y] = at(128, 418);
  const s = 250;
  const image = (name, box) => scene.sprite(name, box);
  const full = (name) => image(name, { x: -s / 2, y: -s / 2, width: s, height: s });
  const w = 200;
  const bear =
    `<g transform="translate(-52 -4)"><g class="wl">${image('bear-wing-left', { x: -88, y: -62, width: 88, height: 109 })}</g></g>` +
    `<g transform="translate(52 -4)"><g class="wr">${image('bear-wing-right', { x: 0, y: -62, width: 88, height: 103 })}</g></g>` +
    image('bear-body', { x: -w / 2, y: -w / 2, width: w, height: w * 1.025 }) +
    image('bear-halo', { x: -52, y: -132, width: 104, height: 53 });
  scene.track('capsule', T, [
    [2.6, 'translate(0,0) scale(.2)', ease.out],
    [3.3, 'translate(20px,-335px) scale(1)', ease.soft],
    [3.8, 'translate(20px,-325px) scale(1)'],
  ]);
  scene.track('capsule-on', T, [[0, 0, ease.hold], [2.6, 1, ease.hold], [5.2, 0, ease.hold]], { property: 'opacity' });
  scene.track('cup', T, [
    [3.9, move(0, 0), ease.fall],
    [4.7, move(0, 560)],
  ]);
  scene.track('dome', T, [[3.9, 1, ease.out], [4.1, 0]], { property: 'opacity' });
  scene.track('bear', T, [
    [3.8, 'translate(20px,-335px) scale(.5)', ease.pop],
    [4.4, 'translate(30px,-345px) scale(1.25)', ease.soft],
    [5.8, 'translate(24px,-322px) scale(1.25)', ease.soft],
    [7.2, 'translate(36px,-345px) scale(1.25)', ease.soft],
    [8.6, 'translate(28px,-322px) scale(1.25)', ease.soft],
    [9, 'translate(28px,-310px) scale(1.25)', ease.fall],
    [9.7, 'translate(60px,-1150px) scale(1.25)'],
  ]);
  scene.track('bear-on', T, [[0, 0, ease.hold], [3.8, 1, ease.hold], [9.8, 0, ease.hold]], { property: 'opacity' });
  for (const [name, sign] of [['wl', 1], ['wr', -1]]) {
    scene.css.push(
      `@keyframes ${name}{from{transform:${turn(-8 * sign)}}to{transform:${turn(16 * sign)}}}`,
      `.${name}{animation:${name} .5s ${ease.soft} infinite alternate}`,
    );
  }
  return (
    `<g transform="translate(${round(x)} ${round(y)})">` +
    `<g class="capsule-on"><g class="capsule"><g class="cup">${full('cup')}${full('cup-front')}</g><g class="dome">${full('glass')}</g></g></g>` +
    `<g class="bear-on"><g class="bear">${bear}</g></g></g>`
  );
}

export function year({ year: { total, weeks } }) {
  const count = total.toLocaleString('en-US');
  const scene = new Scene({
    width: 1200,
    height: 958,
    field: '#0b3fd0',
    title: `${count} contributions in the last year. One capsule is one week: the bigger it is, the busier the week. The gold one is the best week.`,
  });
  scene.track('knob', T, [[1, turn(0), ease.soft], [1.25, turn(-20), ease.soft], [2.3, turn(360)]]);
  scene.track('kick', T, [
    [2.5, move(0, 0), ease.out], [2.62, move(0, 10), ease.soft], [2.85, move(0, -5), ease.soft], [3.05, move(0, 0)],
  ]);
  const [kx, ky] = at(302.4, 383.5);
  const knob = 72.5 * K;
  const [dx, dy] = at(153, 356);
  scene.add(
    `<g class="kick">${scene.sprite('machine', { x: LEFT, y: TOP, width: 390 * K, height: 456 * K })}`,
    ...pile(scene, weeks),
    // The front edge of the collar covers the bottom of the pile
    scene.sprite('dome-glass', { x: LEFT, y: TOP, width: 390 * K, height: 240 * K }),
    text(`Best week: ${Math.max(...weeks)}`, { x: dx, y: dy + 18, size: 62, fill: YELLOW, anchor: 'middle' }),
    `<g transform="translate(${kx} ${ky})"><g class="knob">${scene.sprite('knob', { x: -knob / 2, y: -knob / 2, width: knob, height: knob })}</g></g></g>`,
    text(count, { x: 62, y: 290, size: 290, fill: YELLOW }),
    text('contributions', { x: 66, y: 420, size: 108, fill: '#fff' }),
    text('in a year', { x: 66, y: 516, size: 108, fill: '#fff' }),
    ...['One capsule is a week.', 'The bigger, the busier.', 'Gold is my best one.'].map((line, i) =>
      text(line, { x: 68, y: 622 + i * 58, size: 40, fill: '#fff', font: 'body' }),
    ),
    prize(scene),
  );
  return scene;
}
