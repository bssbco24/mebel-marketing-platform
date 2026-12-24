import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import * as k from './public/core.js';
import { parse } from './public/parse.js';
import { server } from './server.mjs';

// Проверяем физику проекта независимо от того, как он подобран.
function check(p) {
  const walls = p.b ? ['a', 'b'] : ['a'], start = p.b ? 900 : 0;
  for (const w of walls) {
    let x = start;
    for (const m of [...p.lower[w]]) {
      if (m.kind === 'fridge') x += p.gaps[w];   // планка стоит перед пеналом
      assert.equal(m.x, x, `${p.code}: модули стоят вплотную`); x += m.w;
    }
    if (!p.lower[w].some(m => m.kind === 'fridge')) x += p.gaps[w];
    assert.equal(x, p[w], `${p.code}: ряд равен длине стены`);
    assert.ok(p.gaps[w] <= 50);
    let end = p.b ? 600 : 0;
    const limit = p.lower[w].some(m => m.kind === 'fridge') ? p[w] - 600 : p[w];
    const win = p.site.window?.[0] === w ? p.site.window : null;
    for (const m of p.upper[w]) {
      assert.ok(m.x >= end && m.x + m.w <= limit, `${p.code}: верхние шкафы не пересекаются`); end = m.x + m.w;
      if (win) assert.ok(m.x + m.w <= win[1] || m.x >= win[2], `${p.code}: окно свободно`);
    }
    const hob = p.lower[w].find(m => m.kind === 'hob'), hood = p.upper[w].find(m => m.kind === 'hood');
    if (hood) assert.equal(hood.x, hob.x, `${p.code}: вытяжка над плитой`);
    const tall = p.lower[w].find(m => m.kind === 'fridge');
    if (win && tall) assert.ok(tall.x + 600 <= win[1] || tall.x >= win[2], `${p.code}: пенал не закрывает окно`);
    if (win && hob) assert.ok(hob.x + 600 <= win[1] || hob.x >= win[2], `${p.code}: плита не под окном`);
  }
  assert.equal(p.total, p.lines.reduce((s, l) => s + l.price * l.n, 0) + p.top);
  for (const kind of ['sink', 'hob']) assert.equal(walls.flatMap(w => p.lower[w]).filter(m => m.kind === kind).length, 1);
}

test('все планировки и свои размеры собираются без наложений', () => {
  let n = 0;
  for (const facade of Object.keys(k.FACADES)) for (const dw of [0, 45, 60]) for (const variant of [1, 2, 3]) for (const uppers of [true, false]) {
    for (const layout of Object.keys(k.LAYOUTS)) for (const fridge of [undefined, true, false]) {
      try { check(k.build({ layout, facade, dw, variant, uppers, fridge })); n++; } catch (e) { if (!(e instanceof k.KitchenError) || fridge === undefined) throw e; }
    }
    for (const [a, b] of [[2437, 0], [3150, 0], [4500, 0], [2999, 2111], [4500, 4500]]) for (const fridge of [true, false]) {
      try { check(k.build({ a, b, facade, dw, variant, uppers, fridge })); n++; } catch (e) { if (!(e instanceof k.KitchenError)) throw e; }
    }
  }
  assert.ok(n > 500, `собрано ${n}`);
});
test('цена сходится с ручным расчётом', () => {
  const p = k.build({ layout: '1s', facade: 'bely', dw: 60, variant: 1, uppers: true });
  // НМ600 17 + НП600 10 + НД600 21 + Н600 19 + ВС600 18 + ВВ600 14 + В600 15×2 = 129; столешница 2,4 × 12 = 28,8
  assert.equal(p.total, 157800);
});
test('номер проекта восстанавливает проект', () => {
  for (const p of [...k.variants({ layout: '3v', dw: 45, uppers: true, budget: 400000 }), k.build({ a: 2437, b: 0, facade: 'dub', dw: 0, variant: 2, uppers: false })]) {
    const q = k.build(k.decode(p.code));
    assert.equal(q.code, p.code); assert.equal(q.total, p.total);
  }
  for (const bad of ['', '2b', '9z-bely-p60-h0-v1-u1-b0', '2b-red-p60-h0-v1-u1-b0', '2b-constructor-p60-h0-v1-u1-b0', 's9999x0-bely-p60-h0-v1-u1-b0', '<script>']) assert.throws(() => k.decode(bad), k.KitchenError, bad);
});
test('«дешевле» действительно дешевле', () => {
  let p = k.build({ layout: '2b', facade: 'emal', dw: 60, variant: 3, uppers: true }), n = 0;
  for (let q; (q = k.cheaper(p)); p = q) { assert.ok(q.total < p.total); assert.ok(++n < 5); }
  assert.ok(n > 0);
});

