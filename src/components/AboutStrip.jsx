import { ArrowRightIcon } from '@phosphor-icons/react';
import { aboutLine } from '../effects/aboutLine.js';
import { useEffectOn } from '../hooks/useEffectOn.js';
import { ABOUT_PAGE } from '../hooks/useHash.js';

const SENTENCES = [
  'Every good story starts as a rough draft.',
  'We work on yours until it’s ready to be told.',
];

// Each word is its own span, so it can fill with ink separately.
const words = (sentence) =>
  sentence.split(' ').flatMap((word, i) => [
    i > 0 && ' ',
    <span key={i} data-w={word}>
      {word}
    </span>,
  ]);

export default function AboutStrip({ onOpen }) {
  const ref = useEffectOn(aboutLine);
  return (
    <section className="about" id="about" data-menu="about" aria-label="About draft42" ref={ref}>
      <svg className="line" aria-hidden="true">
        <path pathLength="1" />
        <path pathLength="1" />
      </svg>
      <h2 className="say">
        <b>{words(SENTENCES[0])}</b> <b>{words(SENTENCES[1])}</b>
      </h2>
      <a className="more" href={ABOUT_PAGE} onClick={onOpen}>
        More about us
        <span className="go">
          <ArrowRightIcon weight="bold" aria-hidden="true" />
          <svg className="ring" viewBox="0 0 38 38" aria-hidden="true">
            <circle cx="19" cy="19" r="18" pathLength="1" />
          </svg>
        </span>
      </a>
    </section>
  );
}
