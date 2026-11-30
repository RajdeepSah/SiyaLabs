import { test, expect } from '@playwright/test';
import { ROUTES } from './routes';

/**
 * Layout and type checks across screen sizes, from a folding phone's cover
 * screen to a large monitor. Each test sets its own viewport, so the file runs
 * in the desktop project only.
 */
test.skip(({ isMobile }) => isMobile, 'each test sets its own viewport');

for (const width of [280, 320, 768, 1024, 1366, 1920]) {
  test(`nothing overflows sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ROUTES) {
      await page.goto(route);
      const result = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        headings: [...document.querySelectorAll('main h1, main h2, main h3')]
          .filter((h) => h.getBoundingClientRect().right > window.innerWidth + 0.5)
          .map((h) => h.textContent?.trim()),
      }));
      expect(result.overflow, route).toBeLessThanOrEqual(0);
      expect(result.headings, route).toEqual([]);
    }
  });
}

test('consecutive sections share one gap instead of stacking two paddings', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ROUTES) {
      await page.goto(route);
      const problems = await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.paddingTop = 'var(--space-section)';
        document.body.append(probe);
        const gap = parseFloat(getComputedStyle(probe).paddingTop);
        probe.remove();

        const out: string[] = [];
        const blocks = [...document.querySelector('main')!.children];
        const clear = (el: Element) => /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(el).backgroundColor);
        for (let i = 1; i < blocks.length; i++) {
          const [a, b] = [blocks[i - 1], blocks[i]];
          if (!clear(a) || !clear(b)) continue; // a band keeps its own padding
          const below = parseFloat(getComputedStyle(a).paddingBottom);
          const above = parseFloat(getComputedStyle(b).paddingTop);
          if (below > 0 && above > 0) out.push(`doubled: ${a.className} + ${b.className}`);
          const plain = (el: Element) => el.matches('.section:not([class*="pb-"])');
          if (plain(a) && plain(b) && Math.abs(below + above - gap) > 0.5) {
            out.push(`gap ${below + above}px instead of ${gap}px: ${a.className} + ${b.className}`);
          }
        }
        return out;
      });
      expect(problems, `${route} at ${width}px`).toEqual([]);
    }
  }
});

test('on a phone held sideways, the hero intro and both buttons fit on the first screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/');
  for (const name of ['Get in touch', 'Explore services']) {
    const box = await page.locator('.hero').getByRole('link', { name }).boundingBox();
    expect(box && box.y + box.height, name).toBeLessThanOrEqual(390);
  }
});

test('large monitors scale the whole design up evenly', async ({ page }) => {
  for (const [width, size] of [
    [1440, '16px'],
    [1920, '17px'],
    [2560, '18px'],
  ] as const) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), `${width}px`).toBe(size);
  }
});

test('heading styles use the display face on any element', async ({ page }) => {
  for (const [route, selector] of [
    ['/services/ai-automation/', '.other .h4'],
    ['/research/', '.pub-title'],
  ] as const) {
    await page.goto(route);
    const faces = await page
      .locator(selector)
      .evaluateAll((els) => els.map((el) => `${getComputedStyle(el).fontFamily.split(',')[0]} ${getComputedStyle(el).fontWeight}`));
    expect(faces.length, route).toBeGreaterThan(0);
    for (const face of faces) expect(face, route).toMatch(/^"?Sora.* 700$/);
  }
});
