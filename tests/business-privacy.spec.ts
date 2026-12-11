import { test, expect } from '@playwright/test';

// The English notice for the Irish businesses our letters go to (Marveen 11805). It is reached from the letter
// alone, speaks to Irish businesses only, and names every provider the data goes to.

const PATH = '/en/business-privacy';

test('the notice is in English, not indexed, and names itself as its own address', async ({ page }) => {
  const response = await page.goto(PATH);
  expect(response?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy notice for businesses we contact');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  // the layout lets Googlebot in by name; that line must not come along
  await expect(page.locator('meta[name="googlebot"]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${PATH}$`));
});

test('nothing leads to it from the home page or the sitemap', async ({ page, request }) => {
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('business-privacy');
  for (const home of ['/', '/en']) {
    await page.goto(home);
    await expect(page.locator('a[href*="business-privacy"]')).toHaveCount(0);
  }
});

test('the text is for Irish businesses: no British register, law or authority', async ({ page }) => {
  await page.goto(PATH);
  const text = await page.locator('article').innerText();
  expect(text).not.toMatch(/\bUK\b|United Kingdom|Companies House|Information Commissioner|ico\.org/);
  expect(text).toContain('Data Protection Commission');
  for (const kept of ['12 months from our last message', '2 years from the last contact', 'for as long as we send marketing messages']) expect(text).toContain(kept);
  expect(text).not.toMatch(/TO BE CONFIRMED|within 30 days/);
  const providers = await page.locator('section', { has: page.getByRole('heading', { name: 'Who receives it' }) }).getByRole('listitem').allInnerTexts();
  expect(providers.map((line) => line.split(/, | for /)[0])).toEqual(['Google', 'Anthropic', 'Microsoft (OneDrive) and GitHub', 'Telegram']);
  await expect(page.getByTestId('right-to-object')).toContainText('You can object at any time');
});

test('the other languages of the switcher lead to the site\'s own privacy notice, not to a missing page', async ({ request }) => {
  for (const [from, to] of [['/business-privacy', '/adatvedelmi-nyilatkozat'], ['/de/business-privacy', '/de/adatvedelmi-nyilatkozat']]) {
    const r = await request.get(from, { maxRedirects: 0 });
    expect(r.status(), from).toBe(307);
    expect(new URL(r.headers().location, 'http://x').pathname).toBe(to);
    expect((await request.get(to)).status(), to).toBe(200);
  }
});

for (const width of [320, 390, 768, 1024, 1280]) {
  test(`at ${width} px nothing sticks out sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(PATH);
    const out = await page.evaluate(() =>
      [...document.querySelectorAll('article, article *')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.left < 0 || r.right > document.documentElement.clientWidth + 0.5);
      }).length,
    );
    expect(out).toBe(0);
  });
}
