/**
 * JSON-LD (schema.org) builders. Every page carries one linked @graph:
 * Organization, WebSite, Person and a WebPage node, plus page-specific nodes
 * (Service, ItemList, ScholarlyArticle, BreadcrumbList). Nodes reference each
 * other by @id so search engines and AI assistants can tie the brand, its
 * founder, services and research together.
 *
 * Only verifiable facts from the data files. No location.
 */
import { SITE, abs } from '../config/site';
import { founder } from '../data/founder';
import { services, type Service } from '../data/services';
import type { Publication } from '../data/company';

type Node = Record<string, unknown>;

export const ORG_ID = abs('/#organization');
export const SITE_ID = abs('/#website');
/** Resolves to the founder section of the About page. */
export const FOUNDER_ID = abs('/about/#founder');
const serviceId = (slug: string) => abs(`/services/${slug}/#service`);
/** How the name is often typed in searches and URLs. */
const ALTERNATE_NAME = 'SiyaLabs';

export function organizationSchema(): Node {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    alternateName: ALTERNATE_NAME,
    url: abs('/'),
    logo: { '@type': 'ImageObject', url: abs('/brand/siya-labs-app-icon.png'), width: 512, height: 512 },
    image: abs('/og/home.png'),
    description: SITE.description,
    slogan: SITE.tagline,
    email: SITE.email,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: SITE.email,
      url: abs('/contact/'),
      availableLanguage: 'English',
    },
    founder: { '@id': FOUNDER_ID },
    knowsAbout: [
      'Artificial intelligence',
      'Workflow automation',
      'AI agents',
      'Cybersecurity',
      'Vulnerability management',
      'Software testing',
      'Quality assurance',
      'Web development',
      'Software engineering',
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Services',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', '@id': serviceId(s.slug), name: s.name, url: abs(`/services/${s.slug}/`) },
      })),
    },
    ...(SITE.sameAs.length ? { sameAs: [...SITE.sameAs] } : {}),
  };
}

export function websiteSchema(): Node {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: abs('/'),
    name: SITE.name,
    alternateName: ALTERNATE_NAME,
    description: SITE.description,
    publisher: { '@id': ORG_ID },
    inLanguage: 'en-US',
  };
}

/** @param image absolute URL of a portrait */
export function founderSchema(image?: string): Node {
  type BackgroundItem = { title: string; meta: string; award?: boolean };
  const awards = founder.background
    .flatMap((group): readonly BackgroundItem[] => group.items)
    .filter((item) => item.award)
    .map((item) => `${item.title} (${item.meta})`);
  return {
    '@type': 'Person',
    '@id': FOUNDER_ID,
    name: founder.name,
    jobTitle: founder.role,
    description: founder.bio[0],
    worksFor: { '@id': ORG_ID },
    url: abs('/about/'),
    ...(image ? { image } : {}),
    alumniOf: { '@type': 'CollegeOrUniversity', name: founder.school.name, url: founder.school.url },
    knowsAbout: ['AI research', 'Software engineering', 'Quality engineering', ...founder.expertise],
    award: awards,
    sameAs: founder.links.map((l) => l.href),
  };
}

export type PageType = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';

/** Extra properties a page can add to its WebPage node. */
export interface PageExtras {
  mainEntity?: Node;
  about?: Node | Node[];
  hasPart?: Node[];
}

export function webPageSchema(options: {
  path: string;
  title: string;
  description: string;
  /** Path of the page's social card, e.g. /og/about.png */
  image: string;
  type?: PageType;
  hasBreadcrumb?: boolean;
  extras?: PageExtras;
}): Node {
  const url = abs(options.path);
  const { mainEntity, about, hasPart } = options.extras ?? {};
  return {
    '@type': options.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: options.title,
    description: options.description,
    isPartOf: { '@id': SITE_ID },
    about: about ?? { '@id': ORG_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: abs(options.image), width: 1200, height: 630 },
    inLanguage: 'en-US',
    ...(options.hasBreadcrumb ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    ...(mainEntity ? { mainEntity } : {}),
    ...(hasPart ? { hasPart } : {}),
  };
}

export function breadcrumbSchema(path: string, items: { name: string; path: string }[]): Node {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${abs(path)}#breadcrumb`,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}

/** @param image absolute URL of the service illustration */
export function serviceSchema(service: Service, image?: string): Node {
  return {
    '@type': 'Service',
    '@id': serviceId(service.slug),
    name: service.name,
    serviceType: service.name,
    description: service.seoDescription,
    url: abs(`/services/${service.slug}/`),
    ...(image ? { image } : {}),
    provider: { '@id': ORG_ID },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `What ${service.name} includes`,
      itemListElement: service.capabilities.map((c) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: c.title, description: c.text },
      })),
    },
  };
}

/** The five services, in order (the services page's main entity). */
export function serviceListSchema(): Node {
  return {
    '@type': 'ItemList',
    name: `${SITE.name} services`,
    numberOfItems: services.length,
    itemListElement: services.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: s.name,
      url: abs(`/services/${s.slug}/`),
    })),
  };
}

export function scholarlyArticleSchema(paper: Publication): Node {
  return {
    '@type': 'ScholarlyArticle',
    '@id': abs(`/research/#${paper.id}`),
    headline: paper.title,
    name: paper.title,
    description: paper.summary,
    // In the paper's author order; the founder links to his Person node.
    author: paper.authors.map((name) => (name === founder.name ? { '@id': FOUNDER_ID } : { '@type': 'Person', name })),
    datePublished: String(paper.year),
    isPartOf: {
      '@type': 'PublicationIssue',
      issueNumber: String(paper.issue),
      isPartOf: {
        '@type': 'PublicationVolume',
        volumeNumber: String(paper.volume),
        isPartOf: { '@type': 'Periodical', name: paper.journal },
      },
    },
    pageStart: paper.pageStart,
    pageEnd: paper.pageEnd,
    pagination: `${paper.pageStart}–${paper.pageEnd}`,
    identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: paper.doi },
    url: paper.href,
    sameAs: paper.href,
    inLanguage: 'en',
  };
}
