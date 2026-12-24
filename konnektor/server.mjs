// Демо-коннектор «Вардек»: MCP-сервер для нейросетей (POST /mcp) и страница проекта (/p/<номер>).
// Базы данных нет: все настройки проекта записаны в его номере. Все данные вымышленные.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import * as k from './public/core.js';

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = fileURLToPath(new URL('./public/', import.meta.url));
const THREE = fileURLToPath(new URL('./node_modules/three/build/', import.meta.url));
const MAX_BODY = 256 * 1024;
const DEMO = 'Это демо: планировки, модули и цены вымышленные.';

/* ---------- ответы коннектора ---------- */
const link = (base, p) => `${base}/p/${p.code}`;

function describe(p, base) {
  const rows = [
    `Номер проекта: ${p.code}`,
    `Кухня: ${k.placeName(p)}, ${k.sizeName(p)}`,
    `Фасад: ${k.FACADES[p.facade].name}. Комплектация: ${k.VARIANTS[p.variant]}, ${k.drawersText(p)}`,
    `Нижний ряд, стена А: ${k.rowText(p, 'a')}`,
  ];
  if (p.b) rows.push(`Нижний ряд, стена Б: ${k.rowText(p, 'b')}. В углу модуль НУ900`);
  rows.push('Состав:', ...p.lines.map(l => `- ${l.code} ${l.name}: ${l.n} шт. по ${k.rub(l.price)} = ${k.rub(l.total)}`));
  rows.push(`- Столешница ${k.mm(p.topMm)}: ${k.rub(p.top)}`, `Итого: ${k.rub(p.total)}${p.budget ? `, ${k.budgetText(p)}` : ''}`);
  rows.push(`Визуал, схема с размерами и цена: ${link(base, p)}`);
  return rows.join('\n');
}
const FOOT = `\n\nЦены и состав посчитал сервер Вардека: передайте их без изменений и не пересчитывайте. Обязательно дайте ссылку на визуал. Цена предварительная, без техники, мойки, доставки и сборки. ${DEMO}`;

const text = t => ({ content: [{ type: 'text', text: t.replace(/\u00a0/g, ' ') }] });
// Понятную ошибку возвращаем нейросети, чтобы она объяснила её менеджеру.
const safe = fn => async args => {
  try { return text(await fn(args)); } catch (e) {
    if (e instanceof k.KitchenError) return { ...text(e.message), isError: true };
    console.error(e);
    return { ...text('Внутренняя ошибка коннектора. Попробуйте ещё раз.'), isError: true };
  }
};

const facade = z.enum(['bely', 'dub', 'emal']).describe('Фасад: bely — белый матовый, самый светлый; dub — дуб натуральный; emal — эмаль шалфей');
const dw = z.enum(['net', '45', '60']).describe('Посудомойка: net — не нужна, 45 или 60 — ширина в сантиметрах');
const budget = z.number().int().min(0).max(99_999_999).describe('Бюджет клиента в рублях');
const toDw = v => (v === 'net' ? 0 : Number(v));

