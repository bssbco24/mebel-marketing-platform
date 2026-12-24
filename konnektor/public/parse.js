import * as k from './core.js';

// Простой разбор фраз по ключевым словам: это имитация, в работе фразу понимает нейросеть.
const NUM = '(\\d[\\d ]*(?:[.,]\\d+)?)';
const toNum = s => Number(s.replace(/ /g, '').replace(',', '.'));
const toMm = s => { const v = toNum(s); return Math.round(v < 20 ? v * 1000 : v < 1000 ? v * 10 : v); };
export function parse(raw) {
  const t = ` ${raw.toLowerCase().replace(/ё/g, 'е').replace(/\u00a0/g, ' ')} `, out = {};
  const lay = Object.keys(k.LAYOUTS).find(id => new RegExp(`[^а-я0-9]${k.LAYOUTS[id].name.toLowerCase()}[^а-я0-9]`).test(t)) || (/студи/.test(t) ? '1s' : /однокомн|однушк/.test(t) ? '1k' : /двухкомн|двушк/.test(t) ? '2b' : /трехкомн|трешк/.test(t) ? '3v' : null);
  if (lay) out.layout = lay;
  const two = new RegExp(`${NUM}\\s*(?:м|мм|см)?\\s*(?:на|x|х|×)\\s*${NUM}`).exec(t), one = new RegExp(`стен\\S*\\s*${NUM}`).exec(t);
  if (!lay && two) Object.assign(out, { a: toMm(two[1]), b: toMm(two[2]) }); else if (!lay && one) Object.assign(out, { a: toMm(one[1]), b: 0 });
  const bud = new RegExp(`(?:бюджет|[^а-я]до[^а-я])\\D{0,6}${NUM}\\s*(тыс|т\\.|к |млн|миллион)?`).exec(t);
  if (bud && (/бюджет/.test(t) || bud[2] || toNum(bud[1]) >= 10000)) { const v = toNum(bud[1]); out.budget = Math.round(/млн|милл/.test(bud[2] || '') ? v * 1e6 : v < 10000 ? v * 1000 : v); }
  if (/бел|светл/.test(t)) out.facade = 'bely'; else if (/дуб|дерев/.test(t)) out.facade = 'dub'; else if (/эмал|зелен|шалфе/.test(t)) out.facade = 'emal';
  if (/посудомо/.test(t)) out.dw = /без посудомо|посудомо\S* не нуж|убери посудомо/.test(t) ? 0 : /45/.test(t) ? 45 : 60;
  if (/верхн/.test(t)) out.uppers = !/без верх|убери|не нуж/.test(t);
  if (/холодильник/.test(t)) out.fridge = !/без холод|без встр|убери|не нуж/.test(t);
  if (/ящик/.test(t)) out.variant = /без ящик/.test(t) ? 1 : 3;
  if (/дешев|эконом/.test(t)) out.cheaper = true;
  const fresh = out.layout || out.a;
  return Object.keys(out).length ? { fresh: !!fresh, ...out } : null;
}
