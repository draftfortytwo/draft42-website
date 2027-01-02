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
import bengaluru from '../assets/about/bengaluru.webp';
import { INK_PATH, LOGO_BOX, TILES } from '../data/logo.js';
import { projects } from '../data/projects.js';
import { team } from '../data/team.js';
import { valueCards } from '../effects/valueCards.js';
import { useEffectOn } from '../hooks/useEffectOn.js';
import { TESTIMONIALS } from '../hooks/useHash.js';
import LogoStory from './LogoStory.jsx';
import Testimonials from './Testimonials.jsx';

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

// One step for each tile of the logo. The stack fills from the back, and the front tile carries the name.
const STEPS = [
  { name: 'Listen', text: 'Questions first, until we understand the story you need to tell.' },
  { name: 'Draft', text: 'We try more than one direction, and show you the rough ones too.' },
  { name: 'Refine', text: 'You tell us what works. We rework it with you until it feels right.' },
  { name: 'Finish', text: 'The last details get the same care as the first idea.' },
];

export default function AboutPage() {
  const title = useRef(null);
  const values = useEffectOn(valueCards);
  useEffect(() => {
    const start = location.hash === TESTIMONIALS && document.querySelector(`${TESTIMONIALS} h2`);
    (start || title.current).focus({ preventScroll: true });
  }, []);
  return (
    <main className="about-page">
      <section className="intro" data-dock="pale">
        <div>
          <h1 tabIndex={-1} ref={title}>
            We’re <span>draft42</span>.
          </h1>
          <p>
            We’re a creative studio from Bengaluru, and we exist to make good work understood. We take a story
            from first idea to finished form: brand, design, film and web, for institutions, deeptech teams,
            startups and changemakers.
          </p>
        </div>
        <img
          src={bengaluru}
          width="1200"
          height="1800"
          alt="A green city bus on a Bengaluru road lined with trees in pink bloom"
        />
      </section>
      <LogoStory />
      <section className="values" data-dock="night" ref={values}>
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
      <section className="team" data-dock="pale">
        <h2>The people behind</h2>
        <ul>
          {team.map(({ name, photo }) => (
            <li key={name}>
              <span>
                <img src={photo} width="640" height="640" alt="" loading="lazy" />
              </span>
              <h3>{name}</h3>
            </li>
          ))}
        </ul>
      </section>
      <section className="steps">
        <h2>How we work</h2>
        <ol>
          {STEPS.map(({ name, text }, step) => (
            <li key={name}>
              <svg viewBox={LOGO_BOX} aria-hidden="true">
                {TILES.map((d, tile) => (
                  <path key={d} d={d} className={tile >= TILES.length - 1 - step ? 'done' : undefined} />
                ))}
                {step === STEPS.length - 1 && <path className="ink" fillRule="evenodd" d={INK_PATH} />}
              </svg>
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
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
      <Testimonials />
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
