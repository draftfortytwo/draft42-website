import { useCallback, useEffect, useState } from 'react';

/* The dock changes colour with what is behind it. A section asks for a tone with data-dock: "pale" for white
   sections, "night" for dark ones. */
export function useDockTone() {
  const [tone, setTone] = useState('');
  const update = useCallback(() => {
    const y = innerHeight - 48;
    const behind = [...document.querySelectorAll('[data-dock]')].find((e) => {
      const box = e.getBoundingClientRect();
      return box.height && box.top < y && box.bottom > y;
    });
    setTone(behind ? behind.dataset.dock : '');
  }, []);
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
