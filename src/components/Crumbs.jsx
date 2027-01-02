import { Fragment } from 'react';
import { CaretRightIcon } from '@phosphor-icons/react';
import { lens } from '../effects/lens.js';
import { useEffectOn } from '../hooks/useEffectOn.js';
import { AT_CRUMBS, useOverDark } from '../hooks/useOverDark.js';

/* The breadcrumbs at the top left of every page but the homepage. trail runs from the homepage to this page, in
   the shape of the entries in data/menu.js; the last one is where the reader is. */
export default function Crumbs({ trail }) {
  const ref = useEffectOn(lens);
  const dark = useOverDark(AT_CRUMBS);
  return (
    <nav className={dark ? 'crumbs dark' : 'crumbs'} aria-label="Breadcrumbs" ref={ref}>
      <ol className="button">
        {trail.map(({ href, name, Icon, weight }, i) => {
          const here = i === trail.length - 1;
          return (
            <Fragment key={name}>
              <li>
                <a
                  href={href}
                  aria-current={here ? 'page' : undefined}
                  onClick={here ? () => scrollTo({ top: 0 }) : undefined}
                >
                  <Icon weight={weight} aria-hidden="true" />
                  {name}
                </a>
              </li>
              {!here && (
                <li className="next" aria-hidden="true">
                  <CaretRightIcon weight="bold" />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
