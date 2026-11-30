/**
 * The rendered illustration for each service (one per slug). Shared by
 * ServiceGraphic (the <picture>) and the service pages' structured data.
 */
import type { ImageMetadata } from 'astro';
import type { ServiceSlug } from './services';
import automation from '../assets/services/ai-automation.webp';
import security from '../assets/services/cybersecurity.webp';
import testing from '../assets/services/ai-software-testing.webp';
import development from '../assets/services/software-development.webp';
import assistants from '../assets/services/ai-assistants.webp';

export const serviceImages: Record<ServiceSlug, ImageMetadata> = {
  'ai-automation': automation,
  cybersecurity: security,
  'ai-software-testing': testing,
  'software-development': development,
  'ai-assistants': assistants,
};
