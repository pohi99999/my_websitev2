import { test, expect, type Page } from '@playwright/test';

// React notes the focused field at the start of a view transition, waits for the browser, and then puts the focus
// back there. During the load nobody sees a crossfade, but whoever types is thrown back into the previous field.
// So: no transition while a page loads, one when the visitor goes from page to page.

async function countTransitions(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { transitions: string[] };
    w.transitions = [];
    const real = Document.prototype.startViewTransition;
    Document.prototype.startViewTransition = function (this: Document, ...args: Parameters<typeof real>) {
      w.transitions.push(location.pathname);
      return real.apply(this, args);
    };
  });
  return () => page.evaluate(() => (window as unknown as { transitions: string[] }).transitions);
}

for (const path of ['/', '/kapcsolat', '/en/kapcsolat', '/szolgaltatasok']) {
  test(`${path}: no crossfade while the page loads`, async ({ page }) => {
    const transitions = await countTransitions(page);
    await page.goto(path, { waitUntil: 'load' });
    await expect(page.locator('form button[type=submit]').first()).toBeEnabled();
    await page.waitForTimeout(1000);
    expect(await transitions()).toEqual([]);
  });
}

test('going from page to page still fades', async ({ page }) => {
  const transitions = await countTransitions(page);
  await page.goto('/kapcsolat', { waitUntil: 'load' });
  await expect(page.locator('form button[type=submit]').first()).toBeEnabled();
  const before = (await transitions()).length; // a link that loads the whole page would start from an empty list
  await page.locator('header a[href="/"]').first().click();
  await expect(page).toHaveURL('/');
  await expect.poll(async () => (await transitions()).length).toBeGreaterThan(before);
});
