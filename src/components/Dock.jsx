import { useRef, useState } from 'react';
import { DiamondIcon, IntersectIcon, ScribbleLoopIcon, StackIcon } from '@phosphor-icons/react';
import { ABOUT_PAGE } from '../hooks/useHash.js';

// The icons tell the life of a draft: the logo tile, a rough scribble, a stack of sheets, two circles meeting.
const LINKS = [
  { id: 'hero', name: 'Home', Icon: DiamondIcon, weight: 'fill' },
  { id: 'about', href: ABOUT_PAGE, name: 'About', Icon: ScribbleLoopIcon, weight: 'bold' },
  { id: 'work', name: 'Work', Icon: StackIcon, weight: 'fill' },
  { id: 'contact', name: 'Contact', Icon: IntersectIcon, weight: 'fill' },
];

/* The main menu. A mouse or pen opens a pill by hovering; a tap shows the name briefly on the way to the
   section. */
export default function Dock({ current, tone, onAbout }) {
  const [open, setOpen] = useState(null);
  const timer = useRef();
  const show = (id) => {
    clearTimeout(timer.current);
    setOpen(id);
  };
  return (
    <nav className={`dock ${tone}`} aria-label="Main">
      {LINKS.map(({ id, href = `#${id}`, name, Icon, weight }) => (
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
          <span className="glass">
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
