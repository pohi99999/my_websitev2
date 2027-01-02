import { test, expect, type BrowserContext, type Page } from '@playwright/test';

// On a slow phone the cookie banner stands there for seconds before the page's scripts run. A click on it in that time
// has to count, as exactly what the visitor chose, and no counter may start and no cookie be set without "Elfogadom".
// The page's scripts are held back here until the test lets them go; nothing reaches another host. The page is asked for
// under the live name, because Google Analytics is only in the page there.

test.use({ serviceWorkers: 'block' });

async function slowScripts(context: BrowserContext) {
  const outside: string[] = [];
  let letGo = () => {};
  const arrived = new Promise<void>((resolve) => { letGo = resolve; });
  await context.route((url) => url.hostname !== 'localhost' && url.hostname !== '127.0.0.1', (route) => {
    outside.push(new URL(route.request().url()).hostname);
    return route.abort();
  });
  await context.route((url) => url.hostname === 'localhost' || url.hostname === '127.0.0.1', async (route) => {
    const request = route.request();
    if (request.resourceType() !== 'document') return route.fallback();
    return route.fulfill({ response: await context.request.get(request.url(), { headers: { ...request.headers(), host: 'www.pohankaestarsa.com' } }) });
  });
  await context.route(/\/_next\/static\/.*\.js/, async (route) => {
    await arrived;
    await route.continue().catch(() => {}); // the test may be over by then
  });
  return { outside, letGo };
}

const banner = (page: Page) => page.locator('#cookie-consent');
// the server itself remembers the page's language in `site-language`
const otherCookies = async (context: BrowserContext) => (await context.cookies()).map((c) => c.name).filter((name) => name !== 'site-language');
const stored = (page: Page) => page.evaluate(() => window.localStorage.getItem('pt-cookie-consent'));
// the form's button is live once the scripts have run, and the counters start with the same render
async function scriptsHaveRun(page: Page) {
  await expect(page.locator('#contact-form form button[type=submit]')).toBeEnabled();
  await page.waitForTimeout(500);
}

for (const [path, button, value] of [
  ['/', 'Csak a szükségesek', 'necessary'],
  ['/', 'Elfogadom', 'all'],
  ['/en', 'Necessary only', 'necessary'],
  ['/en', 'Accept', 'all'],
  ['/de', 'Nur notwendige', 'necessary'],
  ['/de', 'Akzeptieren', 'all'],
] as const) {
  test(`${path}: "${button}" before the scripts run is kept as "${value}"`, async ({ page, context }) => {
    const { outside, letGo } = await slowScripts(context);
    await page.goto(path, { waitUntil: 'commit' });
    await banner(page).getByRole('button', { name: button }).click();
    await expect(banner(page)).toBeHidden();
    expect(await stored(page)).toBe(value);
    expect(outside).toEqual([]);

    letGo();
    await scriptsHaveRun(page);
    await expect(banner(page)).toHaveCount(0);
    expect(await stored(page)).toBe(value);
    if (value === 'all') await expect.poll(() => outside).toContain('www.googletagmanager.com');
    else expect(outside).toEqual([]);
    expect(await otherCookies(context)).toEqual([]);
  });
}

test('without a choice nothing is stored and no counter starts; only a real click on a button is a choice', async ({ page, context }) => {
  const { outside, letGo } = await slowScripts(context);
  await page.goto('/', { waitUntil: 'commit' });
  await banner(page).locator('p').click({ position: { x: 5, y: 5 } });
  // a script's click is not the visitor's
  await banner(page).getByRole('button', { name: 'Elfogadom' }).evaluate((b: HTMLElement) => b.click());
  await expect(banner(page)).toBeVisible();
  expect(await stored(page)).toBeNull();

  letGo();
  await scriptsHaveRun(page);
  await expect(banner(page)).toBeVisible();
  expect(await stored(page)).toBeNull();
  expect(outside).toEqual([]);
  expect(await otherCookies(context)).toEqual([]);
});

test('a refusal before the scripts run can be changed later with the settings button', async ({ page, context }) => {
  const { outside, letGo } = await slowScripts(context);
  await page.goto('/adatvedelmi-nyilatkozat', { waitUntil: 'commit' });
  await banner(page).getByRole('button', { name: 'Csak a szükségesek' }).press('Enter'); // from the keyboard
  await expect(banner(page)).toBeHidden();
  letGo();
  await expect(banner(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Süti-beállítások módosítása' }).click();
  await expect(banner(page)).toBeVisible();
  expect(await stored(page)).toBeNull();
  expect(outside).toEqual([]);
  await banner(page).getByRole('button', { name: 'Elfogadom' }).click();
  await expect(banner(page)).toHaveCount(0);
  expect(await stored(page)).toBe('all');
  await expect.poll(() => outside).toContain('www.googletagmanager.com');
});
