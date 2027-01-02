import { useState } from 'react';
import { ArrowRightIcon } from '@phosphor-icons/react';
import { testimonials } from '../data/testimonials.js';
import { highlighter } from '../effects/highlighter.js';
import { useEffectOn } from '../hooks/useEffectOn.js';
import { TESTIMONIALS } from '../hooks/useHash.js';
import Marked from './Marked.jsx';

const clients = testimonials.filter(({ short }) => short);

// The strip on the homepage: one line from a client at a time. The full quotes are on the About page.
export default function TestimonialStrip({ onOpen }) {
  const ref = useEffectOn(highlighter);
  const [shown, setShown] = useState(0);
  return (
    <section className="praise" id="testimonials" data-menu="work" aria-labelledby="praise-title" ref={ref}>
      <h2 id="praise-title">What our clients say</h2>
      <div className="quotes" aria-live="polite">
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
          {clients.map(({ name, company, whiteLogo, logoSize }, i) => (
            <button key={name} type="button" aria-pressed={i === shown} onClick={() => setShown(i)}>
              <img src={whiteLogo} alt={company} style={{ '--size': logoSize }} />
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
