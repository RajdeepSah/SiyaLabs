/**
 * Single source of truth for site-wide settings.
 *
 * TODO(launch): `url` and `email` are deliberate placeholders on the reserved
 * `.example` domain. Replace them with the real domain and inbox before
 * deploying; the build prints a warning until you do.
 */
export const SITE = {
  name: 'Siya Labs',
  url: 'https://www.siyalabs.example',
  email: 'hello@siyalabs.example',
  tagline: 'Intelligent software, built with intention.',
  description:
    'Siya Labs builds AI automation, AI business assistants, cybersecurity software, AI-powered testing, and custom software, engineered to be reliable and secure.',
  locale: 'en_US',
  /**
   * Official profiles of the company itself (LinkedIn company page, X, GitHub
   * organization, …). They go into the Organization structured data as
   * `sameAs`, which helps search engines and AI assistants recognize the
   * brand. Add each one once it exists.
   */
  sameAs: [] as readonly string[],
  /** X (Twitter) handle for link previews, e.g. '@siyalabs'. Empty: no tag. */
  twitter: '',
  /**
   * IndexNow key (public by design). Served at /<key>.txt so Bing and other
   * IndexNow engines can verify `npm run indexnow` pings for this domain.
   */
  indexNowKey: '7c11682086e3d830f9753ae4d69e2fed',
} as const;

export const usesPlaceholders = SITE.url.includes('.example') || SITE.email.includes('.example');

export const NAV = [
  { label: 'Services', href: '/services/' },
  { label: 'Research', href: '/research/' },
  { label: 'About', href: '/about/' },
] as const;

/** Absolute URL for a site path, e.g. abs('/about/'). */
export const abs = (path: string) => new URL(path, SITE.url).toString();
