import * as k from './core.js';
import { elevation, plan } from './scheme.js';
import { parse } from './parse.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const swatch = f => el('span', { className: `sw ${f}` });
const cap = s => s[0].toUpperCase() + s.slice(1);
let cur = null, scene = null, budget = 350000;

/* ---------- проект ---------- */
function group(id, items, pick) {
  $(id).replaceChildren(...items.map(([value, label, on, icon]) => {
    const b = el('button', { type: 'button', onclick: () => pick(value) }, ...(icon ? [icon] : []), label);
    b.setAttribute('aria-pressed', on); return b;
  }));
}
function change(patch) {
  try { show(k.build({ ...cur, ...patch })); } catch (e) {
    if (!(e instanceof k.KitchenError)) throw e;
    $('fail').textContent = e.message; $('fail').hidden = false;
  }
}
function show(p) {
  cur = p; $('fail').hidden = true;
  const l = k.LAYOUTS[p.layout];
  $('name').textContent = l ? `Планировка ${l.name}` : 'Кухня по своим размерам';
  $('sub').textContent = `${l ? `${k.COMPLEX}, ${l.title.toLowerCase()}. ` : ''}Кухня ${k.sizeName(p)}`;
  $('total').textContent = k.rub(p.total);
  $('budget').textContent = cap(k.budgetText(p) || 'предварительная цена'); $('budget').className = p.budget ? (p.over > 0 ? 'over' : 'good') : '';
  scene?.show(p);
  group('facades', Object.entries(k.FACADES).map(([id, f]) => [id, f.name, id === p.facade, swatch(id)]), facade => change({ facade }));
  group('kits', Object.entries(k.VARIANTS).map(([v, name]) => [+v, name, +v === p.variant]), variant => change({ variant }));
  group('dws', [[0, 'Нет'], [45, '45 см'], [60, '60 см']].map(([v, t]) => [v, t, v === p.dw]), dw => change({ dw }));
  group('more', [['uppers', 'Верхние шкафы', p.uppers], ['fridge', 'Встроенный холодильник', p.fridge]], key => change({ [key]: !cur[key] }));
  // Подписи в схемах собираются только из каталога и чисел, поэтому innerHTML здесь безопасен.
  $('scheme').innerHTML = (p.b ? ['a', 'b'] : ['a']).map(w => `<figure><figcaption>Стена ${w === 'a' ? 'А' : 'Б'}</figcaption>${elevation(p, w)}</figure>`).join('')
    + `<figure class="plan"><figcaption>План сверху</figcaption>${plan(p)}${p.site.water ? '<p class="key"><span class="dot" style="background:#2f7fd0"></span>вода &nbsp; <span class="dot" style="background:#e08a1e"></span>вентиляция</p>' : ''}</figure>`;
  const row = (name, sub, n, price, total) => { const c = el('td', {}, name); if (sub) c.append(el('small', { textContent: sub })); return el('tr', {}, c, el('td', { textContent: n }), el('td', { className: 'p', textContent: price }), el('td', { textContent: total })); };
  $('lines').replaceChildren(...p.lines.map(q => row(q.code, q.name, q.n, k.rub(q.price), k.rub(q.total))),
    row('Столешница', `${k.mm(p.topMm)}, ${k.rub(k.TOP_PER_M)} за метр`, '', '', k.rub(p.top)));
  $('foot').replaceChildren(row('Итого', '', '', '', k.rub(p.total)));
  $('code').textContent = p.code;
  for (const c of document.querySelectorAll('.cards button')) c.classList.toggle('on', c.dataset.code === p.code);
  if ($('main').classList.contains('solo')) history.replaceState(null, '', `#${p.code}`);
}

