/**
 * IndexNow ownership file: /<key>.txt, containing the key. Search engines
 * fetch it to confirm that `npm run indexnow` pings come from this site.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { SITE } from '../config/site';

export const getStaticPaths = (() => [{ params: { key: SITE.indexNowKey } }]) satisfies GetStaticPaths;

export const GET: APIRoute = () =>
  new Response(SITE.indexNowKey, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
