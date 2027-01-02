/* The steps beside a project page. The line fills from dot to dot as the sections pass, and a click on a step goes to its
   section. On phones the same steps are a small bar at the top. Writes --at: 0 at the first dot, 1 at the last. */
export function progress(sheet, signal) {
  const sections = [...sheet.querySelectorAll(':scope > section')],
    nav = sheet.querySelector('.rail nav'),
    steps = [...nav.querySelectorAll('button')],
    over = nav.querySelector('.over'),
    band = sheet.querySelector('.words'),
    bar = sheet.querySelector('.bar'),
    label = bar.querySelector('b'),
    dots = [...sheet.querySelectorAll('.fill, .bar span')].map((e) => [...e.children]),
    last = steps.length - 1,
    still = matchMedia('(prefers-reduced-motion:reduce)');
  let frame = 0,
    now = -1;
  const look = () => {
    frame = 0;
    const line = innerHeight * 0.45,
      boxes = sections.map((s) => s.getBoundingClientRect()),
      at = Math.max(
        0,
        boxes.findLastIndex((b) => b.top <= line),
      ),
      part = Math.min(1, Math.max(0, (line - boxes[at].top) / boxes[at].height));
    sheet.style.setProperty('--at', Math.min(1, (at + part) / last).toFixed(4));
    bar.classList.toggle('on', boxes[0].top < 0 && boxes[last].bottom > line);
    // The black copy of the line shows only where the yellow band is behind it.
    const b = band.getBoundingClientRect(),
      n = nav.getBoundingClientRect();
    over.style.clipPath = `inset(${Math.max(-9, b.top - n.top)}px -9px ${Math.max(-9, n.bottom - b.bottom)}px -9px)`;
    if (at === now) return;
    now = at;
    label.textContent = steps[at].textContent;
    steps.forEach((s, i) =>
      i === at ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current'),
    );
    for (const row of dots)
      row.forEach((d, i) => (d.className = i < at ? 'done' : i === at ? 'done here' : ''));
  };
  const later = () => (frame ||= requestAnimationFrame(look));
  steps.forEach((s, i) =>
    s.addEventListener(
      'click',
      () => {
        // Headings stop just below the breadcrumbs, and the yellow band in the middle of the screen.
        const title = sections[i].querySelector('h2'),
          box = (title || sections[i]).getBoundingClientRect(),
          room = title ? 124 : (innerHeight - box.height) / 2;
        const to = i && box.top + scrollY - room;
        scrollTo({ top: to, behavior: still.matches ? 'instant' : 'smooth' });
      },
      { signal },
    ),
  );
  addEventListener('scroll', later, { passive: true, signal });
  const sized = new ResizeObserver(later);
  sized.observe(sheet);
  addEventListener('resize', later, { signal });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    sized.disconnect();
  });
}