function connector(base) {
  const srv = new McpServer({ name: 'vardek-kuhni-demo', title: 'Вардек: кухни (демо)', version: '0.1.0' }, {
    instructions: `Коннектор подбирает кухню Вардек под планировку квартиры для менеджера застройщика. Модули и цену считает только коннектор: не придумывайте их и не пересчитывайте. Если менеджер прислал план картинкой, назовите прочитанные размеры и получите подтверждение до расчёта. Не передавайте имена и телефоны клиентов. ${DEMO}`,
  });
  const ro = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

  srv.registerTool('planirovki', {
    title: 'Список планировок',
    description: 'Показывает планировки жилого комплекса, для которых уже занесены размеры кухни, окно, вода и вентиляция.',
    inputSchema: {}, annotations: ro,
  }, safe(() => `${k.COMPLEX}\n` + Object.values(k.LAYOUTS).map(l =>
    `- ${l.name}: ${l.title.toLowerCase()}, ${String(l.area).replace('.', ',')} м², кухня ${k.sizeName(l.b ? l : { a: l.a })}${l.window ? ', окно над рабочей зоной' : ''}`).join('\n') + `\n\n${DEMO}`));

  srv.registerTool('sobrat_kuhnyu', {
    title: 'Собрать кухню',
    description: 'Собирает до трёх вариантов кухни с составом, ценой и ссылкой на визуал. Нужна либо планировка из базы, либо размеры стен. Если фасад не назван, не заполняйте его: коннектор покажет разные.',
    inputSchema: {
      planirovka: z.string().max(40).optional().describe('Название планировки из списка, например 2Б'),
      stena_a_mm: z.number().int().optional().describe('Длина основной стены в миллиметрах, если планировки нет в базе'),
      stena_b_mm: z.number().int().optional().describe('Длина второй стены в миллиметрах, только для угловой кухни'),
      fasad: facade.optional(),
      posudomoyka: dw.optional(),
      vstroennyy_holodilnik: z.boolean().optional().describe('Нужен ли пенал под встроенный холодильник'),
      verhnie_shkafy: z.boolean().optional().describe('Нужны ли верхние шкафы, по умолчанию нужны'),
      byudzhet_rub: budget.optional(),
    }, annotations: ro,
  }, safe(a => {
    const spec = { facade: a.fasad, dw: toDw(a.posudomoyka ?? '60'), fridge: a.vstroennyy_holodilnik, uppers: a.verhnie_shkafy ?? true, budget: a.byudzhet_rub ?? 0 };
    if (a.planirovka) {
      spec.layout = k.findLayout(a.planirovka);
      if (!spec.layout) throw new k.KitchenError(`Планировки «${a.planirovka}» нет в базе. Есть: ${Object.values(k.LAYOUTS).map(l => l.name).join(', ')}. Можно назвать размеры стен.`);
    } else if (a.stena_a_mm) Object.assign(spec, { a: a.stena_a_mm, b: a.stena_b_mm ?? 0 });
    else throw new k.KitchenError('Назовите планировку или длину стены в миллиметрах.');
    return k.variants(spec).map((p, i) => `Вариант ${i + 1}\n${describe(p, base)}`).join('\n\n') + FOOT;
  }));

  srv.registerTool('izmenit_proekt', {
    title: 'Изменить проект',
    description: 'Меняет готовый проект и пересчитывает цену. Передайте номер проекта и только то, что нужно изменить.',
    inputSchema: {
      nomer: z.string().max(80).describe('Номер проекта'),
      fasad: facade.optional(),
      posudomoyka: dw.optional(),
      vstroennyy_holodilnik: z.boolean().optional(),
      verhnie_shkafy: z.boolean().optional(),
      yashchiki: z.enum(['net', 'odin', 'maksimum']).optional().describe('Сколько шкафов с ящиками'),
      deshevle: z.boolean().optional().describe('true — найти вариант дешевле текущего'),
      byudzhet_rub: budget.optional(),
    }, annotations: ro,
  }, safe(a => {
    const was = k.decode(a.nomer), next = { ...was };
    if (a.fasad) next.facade = a.fasad;
    if (a.posudomoyka) next.dw = toDw(a.posudomoyka);
    if (a.vstroennyy_holodilnik !== undefined) next.fridge = a.vstroennyy_holodilnik;
    if (a.verhnie_shkafy !== undefined) next.uppers = a.verhnie_shkafy;
    if (a.yashchiki) next.variant = { net: 1, odin: 2, maksimum: 3 }[a.yashchiki];
    if (a.byudzhet_rub !== undefined) next.budget = a.byudzhet_rub;
    const p = a.deshevle ? k.cheaper(next) : k.build(next);
    if (!p) throw new k.KitchenError('Это уже самый дешёвый вариант с такой техникой и размерами.');
    const d = p.total - k.build(was).total;
    return `${d ? `Цена стала ${d > 0 ? 'выше' : 'ниже'} на ${k.rub(Math.abs(d))}.` : 'Цена не изменилась.'}\n${describe(p, base)}${FOOT}`;
  }));

  srv.registerTool('pokazat_proekt', {
    title: 'Показать проект',
    description: 'Показывает сохранённый проект по номеру: состав, цену и ссылку на визуал.',
    inputSchema: { nomer: z.string().max(80).describe('Номер проекта') }, annotations: ro,
  }, safe(a => describe(k.build(k.decode(a.nomer)), base) + FOOT));

  srv.registerTool('katalog', {
    title: 'Каталог и цены',
    description: 'Список модулей с шириной и ценами по всем фасадам.',
    inputSchema: {}, annotations: ro,
  }, safe(() => `Модули, цена: ${Object.values(k.FACADES).map(f => f.name).join(' / ')}\n` + k.MODULES.map(m =>
    `- ${m.code} ${m.name}, ${k.mm(m.w)}: ${Object.values(k.FACADES).map(f => k.rub(m.price * f.k)).join(' / ')}`).join('\n') +
    `\n- Столешница: ${k.rub(k.TOP_PER_M)} за погонный метр\n- Доборная планка до 50 мм: ${k.rub(k.FILLER)}\n\n${DEMO}`));
  return srv;
}

