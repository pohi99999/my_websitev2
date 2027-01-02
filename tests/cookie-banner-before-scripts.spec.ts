import { test, expect } from '@playwright/test';

// The cookie banner is painted with the server's HTML, seconds before the scripts run on a slow phone. Its room at
// the bottom of the screen has to be there from the start too, or the keyboard focus goes under it (WCAG 2.4.11).
// Scripts are off here, so only the server's HTML and the stylesheet are measured.
test.use({ javaScriptEnabled: false });

test('before the scripts run there is room for the banner at every width, in every language', async ({ page }) => {
  for (const path of ['/', '/en', '/de']) {
    await page.goto(path);
    await expect(page.locator('#cookie-consent')).toBeVisible();
    for (const width of [320, 340, 360, 412, 639, 640, 700, 768, 819, 820, 1023, 1024, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const { room, banner } = await page.evaluate(() => ({
        room: parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0,
        banner: innerHeight - document.querySelector('#cookie-consent')!.firstElementChild!.getBoundingClientRect().top,
      }));
      // 4 px for the focus ring
      expect(room, `${path} ${width} px, banner ${Math.round(banner)} px`).toBeGreaterThanOrEqual(banner + 4);
    }
  }
});

for (const [width, height] of [[375, 812], [1280, 800]]) {
  test(`before the scripts run the focused sample buttons stay above the banner at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const top = (await page.locator('#cookie-consent > div').boundingBox())!.y;
    const samples = page.locator('[aria-labelledby="configurator-samples-label"] button');
    const focused = page.locator('[aria-labelledby="configurator-samples-label"] button:focus');
    let seen = 0;
    for (let i = 0; i < 80 && seen < 5; i++) {
      await page.keyboard.press('Tab');
      if (!(await focused.count())) continue;
      seen++;
      // the focus scroll is animated
      await expect.poll(async () => { const b = (await focused.boundingBox())!; return b.y + b.height + 4 - top; }).toBeLessThanOrEqual(0);
    }
    expect(seen).toBe(await samples.count());
  });
}
