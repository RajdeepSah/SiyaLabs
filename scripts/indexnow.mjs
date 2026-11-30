/**
 * Tell IndexNow search engines (Bing, Yandex, Seznam, Naver…) that the site's
 * pages are new or changed, so they recrawl them quickly. Bing's index also
 * feeds Copilot, DuckDuckGo and Yahoo.
 *
 * Run after a deploy, from a build that matches what is live:
 *   npm run build && npm run indexnow
 *
 * Reads the page URLs from dist/sitemap-*.xml and the key from the /<key>.txt
 * file that Astro builds from SITE.indexNowKey. Refuses to run while the site
 * uses the placeholder domain.
 */
import fs from 'node:fs';
import path from 'node:path';

const fail = (message) => {
  console.error(`indexnow: ${message}`);
  process.exit(1);
};

const dist = path.resolve(import.meta.dirname, '..', 'dist');
if (!fs.existsSync(dist)) fail('No dist/ folder. Run `npm run build` first.');
const files = fs.readdirSync(dist);

const urls = files
  .filter((f) => /^sitemap-\d+\.xml$/.test(f))
  .flatMap((f) => [...fs.readFileSync(path.join(dist, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
if (!urls.length) fail('No URLs in dist/sitemap-*.xml. Run `npm run build` first.');

const keyFile = files.find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) fail('No IndexNow key file in dist/. Is SITE.indexNowKey set in src/config/site.ts?');
const key = keyFile.slice(0, -'.txt'.length);

const { host, origin } = new URL(urls[0]);
if (host.endsWith('.example')) {
  fail(`the site still uses the placeholder domain (${host}). Set the real domain in src/config/site.ts, then build and deploy first.`);
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `${origin}/${key}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${response.status} ${response.statusText} for ${urls.length} URLs on ${host}`);
if (!response.ok) process.exit(1);