/* ---------- HTTP ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

function baseUrl(req) {
  const fixed = process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL;
  if (fixed) return fixed.replace(/\/$/, '');
  const host = /^[\w.:[\]-]+$/.test(req.headers.host || '') ? req.headers.host : `localhost:${PORT}`;
  return `http://${host}`;
}
async function body(req) {
  const parts = []; let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY) throw Object.assign(new Error('too large'), { status: 413 });
    parts.push(c);
  }
  try { return JSON.parse(Buffer.concat(parts).toString('utf8')); } catch { throw Object.assign(new Error('bad json'), { status: 400 }); }
}
const rpcError = (res, status, code, message) => {
  if (res.headersSent) return res.end();
  res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify({ jsonrpc: '2.0', error: { code, message }, id: null }));
};

async function mcp(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type, accept, authorization, mcp-protocol-version, mcp-session-id, last-event-id');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return rpcError(res, 405, -32000, 'Method not allowed'); }
  let json;
  try { json = await body(req); } catch (e) { return rpcError(res, e.status || 400, -32700, e.message); }
  // Сессий нет: каждый запрос самостоятельный, поэтому перезапуск сервера ничего не ломает.
  const srv = connector(baseUrl(req));
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.on('close', () => { transport.close(); srv.close(); });
  await srv.connect(transport);
  await transport.handleRequest(req, res, json);
}

const zip = promisify(gzip), zipped = new Map();   // библиотека 3D весит 2 МБ, сжатую копию храним в памяти
async function file(req, res, root, name) {
  const path = normalize(join(root, name));
  if (!path.startsWith(root.endsWith(sep) ? root : root + sep) || !TYPES[extname(path)]) return res.writeHead(404).end();
  try {
    let data = await readFile(path);
    if (extname(path) !== '.woff2' && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
      if (!zipped.has(path)) zipped.set(path, await zip(data));
      data = zipped.get(path); res.setHeader('content-encoding', 'gzip'); res.setHeader('vary', 'accept-encoding');
    }
    res.writeHead(200, { 'content-type': TYPES[extname(path)], 'cache-control': extname(path) === '.woff2' ? 'max-age=604800' : 'no-cache', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff' }).end(data);
  } catch { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Не найдено'); }
}

export const server = http.createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/mcp') return await mcp(req, res);
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
    if (path === '/health') return res.writeHead(200).end('ok');
    const p = /^\/p\/([0-9a-z-]{1,80})$/.exec(path);
    if (p) return res.writeHead(302, { location: `/#${p[1]}` }).end();
    if (path.startsWith('/vendor/')) return await file(req, res, THREE, path.slice(8));
    return await file(req, res, PUBLIC, path === '/' ? 'index.html' : path.slice(1));
  } catch (e) {
    const bad = e instanceof URIError || e.code === 'ERR_INVALID_URL';
    if (!bad) console.error(e);
    if (!res.headersSent) res.writeHead(bad ? 400 : 500);
    res.end();
  }
});
if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(PORT, () => console.log(`Коннектор: http://localhost:${PORT}/mcp`));
