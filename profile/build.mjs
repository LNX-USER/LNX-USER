import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { contact } from './scenes/contact.mjs';
import { hero } from './scenes/hero.mjs';
import { hook } from './scenes/hook.mjs';
import { link, work } from './scenes/parts.mjs';
import { stack } from './scenes/stack.mjs';
import { year } from './scenes/year.mjs';

// node profile/build.mjs [name ...]: draws the pictures of README.md into assets/
const out = new URL('../assets/', import.meta.url);
const stats = JSON.parse(readFileSync(new URL('data/stats.json', import.meta.url), 'utf8'));

const scenes = {
  hero,
  hook: () => hook(stats),
  stack,
  year: () => year(stats),
  contact,
  'link-site': () => link('site'),
  'link-telegram': () => link('telegram'),
  'link-channel': () => link('channel'),
  'work-redo': () => work('redo'),
  'work-shadow': () => work('shadow'),
  'work-roulette': () => work('roulette'),
};

mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
for (const [name, draw] of Object.entries(scenes)) {
  if (only.length && !only.includes(name)) continue;
  const svg = String(draw());
  writeFileSync(new URL(`${name}.svg`, out), svg);
  console.log(name.padEnd(16), `${Math.round(svg.length / 1024)} KB`);
}
