import { test, expect, type BrowserContext, type Page } from '@playwright/test';
import { spawn, type ChildProcess } from 'node:child_process';
import { campaignOnly, trackedUrl } from '../app/lib/trackedUrl';

// The visitor counters must not get a name or an e-mail address that got into the page address; the utm_ marks stay.
// Both counters run only on the live site, so this starts its own server with the Vercel one on, and shows it in the
// browser under the live address. Every request is answered here, nothing reaches the live site or a counter. The two
// counter scripts are short stand-ins that read the address the way the real ones do.

const LIVE = 'https://www.pohankaestarsa.com';
const DIRTY = 'name=Teszt+Elek&email=teszt%40example.com&utm_source=hirlevel&utm_campaign=januar';
const CLEAN = `${LIVE}/kapcsolat?utm_source=hirlevel&utm_campaign=januar`;

const VERCEL_SCRIPT = `
  let change = (e) => e;
  const send = (type, name) => {
    const event = change({ type, url: location.href });
    if (event) fetch('/_vercel/insights/' + type, { method: 'POST', keepalive: true, body: JSON.stringify({ o: event.url, en: name }) });
  };
  window.va = (kind, data) => {
    if (kind === 'beforeSend') change = data;
    if (kind === 'pageview') send('view');
    if (kind === 'event') send('event', data.name);
  };
  (window.vaq || []).forEach(([kind, data]) => window.va(kind, data));`;

// like gtag.js: the address bar at loading and at every page change; page_referrer from the config, or the browser's
const GTAG_SCRIPT = `
  const config = [...window.dataLayer].map((a) => [...a]).find((a) => a[0] === 'config');
  const hit = (dl, dr) => navigator.sendBeacon('https://www.google-analytics.com/g/collect?' + new URLSearchParams({ tid: config[1], dl, dr }));
  let last = location.href;
  hit(last, config[2]?.page_referrer ?? document.referrer);
  const changed = () => { if (location.href !== last) { hit(location.href, last); last = location.href; } };
  for (const m of ['pushState', 'replaceState']) { const f = history[m].bind(history); history[m] = (...a) => { f(...a); changed(); }; }
  addEventListener('popstate', changed);`;

let server: ChildProcess;
let origin = '';

test.beforeAll(async () => {
  const port = 3460 + test.info().parallelIndex;
  origin = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port)], { env: { ...process.env, VERCEL: '1' }, stdio: 'ignore' });
  await expect.poll(() => fetch(origin).then((r) => r.status, () => 0), { timeout: 25_000 }).toBe(200);
});
test.afterAll(async () => {
  const gone = new Promise((done) => server.once('exit', done));
  server.kill();
  await gone; // the next worker may need the same port
});

// the page may still be fetching the next pages in the background when a test ends
test.afterEach(({ context }) => context.unrouteAll({ behavior: 'ignoreErrors' }));

test.use({ serviceWorkers: 'block' });

type Hits = { vercel: { o: string; en?: string }[]; google: { dl: string; dr: string }[]; all: string[] };

async function liveSite(context: BrowserContext): Promise<Hits> {
  const hits: Hits = { vercel: [], google: [], all: [] };
  await context.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname.startsWith('/_vercel/insights/') && request.method() === 'POST') {
      hits.vercel.push(JSON.parse(request.postData()!));
      hits.all.push(request.postData()!);
      return route.fulfill({ body: 'OK' });
    }
    if (url.pathname === '/_vercel/insights/script.js') return route.fulfill({ contentType: 'text/javascript', body: VERCEL_SCRIPT });
    if (url.pathname === '/gtag/js') return route.fulfill({ contentType: 'text/javascript', body: GTAG_SCRIPT });
    if (url.pathname === '/g/collect') {
      hits.google.push({ dl: url.searchParams.get('dl')!, dr: url.searchParams.get('dr')! });
      hits.all.push(decodeURIComponent(url.search));
      return route.fulfill({ status: 204 });
    }
    if (url.origin !== LIVE || url.pathname.startsWith('/api/')) return route.fulfill({ status: 204 });
    const response = await context.request.get(`${origin}${url.pathname}${url.search}`, { headers: { ...request.headers(), host: 'www.pohankaestarsa.com' } });
    return route.fulfill({ response });
  });
  return hits;
}

const accept = (page: Page) => page.locator('#cookie-consent').getByRole('button', { name: 'Elfogadom' }).click();
const toAbout = async (page: Page) => {
  // in the page on a phone too, only hidden behind the menu
  await page.locator('header a[href="/rolunk"]').first().evaluate((a: HTMLElement) => a.click());
  await page.waitForURL('**/rolunk');
};
const noPersonalData = (hits: Hits) => expect(hits.all.filter((h) => /Teszt|example\.com/i.test(h))).toEqual([]);

test('the address the counters may see keeps only the utm_ marks', () => {
  expect(trackedUrl(`${LIVE}/kapcsolat?${DIRTY}#urlap`)).toBe(CLEAN);
  expect(campaignOnly(`${LIVE}/kapcsolat?${DIRTY}#urlap`)).toBe(`${CLEAN}#urlap`);
  expect(trackedUrl(`${LIVE}/rolunk`)).toBe(`${LIVE}/rolunk`);
  expect(trackedUrl('')).toBe('');
});

test('no name or e-mail goes out, the utm_ marks do: loading, event, next page, back', async ({ page, context }) => {
  const hits = await liveSite(context);
  await page.goto(`${LIVE}/kapcsolat?${DIRTY}`);
  await expect.poll(() => hits.vercel.length).toBe(1);
  expect(hits.vercel[0].o).toBe(CLEAN);
  expect(hits.google).toEqual([]); // not before the visitor agrees

  await accept(page);
  await expect.poll(() => hits.google).toEqual([{ dl: CLEAN, dr: '' }]);
  // the call every tracked click and form on the site ends in
  await page.evaluate(() => (window as unknown as { va: (kind: string, data: object) => void }).va('event', { name: 'proba' }));
  await expect.poll(() => hits.vercel.find((h) => h.en === 'proba')?.o).toBe(CLEAN);

  await toAbout(page);
  await expect.poll(() => hits.google.at(-1)).toEqual({ dl: `${LIVE}/rolunk`, dr: CLEAN });
  await page.goBack();
  // the previous page is /rolunk, or none when the browser loaded the page again
  await expect.poll(() => hits.google.length).toBe(3);
  expect(hits.google[2].dl).toBe(CLEAN);
  expect(['', `${LIVE}/rolunk`]).toContain(hits.google[2].dr);
  await expect(page.locator('#contact-name')).toBeVisible();
  noPersonalData(hits);
});

test('agreeing only on the second page: neither the page before it nor going back to it gives the data away', async ({ page, context }) => {
  const hits = await liveSite(context);
  await page.goto(`${LIVE}/kapcsolat?${DIRTY}`);
  await expect(page.locator('#cookie-consent')).toBeVisible();
  // a full page load: the browser itself keeps the address as the previous page
  await page.goto(`${LIVE}/blog`, { referer: `${LIVE}/kapcsolat?${DIRTY}` });
  expect(await page.evaluate(() => document.referrer)).toContain('example.com');
  await accept(page);
  await expect.poll(() => hits.google).toEqual([{ dl: `${LIVE}/blog`, dr: CLEAN }]);
  // a visitor who agreed earlier comes back to the same address
  await page.goto(`${LIVE}/kapcsolat?${DIRTY}`);
  await expect.poll(() => hits.google.at(-1)?.dl).toBe(CLEAN);
  noPersonalData(hits);
});
