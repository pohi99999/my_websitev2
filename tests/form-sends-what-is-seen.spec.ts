import { test, expect, type Page } from '@playwright/test';

// A field can show a text React does not know of: an autofill while the page is still starting up does this now and
// then. The form then used to send the empty state and still thank the visitor. Here that is made on purpose, without
// luck: the value is set the way React itself does it, so React takes it for its own and calls no onChange.
// Every /api call is answered in the browser, nothing leaves it.

const CONTACT = { name: 'Teszt Elek', email: 'teszt@example.com' };
type Language = 'hu' | 'en' | 'de';
const ALL: Language[] = ['hu', 'en', 'de'];

const FORMS: { path: string; form: string; fields: Record<string, string>; choice?: string; api: string; languages: Language[] }[] = [
  { path: '/', form: '#contact-form form', fields: { ...CONTACT, business: 'teszt-szoveg' }, choice: '#home-contact-challenge', api: '/api/contact', languages: ALL },
  { path: '/', form: 'form:has(#configurator-text)', fields: { configurator: 'teszt-szoveg' }, api: '/api/chat', languages: ALL },
  { path: '/kapcsolat', form: 'form:has(#contact-name)', fields: { ...CONTACT, business: 'teszt-szoveg' }, choice: '#contact-need', api: '/api/contact', languages: ALL },
  { path: '/szolgaltatasok', form: 'form:has(#project_description)', fields: { ...CONTACT, project_description: 'teszt-szoveg' }, choice: '#budget', api: '/api/contact', languages: ['hu'] },
];

function address(language: Language, path: string) {
  if (language === 'hu') return path;
  return path === '/' ? `/${language}` : `/${language}${path}`;
}

async function watch(page: Page) {
  const sent: { path: string; body: string }[] = [];
  await page.route('**/api/**', async (route) => {
    sent.push({ path: new URL(route.request().url()).pathname, body: route.request().postData() ?? '' });
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });
  return async (path: string) => {
    await expect.poll(() => sent.filter((s) => s.path === path).length).toBe(1);
    return Object.values(JSON.parse(sent.find((s) => s.path === path)!.body) as Record<string, string>).join('\n');
  };
}

// Sets the value behind React's back. `events`: the browser tells about it (an autofill does), or it does not.
async function setUnseen(page: Page, selector: string, value: string | number, events: boolean) {
  return page.locator(selector).first().evaluate((e, { value, events }) => {
    const field = e as HTMLInputElement | HTMLSelectElement;
    if (field instanceof HTMLSelectElement) field.selectedIndex = Number(value);
    else if (field.type === 'radio') field.checked = true;
    else field.value = String(value);
    if (events) for (const type of ['input', 'change']) field.dispatchEvent(new Event(type, { bubbles: true }));
    return field instanceof HTMLSelectElement ? { value: field.value, label: field.options[field.selectedIndex].text } : { value: field.value, label: '' };
  }, { value, events });
}

// React ignores every event while it is in the middle of a commit. A submit in that moment used to be the browser's own:
// the page loaded again and the message was lost. Here React is made deaf to the form for a while.
for (const { path, form, fields, api, languages } of FORMS) {
  for (const language of languages) {
    const url = address(language, path);
    test(`${url} ${form}: a submit React did not hear is sent once, and the page stays`, async ({ page }) => {
      const pageLoads: string[] = [];
      page.on('request', (request) => {
        if (request.isNavigationRequest() && request.frame() === page.mainFrame()) pageLoads.push(request.method());
      });
      let sent = 0;
      page.on('request', (request) => { if (new URL(request.url()).pathname === api) sent++; });
      const body = await watch(page);
      await page.goto(url);
      const submit = page.locator(`${form} button[type="submit"]`);
      await expect(submit).toBeEnabled();
      for (const [name, value] of Object.entries(fields)) await page.locator(`${form} [name="${name}"]`).fill(value);
      const wasDeaf = await page.locator(form).evaluate((e) => {
        const marked = e as unknown as Record<string, unknown>;
        const keys = Object.keys(e).filter((k) => k.startsWith('__react'));
        const kept = keys.map((k) => marked[k]);
        for (const k of keys) delete marked[k];
        (window as unknown as { hearAgain: () => void }).hearAgain = () => keys.forEach((k, i) => { marked[k] = kept[i]; });
        return keys.length;
      });
      expect(wasDeaf).toBeGreaterThan(0);
      await submit.click();
      await submit.click({ force: true }); // an impatient second click
      expect(sent).toBe(0);
      await page.evaluate(() => (window as unknown as { hearAgain: () => void }).hearAgain());
      const text = await body(api);
      for (const value of Object.values(fields)) expect(text).toContain(value);
      await page.waitForTimeout(500);
      expect(sent).toBe(1);
      expect(pageLoads).toEqual(['GET']);
    });
  }
}

for (const events of [true, false]) {
  const how = events ? 'with' : 'without';

  for (const { path, form, fields, choice, api, languages } of FORMS) {
    for (const language of languages) {
      const url = address(language, path);
      test(`${url} ${form}: sends the values React missed, ${how} an event`, async ({ page }) => {
        const body = await watch(page);
        await page.goto(url);
        const submit = page.locator(`${form} button[type="submit"]`);
        await expect(submit).toBeEnabled();
        for (const [name, value] of Object.entries(fields)) await setUnseen(page, `${form} [name="${name}"]`, value, events);
        const chosen = choice ? await setUnseen(page, choice, 2, events) : null;
        if (events && fields.email) {
          // the next render must not empty the others
          await page.locator(`${form} [name="email"]`).fill('masik@example.com');
          for (const name of Object.keys(fields).filter((n) => n !== 'email')) {
            await expect(page.locator(`${form} [name="${name}"]`)).toHaveValue(fields[name]);
          }
          await expect(page.locator(choice!)).toHaveValue(chosen!.value);
        }
        await submit.click();
        const text = await body(api);
        for (const [name, value] of Object.entries(fields)) expect(text).toContain(events && name === 'email' ? 'masik@example.com' : value);
        if (chosen) expect(text.includes(chosen.label) || text.includes(chosen.value)).toBe(true);
      });
    }
  }

  for (const language of ALL) {
    const url = address(language, '/hatekonysagi-audit');
    test(`${url}: every step sends the values React missed, ${how} an event`, async ({ page }) => {
      const body = await watch(page);
      await page.goto(url);
      const submit = page.locator('form:has(#industry, #pain_points, #email) button[type="submit"]');
      await expect(submit).toBeEnabled();
      const expected: string[] = [];
      for (const [select, radio] of [['#industry', 'input[name="size"]'], ['#pain_points', 'input[name="goals"]']]) {
        expected.push((await setUnseen(page, select, 2, events)).value, (await setUnseen(page, radio, '', events)).value);
        await submit.click();
        await expect(page.locator(select)).toHaveCount(0);
      }
      for (const [name, value] of Object.entries(CONTACT)) await setUnseen(page, `#${name}`, value, events);
      await submit.click();
      const text = await body('/api/lead-magnet-audit');
      for (const value of [...expected, ...Object.values(CONTACT)]) expect(text).toContain(value);
    });
  }
}
