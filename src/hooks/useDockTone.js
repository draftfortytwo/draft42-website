import { useCallback, useEffect, useState } from 'react';

/* The dock and the breadcrumbs change colour with what is behind them. A section asks for a tone with data-dock: "pale" for white
   sections, "night" for dark ones. at() says how far down the screen to look. */
export const AT_DOCK = () => innerHeight - 48;
export const AT_CRUMBS = () => 48;

export function useDockTone(at) {
  const [tone, setTone] = useState('');
  const update = useCallback(() => {
    const y = at();
    const behind = [...document.querySelectorAll('[data-dock]')].find((e) => {
      const box = e.getBoundingClientRect();
      return box.height && box.top < y && box.bottom > y;
    });
    setTone(behind ? behind.dataset.dock : '');
  }, [at]);
  useEffect(() => {
    let frame = 0;
    const later = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    addEventListener('scroll', later, { passive: true });
    addEventListener('resize', later);
    later();
    return () => {
      removeEventListener('scroll', later);
      removeEventListener('resize', later);
      cancelAnimationFrame(frame);
    };
  }, [update]);
  return [tone, update];
}
