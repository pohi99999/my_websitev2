import { test, expect, type Page } from '@playwright/test';

// A slow phone shows the form before the page's scripts arrive. Sending it then was the browser's own GET: the
// message was lost, and the name and the e-mail address went into the page address. The scripts are held back here,
// and every /api call is answered in the browser, so nothing ever leaves it.

const LOADING = { hu: 'Betöltés…', en: 'Loading…', de: 'Lädt…' };
type Language = keyof typeof LOADING;
const ALL: Language[] = ['hu', 'en', 'de'];

const CONTACT = { name: 'Teszt Elek', email: 'teszt@example.com' };

// typed: what the visitor fills in before the scripts arrive; api: where the form sends, null if it only steps on
const FORMS: { path: string; form: string; typed: Record<string, string>; api: string | null; languages: Language[] }[] = [
  { path: '/', form: '#contact-form form', typed: { ...CONTACT, business: 'teszt-szoveg' }, api: '/api/contact', languages: ALL },
  { path: '/', form: 'form:has(#configurator-text)', typed: { configurator: 'teszt-szoveg' }, api: '/api/chat', languages: ALL },
  { path: '/kapcsolat', form: 'form:has(#contact-name)', typed: { ...CONTACT, business: 'teszt-szoveg' }, api: '/api/contact', languages: ALL },
  // the English and the German services page has no form
  { path: '/szolgaltatasok', form: 'form:has(#project_description)', typed: { ...CONTACT, project_description: 'teszt-szoveg' }, api: '/api/contact', languages: ['hu'] },
  { path: '/hatekonysagi-audit', form: 'form:has(#industry)', typed: {}, api: null, languages: ALL },
];

function address(language: Language, path: string) {
  if (language === 'hu') return path;
  return path === '/' ? `/${language}` : `/${language}${path}`;
}

// without the transforms: the button grows a little under the mouse
const layoutSize = (e: HTMLElement) => [e.offsetWidth, e.offsetHeight];

async function holdScripts(page: Page) {
  let release = () => {};
  const released = new Promise<void>((resolve) => { release = resolve; });
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await released;
    await route.continue().catch(() => {});
  });
  return release;
}

// Answers the /api calls and notes them, with every page load of the main frame.
async function watch(page: Page) {
  const sent: { path: string; body: string }[] = [];
  const pageLoads: string[] = [];
  await page.route('**/api/**', async (route) => {
    sent.push({ path: new URL(route.request().url()).pathname, body: route.request().postData() ?? '' });
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) pageLoads.push(`${request.method()} ${request.url()}`);
  });
  return { sent, pageLoads };
}

for (const { path, form: formSelector, typed, api, languages } of FORMS) {
  for (const language of languages) {
    const url = address(language, path);

    test(`${url} ${formSelector}: waits for the scripts, then sends what was typed before them`, async ({ page }) => {
      const release = await holdScripts(page);
      const { sent, pageLoads } = await watch(page);

      await page.goto(url, { waitUntil: 'commit' });
      const form = page.locator(formSelector);
      const submit = form.locator('button[type="submit"]');
      await expect(submit).toBeVisible();
      for (const [name, value] of Object.entries(typed)) await form.locator(`[name="${name}"]`).fill(value);
      const need = form.locator('select[name="need"]');
      const chosen = (await need.count()) ? (await need.selectOption({ index: 1 }))[0] : null;
      if (!api) {
        await form.locator('#industry').selectOption({ index: 1 });
        await form.locator('input[name="size"]').first().check();
      }

      // the button is off, and says why
      await expect(submit).toBeDisabled();
      await expect(submit.getByText(LOADING[language], { exact: true })).toBeVisible();
      await expect(submit.locator('.form-wait-label')).toBeHidden();
      // the words fit the button, and the button has its final size
      const size = await submit.evaluate(layoutSize);
      const box = (await submit.boundingBox())!;
      const words = (await submit.getByText(LOADING[language], { exact: true }).boundingBox())!;
      expect(words.x).toBeGreaterThanOrEqual(box.x);
      expect(words.x + words.width).toBeLessThanOrEqual(box.x + box.width);
      // neither Enter in a field nor a click sends it
      if (typed.name) await form.locator('input[name="name"]').press('Enter');
      await submit.click({ force: true });
      await page.waitForTimeout(300);
      expect(pageLoads).toHaveLength(1);
      expect(new URL(page.url()).search).toBe('');
      expect(sent).toEqual([]);

      release();
      await expect(submit).toBeEnabled();
      await expect(submit.getByText(LOADING[language], { exact: true })).toHaveCount(0);

      expect(await submit.evaluate(layoutSize)).toEqual(size);

      // what the visitor typed while waiting is still there, and it is what goes out, once
      for (const [name, value] of Object.entries(typed)) await expect(form.locator(`[name="${name}"]`)).toHaveValue(value);
      if (chosen) await expect(need).toHaveValue(chosen);
      await submit.click();
      if (api) {
        await expect.poll(() => sent.filter((s) => s.path === api).length).toBe(1);
        const { body } = sent.find((s) => s.path === api)!;
        for (const value of Object.values(typed)) expect(body).toContain(value);
      } else {
        await expect(page.locator('#pain_points')).toBeVisible();
      }
      expect(pageLoads).toHaveLength(1);
      expect(new URL(page.url()).search).toBe('');
    });

    // The second lock: if a send gets through without the scripts, the data is not in the address.
    test(`${url} ${formSelector}: a send without the scripts leaves the address clean`, async ({ page }) => {
      const release = await holdScripts(page);
      const { pageLoads } = await watch(page);
      await page.goto(url, { waitUntil: 'commit' });
      const form = page.locator(formSelector);
      await expect(form.locator('button[type="submit"]')).toBeVisible();
      for (const [name, value] of Object.entries(typed)) await form.locator(`[name="${name}"]`).fill(value);
      await form.evaluate((f: HTMLFormElement) => HTMLFormElement.prototype.submit.call(f));
      await expect.poll(() => pageLoads.length).toBe(2);
      expect(pageLoads[1]).toMatch(/^POST /);
      expect(pageLoads[1]).not.toContain('?');
      release(); // or closing the page waits for the held requests
    });
  }
}

// The Brunella demo form is drawn by the scripts, so it cannot be sent before them.
for (const language of ALL) {
  const url = address(language, '/portfolio/brunella-bas');
  test(`${url}: the demo form is not in the server HTML, and sends after loading`, async ({ page, request }) => {
    expect(await (await request.get(url)).text()).not.toContain('name="company"');
    const { sent, pageLoads } = await watch(page);
    await page.goto(url);
    const form = page.locator('form:has([name="company"])');
    await expect(form).toHaveAttribute('method', 'post');
    for (const [name, value] of Object.entries({ ...CONTACT, task: 'teszt-szoveg' })) await form.locator(`[name="${name}"]`).fill(value);
    await form.locator('button[type="submit"]').click();
    await expect.poll(() => sent.filter((s) => s.path === '/api/contact').length).toBe(1);
    expect(sent.find((s) => s.path === '/api/contact')!.body).toContain(CONTACT.email);
    expect(pageLoads).toHaveLength(1);
    expect(new URL(page.url()).search).toBe('');
  });
}
