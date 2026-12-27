import { readFileSync } from 'node:fs';

const here = (path) => new URL(`../${path}`, import.meta.url);
const glyphs = JSON.parse(readFileSync(here('data/glyphs.json'), 'utf8'));

export const INK = '#14181f';
export const round = (value) => Math.round(value * 100) / 100;

// Letters are drawn as outlines: a font inside an <img> SVG does not load in every browser.
const TRACKING = { display: -0.012, body: -0.01 };

export function textWidth(string, size, font = 'display') {
  const { upm, glyphs: set } = glyphs[font];
  const units = [...string].reduce((sum, char) => sum + glyphOf(set, char)[0], 0);
  return (units / upm + TRACKING[font] * (string.length - 1)) * size;
}

function glyphOf(set, char) {
  if (!set[char]) throw new Error(`No glyph for "${char}": add it to data/glyphs.json`);
  return set[char];
}

/** One line of text; `y` is the baseline, `anchor` is start, middle or end */
export function text(string, { x, y, size, fill = INK, font = 'display', anchor = 'start' }) {
  const { upm, glyphs: set } = glyphs[font];
  const scale = size / upm;
  const shift = { start: 0, middle: 0.5, end: 1 }[anchor] * textWidth(string, size, font);
  let pen = 0;
  const letters = [...string].map((char) => {
    const [advance, d] = glyphOf(set, char);
    const letter = d ? `<path transform="translate(${round(pen)} 0)" d="${d}"/>` : '';
    pen += advance + TRACKING[font] * upm;
    return letter;
  });
  return `<g fill="${fill}" transform="translate(${round(x - shift)} ${round(y)}) scale(${scale.toFixed(4)} ${(-scale).toFixed(4)})">${letters.join('')}</g>`;
}

const dataUri = (name) =>
  `data:image/webp;base64,${readFileSync(here(`art/${name}.webp`)).toString('base64')}`;

/** Collects sprites (each embedded once) and keyframes of one picture */
export class Scene {
  constructor({ width, height, field, title }) {
    Object.assign(this, { width, height, field, title });
    this.sprites = new Map();
    this.css = [];
    this.body = [];
  }

  /** `width`/`height` are the size on the canvas; the sprite is embedded once and reused */
  sprite(name, { x = 0, y = 0, width, height, extra = '' }) {
    const id = `s-${name}`;
    if (!this.sprites.has(name)) {
      this.sprites.set(name, { width, height, id });
    }
    const base = this.sprites.get(name);
    const scale = width / base.width;
    const size = Math.abs(scale - 1) < 1e-6 ? '' : ` scale(${scale.toFixed(4)})`;
    return `<use href="#${id}" transform="translate(${round(x)} ${round(y)})${size}"${extra}/>`;
  }

  /** Inlines an SVG drawing; ids get a prefix so that several drawings can share a page */
  drawing(name, { x = 0, y = 0, scale = 1, keepStyle = true }) {
    const source = readFileSync(here(`art/${name}.svg`), 'utf8');
    const [vx, vy] = source.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    let inner = source
      .replace(/^[\s\S]*?<svg[^>]*>/, '')
      .replace(/<\/svg>\s*$/, '')
      .replace(/<title[\s\S]*?<\/title>/, '')
      .replace(/id="([^"]+)"/g, `id="${name}-$1"`)
      .replace(/href="#([^"]+)"/g, `href="#${name}-$1"`)
      .replace(/url\(#([^)]+)\)/g, `url(#${name}-$1)`);
    if (!keepStyle) inner = inner.replace(/<style>[\s\S]*?<\/style>/, '');
    return `<g transform="translate(${round(x)} ${round(y)}) scale(${scale}) translate(${-vx} ${-vy})">${inner}</g>`;
  }

  /**
   * Keyframes from a list of [second, transform or opacity, easing to the next key].
   * Returns the class that plays them.
   */
  track(name, duration, keys, { property = 'transform', origin = '0 0', delay = 0 } = {}) {
    const first = keys[0];
    const last = keys.at(-1);
    const all = [
      ...(first[0] > 0 ? [[0, first[1]]] : []),
      ...keys,
      ...(last[0] < duration ? [[duration, last[1]]] : []),
    ];
    const frames = all.map(([at, value, ease = 'linear']) => {
      const percent = ((at / duration) * 100).toFixed(3).replace(/\.?0+$/, '') || '0';
      return `${percent}%{${property}:${value};animation-timing-function:${ease}}`;
    });
    const offset = delay ? ` ${delay}s` : '';
    this.css.push(
      `@keyframes ${name}{${frames.join('')}}`,
      `.${name}{${property}:${first[1]};transform-origin:${origin};animation:${name} ${duration}s infinite${offset}}`,
    );
    return name;
  }

  add(...parts) {
    this.body.push(...parts);
  }

  toString() {
    const { width, height, field, title } = this;
    const defs = [...this.sprites].map(
      ([name, { id, width: w, height: h }]) =>
        `<image id="${id}" width="${round(w)}" height="${round(h)}" preserveAspectRatio="none" href="${dataUri(name)}"/>`,
    );
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">`,
      `<title>${title}</title>`,
      `<style>${this.css.join('')}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>`,
      `<defs><clipPath id="card"><rect width="${width}" height="${height}" rx="40"/></clipPath>${defs.join('')}</defs>`,
      `<g clip-path="url(#card)"><rect width="${width}" height="${height}" fill="${field}"/>`,
      ...this.body,
      '</g></svg>\n',
    ].join('');
  }
}

export const move = (x, y) => `translate(${round(x)}px,${round(y)}px)`;
export const turn = (deg) => `rotate(${round(deg)}deg)`;

export const ease = {
  soft: 'cubic-bezier(.45,0,.55,1)',
  out: 'cubic-bezier(.2,.7,.3,1)',
  fall: 'cubic-bezier(.5,0,.9,.6)',
  pop: 'cubic-bezier(.3,1.6,.5,1)',
  hold: 'step-end',
};
