import { useEffect, useState } from 'react';
import { ArrowRightIcon } from '@phosphor-icons/react';
import { testimonials } from '../data/testimonials.js';
import { highlighter } from '../effects/highlighter.js';
import { useEffectOn } from '../hooks/useEffectOn.js';
import { TESTIMONIALS } from '../hooks/useHash.js';
import Marked from './Marked.jsx';

const clients = testimonials.filter(({ short }) => short);
const STAY = 5000; // how long a quote stays before the next one, in milliseconds

// The strip on the homepage: one line from a client at a time. The full quotes are on the About page.
export default function TestimonialStrip({ onOpen }) {
  const ref = useEffectOn(highlighter);
  const [shown, setShown] = useState(0);
  const [picked, setPicked] = useState(false); // once a visitor has chosen a client, that quote stays
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.6 });
    watch.observe(ref.current.querySelector('.quotes'));
    return () => watch.disconnect();
  }, [ref]);

  // The quotes move on by themselves while they can be seen, unless the visitor has asked for less motion.
  useEffect(() => {
    if (picked || !seen || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const timer = setInterval(() => {
      if (!document.hidden) setShown((i) => (i + 1) % clients.length);
    }, STAY);
    return () => clearInterval(timer);
  }, [picked, seen]);

  const pick = (i) => {
    setShown(i);
    setPicked(true);
  };
  return (
    <section
      className="praise"
      id="testimonials"
      data-menu="work"
      data-dock="night"
      aria-labelledby="praise-title"
      ref={ref}
    >
      <h2 id="praise-title">What our clients say</h2>
      <div className="quotes" aria-live={picked ? 'polite' : 'off'}>
        {clients.map(({ name, role, company, short }, i) => (
          <figure key={name} className={i === shown ? 'on' : undefined}>
            <blockquote>
              “<Marked>{short}</Marked>”
            </blockquote>
            <figcaption>
              <b>{name}</b>
              {role}, {company}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="foot">
        <div className="who" role="group" aria-label="Choose a client">
          {clients.map(({ name, company, tab = company }, i) => (
            <button key={name} type="button" aria-pressed={i === shown} onClick={() => pick(i)}>
              {tab}
            </button>
          ))}
        </div>
        <a className="more" href={TESTIMONIALS} onClick={onOpen}>
          Read their full words
          <span className="go">
            <ArrowRightIcon weight="bold" aria-hidden="true" />
            <svg className="ring" viewBox="0 0 38 38" aria-hidden="true">
              <circle cx="19" cy="19" r="18" pathLength="1" />
            </svg>
          </span>
        </a>
      </div>
    </section>
  );
}
