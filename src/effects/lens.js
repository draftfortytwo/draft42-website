/* LENS: makes each .button inside an element bend what is behind it, like thick glass. Near the edge the page is pulled
   inwards, and red, green and blue bend by slightly different amounts, which gives the fine colour fringe.
   Only Chromium can bend a live backdrop. Other browsers keep the clear glass and the lit edges from dock.css. */
const SVG = 'http://www.w3.org/2000/svg',
  RIM = 17, // how far in from the edge the glass is curved, in px
  BEND = 34, // how far the edge moves the picture, in px
  SPLIT = [1, 0.88, 0.76]; // the share of BEND for red, green and blue
let count = 0;

const canBend = () => /Chrome\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'url(#a)');

/* The map the filter reads: red says how far to move sideways, green how far to move up or down, 128 is not at all. */
function map(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d'),
    img = ctx.createImageData(w, h),
    r = h / 2;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const px = x + 0.5,
        dx = px - Math.min(w - r, Math.max(r, px)),
        dy = y + 0.5 - r,
        far = Math.hypot(dx, dy) || 1,
        k = Math.min(1, Math.max(0, 1 - (r - far) / RIM)) ** 2.2,
        i = (y * w + x) * 4;
      img.data[i] = 128 - (dx / far) * k * 127;
      img.data[i + 1] = 128 - (dy / far) * k * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

export function lens(box, signal) {
  if (!canBend()) return;
  const frost = getComputedStyle(box).getPropertyValue('--frost') || 1.1; // how blurred the page is behind the glass
  const defs = document.createElementNS(SVG, 'svg');
  defs.setAttribute('aria-hidden', 'true');
  defs.style.cssText = 'position:absolute;width:0;height:0';
  document.body.append(defs);
  const sized = new ResizeObserver((entries) => entries.forEach((e) => fit(e.target)));
  const filters = new Map();

  const fit = (button) => {
    const w = Math.round(button.offsetWidth),
      h = Math.round(button.offsetHeight),
      image = filters.get(button);
    if (!w || (image.w === w && image.h === h)) return;
    Object.assign(image, { w, h });
    image.el.setAttribute('width', w);
    image.el.setAttribute('height', h);
    image.el.setAttribute('href', map(w, h));
  };

  box.querySelectorAll('.button').forEach((button) => {
    const id = `lens-${++count}`,
      only = (c) =>
        [0, 1, 2].map((row) => [0, 1, 2, 3, 4].map((col) => +(row === c && col === c)).join(' ')).join(' ');
    defs.insertAdjacentHTML(
      'beforeend',
      `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage x="0" y="0" result="map" preserveAspectRatio="none"/>
        <feGaussianBlur in="SourceGraphic" stdDeviation="${frost}" result="page"/>
        ${SPLIT.map(
          (share, c) =>
            `<feDisplacementMap in="page" in2="map" scale="${BEND * share * 2}" xChannelSelector="R" yChannelSelector="G"/>
             <feColorMatrix values="${only(c)} 0 0 0 1 0" result="c${c}"/>`,
        ).join('')}
        <feBlend in="c0" in2="c1" mode="screen" result="c01"/>
        <feBlend in="c01" in2="c2" mode="screen"/>
      </filter>`,
    );
    filters.set(button, { el: defs.lastElementChild.querySelector('feImage') });
    fit(button);
    button.style.backdropFilter = `url(#${id})`;
    sized.observe(button);
  });

  signal.addEventListener('abort', () => {
    sized.disconnect();
    filters.forEach((_, button) => (button.style.backdropFilter = ''));
    defs.remove();
  });
}
