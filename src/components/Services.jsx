import { CaretRightIcon } from '@phosphor-icons/react';
import { services } from '../data/services.js';
import { serviceCards } from '../effects/serviceCards.js';
import { useEffectOn } from '../hooks/useEffectOn.js';
import ServiceIcon from './ServiceIcon.jsx';

export default function Services() {
  const ref = useEffectOn(serviceCards);
  return (
    <section className="services" id="services" data-menu="about" aria-labelledby="services-title" ref={ref}>
      <h2 id="services-title">What we do</h2>
      <ul className="cards">
        {services.map(({ icon, name, text }) => (
          <li key={name} className={icon}>
            <i />
            <ServiceIcon name={icon} />
            <div>
              <h3>{name}</h3>
              <p>{text}</p>
            </div>
            <a className="go" href="#contact" aria-label={`${name}: get in touch`}>
              <CaretRightIcon weight="bold" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
