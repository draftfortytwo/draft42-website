import { useSyncExternalStore } from 'react';

// The detailed About page opens at this address. Any other address is the homepage.
export const ABOUT_PAGE = '#about-draft42';

const subscribe = (changed) => {
  addEventListener('hashchange', changed);
  return () => removeEventListener('hashchange', changed);
};

export const useHash = () => useSyncExternalStore(subscribe, () => location.hash);
