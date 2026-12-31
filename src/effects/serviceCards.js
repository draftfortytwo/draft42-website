/* SERVICES: the cards press into the page with the scroll, and their icons move. */
export function serviceCards(box, signal) {
  const list = box.querySelector('.cards'),
    cards = [...list.children],
    still = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = (v) => Math.min(1, Math.max(0, v));

  // ICONS. wake() starts an icon's motion, rest() ends it.
  const timers = new Map();
  const later = (c, ms, job) => {
    clearTimeout(timers.get(c));
    timers.set(c, setTimeout(job, ms));
  };
  const loops = (c) => c.matches('.horn,.rocket');
  const wake = (c) => {
    clearTimeout(timers.get(c));
    if (c.matches('.web.act')) {
      c.classList.remove('act');
      later(c, 480, () => c.classList.add('act'));
      return;
    } // slide out, then in again
    c.classList.add('act');
    c.classList.toggle('play', !c.matches('.web'));
  };
  const rest = (c) => {
    c.classList.remove('act');
    if (loops(c))
      later(c, 260, () => c.classList.remove('play')); // once the waves and smoke have faded
    else clearTimeout(timers.get(c));
  };
  // Stamp, book and slate finish their motion even if the pointer has left.
  cards.forEach((c) => c.addEventListener('animationend', () => c.classList.remove('play'), { signal }));

  // PHONES AND TABLETS. Once a card is fully pressed in, its content arrives and the icon plays once.
  // Waves and smoke run for a moment; the logo stays in the browser. Once in, a card stays in, and resets only when it leaves the bottom of the screen.
  const small = matchMedia('(hover:none),(max-width:760px)');
  let staged = false;
  // Where a card's top edge is when it starts to press in, as a share of the screen height. Phones: mid-screen.
  // Desktop: near the bottom, but not before the section fills 40% of the screen. below is how far the card sits under the section's top.
  const start = (below) => (staged ? 0.56 : Math.min(0.96, 1 - 0.4 + below));
  const arrive = (c) => {
    if (c.classList.contains('in')) return;
    c.classList.add('in');
    if (still.matches) return; // only the fade
    later(c, 850, () => {
      // once the icon has faded in
      wake(c);
      if (loops(c)) later(c, 2800, () => rest(c));
    });
  };
  const leave = (c) => {
    if (c.classList.contains('in')) {
      clearTimeout(timers.get(c));
      c.classList.remove('in', 'act', 'play', 'on');
    }
  };
  const stage = () => {
    staged = small.matches;
    list.classList.toggle('staged', staged);
    list.classList.toggle('fades', !staged);
    if (!staged) cards.forEach((c) => c.classList.remove('in'));
    press();
  };

  // PRESS. A card sinks as it rises up the screen. Cards further right start later.
  let columns = cards.map(() => 0),
    frame = 0;
  const measure = () => {
    const left = [...new Set(cards.map((c) => c.offsetLeft))].sort((a, b) => a - b);
    columns = cards.map((c) => left.indexOf(c.offsetLeft));
    press();
  };
  const press = () => {
    frame = 0;
    if (!box.offsetHeight) return; // the About page is open
    const tops = cards.map((c) => c.getBoundingClientRect().top / innerHeight); // where each card's top edge is: 0 is the top of the screen, 1 the bottom
    const top = box.getBoundingClientRect().top / innerHeight;
    cards.forEach((c, i) => {
      if (staged && tops[i] > 1) leave(c);
      const p = c.classList.contains('in')
        ? 1
        : clamp((start(tops[i] - top) - tops[i] - columns[i] * 0.09) / (staged ? 0.16 : 0.2));
      const shown = still.matches ? 1 : p; // with reduced motion the boxes are always there, and only their content fades in
      if (shown !== depth[i]) {
        depth[i] = shown;
        c.style.setProperty('--a', clamp(shown * 2).toFixed(3));
        c.style.setProperty('--b', clamp(shown * 1.4 - 0.4).toFixed(3));
      }
      if (staged && p === 1) arrive(c);
      // Desktop: the icon and words fade in once the box can be clearly seen, and out again when it is gone.
      if (p >= 0.45) c.classList.add('seen');
      else if (p === 0) c.classList.remove('seen');
    });
  };
  const depth = [];
  addEventListener(
    'scroll',
    () => {
      frame ||= requestAnimationFrame(press);
    },
    { passive: true, signal },
  );
  const sized = new ResizeObserver(measure);
  sized.observe(box);
  addEventListener('resize', measure, { signal });
  still.addEventListener('change', stage, { signal });
  small.addEventListener('change', stage, { signal });
  stage();

  // DEEPER. The mouse holds a card down while it is over it; a tap holds one until the next tap.
  const only = (card) =>
    cards.forEach((c) => {
      const held = c === card;
      if (held === c.classList.contains('on')) return;
      c.classList.toggle('on', held);
      if (held) wake(c);
      else if (!(staged && c.matches('.web'))) rest(c);
    });
  cards.forEach((c) => {
    c.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType === 'mouse') only(c);
      },
      { signal },
    );
    c.addEventListener(
      'pointerleave',
      (e) => {
        if (e.pointerType === 'mouse') only(null);
      },
      { signal },
    );
  });
  let touch = false;
  addEventListener(
    'pointerdown',
    (e) => {
      touch = e.pointerType !== 'mouse';
    },
    { signal },
  );
  document.addEventListener(
    'click',
    (e) => {
      if (!touch || e.target.closest('.services a')) return; // a tap on a card's button only follows it
      const c = e.target.closest('.services li');
      only(c && !c.classList.contains('on') ? c : null);
    },
    { signal },
  );

  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    sized.disconnect();
    timers.forEach(clearTimeout);
  });
}
