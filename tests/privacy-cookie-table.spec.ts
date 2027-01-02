import { test, expect } from '@playwright/test';

// 2027-01-02: the server set a cookie on every page that the notice listed as localStorage only.
// Whatever cookie is there before a choice must stand in the table as a cookie, with how long it lives.
for (const path of ['/adatvedelmi-nyilatkozat', '/en/adatvedelmi-nyilatkozat', '/de/adatvedelmi-nyilatkozat']) {
  test(`${path}: every cookie set before a choice is in the table as a cookie`, async ({ page, context }) => {
    await page.goto(path);
    const cookies = await context.cookies();
    expect(cookies.map((c) => c.name)).toContain('site-language');
    for (const cookie of cookies) {
      const row = page.getByRole('row').filter({ has: page.getByRole('cell', { name: cookie.name, exact: true }) });
      await expect(row, cookie.name).toHaveCount(1);
      await expect(row, cookie.name).toContainText('süti');
      if (cookie.expires === -1) await expect(row, cookie.name).toContainText('a böngésző bezárásáig');
    }
  });
}
