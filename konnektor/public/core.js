// Подбор кухни: каталог, планировки, раскладка модулей и цена.
// Один и тот же код работает на сервере (коннектор) и в браузере (страница проекта и пример диалога).
// Все данные вымышленные.

export const FACADES = {
  bely: { name: 'Белый матовый', k: 1 },
  dub: { name: 'Дуб натуральный', k: 1.2 },
  emal: { name: 'Эмаль шалфей', k: 1.5 },
};

// kind: base/drawers — обычные модули для заполнения ряда, остальные ставятся по назначению.
const M = (code, name, w, price, kind) => ({ code, name, w, price, kind });
export const MODULES = [
  M('Н200', 'Нижний, бутылочница', 200, 16000, 'base'),
  M('Н300', 'Нижний с полкой', 300, 13000, 'base'),
  M('Н400', 'Нижний с полкой', 400, 15000, 'base'),
  M('Н600', 'Нижний с полкой', 600, 19000, 'base'),
  M('Н800', 'Нижний с полкой', 800, 24000, 'base'),
  M('НЯ450', 'Нижний с ящиками', 450, 27000, 'drawers'),
  M('НЯ600', 'Нижний с ящиками', 600, 34000, 'drawers'),
  M('НЯ800', 'Нижний с ящиками', 800, 41000, 'drawers'),
  M('НМ600', 'Нижний под мойку', 600, 17000, 'sink'),
  M('НД600', 'Нижний под духовку и варочную панель', 600, 21000, 'hob'),
  M('НП450', 'Фасад для посудомойки 45 см', 450, 8000, 'dw'),
  M('НП600', 'Фасад для посудомойки 60 см', 600, 10000, 'dw'),
  M('НУ900', 'Нижний угловой, 900 × 900', 900, 38000, 'corner'),
  M('В300', 'Верхний с полкой', 300, 9000, 'upper'),
  M('В400', 'Верхний с полкой', 400, 11000, 'upper'),
  M('В450', 'Верхний с полкой', 450, 12500, 'upper'),
  M('В600', 'Верхний с полкой', 600, 15000, 'upper'),
  M('В800', 'Верхний с полкой', 800, 19000, 'upper'),
  M('ВС600', 'Верхний с сушкой для посуды', 600, 18000, 'rack'),
  M('ВВ600', 'Верхний под вытяжку', 600, 14000, 'hood'),
  M('ВУ600', 'Верхний угловой, 600 × 600', 600, 24000, 'upcorner'),
  M('ПХ600', 'Пенал под встроенный холодильник', 600, 46000, 'fridge'),
];
const BY = Object.fromEntries(MODULES.map(m => [m.code, m]));
export const TOP_PER_M = 12000;   // столешница, ₽ за погонный метр
export const FILLER = 2500;       // доборная планка до 50 мм
const FILLER_MAX = 50;
export const LIMITS = { min: 1200, max: 4500, minB: 1500 };

// Стена А — основная, x считается от угла. Стена Б — слева от неё, z считается от того же угла.
// water и vent — где вывод воды и вентиляция; window — оконный проём.
export const LAYOUTS = {
  '1s': { name: '1С', title: 'Студия', area: 24.6, a: 2400, b: 0, water: ['a', 600], vent: ['a', 1800], window: null, fridge: false },
  '1k': { name: '1К', title: 'Однокомнатная', area: 38.2, a: 3600, b: 0, water: ['a', 800], vent: ['a', 2100], window: null, fridge: true },
  '2b': { name: '2Б', title: 'Двухкомнатная', area: 56.4, a: 2700, b: 2100, water: ['a', 1700], vent: ['b', 1500], window: ['a', 1100, 2300], fridge: false },
  '3v': { name: '3В', title: 'Трёхкомнатная', area: 78.9, a: 3300, b: 2700, water: ['a', 1700], vent: ['b', 1500], window: ['a', 1100, 2500], fridge: true },
};
export const COMPLEX = 'ЖК «Пример»';

export const VARIANTS = { 1: 'Экономный', 2: 'Удобный', 3: 'Максимум ящиков' };

export const rub = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₽';
export const mm = n => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0мм';
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);

export class KitchenError extends Error {}