/* ---------- пример диалога ---------- */
const say = (who, t) => { $('log').append(el('div', { className: who, textContent: t })); scroll(); };
const scroll = () => { $('log').scrollTop = $('log').scrollHeight; };
function cards(list) {
  $('log').append(el('div', { className: 'cards' }, ...list.map(p => {
    const b = el('button', { type: 'button', onclick: () => { show(p); chips(); } }, swatch(p.facade), el('b', { textContent: k.VARIANTS[p.variant] }), el('b', { textContent: k.rub(p.total) }),
      el('small', { textContent: `${k.FACADES[p.facade].name}, ${k.drawersText(p)}${p.budget ? `. ${cap(k.budgetText(p))}` : ''}` }));
    b.dataset.code = p.code; return b;
  })));
  scroll();
}
function reply(raw) {
  const { fresh, cheaper, ...q } = parse(raw) || {};
  if (fresh === undefined) return say('ai', 'В этом примере я понимаю планировку, размеры стен, фасад, технику, ящики и бюджет. Попробуйте подсказку ниже.');
  if (q.budget) budget = q.budget;
  try {
    if (fresh) {
      const { variant, ...rest } = q, list = k.variants({ dw: 60, uppers: true, budget, ...rest });
      const l = k.LAYOUTS[q.layout], first = (variant && list.find(p => p.variant === variant)) || list.find(p => !(p.over > 0) && p.variant === 2) || list[0];
      say('ai', `${l ? `Нашёл планировку ${l.name}` : 'Взял ваши размеры'}: кухня ${k.sizeName(first)}. ${list.length > 1 ? `Собрал варианты: ${list.length}.` : 'Собрал вариант.'} Нажмите на карточку, чтобы открыть визуал.`);
      cards(list); show(first);
    } else {
      const was = cur, next = { ...cur, ...q }, p = cheaper ? k.cheaper(next) : k.build(next);
      if (!p) return say('ai', 'Это уже самый дешёвый вариант с такой техникой и размерами.');
      const d = p.total - was.total;
      const diff = [p.facade !== was.facade && `фасад ${k.FACADES[p.facade].name.toLowerCase()}`, p.variant !== was.variant && k.drawersText(p), p.dw !== was.dw && (p.dw ? `посудомойка ${p.dw} см` : 'без посудомойки'),
        p.uppers !== was.uppers && (p.uppers ? 'верхние шкафы вернул' : 'верхние шкафы убрал'), p.fridge !== was.fridge && (p.fridge ? 'добавил встроенный холодильник' : 'убрал встроенный холодильник')].filter(Boolean).join(', ');
      say('ai', `${diff ? `Готово: ${diff}. ` : 'Пересчитал. '}Цена ${k.rub(p.total)}${d ? `, ${d > 0 ? 'дороже' : 'дешевле'} на ${k.rub(Math.abs(d))}` : ''}.${p.budget ? ` ${cap(k.budgetText(p))}.` : ''}`);
      show(p);
    }
  } catch (e) { if (!(e instanceof k.KitchenError)) throw e; say('ai', e.message); }
}
function chips() {
  const list = [
    cur.facade === 'dub' ? 'Сделай в белом' : 'Сделай в дубе', 'Сделай дешевле', cur.variant === 3 ? 'Без ящиков' : 'Больше ящиков',
    cur.dw === 45 ? 'Посудомойка 60 см' : 'Посудомойка 45 см', cur.layout === '3v' ? 'Планировка 1К, бюджет 300 тысяч' : 'Планировка 3В, бюджет 500 тысяч', 'Стена 2 550 мм, белый фасад',
  ];
  $('chips').replaceChildren(...list.map(t => el('button', { type: 'button', textContent: t, onclick: () => send(t) })));
}
function send(t) { say('me', t); reply(t); chips(); }
$('form').onsubmit = e => { e.preventDefault(); const t = $('msg').value.trim(); if (t) { $('msg').value = ''; send(t); } };

/* ---------- подключение ---------- */
// На странице, открытой без сервера, адреса коннектора нет, поэтому раздел скрыт.
const hosted = await fetch('./health').then(async r => r.ok && await r.text() === 'ok', () => false);
$('connect').hidden = !hosted;
async function copy(b, t) { const was = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Скопировано'; } catch { b.textContent = 'Не удалось скопировать'; } setTimeout(() => { b.textContent = was; }, 1600); }
$('fields').append(...[
  ['Название', 'Вардек: кухни (демо)'], ['Адрес сервера', `${location.origin}/mcp`],
  ['Описание', 'Подбирает кухню Вардек под планировку квартиры: модули, цена и ссылка на визуал.'],
  ['Инструкция', 'Используй для подбора кухни. Состав и цену бери только из ответа плагина, сам не считай. Всегда давай ссылку на визуал. Имена и телефоны клиентов не передавай.'],
].map(([n, v]) => { const b = el('button', { type: 'button', textContent: 'Скопировать' }); b.onclick = () => copy(b, v); return el('div', {}, el('dt', { textContent: n }), el('dd', { textContent: v }), b); }));
$('copy').hidden = !hosted;
$('copy').onclick = e => copy(e.currentTarget, `${location.origin}/p/${cur.code}`);

/* ---------- запуск ---------- */
try {
  scene = (await import('./scene.js')).createScene($('scene'));
  $('left').onclick = () => scene.turn(-0.25, 0); $('right').onclick = () => scene.turn(0.25, 0);
} catch (e) { console.warn('3D недоступен', e); $('scene').hidden = true; $('noscene').hidden = false; document.querySelector('.turn').hidden = true; }

function start() {
  const code = decodeURIComponent(location.hash.slice(1));
  if (code) {
    try { const p = k.build(k.decode(code)); $('main').classList.add('solo'); $('back').hidden = false; return show(p); } catch (e) { if (!(e instanceof k.KitchenError)) throw e; say('ai', e.message); }
  }
  $('main').classList.remove('solo'); $('back').hidden = true;
  if (!cur) send('Планировка 2Б, светлая кухня, посудомойка 60 см, бюджет 350 тысяч'); else show(cur);
}
addEventListener('hashchange', start);
start();
