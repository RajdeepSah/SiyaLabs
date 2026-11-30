import { test, expect } from '@playwright/test';
import { ROUTES } from './routes';
import { SITE } from '../src/config/site';
import { services } from '../src/data/services';
import { publications } from '../src/data/company';

for (const route of ROUTES) {
  test(`page integrity: ${route}`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') problems.push(msg.text());
    });
    page.on('pageerror', (err) => problems.push(err.message));

    const response = await page.goto(route, { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(200);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/Siya Labs/);

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length ?? 0).toBeGreaterThan(50);
    expect(description?.length ?? 0).toBeLessThanOrEqual(160);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBe(new URL(route, SITE.url).toString());
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /max-image-preview:large/);
    expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toMatch(/\/og\/.+\.png$/);

    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    const graph = JSON.parse(jsonLd ?? '{}')['@graph'] as { '@type': string }[];
    expect(graph.map((n) => n['@type'])).toEqual(expect.arrayContaining(['Organization', 'WebSite', 'Person']));

    // Meta CSP is emitted on every page.
    expect(await page.locator('meta[http-equiv="content-security-policy"]').count()).toBe(1);

    // Every image has alt text; no horizontal overflow.
    expect(await page.locator('img:not([alt])').count()).toBe(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    expect(problems, problems.join('\n')).toEqual([]);
  });
}

for (const route of ROUTES.filter((r) => /^\/services\/.+\/$/.test(r))) {
  test(`service hero image loads: ${route}`, async ({ page }) => {
    await page.goto(route);
    const img = page.locator('.detail-hero img.service-img');
    await expect(img).toBeVisible();
    expect(((await img.getAttribute('alt')) ?? '').length).toBeGreaterThan(20);
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  });
}

/** Page-specific structured data, on top of Organization, WebSite and Person. */
const EXPECTED_TYPES: Record<string, string[]> = {
  '/': ['WebPage'],
  '/services/': ['CollectionPage', 'ItemList', 'BreadcrumbList'],
  '/research/': ['CollectionPage', 'ScholarlyArticle', 'BreadcrumbList'],
  '/about/': ['AboutPage', 'BreadcrumbList'],
  '/contact/': ['ContactPage', 'BreadcrumbList'],
  '/privacy/': ['WebPage'],
};
const SERVICE_PAGE_TYPES = ['WebPage', 'Service', 'BreadcrumbList'];

type JsonNode = Record<string, unknown>;
const walk = (value: unknown, visit: (node: JsonNode) => void) => {
  if (Array.isArray(value)) value.forEach((v) => walk(v, visit));
  else if (value && typeof value === 'object') {
    visit(value as JsonNode);
    Object.values(value).forEach((v) => walk(v, visit));
  }
};

for (const route of ROUTES) {
  test(`structured data is complete and linked: ${route}`, async ({ request }) => {
    const html = await (await request.get(route)).text();
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1] ?? '{}')[
      '@graph'
    ] as JsonNode[];

    const types = new Set<string>();
    const defined = new Set<string>();
    const referenced = new Set<string>();
    walk(graph, (node) => {
      if (typeof node['@type'] === 'string') types.add(node['@type']);
      if (typeof node['@id'] === 'string') (Object.keys(node).length > 1 ? defined : referenced).add(node['@id']);
    });
    const expected = EXPECTED_TYPES[route] ?? SERVICE_PAGE_TYPES;
    expect([...types]).toEqual(expect.arrayContaining(['Organization', 'WebSite', 'Person', ...expected]));
    // Every { "@id": … } reference points at a node defined on the same page.
    for (const id of referenced) expect([...defined], `unresolved @id ${id}`).toContain(id);
    // The page's own node describes its canonical URL.
    const canonical = new URL(route, SITE.url).toString();
    expect(graph.find((n) => n['@id'] === `${canonical}#webpage`)?.url).toBe(canonical);
  });
}

test('llms.txt, the robots crawler group and the IndexNow key are served', async ({ request }) => {
  const llms = await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  const text = await llms.text();
  expect(text.startsWith(`# ${SITE.name}\n`)).toBe(true);
  for (const s of services) expect(text).toContain(new URL(`/services/${s.slug}/`, SITE.url).toString());
  for (const p of publications) expect(text).toContain(p.href);

  const robots = await (await request.get('/robots.txt')).text();
  for (const bot of ['*', 'Googlebot', 'Bingbot', 'Applebot', 'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot']) {
    expect(robots).toContain(`User-agent: ${bot}\n`);
  }
  expect(robots).toContain('Allow: /');
  expect(robots).not.toContain('Disallow');

  const key = await request.get(`/${SITE.indexNowKey}.txt`);
  expect(key.status()).toBe(200);
  expect(await key.text()).toBe(SITE.indexNowKey);
});

test('404 page returns 404 and is noindex', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText(/gone missing/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('internal links resolve', async ({ page, request }) => {
  const hrefs = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    const links = await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')!));
    links.forEach((l) => hrefs.add(l.split('#')[0] || '/'));
  }
  for (const href of hrefs) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test('sitemap, robots and social cards are served', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap:');
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  expect(sitemap).not.toContain('/contact/thanks');
  for (const og of ['home', 'about', 'research', 'services/ai-automation']) {
    const res = await request.get(`/og/${og}.png`);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('image/png');
  }
});
