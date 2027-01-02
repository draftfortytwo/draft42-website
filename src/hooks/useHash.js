import { useSyncExternalStore } from 'react';

// The detailed About page opens at these addresses. Any other address is the homepage.
export const ABOUT_PAGE = '#about-draft42';
// The same page, opened at the client quotes.
export const TESTIMONIALS = '#about-testimonials';

// A project page, and a project's folder in the Work section of the homepage.
const PROJECT = '#project-';
const FOLDER = '#folder-';
export const projectHash = (slug) => PROJECT + slug;
export const folderHash = (slug) => FOLDER + slug;
const after = (start) => (hash) => (hash.startsWith(start) ? hash.slice(start.length) : null);
export const projectIn = after(PROJECT);
export const folderIn = after(FOLDER);

// Leaves the folder's address behind first, so Back returns to that folder.
export const openProject = (slug) => {
  history.replaceState(null, '', folderHash(slug));
  location.hash = projectHash(slug);
};

const subscribe = (changed) => {
  addEventListener('hashchange', changed);
  return () => removeEventListener('hashchange', changed);
};

export const useHash = () => useSyncExternalStore(subscribe, () => location.hash);
