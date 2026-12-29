/* ABOUT: the words fill and the line draws itself to the button as the strip scrolls up. */
export function aboutLine(box, signal) {
  const say = box.querySelector('.say'),
    more = box.querySelector('.more');
  const [line, exit] = box.querySelectorAll('.line path'),
    still = matchMedia('(prefers-reduced-motion:reduce)');
  const words = [...say.querySelectorAll('span')],
    clamp = (x) => Math.min(1, Math.max(0, x));
  let top = 0,
    tall = 1;
  const lay = () => {
    const W = box.clientWidth,
      H = box.clientHeight;
    if (!W) return;
    top = box.offsetTop;
    tall = H;
    const wide = W > 760,
      x0 = more.offsetLeft + more.offsetWidth - 30,
      y0 = more.offsetTop + more.offsetHeight / 2;
    const s = 0.05 * Math.min(1, Math.max(0.56, W / innerHeight / 1.45)) * innerHeight; // as thick as the line in the hero
    line.parentNode.style.strokeWidth = s;
    line.style.strokeDasharray = exit.style.strokeDasharray = '1 2';
    exit.setAttribute('d', `M${more.offsetLeft + 30} ${y0}L${-s} ${y0}`); // out of the far side of the button and off the page
    if (wide) {
      const x = (u) => x0 + (W - x0) * u,
        y = (v) => y0 * v;
      line.setAttribute(
        'd',
        `M${W + s} ${y(0.1)}C${x(0.9)} ${y(0.02)} ${x(0.74)} ${y(0.16)} ${x(0.76)} ${y(0.44)}C${x(0.78)} ${y(0.72)} ${x(0.95)} ${y(0.72)} ${x(0.94)} ${y(0.5)}C${x(0.93)} ${y(0.3)} ${x(0.755)} ${y(0.36)} ${x(0.67)} ${y(0.72)}C${x(0.61)} ${y(0.97)} ${x(0.36)} ${y0} ${x0} ${y0}`,
      );
    } else {
      const a = say.offsetTop + say.offsetHeight + 30,
        g = y0 - a,
        x = (u) => W * u,
        y = (v) => a + g * v;
      line.setAttribute(
        'd',
        `M${W + s} ${y(0.12)}C${x(0.8)} ${y(-0.02)} ${x(0.34)} ${y(-0.04)} ${x(0.32)} ${y(0.3)}C${x(0.3)} ${y(0.62)} ${x(0.6)} ${y(0.62)} ${x(0.6)} ${y(0.34)}C${x(0.6)} ${y(0.02)} ${x(0.92)} ${y(0.2)} ${x(0.9)} ${y(0.6)}C${x(0.89)} ${y(0.92)} ${x(0.8)} ${y0} ${x0} ${y0}`,
      );
    }
    move();
  };
  let was = '';
  const move = () => {
    const vh = innerHeight,
      key = clamp((scrollY + vh - top) / (tall + vh * 2)) + '/' + vh + top + still.matches;
    if (key === was && line.style.strokeDashoffset) return;
    was = key; // off screen, or nothing changed
    const seen = still.matches
      ? 1
      : clamp((scrollY + vh - top - vh * 0.22) / Math.min(tall * 0.82, vh * 0.82)); // done just before the strip fills the screen
    words.forEach((w, i) =>
      w.style.setProperty('--p', clamp(seen * (words.length + 2) - i - 0.5).toFixed(3)),
    );
    line.style.strokeDashoffset = 1 - seen;
    line.style.opacity = seen > 0 ? 1 : 0;
    const off = still.matches ? 1 : clamp((scrollY - top - vh * 0.05) / (vh * 0.25));
    exit.style.strokeDashoffset = 1 - off;
    exit.style.opacity = off > 0 ? 1 : 0;
    more.classList.toggle('on', seen > 0.97); // the line has reached the button
  };
  const sized = new ResizeObserver(lay);
  sized.observe(box);
  signal.addEventListener('abort', () => sized.disconnect());
  document.fonts?.ready.then(lay);
  addEventListener('scroll', move, { passive: true, signal });
}
