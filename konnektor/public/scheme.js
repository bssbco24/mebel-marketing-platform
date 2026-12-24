// Схема с размерами: развёртка каждой стены и план сверху. Размеры берутся из проекта.
const FILL = { bely: '#f7f5f0', dub: '#dcbd93', emal: '#b4c1b1' };
const n = v => String(v).replace(/\B(?=(\d{3})+$)/g, ' ');

export function elevation(p, wall) {
  const L = p[wall], f = FILL[p.facade], H = 2300, pad = 90, flip = wall === 'b';
  // На стену Б смотрим из комнаты, поэтому угол оказывается справа.
  const X = (x, w) => pad + (flip ? L - x - w : x), Y = y => H - y + 60;
  const out = [];
  const box = (x, w, y, h, c, extra = '') => out.push(`<rect x="${X(x, w)}" y="${Y(y + h)}" width="${w}" height="${h}" fill="${c}" ${extra}/>`);
  const label = (x, w, y, t, s = 62, cls = '') => out.push(`<text x="${X(x, w) + w / 2}" y="${Y(y)}" font-size="${s}" class="${cls}">${t}</text>`);
  const line = (x1, y1, x2, y2, c = 'thin') => out.push(`<line x1="${x1}" y1="${Y(y1)}" x2="${x2}" y2="${Y(y2)}" class="${c}"/>`);
  const tall = p.lower[wall].find(m => m.kind === 'fridge'), end = tall ? tall.x : L, corner = p.b > 0;
  box(0, L, 0, H, 'none', 'class="wall"');
  const win = p.site.window?.[0] === wall ? p.site.window : null;
  if (win) { box(win[1], win[2] - win[1], 950, 1300, '#dcebf5'); label(win[1], win[2] - win[1], 1580, 'Окно', 62, 'soft'); }
  box(0, end, 810, 40, '#4a4744');
  const low = [...(corner ? [{ code: 'НУ900', w: 900, x: 0, kind: 'corner' }] : []), ...p.lower[wall]];
  for (const m of low) {
    if (m.kind === 'fridge') { box(m.x, m.w, 0, 2170, f); label(m.x, m.w, 1080, m.code); continue; }
    box(m.x, m.w, 100, 710, m.kind === 'hob' ? '#3a3d43' : f);
    if (m.kind === 'drawers') for (const y of [365, 630]) line(X(m.x, m.w), y, X(m.x, m.w) + m.w, y);
    if (m.kind === 'sink') box(m.x + 80, m.w - 160, 850, 30, '#9aa0a6');
    if (m.kind === 'hob') box(m.x + 20, m.w - 40, 850, 14, '#121316');
    label(m.x, m.w, 430, m.code, m.w < 300 ? 48 : 62, m.kind === 'hob' ? 'inv' : '');
  }
  if (p.gaps[wall]) box(end - p.gaps[wall], p.gaps[wall], 100, 710, '#e3263f');
  const up = [...(corner && p.uppers ? [{ code: 'ВУ600', w: 600, x: 0, kind: 'upcorner' }] : []), ...p.upper[wall]];
  for (const m of up) {
    const y = m.kind === 'hood' ? 1570 : 1450;
    box(m.x, m.w, y, 2170 - y, f); if (m.kind === 'hood') box(m.x + 10, m.w - 20, 1520, 50, '#9aa0a6');
    label(m.x, m.w, 1800, m.code);
  }
  // Размерная цепочка под рядом.
  const chain = low.map(m => [m.x, m.w]); if (p.gaps[wall]) chain.push([end - p.gaps[wall], p.gaps[wall]]);
  line(X(0, L), -90, X(0, L) + L, -90, 'dim');
  for (const [x, w] of chain) {
    for (const e of [X(x, w), X(x, w) + w]) line(e, -60, e, -120, 'dim');
    if (w >= 200) label(x, w, -190, n(w), 62);
  }
  line(X(0, L), -270, X(0, L) + L, -270, 'dim');
  for (const e of [X(0, L), X(0, L) + L]) line(e, -235, e, -305, 'dim');
  label(0, L, -375, `${n(L)} мм`, 72, 'b');
  return `<svg viewBox="0 0 ${L + pad * 2} ${H + 470}" style="aspect-ratio:${L + pad * 2}/${H + 470}" role="img" aria-label="Развёртка стены ${wall === 'a' ? 'А' : 'Б'}, ${n(L)} мм">${out.join('')}</svg>`;
}

export function plan(p) {
  const W = p.a, D = p.b || 1000, pad = 260, out = [], f = FILL[p.facade];
  const rect = (x, y, w, h, c, k = '') => out.push(`<rect x="${x + pad}" y="${y + pad}" width="${w}" height="${h}" fill="${c}" class="${k}"/>`);
  const text = (x, y, t, k = '', s = 66) => out.push(`<text x="${x + pad}" y="${y + pad}" font-size="${s}" class="${k}">${t}</text>`);
  rect(-80, -80, W + 80, 80, '#55585f'); if (p.b) rect(-80, -80, 80, D + 80, '#55585f');
  const win = p.site.window;
  if (win) win[0] === 'a' ? rect(win[1], -80, win[2] - win[1], 80, '#a9cfe8') : rect(-80, win[1], 80, win[2] - win[1], '#a9cfe8');
  if (p.b) { rect(0, 0, 900, 600, f); rect(0, 600, 600, 300, f); text(300, 325, 'НУ900'); }
  for (const w of p.b ? ['a', 'b'] : ['a']) for (const m of p.lower[w]) {
    const c = m.kind === 'hob' ? '#3a3d43' : f, k = m.kind === 'hob' ? 'inv' : '';
    const t = { sink: 'мойка', hob: 'плита', dw: 'посуд.', fridge: 'холод.' }[m.kind] || m.code;
    if (w === 'a') { rect(m.x, 0, m.w, 600, c); text(m.x + m.w / 2, 325, t, k, m.w < 400 ? 56 : 66); }
    else { rect(0, m.x, 600, m.w, c); text(300, m.x + m.w / 2 + 22, t, k, m.w < 400 ? 56 : 66); }
  }
  const mark = (q, color) => { if (q) { const [w, at] = q; out.push(`<circle cx="${pad + (w === 'a' ? at : 60)}" cy="${pad + (w === 'a' ? 60 : at)}" r="34" fill="${color}"/>`); } };
  mark(p.site.water, '#2f7fd0'); mark(p.site.vent, '#e08a1e');
  text(W / 2, -130, `Стена А, ${n(W)} мм`, 'b'); if (p.b) out.push(`<text transform="translate(${pad - 130} ${pad + D / 2}) rotate(-90)" font-size="66" class="b">Стена Б, ${n(D)} мм</text>`);
  return `<svg viewBox="0 0 ${W + pad + 80} ${D + pad + 60}" style="aspect-ratio:${W + pad + 80}/${D + pad + 60}" role="img" aria-label="План кухни сверху">${out.join('')}</svg>`;
}
