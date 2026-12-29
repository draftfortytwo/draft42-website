import { INK, LOGO_BOX, TILES } from '../data/logo.js';
import { heroGlass } from '../effects/heroGlass.js';
import { useEffectOn } from '../hooks/useEffectOn.js';

/* The logo draws itself as lines, then fills with glass. The canvas shows the glass, the dots, the amber line
   and the tagline in huge words. */
export default function Hero() {
  const ref = useEffectOn(heroGlass);
  return (
    <section className="hero" id="hero" data-menu="hero" ref={ref}>
      <div className="stage">
        <h1 className="sr">draft42</h1>
        <p className="tagline">Your story, the way it’s meant to be told</p>
        <svg className="logo" aria-hidden="true" viewBox={LOGO_BOX}>
          {TILES.map((d, i) => (
            <path key={i} style={{ '--i': i }} pathLength="1" d={d} />
          ))}
          <g className="ink">
            {INK.map(({ d, delay }) => (
              <path key={delay} style={{ '--i': delay }} pathLength="1" d={d} />
            ))}
          </g>
        </svg>
        <canvas aria-hidden="true" />
      </div>
    </section>
  );
}
