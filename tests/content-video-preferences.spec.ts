import { test, expect } from '@playwright/test';

// The videos inside /rolunk and /portfolio (not the site's background video, see background-video-preferences.spec.ts):
// with reduced motion or Save-Data the still image stays and no video file is requested, otherwise the video plays.

const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 664 };

const VIDEOS = [
  { path: '/rolunk', video: '#about video', file: '/contact.mp4', poster: '/images/about-poster.webp', viewports: [PHONE, DESKTOP] },
  // a phone gets the still image in any case (portfolio-lcp-headings.spec.ts)
  { path: '/portfolio', video: '#portfolio > video', file: '/portfolio.mp4', poster: '/images/portfolio-poster.webp', viewports: [DESKTOP] },
];

for (const { path, video, file, poster, viewports } of VIDEOS) {
  for (const viewport of viewports) {
    for (const preference of ['reduced motion', 'Save-Data'] as const) {
      test(`${path} at ${viewport.width} px: no video is requested with ${preference}, the still stays`, async ({ page }) => {
        const videoRequests: string[] = [];
        page.on('request', (request) => {
          if (request.url().includes('.mp4')) videoRequests.push(request.url());
        });
        await page.setViewportSize(viewport);
        if (preference === 'reduced motion') {
          await page.emulateMedia({ reducedMotion: 'reduce' });
        } else {
          await page.addInitScript(() => {
            Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } });
          });
        }
        await page.goto(path, { waitUntil: 'networkidle' });
        await expect(page.locator(video)).toHaveAttribute('poster', poster);
        await expect(page.locator(video)).toBeVisible();
        await page.waitForTimeout(1000);
        expect(videoRequests).toEqual([]);
      });
    }

    test(`${path} at ${viewport.width} px: without such a wish the video plays`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      const element = page.locator(video);
      await element.scrollIntoViewIfNeeded();
      await expect.poll(() => element.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0)).toBe(true);
      expect(new URL(await element.evaluate((v: HTMLVideoElement) => v.currentSrc)).pathname).toBe(file);
    });
  }
}
