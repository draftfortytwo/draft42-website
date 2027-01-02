import { projectPages, slugOf } from '../data/projectPages.js';
import { FOLDER_BACK, FOLDER_FRONT } from '../data/folder.js';
import { folderHash, projectHash } from '../hooks/useHash.js';

/* The next project at the end of a project page, as its folder, half open. Until that project has a page, the folder
   leads to its place in the row on the homepage. */
export default function NextFolder({ project: { name, work } }) {
  const slug = slugOf(name);
  return (
    <section className="next-project" data-dock="night">
      <a href={projectPages[slug] ? projectHash(slug) : folderHash(slug)}>
        <span className="label">
          Next project
          <b>{name}</b>
        </span>
        <span className="half-open" aria-hidden="true">
          <svg viewBox="0 0 300 222">
            <path d={FOLDER_BACK} fill="#d9ad1e" />
          </svg>
          {work.map(({ src }) => (
            <img key={src} src={src} alt="" />
          ))}
          <svg viewBox="0 0 300 222">
            <linearGradient id="folder-front" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#f8df62" />
              <stop offset="1" stopColor="#ecc93a" />
            </linearGradient>
            <path d={FOLDER_FRONT} fill="url(#folder-front)" />
          </svg>
        </span>
      </a>
    </section>
  );
}
