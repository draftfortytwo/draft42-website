import { useCallback, useLayoutEffect, useRef } from 'react';
import AboutPage from './components/AboutPage.jsx';
import AboutStrip from './components/AboutStrip.jsx';
import Contact from './components/Contact.jsx';
import Crumbs from './components/Crumbs.jsx';
import Dock from './components/Dock.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import Work from './components/Work.jsx';
import { MENU } from './data/menu.js';
import { useCurrentSection } from './hooks/useCurrentSection.js';
import { AT_CRUMBS, AT_DOCK, useDockTone } from './hooks/useDockTone.js';
import { ABOUT_PAGE, useHash } from './hooks/useHash.js';

const jump = (hash, otherwise) => {
  const to = hash && document.getElementById(hash.slice(1));
  if (to) to.scrollIntoView({ behavior: 'instant' });
  else if (otherwise !== undefined) scrollTo({ top: otherwise, behavior: 'instant' });
};

export default function App() {
  const onAboutPage = useHash() === ABOUT_PAGE;
  const section = useCurrentSection();
  const [tone, updateDock] = useDockTone(AT_DOCK);
  const [topTone, updateCrumbs] = useDockTone(AT_CRUMBS);
  const updateTone = useCallback(() => {
    updateDock();
    updateCrumbs();
  }, [updateDock, updateCrumbs]);
  const left = useRef(0); // where the reader was on the homepage, so Back returns to the same spot
  const wasOnAboutPage = useRef(null);

  useLayoutEffect(() => {
    const was = wasOnAboutPage.current;
    if (was === onAboutPage) return;
    wasOnAboutPage.current = onAboutPage;
    if (onAboutPage) scrollTo({ top: 0, behavior: 'instant' });
    else if (was === null) jump(location.hash);
    else {
      const go = () => jump(location.hash, left.current);
      go();
      requestAnimationFrame(go); // again, once the homepage has its height back
    }
    updateTone();
  }, [onAboutPage, updateTone]);

  const leaveHome = useCallback(() => {
    left.current = scrollY;
  }, []);

  // Already on the About page, its menu button goes back to the top.
  const toAboutPage = () => (onAboutPage ? scrollTo({ top: 0 }) : leaveHome());

  return (
    <>
      {/* The homepage stays mounted behind the About page, so the glass doesn't have to be built again. */}
      <main hidden={onAboutPage}>
        <Hero />
        <AboutStrip onOpen={leaveHome} />
        <Services />
        <Work />
        <Contact />
      </main>
      {onAboutPage && <Crumbs trail={[MENU.hero, MENU.about]} tone={topTone} />}
      {onAboutPage && <AboutPage onFrame={updateTone} />}
      <Dock current={onAboutPage ? 'about' : section} tone={tone} onAbout={toAboutPage} />
    </>
  );
}
