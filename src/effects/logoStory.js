import { INK_PATH, TILES } from '../data/logo.js';
import { MARKS } from '../data/marks.js';

/* LOGO STORY: the line draws the first sheet, then a sheet lands for every day of drafting. */
export function logoStory(box, signal, { onFrame }) {
  const pin = box.firstElementChild,
    svg = pin.querySelector('svg'),
    thread = pin.querySelector('.thread'),
    stack = pin.querySelector('.stack');
  const day = pin.querySelector('.day'),
    lines = [...pin.querySelectorAll('.tell h2 span')],
    still = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    mix = (a, b, k) => a + (b - a) * k,
    ease = (a, b, x) => {
      x = clamp((x - a) / (b - a));
      return x * x * (3 - 2 * x);
    };
  // The logo's geometry: each chevron is a full sheet partly covered by the one in front.
  const D = 205.273 * Math.SQRT2,
    X = [272.2, 406, 522.2, 641.2],
    R = [54.8, 92.6, 89, 89],
    FILL = [0.94, 0.64, 0.46, 0.3],
    DAYS = 42;
  const c = 44 * Math.SQRT1_2;
  const sheet = (x, r) => {
    const q = r * Math.SQRT1_2;
    return `M${x - D + c} ${272 - c}L${x - c} ${272 - D + c}A44 44 0 0 1 ${x + c} ${272 - D + c}L${x + D - q} ${272 - q}A${r} ${r} 0 0 1 ${x + D - q} ${272 + q}L${x + c} ${272 + D - c}A44 44 0 0 1 ${x - c} ${272 + D - c}L${x - D + c} ${272 + c}A44 44 0 0 1 ${x - D + c} ${272 - c}Z`;
  };
  const marks = [...MARKS];
  for (let i = marks.length; --i;) {
    const j = Math.floor(Math.random() * (i + 1));
    [marks[i], marks[j]] = [marks[j], marks[i]];
  }
  stack.innerHTML =
    Array.from(
      { length: 5 },
      () =>
        '<g><path class="a" stroke-width="50.800"/><path class="b" fill="#fff" stroke="#17181b" stroke-width="3"/><path class="k" fill-rule="evenodd" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/></g>',
    ).join('') + `<path class="lettering" fill="#17181b" fill-rule="evenodd" d="${INK_PATH}"/>`;
  stack.insertAdjacentHTML('beforeend', '<g class="real"></g>');
  // The real logo, flat and dark, for day 42.
  const real = stack.lastElementChild,
    shapes = TILES.map((d) => `<path d="${d}"/>`).join('');
  real.innerHTML = `<g fill="#3a3a3a">${shapes}</g>`;
  stack.insertBefore(real, stack.querySelector('.lettering'));
  // The counter is two reels of digits. The tens reel turns only while the ones reel goes from 9 to 0.
  const reels = [...day.querySelectorAll('.roll>span')];
  const sheets = [...stack.querySelectorAll(':scope>g:not(.real)')].map((g) => ({
      g,
      a: g.querySelector('.a'),
      b: g.querySelector('.b'),
      k: g.querySelector('.k'),
    })),
    name = stack.lastElementChild;
  let k = 1,
    ox = 0,
    oy = 0,
    lead = 0,
    full = 1,
    wide = true,
    W = 0,
    VH = 0;
  const lay = () => {
    W = pin.clientWidth;
    VH = pin.clientHeight;
    if (!W) return;
    wide = W > 760;
    k = wide
      ? Math.min((W * 0.44) / 894.8, (VH * 0.52) / 544)
      : Math.min((W - 40) / 894.8, (VH * 0.32) / 544);
    ox = wide ? W * 0.955 - 894.8 * k - W * 0.015 : (W - 894.8 * k) / 2;
    oy = (wide ? VH * 0.48 : VH * 0.31) - 272 * k;
    // In from the left edge, over the words, then down the sheet's left side and round it once.
    const p = (x, y) => `${ox + x * k} ${oy + y * k}`,
      A = (r, x, y) => `A${r * k} ${r * k} 0 0 0 ${p(x, y)}`,
      x = X[0],
      q = R[0] * Math.SQRT1_2,
      top = wide ? 0.13 : 0.05;
    const inn = wide
      ? `M-60 ${VH * (top + 0.05)}C${W * 0.12} ${VH * (top - 0.07)} ${ox - 120 * k} ${VH * (top - 0.1)} ${ox - 120 * k} ${VH * (top + 0.09)}S${p(x - D + c - 85, 272 + c - 85)} ${p(x - D + c, 272 + c)}`
      : `M-60 ${oy + 60 * k}C-30 ${oy + 60 * k} ${p(x - D + c - 110, 272 + c - 110)} ${p(x - D + c, 272 + c)}`;
    thread.setAttribute('d', inn);
    lead = thread.getTotalLength();
    thread.setAttribute(
      'd',
      inn +
        `L${p(x - c, 272 + D - c)}` +
        A(44, x + c, 272 + D - c) +
        `L${p(x + D - q, 272 + q)}` +
        A(R[0], x + D - q, 272 - q) +
        `L${p(x + c, 272 - D + c)}` +
        A(44, x - c, 272 - D + c) +
        `L${p(x - D + c, 272 - c)}` +
        A(44, x - D + c, 272 + c),
    );
    full = thread.getTotalLength();
    stack.setAttribute('transform', `translate(${ox} ${oy}) scale(${k})`);
    draw();
  };
  const place = (s, slot, n, land) => {
    // slot: 0 is the front of the stack, 3 the back
    const i = Math.min(2, Math.floor(slot)),
      f = slot - i,
      x = mix(X[i], X[i + 1], f),
      d = sheet(x, mix(R[i], R[i + 1], f));
    s.g.style.display = '';
    s.a.setAttribute('d', d);
    s.b.setAttribute('d', d);
    s.b.style.fillOpacity = mix(FILL[i], FILL[i + 1], f);
    const m = marks[n - 1];
    s.k.style.opacity = m ? clamp(1 - slot * 1.6) : 0;
    if (m && s.n !== n) {
      s.n = n;
      const l = m[0] === '~';
      s.k.setAttribute('d', l ? m.slice(1) : m);
      s.k.setAttribute('fill', l ? 'none' : '#17181b');
      s.k.setAttribute('stroke', l ? '#17181b' : 'none');
    }
    s.k.setAttribute('transform', `translate(${x} 272) scale(1.12)`);
    const u = 1 - land;
    s.g.style.opacity = clamp(land * 5);
    s.g.setAttribute('transform', `translate(${-90 * u} ${-330 * u * u}) rotate(${-13 * u} ${x} 272)`);
  };
  const draw = () => {
    // one frame of the story
    const b = box.getBoundingClientRect();
    if (!W || b.bottom < 0 || b.top > innerHeight * 1.2) return; // W is 0 while the About page is open
    const t = still.matches ? 1 : -b.top / (b.top > 0 ? 1.7 * VH : b.height - VH); // below 0 while the section is still rising into place
    // The line.
    const head = mix(0, full, ease(-0.42, 0.06, t)),
      tail = mix(0, lead, ease(-0.03, 0.1, t)),
      thin = ease(0.06, 0.11, t),
      thick = 0.04 * Math.min(1, Math.max(0.56, W / innerHeight / 1.45)) * innerHeight;
    thread.style.strokeDasharray = `0 ${tail} ${Math.max(0, head - tail)} ${full * 2}`;
    thread.style.strokeWidth = mix(thick, 3 * k, thin);
    thread.style.opacity = t > -0.42 && t < 0.12 ? 1 : 0;
    thread.style.stroke = `color-mix(in srgb,#17181b ${thin * 100}%,#e7aa2b)`;
    // The days run with the scroll, always to a whole day, so no card or digit is left halfway when it stops.
    // The stack follows a moment behind, so a quick flick still deals the cards.
    const x = clamp((t - 0.13) / 0.57),
      goal = Math.round(1 + (DAYS - 1) * mix(x, x * x * (3 - 2 * x), 0.5)),
      now = performance.now(),
      dt = Math.min(64, now - then);
    then = now;
    const rush = still.matches || t > 1.02; // already leaving: finish at once
    v = rush ? goal : mix(v, goal, 1 - Math.exp(-dt / 110));
    if (Math.abs(goal - v) < 0.01) v = goal;
    const last = ease(0.72, 0.84, t) * ease(DAYS - 1.5, DAYS, v);
    w = rush ? last : mix(w, last, 1 - Math.exp(-dt / 140));
    if (Math.abs(last - w) < 0.004) w = last;
    const n = Math.min(DAYS, Math.floor(v + 1e-6)),
      f = n >= DAYS ? 0 : v - n,
      move = ease(0, 0.8, f),
      land = ease(0.15, 1, f);
    stack.style.opacity = ease(0.06, 0.12, t);
    const white = w.toFixed(3);
    if (white !== shown) box.style.setProperty('--w', (shown = white));
    for (let s = 0; s < 4; s++)
      n - s < 1
        ? (sheets[3 - s].g.style.display = 'none')
        : place(sheets[3 - s], Math.min(3, s + move), n - s, 1);
    if (n > 3 && f > 0) sheets[0].g.style.opacity = 1 - clamp(move * 2.5); // the oldest one leaves as the next slides over it
    f > 0 ? place(sheets[4], 0, n + 1, land) : (sheets[4].g.style.display = 'none');
    // Day 42: the page clears to white and the stack becomes the logo as it is.
    real.style.opacity = w;
    name.style.opacity = ease(DAYS - 0.6, DAYS, v);
    name.style.fill = `color-mix(in srgb,#fff ${ease(0.15, 0.5, w) * 100}%,#17181b)`;
    if (w >= 1) for (const s of sheets) s.g.style.display = 'none';
    const ones = v % 10,
      turn = clamp(ones - 9),
      tens = Math.floor(v / 10) + turn;
    reels[0].style.transform = `translateY(calc(var(--d)*${-tens}))`;
    reels[1].style.transform = `translateY(calc(var(--d)*${-v}))`;
    const say = w > 0.35 ? lines.length - 1 : Math.min(lines.length - 2, Math.floor(n / 10)); // a new line on days 10, 20, 30 and 40
    lines.forEach((l, i) => l.classList.toggle('on', i === say));
    if (w > 0.5) box.dataset.dock = 'pale';
    else delete box.dataset.dock; // the dock turns yellow over the white page
    if (v !== goal || w !== last) go();
  };
  let v = 1,
    w = 0,
    then = 0,
    shown = '';
  let q = 0;
  const go = () => {
    q ||= requestAnimationFrame(() => {
      q = 0;
      draw();
      onFrame();
    });
  };
  const sized = new ResizeObserver(lay);
  sized.observe(pin);
  addEventListener('scroll', go, { passive: true, signal });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(q);
    sized.disconnect();
  });
}
