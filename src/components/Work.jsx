import { ArrowRightIcon } from '@phosphor-icons/react';
import { projectPages, slugOf } from '../data/projectPages.js';
import { projects } from '../data/projects.js';
import { folders } from '../effects/folders.js';
import { useEffectOn } from '../hooks/useEffectOn.js';
import { openProject, projectHash } from '../hooks/useHash.js';

// To change a project, edit src/data/projects.js.
export default function Work() {
  const ref = useEffectOn(folders);
  return (
    <section
      className="work"
      data-dock="pale"
      id="work"
      data-menu="work"
      aria-label="Companies we’ve worked with"
      ref={ref}
    >
      <div className="desk">
        <h2>Companies we’ve worked with</h2>
        <div className="row">
          {projects.map(({ name }) => (
            // Painted by the effect: back, three pieces of work, front, and the whole folder closed.
            <button key={name} className="folder" type="button" aria-label={name}>
              <canvas />
              <canvas />
              <canvas />
              <canvas />
              <canvas />
              <canvas />
            </button>
          ))}
        </div>
        <div className="logos">
          {projects.map(({ name, logo }) => (
            <img key={name} alt={name} {...logo} style={{ '--q': (logo.width / logo.height).toFixed(2) }} />
          ))}
        </div>
        <div className="notes">
          {projects.map(({ name, about }) => (
            <div key={name}>
              <h3>
                {projectPages[slugOf(name)] ? (
                  <a
                    href={projectHash(slugOf(name))}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey) return; // a new tab
                      e.preventDefault();
                      openProject(slugOf(name));
                    }}
                  >
                    {name}
                    <ArrowRightIcon weight="bold" aria-hidden="true" />
                  </a>
                ) : (
                  name
                )}
              </h3>
              <p>{about}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
