import { useEffect, useRef } from 'react';
import {
  ArrowsClockwiseIcon,
  ChatIcon,
  EyeIcon,
  HeartIcon,
  KeyIcon,
  MagnifyingGlassIcon,
  PenNibIcon,
  UsersIcon,
} from '@phosphor-icons/react';
import { INK_PATH, LOGO_BOX, TILES } from '../data/logo.js';
import { projects } from '../data/projects.js';

const VALUES = [
  { Icon: HeartIcon, name: 'Human first', text: 'People think; AI powers the process.' },
  { Icon: PenNibIcon, name: 'Craft over speed', text: 'Right before fast. Always.' },
  { Icon: ChatIcon, name: 'Honesty', text: 'Straight answers, even the hard ones.' },
  { Icon: MagnifyingGlassIcon, name: 'Curiosity', text: 'Questions first, templates never.' },
  { Icon: KeyIcon, name: 'Ownership', text: 'Your problem becomes ours.' },
  { Icon: EyeIcon, name: 'Clarity', text: 'Not understood means not finished.' },
  { Icon: ArrowsClockwiseIcon, name: 'Keep drafting', text: 'The best version is the next one.' },
  { Icon: UsersIcon, name: 'Collaboration', text: 'Made with you, not just for you.' },
];

const SERVICES = [
  ['Brand & Identity', 'Positioning, identity systems, guidelines.'],
  ['Design & Print', 'Editorial, books, posters, illustration.'],
  ['Film & Motion', 'Brand films, explainers, kinetic type.'],
  ['Web & Digital', 'Websites, product UI, design systems.'],
  ['Campaigns & Comms', 'Awareness, social, institutional comms.'],
  ['Launch Kits', 'Identity, site and pitch for 0→1 founders.'],
];

export default function AboutPage() {
  const title = useRef(null);
  useEffect(() => title.current.focus({ preventScroll: true }), []);
  return (
    <main className="about-page">
      <section className="intro">
        <div>
          <h1 tabIndex={-1} ref={title}>
            We exist to make good work understood.
          </h1>
          <p>
            draft42 is a founder-led creative studio from Bengaluru. We take a story from first idea to
            finished form: brand, design, film and web, for institutions, deeptech teams, startups and
            changemakers.
          </p>
        </div>
        <svg viewBox={LOGO_BOX} role="img" aria-label="The draft42 logo">
          {TILES.map((d) => (
            <path key={d} d={d} />
          ))}
          <path className="ink" fillRule="evenodd" d={INK_PATH} />
        </svg>
      </section>
      <section className="values" data-dock="night">
        <h2>What we hold on to</h2>
        <ul>
          {VALUES.map(({ Icon, name, text }) => (
            <li key={name}>
              <Icon weight="fill" aria-hidden="true" />
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="domains">
        <h2>What we do</h2>
        <dl>
          {SERVICES.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          We work with research and universities, deeptech, startups, logistics, 0→1 founders and the food
          industry.
        </p>
      </section>
      <section className="trust" data-dock="pale">
        <h2>Trusted by</h2>
        <ul>
          {projects.map(({ name, logo }) => (
            <li key={name}>
              <img
                alt={name}
                src={logo.src}
                width={Math.round(logo.width * 0.55)}
                height={Math.round(logo.height * 0.55)}
              />
            </li>
          ))}
        </ul>
      </section>
      <footer data-dock="night">
        <a href="https://www.draft42.com">www.draft42.com</a>
        <p>
          draft42 Creative Solutions (OPC) Private Limited
          <br />
          Bengaluru, India
        </p>
      </footer>
    </main>
  );
}
