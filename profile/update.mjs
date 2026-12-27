import { readFileSync, writeFileSync } from 'node:fs';

// Refreshes data/stats.json from public pages. A source that does not answer or has changed
// its markup keeps its previous numbers: a stale picture is better than a broken one.
const LOGIN = 'LNX-USER';
const MIN_DAYS = 300;
const file = new URL('data/stats.json', import.meta.url);
const stats = JSON.parse(readFileSync(file, 'utf8'));

async function page(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.text();
}

const toNumber = (digits) => Number(digits.replace(/\D/g, ''));

async function audienceOf(bot) {
  const found = (await page(`https://t.me/${bot}`)).match(/([\d\s\u00a0]+)monthly users/);
  if (!found) throw new Error(`${bot}: no counter on the page`);
  return toNumber(found[1]);
}

async function yearOf(login) {
  const html = await page(`https://github.com/users/${login}/contributions`);
  const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
  const dates = new Map(
    [...html.matchAll(/<td[^>]*data-date="([^"]+)"[^>]*>/g)].map(([cell, date]) => [cell.match(/id="([^"]+)"/)?.[1], date]),
  );
  const days = [...html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g)]
    .filter(([, id]) => dates.has(id))
    .map(([, id, count]) => ({ date: dates.get(id), count: count === 'No' ? 0 : toNumber(count) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!total || days.length < MIN_DAYS) throw new Error('The contribution calendar was not recognised');

  const weeks = [];
  for (const { date, count } of days) {
    if (!weeks.length || new Date(date).getUTCDay() === 0) weeks.push(0);
    weeks[weeks.length - 1] += count;
  }
  return { total: toNumber(total[1]), weeks };
}

async function keepOnError(label, load, previous) {
  try {
    return await load();
  } catch (error) {
    console.warn(`${label}: keeping the previous value. ${error.message}`);
    return previous;
  }
}

stats.audience = await Promise.all(
  stats.audience.map(async ({ bot, users }) => ({ bot, users: await keepOnError(bot, () => audienceOf(bot), users) })),
);
stats.year = await keepOnError('contributions', () => yearOf(LOGIN), stats.year);
stats.updated = new Date().toISOString().slice(0, 10);
writeFileSync(file, `${JSON.stringify(stats, null, 2)}\n`);
console.log(stats.updated, stats.audience.map(({ bot, users }) => `${bot} ${users}`).join(', '), stats.year.total);
