/**
 * Organizations in the home page Partners strip, in display order.
 *
 * To add one: save its official logo in src/assets/partners/ (SVG preferred,
 * otherwise PNG or WebP), cropped to the artwork with no extra margin, then
 * import it below and add an entry. Logos are shown exactly as supplied, in
 * their original colors. The strip repeats the logos as needed for a seamless
 * loop, so any number of partners works.
 *
 * Only list organizations that have agreed to appear here.
 */
import type { ImageMetadata } from 'astro';
import firemon from '../assets/partners/firemon.svg';
import nyalias from '../assets/partners/nyalias-software-solutions.png';
import washburn from '../assets/partners/washburn-university.png';
import assessForSuccess from '../assets/partners/assess-for-success.svg';

export interface Partner {
  name: string;
  logo: ImageMetadata;
}

export const partners: Partner[] = [
  { name: 'FireMon', logo: firemon },
  { name: 'Nyalia’s Software Solutions', logo: nyalias },
  { name: 'Washburn University', logo: washburn },
  { name: 'Assess for Success', logo: assessForSuccess },
];
