import { test, expect } from '@playwright/test';

test('mobile menu is keyboard accessible', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/');
  const toggle = page.locator('[data-menu-open]');
  await toggle.focus();
  await page.keyboard.press('Enter');
  const dialog = page.locator('dialog[data-mobile-nav]');
  await expect(dialog).toHaveAttribute('open', '');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  // Focus is inside the dialog.
  expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toHaveAttribute('open', '');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});

test('header gains a background after scrolling', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('[data-header]');
  await expect(header).not.toHaveAttribute('data-scrolled', '');
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
  await expect(header).toHaveAttribute('data-scrolled', '');
});

test('services index preview follows hover', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await page.goto('/');
  const rows = page.locator('[data-service-row]');
  await rows.nth(2).scrollIntoViewIfNeeded();
  await rows.nth(2).hover();
  await expect(page.locator('[data-service-slide]').nth(2)).toHaveAttribute('data-active', '');
  await expect(rows.nth(2)).toHaveAttribute('data-active', '');
});

test('hero graphic pauses its idle motion while off screen', async ({ page }) => {
  await page.goto('/');
  const running = () =>
    page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) => a.playState === 'running' && (a.effect as KeyframeEffect)?.target?.closest('[data-hero-mark]'))
          .length,
    );
  await page.locator('[data-hero-mark]').scrollIntoViewIfNeeded();
  await expect.poll(running).toBeGreaterThan(0);
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect.poll(running).toBe(0);
});

test.describe('partners strip', () => {
  const trackX = (page: import('@playwright/test').Page) =>
    page
      .locator('[data-marquee-track]')
      .evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41);

  test('loops left to right with no gap or jump; the pause button stops and restarts it', async ({ page }) => {
    await page.goto('/');
    const strip = page.locator('[data-marquee]');
    await strip.scrollIntoViewIfNeeded();

    // Seamless: the second half starts exactly halfway along the track (so the
    // restart lands on identical logos), and each half is wider than the strip.
    const geometry = await strip.locator('[data-marquee-track]').evaluate((track) => {
      const [first, second] = [...track.querySelectorAll('.group')].map((g) => g.getBoundingClientRect());
      return {
        half: track.getBoundingClientRect().width / 2,
        secondStart: second.left - first.left,
        visible: track.parentElement!.getBoundingClientRect().width,
      };
    });
    expect(Math.abs(geometry.secondStart - geometry.half)).toBeLessThan(0.5);
    expect(geometry.half).toBeGreaterThanOrEqual(geometry.visible);

    const start = await trackX(page);
    await expect.poll(() => trackX(page)).toBeGreaterThan(start);

    await strip.getByRole('button', { name: 'Pause partner logos' }).click();
    const pausedAt = await trackX(page);
    await page.waitForTimeout(500);
    expect(await trackX(page)).toBe(pausedAt);

    await strip.getByRole('button', { name: 'Play partner logos' }).click();
    await expect.poll(() => trackX(page)).toBeGreaterThan(pausedAt);
  });

  test('logos share one height and keep their proportions and original colors', async ({ page }) => {
    await page.goto('/');
    const logos = await page.locator('[data-marquee] img').evaluateAll((imgs) =>
      imgs
        .filter((img) => img.getBoundingClientRect().width > 0)
        .map((img) => {
          const box = img.getBoundingClientRect();
          const css = getComputedStyle(img);
          return {
            height: Math.round(box.height * 10),
            error: Math.abs(box.width / box.height - +img.getAttribute('width')! / +img.getAttribute('height')!),
            look: `${css.filter} ${css.opacity} ${css.mixBlendMode}`,
          };
        }),
    );
    expect(logos.length).toBeGreaterThan(0);
    expect(new Set(logos.map((l) => l.height)).size).toBe(1);
    for (const l of logos) expect(l.error).toBeLessThan(0.01);
    expect([...new Set(logos.map((l) => l.look))]).toEqual(['none 1 normal']);
  });

  test('with reduced motion, each logo shows once in a static row', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const strip = page.locator('[data-marquee]');
    expect(await strip.locator('[data-marquee-track]').evaluate((el) => getComputedStyle(el).animationName)).toBe(
      'none',
    );
    await expect(strip.getByRole('button')).toBeHidden();
    const names = await strip.locator('img:visible').evaluateAll((imgs) => imgs.map((img) => img.getAttribute('alt')));
    expect(names.length).toBeGreaterThan(0);
    expect(names.every(Boolean)).toBe(true); // only the named originals, no repeats
    expect(new Set(names).size).toBe(names.length);
  });
});

test('contact form validates and submits', async ({ page }) => {
  await page.goto('/contact/');
  const form = page.locator('[data-contact-form]');
  await page.getByRole('button', { name: /send message/i }).click();
  await expect(page.locator('#cf-name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#cf-email-error')).toHaveText(/valid email/);
  await expect(page.locator('#cf-name')).toBeFocused();

  // Simulate a configured Web3Forms key and mock the API.
  await page.evaluate(() => {
    const f = document.querySelector<HTMLFormElement>('[data-contact-form]')!;
    f.dataset.endpoint = 'https://api.web3forms.com/submit';
    const key = document.createElement('input');
    key.type = 'hidden';
    key.name = 'access_key';
    key.value = 'test-key';
    f.append(key);
  });
  let payload: Record<string, string> = {};
  await page.route('https://api.web3forms.com/submit', async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' });
  });

  await page.fill('#cf-name', 'Ada Lovelace');
  await page.fill('#cf-email', 'ada@example.com');
  await form.getByLabel('AI Automation').check();
  await form.getByLabel('AI Software Testing').check();
  await page.fill('#cf-message', 'We would like to automate our invoice processing workflow.');
  await page.getByRole('button', { name: /send message/i }).click();

  await expect(page.locator('[data-success]')).toBeVisible();
  await expect(form).toBeHidden();
  expect(payload).toMatchObject({
    access_key: 'test-key',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    interests: 'AI Automation, AI Software Testing',
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('all content is visible and graphics are static', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    const hidden = await page.$$eval('[data-reveal]', (els) =>
      els.filter((el) => getComputedStyle(el).opacity !== '1').length,
    );
    expect(hidden).toBe(0);
    const animated = await page.$$eval('.gfx *', (els) =>
      els.filter((el) => getComputedStyle(el).animationName !== 'none').length,
    );
    expect(animated).toBe(0);
  });

  test('the partners strip is a static row with no pause button', async ({ page }) => {
    await page.goto('/');
    const strip = page.locator('[data-marquee]');
    expect(await strip.locator('[data-marquee-track]').evaluate((el) => getComputedStyle(el).animationName)).toBe(
      'none',
    );
    await expect(strip.getByRole('button')).toBeHidden();
  });
});

test('copy citation puts the APA citation on the clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/research/');
  const button = page.locator('[data-copy]').first();
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect(button.locator('[data-copy-label]')).toHaveText('Copied');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('Sah, R.');
  expect(copied).toContain('https://doi.org/10.48009/2_iis_129');
});
