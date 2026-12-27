import { Scene, text, move, ease, INK } from '../lib/svg.mjs';

const LINKS = {
  site: { label: 'Website', field: '#b9a5ff' },
  telegram: { label: 'Telegram', field: '#ffc91f' },
  channel: { label: 'Dev channel', field: '#ff5a2b' },
};

export function link(id) {
  const { label, field } = LINKS[id];
  const scene = new Scene({ width: 400, height: 112, field, title: label });
  scene.add(text(label, { x: 200, y: 75, size: 50, font: 'body', anchor: 'middle' }));
  return String(scene).replace('rx="40"', 'rx="56"');
}

const WORKS = {
  redo: { title: ['Gates', 'of Redo'], project: 'GiftBoost', field: '#ffd23f', ink: INK, delay: 0 },
  shadow: { title: ['Mortis', 'Shadow'], project: 'MortisGame', field: '#ff4fc3', ink: INK, delay: 1.3 },
  roulette: { title: ['Mortis', 'Roulette'], project: 'MortisGame', field: '#b9a5ff', ink: INK, delay: 2.6 },
};

/** A poster of one work: a real screen in a phone that rises a little and settles */
export function work(id) {
  const { title, project, field, ink, delay } = WORKS[id];
  const scene = new Scene({ width: 400, height: 640, field, title: `${title.join(' ')}, ${project}` });
  scene.track('rise', 4, [[0, move(0, 0), ease.soft], [2, move(0, -14), ease.soft], [4, move(0, 0)]], { delay: -delay });
  scene.add(
    text(title[0], { x: 30, y: 98, size: 104, fill: ink }),
    text(title[1], { x: 30, y: 184, size: 104, fill: ink }),
    '<g class="rise"><clipPath id="phone"><rect x="55" y="232" width="290" height="628" rx="36"/></clipPath>',
    `<rect x="45" y="222" width="310" height="648" rx="46" fill="${INK}"/><g clip-path="url(#phone)">`,
    scene.sprite(`work-${id}`, { x: 55, y: 232, width: 290, height: 628 }),
    '</g></g>',
  );
  return scene;
}
