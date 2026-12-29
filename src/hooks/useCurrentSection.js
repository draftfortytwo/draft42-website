import { useEffect, useState } from 'react';

/* The homepage section across the middle of the screen. A section says which menu entry it belongs to
   with data-menu. */
export function useCurrentSection() {
  const [current, setCurrent] = useState(null);
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.dataset.menu);
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const section of document.querySelectorAll('[data-menu]')) watch.observe(section);
    return () => watch.disconnect();
  }, []);
  return current;
}