test('пример диалога понимает фразы менеджера', () => {
  assert.deepEqual(parse('Планировка 2Б, светлая кухня, посудомойка 60 см, бюджет 350 тысяч'), { fresh: true, layout: '2b', budget: 350000, facade: 'bely', dw: 60 });
  assert.deepEqual(parse('Стена 2 550 мм, белый фасад'), { fresh: true, a: 2550, b: 0, facade: 'bely' });
  assert.deepEqual(parse('угловая 2,4 на 1,8 м, до 400 тыс'), { fresh: true, a: 2400, b: 1800, budget: 400000 });
  assert.deepEqual(parse('без посудомойки и без верхних шкафов'), { fresh: false, dw: 0, uppers: false });
  assert.deepEqual(parse('сделай дешевле'), { fresh: false, cheaper: true });
  assert.equal(parse('привет'), null);
});

let client, base;
before(async () => {
  await new Promise(r => server.listen(0, r));
  base = `http://localhost:${server.address().port}`;
  client = new Client({ name: 'test', version: '1' });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`)));
});
after(async () => { await client.close(); server.closeAllConnections(); server.close(); });
const call = async (name, args = {}) => { const r = await client.callTool({ name, arguments: args }); return { t: r.content[0].text, err: !!r.isError }; };

test('коннектор: путь менеджера от планировки до изменения', async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name).sort(), ['izmenit_proekt', 'katalog', 'planirovki', 'pokazat_proekt', 'sobrat_kuhnyu']);
  assert.match((await call('planirovki')).t, /2Б/);
  const { t } = await call('sobrat_kuhnyu', { planirovka: '2Б', fasad: 'bely', byudzhet_rub: 350000 });
  assert.match(t, /Вариант 1/); assert.match(t, /бюджет/);
  const url = /http\S+\/p\/(\S+)/.exec(t);
  assert.ok(url[0].startsWith(base));
  const r = await fetch(url[0]); assert.equal(r.status, 200); assert.match(await r.text(), /<title>/);
  const ch = await call('izmenit_proekt', { nomer: url[1], fasad: 'dub', posudomoyka: '45' });
  assert.match(ch.t, /-dub-p45-/); assert.match(ch.t, /выше|ниже/);
  assert.equal((await call('pokazat_proekt', { nomer: url[1] })).err, false);
});
test('коннектор: понятные ошибки', async () => {
  assert.ok((await call('sobrat_kuhnyu', { planirovka: '9Я' })).err);
  assert.ok((await call('sobrat_kuhnyu', {})).err);
  assert.ok((await call('sobrat_kuhnyu', { stena_a_mm: 1200, vstroennyy_holodilnik: true })).err);
  assert.ok((await call('pokazat_proekt', { nomer: 'нет' })).err);
});
test('сервер: чужие файлы и неверные запросы', async () => {
  for (const p of ['/..%2fserver.mjs', '/vendor/..%2f..%2f..%2fpackage.json', '/server.mjs', '/%zz']) assert.ok((await fetch(base + p)).status >= 400, p);
  assert.equal((await fetch(`${base}/mcp`)).status, 405);
  assert.equal((await fetch(`${base}/mcp`, { method: 'POST', body: '{' })).status, 400);
  assert.equal((await fetch(`${base}/mcp`, { method: 'POST', body: 'x'.repeat(300000) })).status, 413);
});
