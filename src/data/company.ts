/** Company-level copy for the home, about, research and contact pages. */

/** Who Siya Labs is, in one paragraph: the About page lede and /llms.txt. */
export const companySummary =
  'Siya Labs is a technology company focused on applied AI, cybersecurity, and software engineering. We help businesses put intelligent, secure software to work, and we hold ourselves to the standards of a research lab: rigor, honesty, and evidence.';

export const principles = [
  {
    title: 'Useful before impressive.',
    text: 'We start with the work that needs doing, not the technology. If a simpler solution is better, we will say so.',
  },
  {
    title: 'Secure by default.',
    text: 'Security is designed in from the first decision, not added at the end.',
  },
  {
    title: 'Verified, not assumed.',
    text: 'Everything we build is tested, measured, and observable, so you know it works.',
  },
  {
    title: 'Yours to own.',
    text: 'Clear code, documentation, and handover. No black boxes and no lock-in.',
  },
] as const;

export const process = [
  { title: 'Understand', text: 'We learn how your business works and define the problem worth solving.' },
  {
    title: 'Design',
    text: 'We plan the system: architecture, data, security, and how we will measure success.',
  },
  { title: 'Build and verify', text: 'We deliver in small, tested increments you can see and use.' },
  { title: 'Launch and support', text: 'We deploy, monitor, document, and keep improving.' },
] as const;

export const mission = {
  mission: 'Make applied AI and strong security practical for every business.',
  vision:
    'A future where every organization, not only the largest, runs on software that is intelligent, secure, and built to last.',
} as const;

export const differentiators = [
  {
    title: 'Founder-led',
    text: 'Every engagement is shaped directly by the person accountable for the company’s work.',
  },
  {
    title: 'Research-informed',
    text: 'We follow the evidence on what AI can and can’t do, and design around both.',
  },
  {
    title: 'Security-first',
    text: 'Security thinking runs through everything we build, not only our security products.',
  },
  {
    title: 'One team, full stack',
    text: 'AI, security, testing, and software engineering under one roof, so nothing falls through the cracks.',
  },
] as const;

/**
 * The three points on /research/. Keep them broad: no paper titles,
 * conference names, or acceptances unless they are real and published.
 */
export const research = [
  {
    title: 'Exploring current questions',
    text: 'We look into the open questions in technology today and follow the evidence wherever it leads.',
  },
  {
    title: 'Studying new and existing technologies',
    text: 'We study emerging technologies and revisit established ones to understand what they do well and where they fall short.',
  },
  {
    title: 'Writing research papers',
    text: 'We write up what we learn as research papers for submission to conferences.',
  },
] as const;

/**
 * "Published Work" on /research/. Real, published papers only, each
 * checked against the paper itself. Authors are in the paper's order.
 * `citation` is the APA 7 text the "Copy citation" button copies. The venue,
 * page range and DOI link shown on the page, and the ScholarlyArticle
 * structured data, are all derived from the fields below.
 */
const papers = [
  {
    id: 'generative-ai-in-higher-education',
    title: 'Generative AI in higher education: student and faculty perspectives on use, ethics, and impact',
    summary:
      'A mixed-methods study, drawing on surveys of 114 students and interviews with 18 professors, of how generative AI is shaping coursework and where student use and university policy diverge.',
    authors: ['Rajdeep Sah', 'Cameron Hagemaster', 'Arpan Adhikari', 'Ari Lee', 'Nan Sun'],
    role: 'Co-author',
    journal: 'Issues in Information Systems',
    volume: 26,
    issue: 2,
    year: 2025,
    pageStart: 373,
    pageEnd: 386,
    doi: '10.48009/2_iis_129',
    citation:
      'Sah, R., Hagemaster, C., Adhikari, A., Lee, A., & Sun, N. (2025). Generative AI in higher education: Student and faculty perspectives on use, ethics, and impact. Issues in Information Systems, 26(2), 373–386. https://doi.org/10.48009/2_iis_129',
  },
] as const;

export const publications = papers.map((p) => ({
  ...p,
  venue: `${p.journal} ${p.volume}(${p.issue}), ${p.year}`,
  pages: `pp. ${p.pageStart}–${p.pageEnd}`,
  href: `https://doi.org/${p.doi}`,
}));
export type Publication = (typeof publications)[number];

export const nextSteps = [
  { title: 'We read your message', text: 'Every inquiry is read and answered personally.' },
  { title: 'We talk it through', text: 'A short call to understand your goals, constraints, and timeline.' },
  { title: 'You get a clear proposal', text: 'Scope, approach, timeline, and cost, in plain language.' },
] as const;
