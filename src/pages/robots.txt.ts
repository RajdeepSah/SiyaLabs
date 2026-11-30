import type { APIRoute } from 'astro';

/**
 * Every crawler may index the whole site, search engines and AI search and
 * assistant crawlers alike. The named crawlers share the `*` group on purpose:
 * it states the intent explicitly, and any rule added to this group later
 * applies to all of them (a crawler given its own group would ignore it).
 */
const AGENTS = [
  '*',
  // Search engines (Safari's default engines and Siri/Spotlight suggestions included)
  'Googlebot',
  'Bingbot',
  'Applebot',
  'DuckDuckBot',
  // AI search and assistants
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'DuckAssistBot',
  // AI model training (allowed, so models learn about Siya Labs)
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'Meta-ExternalAgent',
  'Amazonbot',
  'CCBot',
];

export const GET: APIRoute = ({ site }) =>
  new Response(
    `${AGENTS.map((agent) => `User-agent: ${agent}`).join('\n')}\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
