import { fileIcons } from '../data/fileIcons.js';
import { FOLDER_BACK, FOLDER_FRONT } from '../data/folder.js';
import { projectPages, slugOf } from '../data/projectPages.js';
import { projects } from '../data/projects.js';
import { openProject } from '../hooks/useHash.js';

/* WORK: the folders move along one diagonal with the scroll. The one in the middle grows, turns towards the reader and opens. */
export function folders(box, signal) {
  const desk = box.firstElementChild,
    row = box.querySelector('.row'),
    still = matchMedia('(prefers-reduced-motion:reduce)');
  const logoBox = box.querySelector('.logos'),
    noteBox = box.querySelector('.notes');
  const logos = [...box.querySelectorAll('.logos img')],
    notes = [...box.querySelectorAll('.notes>div')],
    N = logos.length;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    mix = (a, b, k) => a + (b - a) * k,
    smooth = (x) => {
      x = clamp(x);
      return x * x * (3 - 2 * x);
    };
  const LEAN = 5,
    RISE = 1.06; // how far the back stands off the front when closed
  /* Every part of a folder is painted once, onto its own small canvas. While scrolling, the browser only moves the
     finished pictures about, which is what keeps this smooth. */
  const all = [...row.children].map((e, i) => {
    const [back, a, b, c, front, shut] = e.children;
    e.style.zIndex = 50 - i;
    return { e, i, back, front, shut, sheets: [a, b, c], lift: 0, seen: true, closed: null };
  }); // folders lower down are nearer
  const picture = (src) =>
    new Promise((ok) => {
      const m = new Image();
      m.onload = () => ok(m);
      m.onerror = () => ok(null);
      m.src = src;
    });
  const arts = projects.map((p) => p.work.map((w) => picture(w.src)));
  const canvas = (c, x, y, w, h, pad, ox, oy, part = 1) => {
    // a canvas covering x, y, w, h of the folder, with room around it
    const d = Math.min(2, Math.max(1.5, devicePixelRatio || 1)) * part;
    c.width = Math.ceil((w + pad * 2) * d);
    c.height = Math.ceil((h + pad * 2) * d);
    c.style.cssText =
      `left:${x - pad}px;top:${y - pad}px;width:${c.width / d}px;height:${c.height / d}px;transform-origin:${ox - x + pad}px ${oy - y + pad}px;` +
      (c.style.transform ? `transform:${c.style.transform}` : '');
    const g = c.getContext('2d');
    g.scale(d, d);
    g.translate(pad - x, pad - y);
    return g;
  };
  const paint = async () => {
    await document.fonts.load('600 20px "Google Sans Flex"').catch(() => {});
    const size = F,
      z = F / 300,
      h = F * 0.74,
      back = new Path2D(FOLDER_BACK),
      face = new Path2D(FOLDER_FRONT);
    for (const f of all) {
      let g = canvas(f.back, 0, 0, F, h, 2, F / 2, h);
      g.scale(z, z);
      g.fillStyle = '#d9ad1e';
      g.fill(back);
      g = canvas(f.front, 0, 0, F, h, F * 0.09, F / 2, h);
      g.save();
      g.scale(z, z);
      const fill = g.createLinearGradient(0, 50, 0, 222),
        k = Math.min(2, Math.max(1.5, devicePixelRatio || 1)) * z;
      fill.addColorStop(0, '#f8df62');
      fill.addColorStop(1, '#ecc93a');
      g.shadowColor = '#6b4e0038';
      g.shadowBlur = 20 * k;
      g.shadowOffsetX = 6 * k;
      g.shadowOffsetY = 9 * k;
      g.fillStyle = fill;
      g.fill(face);
      g.shadowColor = 'transparent';
      g.restore();
      g.fillStyle = '#3b2c00';
      g.font = `600 ${F * 0.056}px "Google Sans Flex",Arial,sans-serif`;
      g.fillText(projects[f.i].name, F * 0.07, h * 0.905);
      const done = f.sheets.map(async (c, s) => {
        const m = await arts[f.i][s];
        if (size !== F) return;
        const x = F * 0.2,
          y = h * 0.14,
          w = F * 0.6,
          t = F * 0.46,
          g = canvas(c, x, y, w, t, F * 0.05, x + w / 2, y + t / 2),
          r = F * 0.018;
        g.beginPath();
        g.roundRect(x, y, w, t, r);
        g.fillStyle = '#fff';
        g.shadowColor = '#3a2a0040';
        g.shadowBlur = F * 0.05;
        g.shadowOffsetY = F * 0.012;
        g.fill();
        g.shadowColor = 'transparent';
        g.save();
        g.clip();
        if (m) {
          const k = Math.max(w / m.width, t / m.height);
          g.drawImage(m, x + (w - m.width * k) / 2, y + (t - m.height * k) / 2, m.width * k, m.height * k);
        }
        g.restore();
        g.strokeStyle = '#0000001a';
        g.lineWidth = 1;
        g.stroke();
        // Its file type, on a white tile in the corner that stays in view.
        const e = F * 0.092,
          q = F * 0.018,
          X = s === 1 ? x + w - e - q : x + q,
          Y = y + q,
          z = (e * 0.84) / 256;
        g.beginPath();
        g.roundRect(X, Y, e, e, e * 0.22);
        g.fillStyle = '#fff';
        g.shadowColor = '#3a2a0038';
        g.shadowBlur = F * 0.02;
        g.shadowOffsetY = F * 0.004;
        g.fill();
        g.shadowColor = 'transparent';
        g.save();
        g.translate(X + e * 0.08, Y + e * 0.08);
        g.scale(z, z);
        g.fillStyle = '#17181b';
        g.fill(new Path2D(fileIcons[projects[f.i].work[s].type]));
        g.restore();
      });
      // The same folder closed, flattened into one small picture for when it waits in the row.
      Promise.all(done).then(() => {
        if (size !== F) return;
        const g = canvas(f.shut, 0, 0, F, h, F * 0.09, 0, 0, 0.55),
          put = (c, dx, dy) =>
            g.drawImage(
              c,
              parseFloat(c.style.left) + dx,
              parseFloat(c.style.top) + dy,
              parseFloat(c.style.width),
              parseFloat(c.style.height),
            );
        g.imageSmoothingQuality = 'high';
        g.save();
        g.translate(F / 2, h);
        g.transform(1, 0, Math.tan((LEAN * Math.PI) / 180), 1, 0, 0);
        g.scale(1, RISE);
        g.translate(-F / 2, -h);
        put(f.back, 0, 0);
        g.restore();
        for (const c of f.sheets) put(c, -F * 0.02, -F * 0.02);
        put(f.front, 0, 0);
        f.ready = true;
        go();
      });
    }
  };
  let W = 0,
    H = 0,
    F = 0,
    mid = 0,
    wide = true,
    p = 0,
    rest = 0,
    then = 0,
    now = -2,
    over = null;
  const raw = () => {
    const b = box.getBoundingClientRect();
    return clamp(-b.top / (b.height - H)) * (N - 1);
  };
  const draw = (time) => {
    const b = box.getBoundingClientRect();
    if (!W || b.bottom < -50 || b.top > H * 1.1) return;
    const dt = Math.min(64, time - then);
    // Coming back from a project page lands on its folder at once, without running through the row.
    if (time - then > 300 && Math.abs(raw() - p) > 1) p = Math.round(raw());
    then = time;
    // The row follows the scroll without stopping, only slowing a little as each folder passes the middle.
    // Once the reader has stopped, the nearest folder glides into place.
    const x = raw(),
      idle = time - rest > 240,
      goal = idle ? Math.round(x) : x - 0.075 * Math.sin(x * 6.2832);
    p = still.matches ? Math.round(x) : mix(p, goal, 1 - Math.exp(-dt / (idle ? 190 : 115)));
    if (Math.abs(p - goal) < 0.0015) p = goal;
    const come = smooth(1 - b.top / (H * 0.8)),
      open0 = smooth((come - 0.55) / 0.45),
      cx = W * (wide ? 0.52 : 0.5),
      cy = mid,
      slope = wide ? 0.36 : 0; // on phones the row is level and runs from left to right
    let busy = p !== goal || !idle;
    for (const f of all) {
      const o = f.i - p,
        far = Math.abs(o),
        A = smooth(1 - far) * open0,
        side = o > 0 ? -1 : 1; // o above 0: still to come, up on the left
      const u =
        side *
          (smooth(Math.min(1, far)) * F * (wide ? 0.86 : 0.74) +
            Math.max(0, far - 1) * F * (wide ? 0.25 : 0.27)) -
        (1 - come) * W * 0.5;
      const X = cx + u,
        Y = cy + u * slope;
      const seen = X > -F * 0.6 && X < W + F * 0.6 && Y > -F && Y < H + F * 0.6;
      if (seen !== f.seen) f.e.style.visibility = (f.seen = seen) ? '' : 'hidden';
      if (!seen) continue;
      const s = mix(0.44, 1, A),
        tilt = mix(wide ? 27 : 9, 9, A),
        want = over === f ? 1 : 0;
      f.lift = still.matches ? want : mix(f.lift, want, 1 - Math.exp(-dt / 90));
      if (Math.abs(f.lift - want) < 0.004) f.lift = want;
      else busy = true;
      f.e.style.transform = `translate(${X - F / 2}px,${Y - F * 0.37 - f.lift * (1 - A) * F * 0.07}px) scale(${s}) skewY(${-tilt}deg) scaleX(${mix(0.86, 0.98, A)})`;
      const closed = A === 0 && !!f.ready;
      if (closed !== f.closed) f.e.classList.toggle('shut', (f.closed = closed));
      if (closed) continue;
      f.back.style.transform = `skewX(${mix(LEAN, 3, A)}deg) scaleY(${mix(RISE, 1.03, A)})`; // back and front meet along the bottom edge
      const open = A * (1 + f.lift * 0.12);
      f.front.style.transform = `skewX(${-7 * open}deg) scaleY(${1 - 0.09 * open})`;
      f.sheets.forEach((e, k) => {
        const up = [0.5, 0.6, 0.36][k],
          go = smooth(A * 1.5 - [0.1, 0.25, 0.4][k]);
        e.style.transform = `translate(${F * ([-0.24, 0.23, 0][k] * go * (1 + f.lift * 0.18) - 0.02)}px,${-F * (up * go * (1 + f.lift * 0.1) * 0.74 + 0.02)}px) rotate(${[-8, 9, -1][k] * go}deg) scale(${mix(0.98, 1.02, go)})`;
      });
    }
    const near = come < 0.6 ? -1 : Math.round(p);
    if (near !== now) {
      now = near;
      [logos, notes].forEach((l) => l.forEach((e, i) => e.classList.toggle('on', i === now)));
      all.forEach((f) =>
        f.i === now ? f.e.setAttribute('aria-current', 'true') : f.e.removeAttribute('aria-current'),
      );
    }
    if (busy) go();
  };
  let q = 0,
    later = 0,
    painted = false;
  const go = () => {
    q ||= requestAnimationFrame((t) => {
      q = 0;
      draw(t);
    });
  };
  const show = (i) =>
    scrollTo({
      top: box.offsetTop + ((box.offsetHeight - H) * i) / (N - 1),
      behavior: still.matches ? 'instant' : 'smooth',
    });
  // On a touch screen the row can also be swiped sideways. The folders follow the finger, then one settles.
  let drag = null,
    swiped = false;
  const pitch = () => F * (wide ? 0.86 : 0.74); // how far the finger moves for one folder
  desk.addEventListener(
    'pointerdown',
    (e) => {
      swiped = false;
      if (e.pointerType === 'touch' && e.isPrimary)
        drag = { x: e.clientX, from: scrollY, at: Math.round(raw()) };
    },
    { signal },
  );
  addEventListener(
    'pointermove',
    (e) => {
      if (!drag || !e.isPrimary) return;
      const dx = e.clientX - drag.x,
        top = box.offsetTop,
        room = box.offsetHeight - H;
      if (!swiped && Math.abs(dx) < 10) return;
      swiped = true;
      const to = clamp(drag.from + ((dx / pitch()) * room) / (N - 1), top, top + room);
      scrollTo({ top: to, behavior: 'instant' });
    },
    { signal },
  );
  addEventListener(
    'pointerup',
    (e) => {
      if (!drag || !e.isPrimary) return;
      const dx = e.clientX - drag.x,
        by = Math.abs(dx) < 30 ? 0 : Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / pitch()));
      if (swiped) show(clamp(drag.at + by, 0, N - 1));
      drag = null;
    },
    { signal },
  );
  addEventListener('pointercancel', () => (drag = null), { signal }); // the browser took over: an ordinary scroll
  for (const f of all) {
    // A click brings a folder to the middle. There, it opens the project's page, if there is one.
    f.e.addEventListener(
      'click',
      () => {
        if (swiped) return;
        const slug = slugOf(projects[f.i].name);
        if (f.i === now && projectPages[slug]) openProject(slug);
        else show(f.i);
      },
      { signal },
    );
    f.e.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType !== 'touch') {
          over = f;
          go();
        }
      },
      { signal },
    );
    f.e.addEventListener(
      'pointerleave',
      () => {
        if (over === f) over = null;
        go();
      },
      { signal },
    );
    f.e.addEventListener(
      'focus',
      () => {
        if (f.e.matches(':focus-visible')) show(f.i);
      },
      { signal },
    );
    f.e.addEventListener(
      'keydown',
      (e) => {
        const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (s) {
          e.preventDefault();
          all[clamp(f.i + s, 0, N - 1)].e.focus({ preventScroll: true });
        }
      },
      { signal },
    );
  }
  const sized = new ResizeObserver(() => {
    W = desk.clientWidth;
    H = desk.clientHeight;
    if (!W) return;
    wide = W > 760;
    if (wide) {
      F = Math.min(W * 0.33, H * 0.54);
      mid = H * 0.6;
    } else {
      // On phones the open folder fits between the logo and the words. It reaches UP and DOWN from its middle, in folder widths.
      const UP = 0.81,
        DOWN = 0.47,
        top = logoBox.offsetTop + logoBox.offsetHeight,
        end = noteBox.offsetTop - 14;
      F = Math.min(W * 0.58, H * 0.31, Math.max(120, (end - top) / (UP + DOWN)));
      mid = end - DOWN * F - Math.max(0, end - top - F * (UP + DOWN)) * 0.4;
    }
    row.style.setProperty('--f', F + 'px');
    clearTimeout(later);
    later = setTimeout(paint, painted ? 120 : 0);
    painted = true;
    go();
  });
  sized.observe(desk);
  sized.observe(noteBox); // its height changes when the typeface arrives
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(q);
    clearTimeout(later);
    sized.disconnect();
  });
  addEventListener(
    'scroll',
    () => {
      rest = performance.now();
      go();
    },
    { passive: true, signal },
  );
}
