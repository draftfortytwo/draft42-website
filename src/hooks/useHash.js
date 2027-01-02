import { useSyncExternalStore } from 'react';

// The detailed About page opens at these addresses. Any other address is the homepage.
export const ABOUT_PAGE = '#about-draft42';
// The same page, opened at the client quotes.
export const TESTIMONIALS = '#about-testimonials';

const subscribe = (changed) => {
  addEventListener('hashchange', changed);
  return () => removeEventListener('hashchange', changed);
};

export const useHash = () => useSyncExternalStore(subscribe, () => location.hash);
