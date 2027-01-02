import { test, expect } from '@playwright/test';

// On a phone the video of /rolunk stands below the first screen. Its 9 MB are requested only when the visitor
// scrolls near it; until then, and until it can play, the still (the video's own first frame) is there.

for (const viewport of [{ width: 360, height: 588 }, { width: 390, height: 664 }, { width: 412, height: 915 }]) {
  for (const path of ['/rolunk', '/en/rolunk', '/de/rolunk']) {
    test(`${path} at ${viewport.width}x${viewport.height}: the video is requested only near it, then it plays`, async ({ page }) => {
      const requests: string[] = [];
      page.on('request', (request) => {
        if (request.url().includes('/contact.mp4')) requests.push(request.url());
      });
      await page.setViewportSize(viewport);
      await page.goto(path, { waitUntil: 'load' });
      await page.waitForTimeout(2000);
      expect(requests).toEqual([]);

      const video = page.locator('#about video');
      await expect(video).toHaveAttribute('poster', '/images/about-poster.webp');
      await video.scrollIntoViewIfNeeded();
      await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0)).toBe(true);
      expect(requests.length).toBeGreaterThan(0);
    });
  }

  // The new page first stands where the old one was scrolled to, so the video was near for a moment and was requested.
  for (const [from, share] of [['/', 0.1], ['/', 1], ['/blog', 1]] as const) {
    test(`menu to /rolunk from ${from} scrolled to ${share * 100}% at ${viewport.width}x${viewport.height}: the video is requested only near it`, async ({ page }) => {
      const requests: string[] = [];
      page.on('request', (request) => {
        if (request.url().includes('/contact.mp4')) requests.push(request.url());
      });
      await page.setViewportSize(viewport);
      await page.goto(from, { waitUntil: 'load' });
      await page.waitForTimeout(1000);
      await page.evaluate((part) => window.scrollTo({ top: (document.body.scrollHeight - window.innerHeight) * part, behavior: 'instant' }), share);
      await page.waitForTimeout(500);
      await page.locator('header button[aria-label]').filter({ visible: true }).first().click();
      await page.locator('a[href="/rolunk"]').filter({ visible: true }).first().click();
      await page.waitForURL('**/rolunk');
      await page.waitForTimeout(2500);
      expect(requests).toEqual([]);

      await page.locator('#about video').scrollIntoViewIfNeeded();
      await expect.poll(() => requests.length).toBeGreaterThan(0);
    });
  }
}
