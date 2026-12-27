import { Scene, text, move, ease } from '../lib/svg.mjs';

// The drawings of the "Mini App taken apart" section of the site, one plate per layer.
const T = 12;
const LAYERS = [
  ['interface', 'Interface', 'React, TypeScript, Next.js'],
  ['motion', 'Animation', 'Canvas, Framer Motion, Three.js'],
  ['telegram', 'Telegram', 'Bot API, aiogram, Mini Apps'],
  ['server', 'Server', 'Python, Django, FastAPI, Go'],
  ['payments', 'Payments', 'Stars, TON, USDT'],
  ['data', 'Data', 'PostgreSQL, Redis'],
  ['deploy', 'Deploy', 'Docker, nginx, Grafana, VPN nodes'],
];
const SCALE = 0.74;
const PITCH = 158;
const TOP = 138;
const LEFT = 26;
const MIDDLE = 3;

/** A real screen of the GiftBoost claw game, laid into the plane of the phone */
function screen(scene) {
  const x = 0.09871 * 640;
  const y = 0.55029 * 456;
  const width = 0.34531 * 640;
  const height = 0.77193 * 456;
  const image = scene.sprite('screen', { width, height });
  return (
    `<clipPath id="glass"><rect width="${width}" height="${height}" rx="34"/></clipPath>` +
    `<g transform="translate(${LEFT} 0) scale(${SCALE}) translate(${x} ${y}) matrix(.8944 -.4472 .8944 .4472 0 0)" clip-path="url(#glass)">${image}</g>`
  );
}

export const stackAlt = `One Mini App, taken apart. ${LAYERS.map(([, name, items]) => `${name}: ${items}`).join('. ')}.`;

export function stack() {
  const scene = new Scene({ width: 1200, height: 1456, field: '#ecebf5', title: stackAlt });
  scene.add(text('One Mini App, taken apart', { x: 66, y: 146, size: 132 }));

  const plates = LAYERS.map(([id], i) => {
    // The stack is squeezed towards the middle plate and springs back from the bottom up
    const shift = (MIDDLE - i) * PITCH * 0.62;
    const at = 7.2 + (LAYERS.length - 1 - i) * 0.07;
    scene.track(`p${i}`, T, [
      [5, move(0, 0), ease.soft],
      [6.1, move(0, shift), ease.soft],
      [at, move(0, shift), 'cubic-bezier(.3,.9,.4,1)'],
      [at + 0.45, move(0, -shift * 0.09), ease.soft],
      [at + 0.8, move(0, shift * 0.03), ease.soft],
      [at + 1.05, move(0, 0)],
    ]);
    return (
      `<g transform="translate(0 ${TOP + i * PITCH})"><g class="p${i}">` +
      scene.drawing(`plate-${id}`, { x: LEFT, scale: SCALE, keepStyle: i === 0 }) +
      (i === 0 ? screen(scene) : '') +
      '</g></g>'
    );
  });
  const labels = LAYERS.map(([, name, items], i) => {
    const y = TOP + i * PITCH + 168;
    return text(name, { x: 500, y, size: 82 }) + text(items, { x: 500, y: y + 52, size: 40, font: 'body', fill: '#4a4d5c' });
  });
  scene.add(...plates.reverse(), ...labels);
  return scene;
}
