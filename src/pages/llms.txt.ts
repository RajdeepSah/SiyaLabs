/**
 * /llms.txt (https://llmstxt.org): a plain-Markdown summary of the site for AI
 * assistants and AI search engines, with links to the pages that matter.
 * Generated from the same data files as the pages, so it never drifts.
 */
import type { APIRoute } from 'astro';
import { SITE, abs } from '../config/site';
import { services } from '../data/services';
import { companySummary, mission, process, publications, research } from '../data/company';
import { founder } from '../data/founder';

const link = (text: string, url: string, notes?: string) => `- [${text}](${url})${notes ? `: ${notes}` : ''}`;

export const GET: APIRoute = () => {
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    companySummary,
    '',
    `${SITE.name} is led by ${founder.name}, ${founder.role}. Contact: ${SITE.email}.`,
    '',
    '## Services',
    '',
    ...services.map((s) => link(s.name, abs(`/services/${s.slug}/`), `${s.short} ${s.seoDescription}`)),
    '',
    '## Research',
    '',
    link(
      'Research at Siya Labs',
      abs('/research/'),
      research.map((r) => r.title).join('; ') + '. Research is separate from the five services.',
    ),
    ...publications.map((p) =>
      link(p.title, p.href, `${p.authors.join(', ')}. ${p.venue}, ${p.pages}. DOI ${p.doi}. ${p.summary}`),
    ),
    '',
    '## Company',
    '',
    link('About Siya Labs', abs('/about/'), `Mission: ${mission.mission} Vision: ${mission.vision}`),
    link(`${founder.name}, ${founder.role}`, abs('/about/#founder'), founder.bio[0]),
    ...founder.links.map((l) => link(`${founder.name} on ${l.label}`, l.href)),
    link('How we work', abs('/#process-title'), process.map((step) => step.title).join(' → ')),
    link('Contact', abs('/contact/'), `Project inquiries by form or at ${SITE.email}.`),
    '',
    '## Optional',
    '',
    link(
      'Privacy policy',
      abs('/privacy/'),
      'How the site handles information you share. No cookies, advertising trackers, or analytics.',
    ),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