/* ---------- код проекта: в нём все настройки, поэтому база данных не нужна ---------- */
export function encode(s) {
  const place = s.layout || `s${s.a}x${s.b}`;
  return [place, s.facade, `p${s.dw}`, `h${s.fridge ? 1 : 0}`, `v${s.variant}`, `u${s.uppers ? 1 : 0}`, `b${s.budget || 0}`].join('-');
}
export function decode(code) {
  const m = /^(?:([0-9][a-z])|s(\d{4})x(\d{1,4}))-([a-z]+)-p(0|45|60)-h([01])-v([123])-u([01])-b(\d{1,8})$/.exec(String(code).trim().toLowerCase());
  if (!m || !Object.hasOwn(FACADES, m[4]) || (m[1] && !Object.hasOwn(LAYOUTS, m[1]))) throw new KitchenError('Проект с таким номером не найден. Проверьте номер целиком, например 2b-bely-p60-h0-v1-u1-b350000.');
  return normalize({ layout: m[1], a: +m[2], b: +m[3], facade: m[4], dw: +m[5], fridge: m[6] === '1', variant: +m[7], uppers: m[8] === '1', budget: +m[9] });
}
export function normalize(s) {
  if (s.layout) {
    if (!Object.hasOwn(LAYOUTS, s.layout)) throw new KitchenError('Такой планировки нет в базе.');
    const l = LAYOUTS[s.layout];
    return { ...s, a: l.a, b: l.b, fridge: s.fridge ?? l.fridge };
  }
  const { min, max, minB } = LIMITS;
  if (!(s.a >= min && s.a <= max)) throw new KitchenError(`Длина стены должна быть от ${mm(min)} до ${mm(max)}.`);
  if (s.b && !(s.b >= minB && s.b <= max && s.a >= minB)) throw new KitchenError(`Для угловой кухни каждая стена должна быть от ${mm(minB)} до ${mm(max)}.`);
  return { ...s, layout: undefined, b: s.b || 0, fridge: s.fridge ?? false };
}
export function findLayout(text) {
  const t = String(text).toLowerCase().replace(/[\s«»"]/g, '').replace('планировка', '');
  return Object.keys(LAYOUTS).find(id => id === t || LAYOUTS[id].name.toLowerCase() === t || LAYOUTS[id].title.toLowerCase() === t);
}

/* ---------- раскладка ---------- */
// Все наборы из widths, которые занимают длину len с остатком не больше FILLER_MAX.
function fills(len, mods) {
  const out = [];
  const go = (i, left, cur) => {
    if (left <= FILLER_MAX) out.push({ mods: cur, gap: left });
    for (let j = i; j < mods.length; j++) if (mods[j].w <= left) go(j, left - mods[j].w, [...cur, mods[j]]);
  };
  go(0, len, []);
  return out;
}
function bestFill(len, variant) {
  const all = fills(len, MODULES.filter(m => m.kind === 'base' || (variant > 1 && m.kind === 'drawers')));
  const price = f => sum(f.mods, m => m.price);
  const drawersW = f => sum(f.mods.filter(m => m.kind === 'drawers'), m => m.w);
  const drawersN = f => f.mods.filter(m => m.kind === 'drawers').length;
  const key = {
    1: f => [f.gap, price(f)],
    2: f => [f.gap, Math.abs(drawersN(f) - 1), price(f)],
    3: f => [f.gap, -drawersW(f), price(f)],
  }[variant];
  let best = null, bk = null;
  for (const f of all) {
    const k = key(f);
    const d = bk ? k.findIndex((v, i) => v !== bk[i]) : 0;
    if (!bk || (d >= 0 && k[d] < bk[d])) { best = f; bk = k; }
  }
  return best;
}
// Перестановки без повторов одинаковых модулей.
function* orders(items) {
  if (!items.length) { yield []; return; }
  const seen = new Set();
  for (let i = 0; i < items.length; i++) {
    if (seen.has(items[i].code)) continue;
    seen.add(items[i].code);
    for (const rest of orders([...items.slice(0, i), ...items.slice(i + 1)])) yield [items[i], ...rest];
  }
}
function arrange(items, wall, from, end, site, corner) {
  let best = null, bs = Infinity;
  const mid = p => p.x + p.w / 2;
  for (const o of orders(items)) {
    let x = from;
    const row = o.map(m => { const p = { ...m, x }; x += m.w; return p; });
    const at = k => row.findIndex(p => p.kind === k);
    const s = at('sink'), h = at('hob'), d = at('dw');
    let score = 0;
    if (s >= 0 && site.water?.[0] === wall) score += Math.abs(mid(row[s]) - site.water[1]);
    if (h >= 0) {
      const p = row[h];
      if (site.vent?.[0] === wall) score += Math.abs(mid(p) - site.vent[1]);
      if (site.window?.[0] === wall && p.x < site.window[2] && p.x + p.w > site.window[1]) score += 6000;
      if (h === row.length - 1) score += site.tallAt === wall ? 1500 : 500;
      if (h === 0) score += corner ? 300 : 500;
      if (s >= 0 && Math.abs(s - h) === 1) score += 1500;
    }
    if (s >= 0 && d >= 0 && Math.abs(s - d) !== 1) score += 2500;
    if (score < bs) { bs = score; best = row; }
  }
  return { row: best, score: bs };
}

function lowerRows(s, site) {
  const corner = s.b > 0, start = corner ? 900 : 0;
  const len = { a: s.a - start, b: s.b - start };
  const walls = corner ? ['a', 'b'] : ['a'];
  const must = { sink: BY['НМ600'], hob: BY['НД600'], dw: s.dw ? BY[`НП${s.dw}0`] : null, fridge: s.fridge ? BY['ПХ600'] : null };
  let best = null;
  for (const wetWall of walls) for (const hobWall of walls) for (const tallWall of s.fridge ? walls : ['a']) {
    const need = { a: [], b: [] };
    need[wetWall].push(must.sink); if (must.dw) need[wetWall].push(must.dw);
    need[hobWall].push(must.hob);
    const rows = {}, gaps = {};
    let score = corner && wetWall === hobWall ? 800 : 0, ok = true;
    if (site.water && site.water[0] !== wetWall) score += 5000;
    if (site.vent && site.vent[0] !== hobWall) score += 5000;
    for (const w of walls) {
      const tall = s.fridge && tallWall === w ? must.fridge : null;
      const at = s[w] - 600;
      // Пенал выше подоконника, поэтому на участок с окном его ставить нельзя.
      if (tall && site.window?.[0] === w && at < site.window[2] && s[w] > site.window[1]) { ok = false; break; }
      const rest = len[w] - sum(need[w], m => m.w) - (tall?.w || 0);
      const fill = rest >= 0 && bestFill(rest, s.variant);
      if (!fill) { ok = false; break; }
      const r = arrange([...need[w], ...fill.mods], w, start, s[w], { ...site, tallAt: tall ? w : null }, corner);
      rows[w] = r.row; gaps[w] = fill.gap; score += r.score;
      if (tall) rows[w].push({ ...tall, x: s[w] - tall.w });
    }
    if (ok && (!best || score < best.score)) best = { rows, gaps, score };
  }
  return best;
}

function upperRow(lower, wall, s, site) {
  const corner = s.b > 0, tall = lower.find(p => p.kind === 'fridge');
  const free = [[corner ? 600 : 0, tall ? tall.x : s[wall]]];
  const cut = (a, b) => {
    for (let i = free.length - 1; i >= 0; i--) {
      const [x, y] = free[i];
      if (b <= x || a >= y) continue;
      free.splice(i, 1, ...[[x, Math.min(a, y)], [Math.max(b, x), y]].filter(([p, q]) => q > p));
    }
  };
  if (site.window?.[0] === wall) cut(site.window[1], site.window[2]);
  const row = [];
  const put = (kind, code) => {
    const p = lower.find(q => q.kind === kind);
    if (p && free.some(([x, y]) => p.x >= x && p.x + 600 <= y)) { row.push({ ...BY[code], x: p.x }); cut(p.x, p.x + 600); }
  };
  put('hob', 'ВВ600'); put('sink', 'ВС600');
  const ups = MODULES.filter(m => m.kind === 'upper').reverse();
  for (const [x, y] of free) {
    let best = { w: 0, price: 0, mods: [] };
    const go = (i, left, cur) => {
      const w = y - x - left, price = sum(cur, m => m.price);
      if (w > best.w || (w === best.w && price < best.price)) best = { w, price, mods: cur };
      for (let j = i; j < ups.length; j++) if (ups[j].w <= left) go(j, left - ups[j].w, [...cur, ups[j]]);
    };
    go(0, y - x, []);
    // Прижимаем шкафы к соседу, а возможный зазор оставляем со стороны окна.
    let at = site.window?.[0] === wall && x === site.window[2] ? y - best.w : x;
    for (const m of best.mods) { row.push({ ...m, x: at }); at += m.w; }
  }
  return row.sort((p, q) => p.x - q.x);
}

/* ---------- проект целиком ---------- */
export function build(input) {
  const s = normalize(input);
  const site = s.layout ? LAYOUTS[s.layout] : {};
  const low = lowerRows(s, site);
  if (!low) {
    throw new KitchenError(`На ${s.b ? `стенах ${mm(s.a)} и ${mm(s.b)}` : `стене ${mm(s.a)}`} мойка, духовка и остальная выбранная техника не складываются в ровный ряд. Можно изменить размер, убрать посудомойку, взять модель 45 см или отказаться от встроенного холодильника.`);
  }
  const k = FACADES[s.facade].k, walls = s.b ? ['a', 'b'] : ['a'];
  const upper = {};
  for (const w of walls) upper[w] = s.uppers ? upperRow(low.rows[w], w, s, site) : [];

  const placed = walls.flatMap(w => [...low.rows[w], ...upper[w]]);
  if (s.b) { placed.push(BY['НУ900']); if (s.uppers) placed.push(BY['ВУ600']); }
  const lines = [];
  for (const m of MODULES) {
    const n = placed.filter(p => p.code === m.code).length;
    if (n) lines.push({ code: m.code, name: m.name, w: m.w, n, price: Math.round(m.price * k), total: Math.round(m.price * k) * n });
  }
  const fillers = walls.filter(w => low.gaps[w] > 0).length;
  if (fillers) lines.push({ code: 'ПЛ', name: 'Доборная планка до 50 мм', w: null, n: fillers, price: FILLER, total: FILLER * fillers });
  // Столешница: стена А целиком, на стене Б вычитаем 600 мм, которые уже закрыты в углу.
  const topMm = s.a + (s.b ? s.b - 600 : 0) - (s.fridge ? 600 : 0);
  const top = Math.round(topMm / 1000 * TOP_PER_M);
  const total = sum(lines, l => l.total) + top;
  const spec = { ...s, code: encode(s) };
  return { ...spec, site, lower: low.rows, gaps: low.gaps, upper, lines, topMm, top, total, over: s.budget ? total - s.budget : null };
}

// Три варианта. Если фасад не выбран, показываем все три фасада, чтобы было из чего выбрать.
export function variants(input) {
  const f = input.facade ? Array(3).fill(input.facade) : ['bely', 'dub', 'emal'];
  const list = [1, 2, 3].map(v => build({ ...input, facade: f[v - 1], variant: v }));
  // На короткой стене варианты могут совпасть, повторы не показываем.
  const sig = p => p.facade + p.lines.map(l => l.code + l.n).join();
  return list.filter((p, i) => list.findIndex(q => sig(q) === sig(p)) === i);
}

// Самый дешёвый вариант при той же технике и тех же размерах.
export function cheaper(p) {
  const now = build(p);
  for (const step of [{ variant: 1 }, { variant: 1, facade: 'bely' }, { variant: 1, facade: 'bely', uppers: false }]) {
    const q = build({ ...p, ...step });
    if (q.total < now.total) return q;
  }
  return null;
}

/* ---------- тексты ---------- */
export const placeName = p => p.layout ? `планировка ${LAYOUTS[p.layout].name}` : 'свои размеры';
export const sizeName = p => p.b ? `угловая, ${mm(p.a)} на ${mm(p.b)}` : `прямая, ${mm(p.a)}`;
export function budgetText(p) {
  if (!p.budget) return '';
  return p.over > 0 ? `дороже бюджета на ${rub(p.over)}` : `укладывается в бюджет, остаётся ${rub(-p.over)}`;
}
export function drawersText(p) {
  const n = p.lines.filter(l => l.code.startsWith('НЯ')).reduce((a, l) => a + l.n, 0);
  return n ? `шкафов с ящиками: ${n}` : 'без ящиков';
}
export const rowText = (p, w) => p.lower[w].map(m => m.code).join(', ');
