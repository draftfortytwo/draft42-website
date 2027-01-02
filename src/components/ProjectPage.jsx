import { useEffect, useRef } from 'react';
import { BuildingsIcon, TagIcon } from '@phosphor-icons/react';
import { projectPages, slugOf } from '../data/projectPages.js';
import { projects } from '../data/projects.js';
import { progress } from '../effects/progress.js';
import { useEffectOn } from '../hooks/useEffectOn.js';
import NextFolder from './NextFolder.jsx';

const STEPS = ['The company', 'Our approach', 'What we did', 'In their words', 'More work'];

const Pieces = ({ pieces }) => (
  <div className="pieces">
    {pieces.map(({ name, text, size, cutout, ...picture }) => (
      <figure key={name} className={size}>
        <span className={cutout ? 'cutout' : undefined}>
          <img {...picture} loading="lazy" />
        </span>
        <figcaption>
          <h3>{name}</h3>
          <p>{text}</p>
        </figcaption>
      </figure>
    ))}
  </div>
);

// One project, laid out like a document. To change its words and pictures, edit src/data/projectPages.js.
export default function ProjectPage({ slug }) {
  const page = projectPages[slug];
  const at = projects.findIndex(({ name }) => slugOf(name) === slug);
  const title = useRef(null);
  const ref = useEffectOn(progress);
  useEffect(() => title.current.focus({ preventScroll: true }), []);
  const { mark, approach, words } = page;
  return (
    <main className="project" style={{ '--tint': page.tint }}>
      <div className="cover" data-dock="pale">
        <img {...mark} alt="" />
      </div>
      <div className="sheet" ref={ref}>
        <div className="rail">
          <nav aria-label="On this page">
            <ol>
              {STEPS.map((name) => (
                <li key={name}>
                  <button type="button">{name}</button>
                </li>
              ))}
            </ol>
            {/* The filled part of the line: yellow on white, and a black copy that shows only over the yellow band. */}
            <div className="fill" aria-hidden="true">
              {STEPS.map((name) => (
                <i key={name} />
              ))}
            </div>
            <div className="fill over" aria-hidden="true">
              {STEPS.map((name) => (
                <i key={name} />
              ))}
            </div>
          </nav>
        </div>
        <div className="bar" aria-hidden="true">
          <b>{STEPS[0]}</b>
          <span>
            {STEPS.map((name) => (
              <i key={name} />
            ))}
          </span>
        </div>

        <section data-dock="pale" className="company">
          <span className="icon">
            <img {...mark} alt="" />
          </span>
          <h1 tabIndex={-1} ref={title}>
            {projects[at].name}
          </h1>
          <p className="lead">{page.intro}</p>
          <dl>
            <div>
              <dt>
                <TagIcon aria-hidden="true" />
                Types of work
              </dt>
              <dd>
                {page.types.map(({ name, Icon }) => (
                  <span key={name}>
                    <Icon weight="fill" aria-hidden="true" />
                    {name}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt>
                <BuildingsIcon aria-hidden="true" />
                Sectors
              </dt>
              <dd>
                {page.sectors.map((name) => (
                  <span key={name}>{name}</span>
                ))}
              </dd>
            </div>
          </dl>
        </section>
        <section data-dock="pale" className="approach">
          <h2>{STEPS[1]}</h2>
          <p className="lead">{approach.lead}</p>
          {approach.text.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </section>
        <section data-dock="pale">
          <h2>{STEPS[2]}</h2>
          <Pieces pieces={page.work} />
        </section>
        <section className="words" aria-label={STEPS[3]}>
          <figure>
            <blockquote>“{words.text}”</blockquote>
            <figcaption>
              <b>{words.name}</b>
              {words.role}
            </figcaption>
          </figure>
        </section>
        <section data-dock="pale">
          <h2>{STEPS[4]}</h2>
          <Pieces pieces={page.more} />
        </section>
      </div>
      <NextFolder project={projects[(at + 1) % projects.length]} />
    </main>
  );
}
