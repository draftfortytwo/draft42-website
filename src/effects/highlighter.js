/* TESTIMONIALS: a highlighter drawn by hand over each <mark>, one stroke per line of text. The edges wander a
   little, the ends are slanted like a chisel nib, and the ink is darker where the nib lands and where it stops.
   A stroke is an SVG behind the words, drawn once; the styles in testimonials.css then uncover it. */
const INK = '#eed240',
  POOL = '#d99a00';
let strokes = 0; // gives every gradient its own name

// The same words always get the same stroke.
const dice = (text) => {
  let s = [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7);
  return (low, high) => {
    s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) | 0;
    return low + (((s ^ (s >>> 12)) >>> 0) / 4294967296) * (high - low);
  };
};

// w and h are the stroke's size. Everything else is a share of h, so it suits small and large text alike.
function stroke(w, h, roll) {
  const pad = h * 0.3,
    lean = h * roll(0.13, 0.2), // how far the nib's top is ahead of its bottom
    tilt = h * roll(-0.05, 0.05),
    id = `nib-${++strokes}`,
    n = (v) => v.toFixed(1);
  // A point on the stroke: u along it in pixels, v from its top (0) to its bottom (1).
  const at = (u, v) => `${n(pad + u + lean * (0.5 - v))} ${n(pad + v * h + tilt * (u / w - 0.5))}`;
  // An edge that wanders, as smooth curves between a few points.
  const edge = (from, to, v) => {
    const steps = Math.max(2, Math.round(Math.abs(to - from) / (h * 1.5)));
    let d = '';
    for (let i = 1; i <= steps; i++) {
      const u = (k) => from + ((to - from) * k) / steps;
      d += `Q${at(u(i - 0.5), v + roll(-0.075, 0.075))} ${at(u(i), v + roll(-0.025, 0.025))}`;
    }
    return d;
  };
  const r = h * 0.09;
  const slab = (a, b) =>
    `M${at(a + r, 0)}${edge(a + r, b - r, 0)}Q${at(b, 0)} ${at(b + h * roll(0, 0.03), 0.1)}` +
    `Q${at(b + h * roll(-0.03, 0.04), 0.5)} ${at(b, 0.9)}Q${at(b, 1)} ${at(b - r, 1)}` +
    `${edge(b - r, a + r, 1)}Q${at(a, 1)} ${at(a, 0.9)}Q${at(a + h * roll(-0.04, 0.03), 0.5)} ${at(a, 0.1)}Q${at(a, 0)} ${at(a + r, 0)}Z`;
  // Thin streaks the felt leaves behind. Some give out before the end.
  const streaks = [0.16, 0.42, 0.68, 0.88].map((v, i) => {
    const y = v + roll(-0.05, 0.05),
      a = w * roll(0.02, 0.25),
      b = w * roll(0.6, 0.97);
    return `<path d="M${at(a, y)}${edge(a, b, y)}" fill="none" stroke="${i % 2 ? POOL : '#fff3a0'}" stroke-width="${n(h * roll(0.02, 0.05))}" stroke-linecap="round" opacity="${i % 2 ? 0.22 : 0.4}"/>`;
  });
  const first = h * roll(0.2, 0.27),
    last = h * roll(0.26, 0.34);
  const fade = (name, a, b) =>
    `<linearGradient id="${id}${name}" gradientUnits="userSpaceOnUse" x1="${n(pad + a)}" x2="${n(pad + b)}" y1="0" y2="0"><stop stop-color="${POOL}" stop-opacity=".4"/><stop offset="1" stop-color="${POOL}" stop-opacity="0"/></linearGradient>`;
  const body = slab(0, w);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'stroke');
  svg.setAttribute('width', n(w + pad * 2));
  svg.setAttribute('height', n(h + pad * 2));
  svg.innerHTML =
    `<defs>${fade('a', 0, h * 0.5)}${fade('b', w, w - h * 0.75)}<clipPath id="${id}c"><path d="${body}"/></clipPath></defs>` +
    `<path d="${body}" fill="${INK}"/><g clip-path="url(#${id}c)">${streaks.join('')}` +
    `<path d="${slab(0, Math.min(w, h * 0.55))}" fill="url(#${id}a)" opacity=".7"/>` +
    `<path d="${slab(0, first)}" fill="${POOL}" opacity=".38"/>` +
    `<g class="stop"><path d="${slab(Math.max(0, w - h * 0.8), w)}" fill="url(#${id}b)"/>` +
    `<path d="${slab(w - last, w)}" fill="${POOL}" opacity=".55"/></g></g>`;
  return { svg, pad };
}

export function highlighter(box, signal) {
  const quotes = [...box.querySelectorAll('blockquote')].filter((q) => q.querySelector('mark'));

  const draw = (quote) => {
    const mark = quote.querySelector('mark'),
      lines = [...mark.getClientRects()].filter((r) => r.width > 1);
    if (!lines.length) return; // the other page is open
    const home = quote.getBoundingClientRect(),
      size = parseFloat(getComputedStyle(mark).fontSize),
      h = size * 1.14,
      roll = dice(mark.textContent);
    let clock = 0.15;
    const made = lines.map((line) => {
      const w = line.width + size * 0.1,
        { svg, pad } = stroke(w, h, roll),
        time = 0.28 + w / size / 22; // seconds; long strokes take longer
      svg.style.left = `${line.left - home.left - size * 0.05 - pad}px`;
      svg.style.top = `${(line.top + line.bottom) / 2 - home.top - h / 2 - pad + size * roll(-0.01, 0.03)}px`;
      svg.style.setProperty('--at', `${clock.toFixed(2)}s`);
      svg.style.setProperty('--time', `${time.toFixed(2)}s`);
      svg.style.setProperty('--end', `${(clock + time * 0.85).toFixed(2)}s`);
      const row = { svg, line, clock, time };
      clock += time + 0.1; // lifting the pen to the next line
      return row;
    });
    for (const word of mark.children) {
      const r = word.getBoundingClientRect(),
        row = made.find(({ line }) => r.top < line.bottom && r.bottom > (line.top + line.bottom) / 2);
      if (row)
        word.style.setProperty(
          '--at',
          `${(row.clock + (row.time * (r.left + r.width / 2 - row.line.left)) / row.line.width).toFixed(2)}s`,
        );
    }
    quote.querySelectorAll('.stroke').forEach((old) => old.remove());
    quote.append(...made.map(({ svg }) => svg));
    quote.classList.add('inked');
  };

  let width = 0;
  const lay = (again) => {
    if (!box.clientWidth || (again !== true && box.clientWidth === width)) return;
    width = box.clientWidth;
    quotes.forEach(draw);
  };
  const sized = new ResizeObserver(lay);
  sized.observe(box);
  document.fonts?.ready.then(() => signal.aborted || lay(true));

  // Drawn once the words are well on the screen.
  const watch = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries)
        if (isIntersecting) {
          target.closest('blockquote').classList.add('drawn');
          watch.unobserve(target);
        }
    },
    { rootMargin: '0px 0px -28% 0px' },
  );
  quotes.forEach((q) => watch.observe(q.querySelector('mark')));
  signal.addEventListener('abort', () => {
    sized.disconnect();
    watch.disconnect();
  });
}
