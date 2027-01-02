import { testimonials } from '../data/testimonials.js';
import { highlighter } from '../effects/highlighter.js';
import { useEffectOn } from '../hooks/useEffectOn.js';
import { TESTIMONIALS } from '../hooks/useHash.js';
import Marked from './Marked.jsx';

// The full quotes, at the bottom of the About page.
export default function Testimonials() {
  const ref = useEffectOn(highlighter);
  return (
    <section className="testimonials" data-dock="pale" id={TESTIMONIALS.slice(1)} ref={ref}>
      <h2 tabIndex={-1}>What our clients say</h2>
      {testimonials.map(({ name, role, company, logo, quote }) => (
        <figure key={name}>
          <figcaption>
            <img src={logo} alt="" />
            <h3>{name}</h3>
            {role}
            <br />
            {company}
          </figcaption>
          <blockquote>
            {quote.map((text, i) => (
              <p key={text}>
                {i === 0 && '“'}
                <Marked>{text}</Marked>
                {i === quote.length - 1 && '”'}
              </p>
            ))}
          </blockquote>
        </figure>
      ))}
    </section>
  );
}
