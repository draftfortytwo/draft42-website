/* VALUES on phones and tablets: each card presses into the page with the scroll, then its icon and words fade in.
   The same behaviour and timing as the services cards. With a mouse on a wide screen, the hover in
   about-page.css does the work instead. */
export function valueCards(box, signal) {
  const list = box.querySelector('ul'),
    cards = [...list.children],
    still = matchMedia('(prefers-reduced-motion:reduce)'),
    small = matchMedia('(hover:none),(max-width:760px)');
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let staged = false,
    columns = [],
    frame = 0;

  const press = () => {
    frame = 0;
    if (!staged) return;
    const tops = cards.map((c) => c.getBoundingClientRect().top / innerHeight);
    cards.forEach((c, i) => {
      if (tops[i] > 1) c.classList.remove('in'); // once in, a card stays in until it leaves the bottom of the screen
      const p = c.classList.contains('in') ? 1 : clamp((0.56 - tops[i] - columns[i] * 0.09) / 0.16);
      const shown = still.matches ? 1 : p; // with reduced motion the boxes are always there, and only their content fades in
      c.style.setProperty('--a', clamp(shown * 2).toFixed(3));
      c.style.setProperty('--b', clamp(shown * 1.4 - 0.4).toFixed(3));
      if (p === 1) c.classList.add('in');
    });
  };
  const stage = () => {
    staged = small.matches;
    list.classList.toggle('staged', staged);
    const left = [...new Set(cards.map((c) => c.offsetLeft))].sort((a, b) => a - b);
    columns = cards.map((c) => left.indexOf(c.offsetLeft));
    if (!staged)
      cards.forEach((c) => {
        c.classList.remove('in');
        c.style.removeProperty('--a');
        c.style.removeProperty('--b');
      });
    press();
  };

  addEventListener('scroll', () => (frame ||= requestAnimationFrame(press)), { passive: true, signal });
  still.addEventListener('change', stage, { signal });
  small.addEventListener('change', stage, { signal });
  const sized = new ResizeObserver(stage);
  sized.observe(box);
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    sized.disconnect();
  });
}
