// Drawings that the films of "Learning from data" share: a field with two axes, points in it, lines and curves.
export function chart(g, { x = 70, y = 26, w = 420, h = 290, x0 = 0, x1 = 10, y0 = 0, y1 = 10, right = '', up = '', a = 1 } = {}) {
  const X = v => x + (v - x0) / (x1 - x0) * w, Y = v => y + h - (v - y0) / (y1 - y0) * h, low = Math.min(y0, y1), high = Math.max(y0, y1);
  g.path([[x, y], [x, y + h], [x + w, y + h]], { line: 'soft', lw: 2.5, a });
  if (right) g.text(x + w, y + h + 26, right, { size: 21, fill: 'soft', align: 'right', a }); if (up) g.text(x + 12, y + 6, up, { size: 21, fill: 'soft', align: 'left', a });
  return { X, Y,
    dots: (pts, c = 'sig', r = 9, o = 1) => pts.forEach(([px, py]) => g.dot(X(px), Y(py), r, c, o)),
    // A line with tilt k through (mx, my), cut off at the edge of the field.
    ray(mx, my, k, o = {}) { let a0 = x0, a1 = x1; if (Math.abs(k) > 1e-9) { const p = mx + (low - my) / k, q = mx + (high - my) / k; a0 = Math.max(x0, Math.min(p, q)); a1 = Math.min(x1, Math.max(p, q)); } g.line(X(a0), Y(my + k * (a0 - mx)), X(a1), Y(my + k * (a1 - mx)), { line: 'ink', lw: 4, ...o }); },
    // A curve. Where it leaves the field it ends at the border and comes back at another place.
    curve(f, o = {}, from = x0, to = x1, n = 120) { let run = [], was = null; const show = () => { if (run.length > 1) g.path(run, { line: 'ink', lw: 4, ...o }); run = []; }; for (let i = 0; i <= n; i++) { const v = from + (to - from) * i / n, y = f(v), out = y < low || y > high, edge = q => { const b = q > high ? high : low, [pv, py] = was, k = (b - py) / (y - py); return [X(pv + (v - pv) * k), Y(b)]; }; if (out) { if (run.length) { run.push(edge(y)); show(); } } else { if (was && (was[1] < low || was[1] > high)) run.push(edge(was[1])); run.push([X(v), Y(y)]); } was = [v, y]; } show(); } };
}
