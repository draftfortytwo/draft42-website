import { DiamondIcon, IntersectIcon, ScribbleLoopIcon, StackIcon } from '@phosphor-icons/react';
import { ABOUT_PAGE } from '../hooks/useHash.js';

// The menu at the bottom; the breadcrumbs use the same names and icons. The keys match data-menu on the sections.
// The icons tell the life of a draft: the logo tile, a rough scribble, a stack of sheets, two circles meeting.
export const MENU = {
  hero: { href: '#hero', name: 'Home', Icon: DiamondIcon, weight: 'fill' },
  about: { href: ABOUT_PAGE, name: 'About', Icon: ScribbleLoopIcon, weight: 'bold' },
  work: { href: '#work', name: 'Work', Icon: StackIcon, weight: 'fill' },
  contact: { href: '#contact', name: 'Contact', Icon: IntersectIcon, weight: 'fill' },
};
