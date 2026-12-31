import { logoStory } from '../effects/logoStory.js';
import { useEffectOn } from '../hooks/useEffectOn.js';

// The first line shows on day 1, the next ones on days 10, 20, 30 and 40, and the last one on day 42.
const LINES = [
  'Our name came from forty-two days of drafting.',
  'We’re very sure about this one.',
  'We were wrong about that one.',
  'final_final_v30. Definitely final.',
  'Okay, one last tweak. Promise.',
  'We craft with care, and we haven’t stopped since.',
];

export default function LogoStory({ onFrame }) {
  const ref = useEffectOn(logoStory, { onFrame });
  return (
    <section className="story" id="story" aria-label="The story behind our logo" ref={ref}>
      <div className="pin">
        <svg aria-hidden="true">
          <path
            className="thread"
            fill="none"
            stroke="#e7aa2b"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g className="stack" />
        </svg>
        <div className="tell">
          <p className="day" aria-label="Day 42">
            Day
            <span className="roll">
              <span>
                {[0, 1, 2, 3, 4].map((n) => (
                  <i key={n}>{n}</i>
                ))}
              </span>
            </span>
            <span className="roll">
              <span>
                {Array.from({ length: 44 }, (_, n) => (
                  <i key={n}>{n % 10}</i>
                ))}
              </span>
            </span>
          </p>
          <h2>{LINES.flatMap((line) => [<span key={line}>{line}</span>, ' '])}</h2>
        </div>
      </div>
    </section>
  );
}
