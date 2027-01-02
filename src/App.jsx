import { useCallback, useLayoutEffect, useRef } from 'react';
import { FolderOpenIcon } from '@phosphor-icons/react';
import AboutPage from './components/AboutPage.jsx';
import AboutStrip from './components/AboutStrip.jsx';
import Contact from './components/Contact.jsx';
import Crumbs from './components/Crumbs.jsx';
import Dock from './components/Dock.jsx';
import Hero from './components/Hero.jsx';
import ProjectPage from './components/ProjectPage.jsx';
import Services from './components/Services.jsx';
import TestimonialStrip from './components/TestimonialStrip.jsx';
import Work from './components/Work.jsx';
import { MENU } from './data/menu.js';
import { projectPages, slugOf } from './data/projectPages.js';
import { projects } from './data/projects.js';
import { useCurrentSection } from './hooks/useCurrentSection.js';
import {
  ABOUT_PAGE,
  TESTIMONIALS,
  folderHash,
  folderIn,
  projectHash,
  projectIn,
  useHash,
} from './hooks/useHash.js';

const jump = (hash, otherwise) => {
  const folder = projects.findIndex(({ name }) => slugOf(name) === folderIn(hash));
  if (folder >= 0) {
    // The Work section is tall, and its folders are spread evenly over the scroll.
    const work = document.getElementById('work');
    const top = work.offsetTop + ((work.offsetHeight - innerHeight) * folder) / (projects.length - 1);
    scrollTo({ top, behavior: 'instant' });
    return;
  }
  const to = hash && document.getElementById(hash.slice(1));
  if (to) to.scrollIntoView({ behavior: 'instant' });
  else if (otherwise !== undefined) scrollTo({ top: otherwise, behavior: 'instant' });
};

// The page an address belongs to: "home", "about", or the slug of a project.
const pageAt = (hash) => {
  if (hash === ABOUT_PAGE || hash === TESTIMONIALS) return 'about';
  const slug = projectIn(hash);
  return projectPages[slug] ? slug : 'home';
};

export default function App() {
  const page = pageAt(useHash());
  const project = projectPages[page] && projects.find(({ name }) => slugOf(name) === page);
  const section = useCurrentSection();
  const left = useRef(0); // where the reader was on the homepage, so Back returns to the same spot
  const shown = useRef(null);

  useLayoutEffect(() => {
    const was = shown.current;
    if (was === page) return;
    shown.current = page;
    const top = page !== 'home' ? 0 : was === null ? undefined : left.current;
    const go = () => jump(location.hash, top);
    go();
    requestAnimationFrame(go); // again, once the page has its full height
  }, [page]);

  const leaveHome = useCallback(() => {
    left.current = scrollY;
  }, []);

  // Already on the About page, its menu button goes back to the top.
  const toAboutPage = () => {
    if (page === 'about') scrollTo({ top: 0 });
    else if (page === 'home') leaveHome();
  };

  return (
    <>
      {/* The homepage stays mounted behind the other pages, so the glass doesn't have to be built again. */}
      <main hidden={page !== 'home'}>
        <Hero />
        <AboutStrip onOpen={leaveHome} />
        <Services />
        <Work />
        <TestimonialStrip onOpen={leaveHome} />
        <Contact />
      </main>
      {page === 'about' && <Crumbs trail={[MENU.hero, MENU.about]} />}
      {page === 'about' && <AboutPage />}
      {project && (
        <Crumbs
          trail={[
            MENU.hero,
            { ...MENU.work, href: folderHash(page) },
            { href: projectHash(page), name: project.name, Icon: FolderOpenIcon, weight: 'fill' },
          ]}
        />
      )}
      {project && <ProjectPage key={page} slug={page} />}
      <Dock current={page === 'home' ? section : project ? 'work' : page} onAbout={toAboutPage} />
    </>
  );
}
