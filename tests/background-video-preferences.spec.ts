import { test, expect } from '@playwright/test';

// A visitor who asked for less motion or less data gets the still background, and the video file is not
// even requested: removing the <video> after the first render does not stop a download that has begun.

for (const path of ['/', '/kapcsolat']) {
  for (const preference of ['reduced motion', 'Save-Data'] as const) {
    test(`${path}: no background video is requested with ${preference}`, async ({ page }) => {
      const videoRequests: string[] = [];
      page.on('request', (request) => {
        if (request.url().includes('.mp4')) videoRequests.push(request.url());
      });
      if (preference === 'reduced motion') {
        await page.emulateMedia({ reducedMotion: 'reduce' });
      } else {
        await page.addInitScript(() => {
          Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } });
        });
      }
      await page.goto(path);

      const background = page.locator('div.fixed.inset-0.-z-10');
      // the gradient is there, so the video component has run
      await expect(background.locator('> div[aria-hidden="true"]')).toBeAttached();
      await expect(background.locator('video')).toHaveCount(0);
      await page.waitForTimeout(1000);
      expect(videoRequests).toEqual([]);
    });
  }

  test(`${path}: without such a wish the background video is requested`, async ({ page }) => {
    const video = page.waitForRequest((request) => request.url().includes('.mp4'));
    await page.goto(path);
    await video;
    await expect(page.locator('div.fixed.inset-0.-z-10 video')).toHaveCount(2);
  });
}
