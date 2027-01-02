import { useEffect, useState } from 'react';

export const AT_DOCK = () => innerHeight - 48;
export const AT_CRUMBS = () => 48;

/* Clear glass over a dark section needs light icons. A dark section says so with data-dark; at() says how far down the
   screen to look. */
export function useOverDark(at) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const y = at();
      setDark(
        [...document.querySelectorAll('[data-dark]')].some((e) => {
          const box = e.getBoundingClientRect();
          return box.height && box.top < y && box.bottom > y;
        }),
      );
    };
    const later = () => (frame ||= requestAnimationFrame(look));
    addEventListener('scroll', later, { passive: true });
    addEventListener('resize', later);
    addEventListener('hashchange', later);
    later();
    return () => {
      removeEventListener('scroll', later);
      removeEventListener('resize', later);
      removeEventListener('hashchange', later);
      cancelAnimationFrame(frame);
    };
  }, [at]);
  return dark;
}
