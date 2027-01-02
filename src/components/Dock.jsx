import { useRef, useState } from 'react';
import { MENU } from '../data/menu.js';
import { lens } from '../effects/lens.js';
import { useEffectOn } from '../hooks/useEffectOn.js';
import { ABOUT_PAGE } from '../hooks/useHash.js';
import { AT_DOCK, useOverDark } from '../hooks/useOverDark.js';

/* The main menu. A mouse or pen opens a pill by hovering; a tap shows the name briefly on the way to the
   section. */
export default function Dock({ current, onAbout }) {
  const [open, setOpen] = useState(null);
  const timer = useRef();
  const ref = useEffectOn(lens);
  const dark = useOverDark(AT_DOCK);
  const show = (id) => {
    clearTimeout(timer.current);
    setOpen(id);
  };
  return (
    <nav className={dark ? 'dock dark' : 'dock'} aria-label="Main" ref={ref}>
      {Object.entries(MENU).map(([id, { href, name, Icon, weight }]) => (
        <a
          key={id}
          href={href}
          className={open === id ? 'open' : undefined}
          aria-current={current === id ? 'true' : undefined}
          onPointerEnter={(e) => e.pointerType !== 'touch' && show(id)}
          onPointerLeave={(e) => e.pointerType !== 'touch' && show(null)}
          onClick={(e) => {
            if (href === ABOUT_PAGE) onAbout();
            if (e.nativeEvent.pointerType !== 'touch') return;
            show(id);
            timer.current = setTimeout(() => setOpen(null), 1400);
          }}
        >
          <span className="button">
            <Icon weight={weight} aria-hidden="true" />
            <span className="name">
              <span>{name}</span>
            </span>
          </span>
        </a>
      ))}
    </nav>
  );
}
