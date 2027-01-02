import { useEffect, useState } from 'react';

export const AT_DOCK = () => innerHeight - 48;
export const AT_CRUMBS = () => 48;

/* The menu and the breadcrumbs change with what is behind them. A section asks for a tone with data-dock: "pale" for
   white sections, "night" for dark ones, nothing for yellow. at() says how far down the screen to look. */
export function useTone(at) {
  const [tone, setTone] = useState('');
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const y = at();
      const behind = [...document.querySelectorAll('[data-dock]')].find((e) => {
        const box = e.getBoundingClientRect();
        return box.height && box.top < y && box.bottom > y;
      });
      setTone(behind ? behind.dataset.dock : '');
    };
    const later = () => (frame ||= requestAnimationFrame(look));
    const events = ['scroll', 'resize', 'hashchange'];
    events.forEach((name) => addEventListener(name, later, { passive: true }));
    const changed = new MutationObserver(later); // the logo story turns from yellow to white by itself
    changed.observe(document.body, { subtree: true, attributeFilter: ['data-dock'] });
    later();
    return () => {
      events.forEach((name) => removeEventListener(name, later));
      changed.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [at]);
  return tone;
}
