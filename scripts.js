/* Sphère de points : onde de lumière qui traverse la sphère */
(() => {
  const cv = document.querySelector('.sphere');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const N = 2600, G = Math.PI * (3 - Math.sqrt(5)), pts = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * G;
    pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  let size = 0, dpr = 1;
  const PERIOD = 7, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fit() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = cv.clientWidth;
    cv.width = cv.height = Math.round(size * dpr);
  }
  function origin(k) {
    const a = k * 2.399, y = Math.sin(k * 1.7) * .8, r = Math.sqrt(1 - y * y);
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  }
  function draw(t) {
    const k = Math.floor(t / PERIOD), tau = (t % PERIOD) / PERIOD, o = origin(k);
    const front = tau * 3.6, ry = t * .12, tx = .38;
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(tx), sx = Math.sin(tx);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#f2f0ed';
    const u = Math.max(1, size / 440), R = size * .38, c = size / 2, fade = Math.sin(Math.PI * Math.min(tau * 1.15, 1));
    for (const [px, py, pz] of pts) {
      const d = Math.acos(Math.max(-1, Math.min(1, px * o[0] + py * o[1] + pz * o[2])));
      const w = Math.exp(-Math.pow((d - front) / .28, 2)) * fade;
      const s = 1 + .07 * w;
      const x = px * cy + pz * sy, z = -px * sy + pz * cy;
      const y2 = py * cx - z * sx, z2 = py * sx + z * cx;
      const depth = (z2 + 1) / 2;
      ctx.globalAlpha = Math.min(1, .12 + .55 * depth * depth + .45 * w);
      ctx.beginPath();
      ctx.arc(c + x * R * s, c + y2 * R * s, (.5 + .6 * depth + 1.3 * w) * u, 0, 6.2832);
      ctx.fill();
    }
  }
  fit();
  addEventListener('resize', () => { fit(); if (still) draw(2); });
  if (still) { draw(2); return; }
  const t0 = performance.now();
  (function loop(now) { draw((now - t0) / 1000); requestAnimationFrame(loop); })(t0);
})();
