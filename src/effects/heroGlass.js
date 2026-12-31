import { INK_PATH, TILES } from '../data/logo.js';
import paper from '../shaders/page.frag?raw';
import glass from '../shaders/glass.frag?raw';
import penLine from '../shaders/run.frag?raw';

/* HERO: draws the paper, dots, amber line, huge words and the liquid glass logo with plain WebGL2.
   Add ?line=7 to the address to repeat the same path of the line. */
export function heroGlass(hero, signal) {
  const stage = hero.querySelector('.stage'),
    cv = hero.querySelector('canvas'),
    logo = hero.querySelector('.logo');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    lerp = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, x) => {
    x = clamp((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  };

  // Things to tune
  const TUNE = {
    travel: 1.5, // how far the page moves, in half-screens, per screen scrolled
    hold: 0.43, // share of the scroll the logo stays put: it starts to go as the words lock into place
    gone: 0.68, // share of the scroll where it has fully melted away
    band: 29, // width of the curved lip along the outline, in the logo's own units
    bend: 120, // how strongly the lip bends what is behind it
    hair: 1.4, // thickness of the lit rim, in screen pixels
    maxDpr: 2.5,
  };

  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  const flat = () =>
    outlined().then(() => {
      if (signal.aborted) return;
      logo.style.cssText = '';
      const tile = logo.querySelector('path'); // cut the lettering out of the tile
      tile.setAttribute('d', TILES[0] + INK_PATH);
      tile.setAttribute('fill-rule', 'evenodd');
      stage.classList.add('flat');
    });

  // The logo's size comes from the styles, and is larger on phones.
  const css = getComputedStyle(document.documentElement);
  let LOGO_W, LOGO_H;
  const readSize = () => {
    LOGO_W = css.getPropertyValue('--logo-w') / 100;
    LOGO_H = css.getPropertyValue('--logo-h') / 100;
  };
  readSize();
  addEventListener('resize', readSize, { signal });

  /* The lettering as a signed distance field: for each texel, how far it is from the outline.
   It covers the square INK (in logo units) that holds the word. */
  const INK = { x: 72, y: 36, s: 256 };
  function edt(g, n) {
    const f = new Float64Array(n),
      v = new Uint16Array(n),
      z = new Float64Array(n + 1);
    const run = (o, s) => {
      for (let q = 0; q < n; q++) f[q] = g[o + q * s];
      let k = 0;
      v[0] = 0;
      z[0] = -1e20;
      z[1] = 1e20;
      for (let q = 1; q < n; q++) {
        let a;
        do {
          const r = v[k];
          a = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
        } while (a <= z[k] && --k > -1);
        k++;
        v[k] = q;
        z[k] = a;
        z[k + 1] = 1e20;
      }
      for (let q = 0, j = 0; q < n; q++) {
        while (z[j + 1] < q) j++;
        const r = v[j];
        g[o + q * s] = f[r] + (q - r) * (q - r);
      }
    };
    for (let i = 0; i < n; i++) run(i, n);
    for (let i = 0; i < n; i++) run(i * n, 1);
  }
  async function lettering() {
    const n = 768,
      k = n / INK.s,
      c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.setTransform(k, 0, 0, k, -INK.x * k, -INK.y * k);
    x.fill(new Path2D(INK_PATH), 'evenodd');
    const a = x.getImageData(0, 0, n, n).data,
      N = n * n,
      out = new Float64Array(N),
      inn = new Float64Array(N),
      d = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const m = a[i * 4 + 3] / 255;
      out[i] = m >= 1 ? 0 : m <= 0 ? 1e20 : Math.max(0, 0.5 - m) ** 2;
      inn[i] = m <= 0 ? 0 : m >= 1 ? 1e20 : Math.max(0, m - 0.5) ** 2;
    }
    edt(out, n);
    edt(inn, n);
    for (let i = 0; i < N; i++) d[i] = (Math.sqrt(out[i]) - Math.sqrt(inn[i])) / k;
    return { n, d };
  }

  // Resolves when the outline is fully drawn. Someone who scrolls straight away doesn't have to wait for it.
  function outlined() {
    const lines = logo.getAnimations({ subtree: true }),
      skip = () => {
        if (scrollY > innerHeight * 0.15) lines.forEach((a) => a.finish());
      };
    addEventListener('scroll', skip, { passive: true, signal });
    skip();
    return Promise.allSettled(lines.map((a) => a.finished)).then(() => removeEventListener('scroll', skip));
  }

  async function start() {
    const vs =
      '#version 300 es\nout vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0,1);}';
    // Compile in the background where the browser can, so the line drawing never stutters.
    const par = gl.getExtension('KHR_parallel_shader_compile'),
      frame = () => new Promise((r) => setTimeout(r, 30));
    const program = async (source) => {
      const p = gl.createProgram(),
        parts = [];
      for (const [t, s] of [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, source],
      ]) {
        const q = gl.createShader(t);
        gl.shaderSource(q, s);
        gl.compileShader(q);
        gl.attachShader(p, q);
        parts.push(q);
      }
      gl.linkProgram(p);
      while (par && !gl.isContextLost() && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR))
        await frame();
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
        throw Error(parts.map((q) => gl.getShaderInfoLog(q)).join('') || gl.getProgramInfoLog(p));
      const u = {};
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
        const n = gl.getActiveUniform(p, i).name;
        u[n] = gl.getUniformLocation(p, n);
      }
      return { p, u };
    };
    let A, B, C, half, bg, fbo, ink;
    const tex = (filter, wrap) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      return t;
    };
    const text = await lettering();
    let words,
      line,
      lineTo,
      shaped = '',
      path = null;
    const sheet = [1, 1, 1],
      run = [0, 0, 1, 1],
      N = 440;
    const build = async () => {
      [A, B, C] = await Promise.all([program(paper), program(glass), program(penLine)]);
      half = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
      ink = tex(gl.LINEAR, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, text.n, text.n, 0, gl.RED, gl.FLOAT, text.d);
      bg = tex(gl.LINEAR_MIPMAP_LINEAR, gl.MIRRORED_REPEAT);
      fbo = gl.createFramebuffer();
      gl.bindVertexArray(gl.createVertexArray());
      words = tex(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE);
      line = tex(gl.LINEAR, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 512, 1024, 0, gl.RGBA, gl.HALF_FLOAT, null);
      lineTo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, lineTo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, line, 0);
      shaped = '';
    };
    await build();
    await document.fonts.load('600 100px "Google Sans Flex Display"').catch(() => {});
    if (signal.aborted) return;

    // The tagline as a picture, set as wide as the page allows.
    const setType = (ax, zoom, W) => {
      const lines =
        ax > 1
          ? ['Your story,', 'the way it’s', 'meant to be told']
          : ['Your', 'story,', 'the way', 'it’s meant', 'to be told'];
      const c = document.createElement('canvas'),
        x = c.getContext('2d'),
        full = Math.min(4096, W),
        m = Math.round(full * 0.05);
      c.width = full; // m: room for the blur
      const f = (s) => {
        x.font = `600 ${s}px "Google Sans Flex Display","Helvetica Neue",Arial,sans-serif`;
        if ('letterSpacing' in x) x.letterSpacing = `${-0.035 * s}px`;
      };
      f(100);
      const s = Math.min(
        ((c.width * 0.985) / Math.max(...lines.map((l) => x.measureText(l).width))) * 100,
        ((c.width / ax) * 0.8) / lines.length,
      );
      const tall = Math.ceil(s * (lines.length * 0.98 + 0.12));
      c.width = full + 2 * m;
      c.height = tall + 2 * m;
      f(s);
      lines.forEach((l, i) => x.fillText(l, m, m + s * (0.8 + i * 0.98)));
      sheet[0] = (((ax * 0.9) / zoom) * c.width) / full;
      sheet[1] = (sheet[0] * c.height) / c.width;
      sheet[2] = c.width / sheet[0] / 2;
      gl.bindTexture(gl.TEXTURE_2D, words);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    };

    /* The line. A pen wanders down the page: its heading sways, and now and then it turns a full loop.
     Every load starts from a new seed. Paths that leave the page or miss the logo are thrown away. */
    const seed = (+new URLSearchParams(location.search).get('line') || Math.random() * 2 ** 31) >>> 0;
    const setLine = (ax, zoom) => {
      const X = ax / zoom,
        top = 1.42 / zoom,
        last = ((hero.offsetHeight - stage.clientHeight) / innerHeight) * TUNE.travel * 0.62,
        end = (0.42 - last) / zoom,
        off = (-0.3 - last) / zoom; // end: where it turns for the edge; off: where it leaves
      const edge = X - 0.16,
        small = Math.min(1, X / 1.5),
        u = Math.min((ax * LOGO_W) / 447.4, LOGO_H / 272) / zoom;
      let state = seed;
      const rnd = () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      let best = null,
        least = 1e9;
      for (let n = 0; n < 500 && least > 0; n++) {
        const pts = [],
          ds = 0.02,
          sway = [0, 1, 2].map((i) => [
            [0.95, 0.55, 0.28][i] * (0.7 + 0.6 * rnd()),
            ([1.05, 2.1, 3.9][i] * (0.75 + 0.5 * rnd())) / small ** 0.6,
            rnd() * 6.283,
          ]);
        const loops = [];
        for (let s = 1.2 + rnd() * 2.2; s < 30; s += 3.2 + rnd() * 4)
          loops.push([s, (0.2 + 0.12 * rnd()) * (0.55 + 0.45 * small), rnd() < 0.5 ? -1 : 1]);
        let x = (rnd() * 2 - 1) * edge * 0.8,
          y = top,
          bad = 0,
          through = 1e9,
          s = 0;
        for (; y > end && s < 30; s += ds) {
          let a = -Math.PI / 2;
          for (const [g, f, p] of sway) a += g * Math.sin(s * f + p);
          a -= clamp(x / edge, -1.2, 1.2) ** 3 * 0.9; // lean back towards the middle
          for (const [at, r, dir] of loops) {
            const L = 6.283 * r * 1.25,
              k = clamp((s - at) / L);
            a += dir * 6.283 * (k - (Math.sin(6.283 * k) / 6.283) * 0.35);
          }
          x += Math.cos(a) * ds;
          y += Math.sin(a) * ds;
          pts.push([x, y]);
          bad += Math.max(0, Math.abs(x) - edge) * 4;
          if (Math.abs(y) < 130 * u) through = Math.min(through, Math.abs(x - 60 * u));
          if (y > top + 0.1) bad += 1;
        }
        if (s >= 30) bad += 50;
        const n1 = pts.length - 1,
          [tx, ty] = pts[n1],
          dx = tx - pts[n1 - 3][0],
          dy = ty - pts[n1 - 3][1];
        bad += Math.max(0, 0.75 + dy / Math.hypot(dx, dy)) * 20 + Math.max(0, tx - X * 0.35) * 20; // it must be heading down, with room to turn
        bad += Math.max(0, through - 130 * u) * 20;
        if (bad < least) {
          least = bad;
          best = pts;
        }
      }
      // The way out: one wide sweep to the right-hand edge. The About strip brings the line back in from there.
      const turn0 = best.length - 1,
        [ax0, ay0] = best[turn0],
        [bx0, by0] = best[turn0 - 4],
        gx = (ax0 - bx0) / 0.08,
        gy = (ay0 - by0) / 0.08;
      const ox = X + 0.14,
        span = ox - ax0,
        drop = ay0 - off,
        p1 = [ax0 + gx * drop * 0.9, ay0 + gy * drop * 0.9],
        p2 = [ox - span * 0.55, off - drop * 0.25];
      let px = ax0,
        py = ay0;
      for (let i = 1; i <= 600; i++) {
        const t = i / 600,
          m = 1 - t,
          x = m * m * m * ax0 + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * ox,
          y = m * m * m * ay0 + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * off;
        if (Math.hypot(x - px, y - py) >= 0.02) {
          best.push([x, y]);
          px = x;
          py = y;
        }
      }
      // Evenly spaced points, and for each depth on the page how far along the line the pen first gets there.
      const len = (best.length - 1) * 0.02,
        step = len / (N - 1),
        P = new Float32Array(N * 2);
      const sum = [0]; // points crowd together where the line turns tightly, so loops stay round
      for (let i = 1; i < best.length; i++) {
        const a = best[Math.max(0, i - 2)],
          b = best[i],
          c = best[Math.min(best.length - 1, i + 2)];
        let turn = Math.abs(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]));
        if (turn > Math.PI) turn = 2 * Math.PI - turn;
        sum.push(sum[i - 1] + 1 + Math.min(turn / 0.04, 12) * 0.55);
      }
      for (let i = 0, j = 0; i < N; i++) {
        const k = (i / (N - 1)) * sum[sum.length - 1];
        while (j < best.length - 2 && sum[j + 1] < k) j++;
        const f = clamp((k - sum[j]) / (sum[j + 1] - sum[j])),
          b = best[j + 1];
        P[i * 2] = lerp(best[j][0], b[0], f);
        P[i * 2 + 1] = lerp(best[j][1], b[1], f);
      }
      run[0] = -X * 1.3;
      const low = Math.min(...best.map((p) => p[1])) - 0.2;
      run[1] = low;
      run[2] = X * 2.6;
      run[3] = top + 0.4 - low;
      let leave = 0;
      while (leave < N - 1 && P[leave * 2 + 1] > end + 0.001) leave++;
      path = {
        P,
        step,
        len,
        leave: leave * step,
        at: (s) => {
          const k = clamp(s / step, 0, N - 1.001),
            j = Math.floor(k),
            f = k - j;
          return [lerp(P[j * 2], P[j * 2 + 2], f), lerp(P[j * 2 + 1], P[j * 2 + 3], f)];
        },
        reach: (y) => {
          for (let i = 0; i <= leave; i++) if (P[i * 2 + 1] < y) return i * step;
          return leave * step;
        },
      };
      gl.bindFramebuffer(gl.FRAMEBUFFER, lineTo);
      gl.viewport(0, 0, 512, 1024);
      gl.useProgram(C.p);
      gl.uniform4f(C.u.uRun, ...run);
      gl.uniform4fv(C.u['uPts[0]'], P);
      gl.uniform1f(C.u.uStep, step);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const PAD = 1.25;
    let w = 0,
      h = 0,
      q = 1,
      ratio = 1,
      bw = 0,
      bh = 0,
      fine = 1,
      ease1 = 1; // ease1: sharpness while moving, lowered only on a device that can't keep up; fine: the one in use
    const size = () => {
      // Everything with an edge is drawn at the screen's full sharpness (double on 1x screens). Only the bare
      // paper behind it is ever scaled down on a slow device.
      const dpr = devicePixelRatio || 1,
        r = (dpr < 1.5 ? dpr * 2 : Math.min(dpr, TUNE.maxDpr)) * fine,
        b = Math.min(r, 1.5) * q;
      ratio = r / dpr;
      if (!stage.clientWidth) return; // hidden while the About page is open
      w = Math.max(2, Math.round(stage.clientWidth * r));
      h = Math.max(2, Math.round(stage.clientHeight * r));
      cv.width = w;
      cv.height = h;
      bw = Math.max(2, Math.round(stage.clientWidth * b));
      bh = Math.max(2, Math.round(stage.clientHeight * b));
      // The words and the line only change when the screen changes shape.
      const now = stage.clientWidth + 'x' + stage.clientHeight;
      if (shaped !== now) {
        shaped = now;
        const ax = w / h,
          zoom = clamp(ax / 1.45, 0.56, 1);
        setType(ax, zoom, w);
        if (half) setLine(ax, zoom);
      }
      gl.bindTexture(gl.TEXTURE_2D, bg);
      if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, bw, bh, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bg, 0);
    };

    const at = { y: scrollY };
    let born = 0,
      pen = 0,
      before = 0,
      moving = false;
    function draw(now) {
      if (!shaped) return; // no size yet: the site was opened on the About page
      const calm = still.matches,
        vh = innerHeight,
        len = hero.offsetHeight - stage.clientHeight;
      const prog = clamp((at.y - hero.offsetTop) / len),
        screens = Math.min(at.y - hero.offsetTop, len) / vh;
      // Opening, in milliseconds after the outline is complete: light comes up, glass rises, lines let go.
      const age = calm ? 1e9 : now - born,
        intro = ease(150, 2500, age);
      const out = ease(TUNE.hold, TUNE.gone, prog);
      const form = 1 - out * 0.85,
        alpha = 1 - ease(0.05, 0.95, out);
      cv.style.opacity = ease(0, 1100, age);
      logo.style.opacity = calm || intro >= 1 ? 0 : 1 - out;
      // The rising glass wipes the drawn line away. Same surface as in the glass shader, a touch ahead of it.
      let cut = '-10% -20%,110% -20%';
      for (let i = 24; i >= 0; i--) {
        const x = -540 + i * 45,
          y = lerp(-420, 420, intro) + 18 - x * 0.16 - 9 * Math.sin(x * 0.016 + intro * 7);
        cut += `,${(x + 447.4) / 8.948}% ${(272 - y) / 5.44}%`;
      }
      logo.style.clipPath = intro > 0 ? `polygon(${cut})` : '';
      const ax = w / h;
      // World units: the screen is 2 high and 2*ax wide.
      const unit = Math.min((ax * LOGO_W) / 447.4, LOGO_H / 272),
        glow = ease(0.86, 1, prog) * 0.9;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, bw, bh);
      gl.useProgram(A.p);
      gl.uniform2f(A.u.uView, ax, 1);
      gl.uniform1f(A.u.uPad, PAD);
      const shift = screens * TUNE.travel + (1 - intro) * 0.35;
      gl.uniform1f(A.u.uScroll, shift);
      gl.uniform1f(A.u.uGlow, glow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, bg);
      gl.generateMipmap(gl.TEXTURE_2D);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.useProgram(B.p);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, ink);
      gl.activeTexture(gl.TEXTURE0);
      // The words rise from below, settle behind the logo, and turn to ink once it has gone.
      const zoom = clamp(ax / 1.45, 0.56, 1),
        rise = 1 - (1 - clamp((screens - 0.3) / 0.9)) ** 2.2;
      gl.uniform4f(
        B.u.uType,
        sheet[0],
        sheet[1],
        lerp(-1.2 / zoom - sheet[1], 0.1 / zoom, rise),
        ease(0.15, 0.9, out),
      );
      // The pen keeps just ahead of the reader, on past the logo, and leaves by the right-hand edge as everything else fades.
      if (path) {
        const goal =
          (path.reach((lerp(-0.62, -0.72, ease(0, 0.5, prog)) - shift * 0.62) / zoom) +
            (path.len - path.leave) * ease(0.54, 0.97, prog)) *
          ease(500, 3600, age);
        const dt = before ? Math.min(now - before, 100) : 0;
        before = now;
        pen = calm ? goal : lerp(pen, goal, 1 - Math.exp(-dt / 220));
        moving = Math.abs(goal - pen) > 0.002;
        gl.uniform3f(B.u.uPen, ...path.at(pen), pen);
      }
      gl.uniform4f(B.u.uRun, ...run);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, words);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, line);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(B.u.uWords, 2);
      gl.uniform1f(B.u.uScroll, shift);
      gl.uniform1f(B.u.uGlow, glow);
      gl.uniform1f(B.u.uTexel, sheet[2]);
      // The glass frosts over as the words arrive, so they glow through it softly and the name stays clear.
      gl.uniform1f(B.u.uFrost, ease(0.34, 0.8, screens));
      gl.uniform1i(B.u.uLine, 3);

      gl.uniform1i(B.u.uBg, 0);
      gl.uniform1i(B.u.uInk, 1);
      const px = 2 / h / unit,
        css = px * ratio * (devicePixelRatio || 1); // one device pixel and one CSS pixel, in logo units
      gl.uniform2f(B.u.uView, ax, 1);
      gl.uniform1f(B.u.uPad, PAD);
      gl.uniform1f(B.u.uUnit, unit);
      gl.uniform1f(B.u.uPx, px * Math.max(1, ratio));
      gl.uniform1f(B.u.uSoft, Math.max(0, Math.log2(9 / (px * Math.max(1, ratio)))));
      gl.uniform1f(B.u.uBand, TUNE.band);
      gl.uniform1f(B.u.uBend, TUNE.bend);
      gl.uniform1f(B.u.uHair, TUNE.hair * css);
      gl.uniform1f(B.u.uLight, 1);
      gl.uniform1f(B.u.uFill, intro);
      gl.uniform1f(B.u.uForm, form);
      gl.uniform1f(B.u.uAlpha, alpha);
      gl.uniform1f(B.u.uTurn, 2.05 - screens * 0.55); // the light walks round the rim as you scroll
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    let raf = 0,
      last = 0,
      slow = 0,
      seen = true,
      lost = false;
    const loop = (now) => {
      raf = 0;
      if (lost || !seen || signal.aborted) return;
      if (!born) born = now;
      const dt = last ? Math.min(now - last, 100) : 16;
      last = now;
      const calm = still.matches,
        k = calm ? 1 : 1 - Math.exp(-dt / 90),
        to = Math.min(scrollY, hero.offsetTop + hero.offsetHeight - stage.clientHeight);
      at.y = lerp(at.y, to, k);
      if (Math.abs(at.y - to) < 0.2) at.y = to;
      const busy = now - born < 4200 || at.y !== to || moving;
      // Nothing is drawn while nothing moves. If the device can't keep up, sharpness drops during the movement and
      // comes back for the last, still frame.
      if (now - born > 600 && busy) {
        slow = dt > 22 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 8) {
          slow = 0;
          if (ease1 > 0.5) ease1 *= 0.8;
          else if (q > 0.4) q *= 0.8;
        }
      }
      const want = busy || calm ? ease1 : 1;
      if (want !== fine && !calm) {
        fine = want;
        size();
      }
      draw(now);
      if (!calm && (busy || moving)) raf = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (!raf && seen && !lost && !signal.aborted) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };
    size();
    draw((born = performance.now()));
    born = 0; // warm up while still invisible

    await outlined();
    if (signal.aborted) return;
    wake();
    const sized = new ResizeObserver(() => {
        size();
        wake();
      }),
      inView = new IntersectionObserver((e) => {
        seen = e[e.length - 1].isIntersecting;
        wake();
      });
    sized.observe(stage);
    inView.observe(stage);
    signal.addEventListener('abort', () => {
      cancelAnimationFrame(raf);
      sized.disconnect();
      inView.disconnect();
    });
    addEventListener('scroll', wake, { passive: true, signal });
    still.addEventListener('change', wake, { signal });
    cv.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        lost = true;
      },
      { signal },
    );
    cv.addEventListener(
      'webglcontextrestored',
      () => {
        build().then(() => {
          lost = false;
          size();
          wake();
        });
      },
      { signal },
    );
  }
  if (gl)
    start().catch((e) => {
      if (signal.aborted) return;
      console.error(e);
      flat();
    });
  else flat();
}
