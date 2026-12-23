import { useState } from 'react';
import { CAMPAIGNS, DAYS, KEYWORDS, LEADS_BY_DAY, POSTS, SEO_SOURCES, SITES, SMM_CHANNELS, SOURCES, TRAFFIC_BY_DAY, type Post } from '../data';
import { BlockView } from './Company';
import { PPC_EXTRA, SEO_EXTRA, SMM_PLATFORMS } from './Directions';
import { HBars, Kpi, LineChart, Modal, PageHead, Tabs, downloadCsv, fmt, rub, statusBadge, useApp } from '../ui';

/* ---------- SEO ---------- */
export function Seo() {
  const { toast } = useApp();
  const [t, setT] = useState<string>('Обзор');
  const [site, setSite] = useState('Все сайты');
  const [kw, setKw] = useState(KEYWORDS);
  const [newQ, setNewQ] = useState('');
  return (
    <div className="page">
      <PageHead title="SEO-продвижение" sub="Сайты, запросы, позиции и внешние площадки">
        <select className="input" style={{ width: 'auto' }} value={site} onChange={(e) => setSite(e.target.value)}>
          <option>Все сайты</option>{SITES.map((s) => <option key={s.domain}>{s.domain}</option>)}
        </select>
        <button className="btn primary" onClick={() => toast('SEO-автор начал проверку позиций, результат будет в эфире')}>⟳ Снять позиции</button>
      </PageHead>
      <Tabs tabs={['Обзор', 'Запросы и позиции', 'Вебмастер', 'Яндекс Бизнес', 'Перелинковка', 'Задания на сайт', 'Статьи', 'Площадки', 'Сайты']} value={t} onChange={setT} />
      {SEO_EXTRA[t] && <><div className="note" style={{ marginBottom: 14 }}>На старте агенты не меняют сайт: агент пишет готовое задание, сотрудник вносит правку, агент проверяет, что она появилась.</div><div className="grid g2">{SEO_EXTRA[t].map((b, i) => <BlockView key={t + i} b={b} />)}</div></>}
      {t === 'Обзор' && (
        <>
          <div className="grid g4" style={{ marginBottom: 14 }}>
            <Kpi label="Органический трафик, месяц" value={fmt(52700)} delta={11} />
            <Kpi label="Запросов в топ-10 Яндекса" value="179" delta={7} />
            <Kpi label="Заявки из SEO" value="118" delta={15} />
            <Kpi label="Средняя позиция" value="11,1" delta={9} hint="улучшение" />
          </div>
          <div className="grid g2">
            <div className="card"><h2>Органика по дням</h2><LineChart labels={DAYS} series={[{ name: 'Яндекс', data: TRAFFIC_BY_DAY.map((v) => Math.round(v * 0.42)), color: 'var(--accent)' }, { name: 'Google', data: TRAFFIC_BY_DAY.map((v) => Math.round(v * 0.18)), color: 'var(--chart-2)' }]} /></div>
            <div className="card"><h2>Где выросли</h2>
              <div className="list">{KEYWORDS.filter((k) => k.prev > k.ya).slice(0, 5).map((k) => (
                <div key={k.q} className="li" style={{ alignItems: 'center' }}><div style={{ flex: 1 }}>{k.q}</div><span className="faint">{k.prev} →</span><b>{k.ya}</b><span className="up">▲{k.prev - k.ya}</span></div>
              ))}</div>
            </div>
          </div>
        </>
      )}
      {t === 'Запросы и позиции' && (
        <div className="card">
          <h2>Ядро запросов <span className="row" style={{ flexWrap: 'nowrap' }}>
            <input className="input" style={{ width: 240 }} placeholder="Добавить запрос" value={newQ} onChange={(e) => setNewQ(e.target.value)} />
            <button className="btn sm" onClick={() => { if (!newQ.trim()) return; setKw([...kw, { q: newQ.trim(), freq: 0, ya: 0, g: 0, prev: 0, url: '—' }]); setNewQ(''); toast('Запрос добавлен в мониторинг'); }}>＋</button>
          </span></h2>
          <table>
            <thead><tr><th>Запрос</th><th className="n">Частотность</th><th className="n">Яндекс</th><th className="n">Изм.</th><th className="n">Google</th><th>Страница</th></tr></thead>
            <tbody>{kw.map((k) => {
              const d = k.prev - k.ya;
              return (
                <tr key={k.q}><td>{k.q}</td><td className="n">{k.freq ? fmt(k.freq) : '—'}</td><td className="n"><b>{k.ya || '—'}</b></td>
                  <td className="n">{k.ya ? <span className={d >= 0 ? 'up' : 'down'}>{d >= 0 ? '▲' : '▼'}{Math.abs(d)}</span> : <span className="faint">новый</span>}</td>
                  <td className="n">{k.g || '—'}</td><td className="faint">{k.url}</td></tr>
              );
            })}</tbody>
          </table>
        </div>
      )}
      {t === 'Площадки' && (
        <div className="grid g2">
          <div className="card"><h2>Где упоминается компания</h2>
            <table><thead><tr><th>Площадка</th><th className="n">Материалов</th><th className="n">Просмотры</th><th className="n">Переходы</th></tr></thead>
              <tbody>{SEO_SOURCES.map((s) => <tr key={s.name}><td>{s.name}</td><td className="n">{s.posts}</td><td className="n">{fmt(s.views)}</td><td className="n">{fmt(s.clicks)}</td></tr>)}</tbody></table>
          </div>
          <div className="card"><h2>Переходы на сайт с площадок</h2><HBars rows={SEO_SOURCES.map((s) => ({ label: s.name, value: s.clicks }))} /></div>
        </div>
      )}
      {t === 'Сайты' && (
        <div className="grid g3">
          {SITES.map((s) => (
            <div key={s.domain} className="card">
              <h2>{s.domain} <span className={s.trend >= 0 ? 'up' : 'down'} style={{ fontSize: 13 }}>{s.trend >= 0 ? '▲' : '▼'}{Math.abs(s.trend)}%</span></h2>
              <div className="muted" style={{ marginBottom: 10 }}>{s.type}</div>
              <div className="grid g3" style={{ gap: 8 }}>
                <div><div className="faint" style={{ fontSize: 12 }}>Страниц</div><b>{s.pages}</b></div>
                <div><div className="faint" style={{ fontSize: 12 }}>Визиты</div><b>{fmt(s.visits)}</b></div>
                <div><div className="faint" style={{ fontSize: 12 }}>Топ-10</div><b>{s.top10}</b></div>
              </div>
              <button className="btn sm" style={{ marginTop: 12 }} onClick={() => toast(`Аудит ${s.domain} поставлен SEO-автору`)}>Запустить аудит</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- SMM ---------- */
const CH_COLOR: Record<string, string> = { Instagram: 'var(--violet-soft)', VK: 'var(--info-soft)', Telegram: 'rgb(34 158 217 / 13%)', 'Дзен': 'rgb(20 20 30 / 7%)', 'Яндекс Ритм': 'var(--accent-soft)' };
export function Smm() {
  const { toast, role, go } = useApp();
  const [t, setT] = useState<string>('Календарь');
  const [posts, setPosts] = useState(POSTS);
  const [sel, setSel] = useState<Post | null>(null);
  const [addDay, setAddDay] = useState<number | null>(null);
  const [draft, setDraft] = useState({ ch: 'Instagram', title: '', type: 'Reels' });
  const firstWeekday = 1; // 1 декабря 2026 — вторник
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: 31 }, (_, i) => i + 1)];
  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <PageHead title="SMM" sub="VK, Telegram, Instagram, Яндекс Ритм, MAX, Одноклассники, Rutube, YouTube, Дзен · согласование пакетом на неделю">
        <button className="btn" onClick={() => go('editor')}>▶ Монтажная</button>
        <button className="btn primary" onClick={() => setAddDay(10)}>＋ Публикация</button>
      </PageHead>
      <Tabs tabs={['Стратегия', 'Контент-план', 'Календарь', 'Публикация', 'Площадки', 'Статистика', 'Аналитика соцсетей']} value={t} onChange={setT} />
      {t === 'Публикация' && <SmmPublish />}
      {t === 'Аналитика соцсетей' && <SmmAnalytics />}
      {t === 'Площадки' && <div className="grid g2">{SMM_PLATFORMS.map((b, i) => <BlockView key={i} b={b} />)}</div>}
      {t === 'Стратегия' && (
        <div className="grid g2">
          <div className="card"><h2>Цель квартала</h2><p className="muted" style={{ margin: 0 }}>300 заявок из соцсетей в месяц при цене заявки до 1 500 ₽. Основной канал — Instagram Reels, поддержка — VK и Telegram.</p></div>
          <div className="card"><h2>Аудитория</h2><p className="muted" style={{ margin: 0 }}>Семьи 28–45 лет, ремонт или переезд, город и область. Боли: маленькие кухни, хранение, сроки и цена.</p></div>
          <div className="card span2"><h2>Рубрики</h2>
            <div className="grid g3">
              {[['До и после', '30%', 'Reels с преображением комнат'], ['Цех и производство', '20%', 'Как делаем, материалы, контроль'], ['Советы дизайнера', '20%', 'Планировки, ошибки, идеи'], ['Отзывы клиентов', '15%', 'Видео и фото у клиентов'], ['Акции и офферы', '10%', 'Скидки, розыгрыши'], ['Команда', '5%', 'Люди фабрики']].map(([n, p, d]) => (
                <div key={n} className="card" style={{ background: 'var(--surface-2)' }}><div className="row" style={{ justifyContent: 'space-between' }}><b>{n}</b><span className="badge gold">{p}</span></div><div className="faint" style={{ fontSize: 12.5 }}>{d}</div></div>
              ))}
            </div>
          </div>
        </div>
      )}
      {t === 'Контент-план' && (
        <div className="card">
          <table><thead><tr><th>Дата</th><th>Канал</th><th>Тема</th><th>Формат</th><th>Статус</th><th /></tr></thead>
            <tbody>{posts.slice().sort((a, b) => a.day - b.day).map((p, i) => (
              <tr key={i}><td>{p.day} дек</td><td>{p.ch}</td><td>{p.title}</td><td className="muted">{p.type}</td><td>{statusBadge(p.status)}</td>
                <td className="n"><button className="btn sm" onClick={() => setSel(p)}>Открыть</button></td></tr>
            ))}</tbody></table>
        </div>
      )}
      {t === 'Календарь' && (
        <div className="card">
          <h2>Декабрь 2026 <span className="row">{Object.keys(CH_COLOR).map((c) => <span key={c} className="badge" style={{ background: CH_COLOR[c] }}>{c}</span>)}</span></h2>
          <div className="cal" style={{ marginBottom: 6 }}>{['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => <div key={d} className="faint" style={{ fontSize: 12, paddingLeft: 6 }}>{d}</div>)}</div>
          <div className="cal">
            {cells.map((d, i) => (
              <div key={i} className={'calday' + (d === 9 ? ' today' : '')} style={d ? { cursor: 'pointer' } : { opacity: 0 }} onClick={(e) => { if (d && e.target === e.currentTarget) setAddDay(d); }}>
                {d && <div className="dn">{d}</div>}
                {d && posts.filter((p) => p.day === d).map((p, j) => (
                  <button key={j} className="pill" style={{ background: CH_COLOR[p.ch] }} onClick={() => setSel(p)} title={p.title}>{p.title}</button>
                ))}
              </div>
            ))}
          </div>
          <div className="faint" style={{ fontSize: 12, marginTop: 8 }}>Нажмите на пустое место дня, чтобы добавить публикацию</div>
        </div>
      )}
      {t === 'Статистика' && (
        <>
          <div className="grid g4" style={{ marginBottom: 14 }}>
            <Kpi label="Просмотры за месяц" value={fmt(SMM_CHANNELS.reduce((s, c) => s + c.views, 0))} delta={22} />
            <Kpi label="Переходы в профиль" value={fmt(SMM_CHANNELS.reduce((s, c) => s + c.profile, 0))} delta={14} />
            <Kpi label="Переходы на сайт" value={fmt(SMM_CHANNELS.reduce((s, c) => s + c.clicks, 0))} delta={18} />
            <Kpi label="Сделки из соцсетей" value={String(SMM_CHANNELS.reduce((s, c) => s + c.deals, 0))} delta={9} />
          </div>
          <div className="card">
            <h2>По каналам</h2>
            <table><thead><tr><th>Канал</th><th className="n">Подписчики</th><th className="n">Охват</th><th className="n">Просмотры</th><th className="n">В профиль</th><th className="n">На сайт</th><th className="n">Заявки</th><th className="n">Сделки</th></tr></thead>
              <tbody>{SMM_CHANNELS.map((c) => <tr key={c.name}><td><b>{c.name}</b></td><td className="n">{fmt(c.followers)}</td><td className="n">{fmt(c.reach)}</td><td className="n">{fmt(c.views)}</td><td className="n">{fmt(c.profile)}</td><td className="n">{fmt(c.clicks)}</td><td className="n">{c.leads}</td><td className="n"><b>{c.deals}</b></td></tr>)}</tbody></table>
          </div>
        </>
      )}
      {sel && (
        <Modal title={sel.title} onClose={() => setSel(null)}>
          <div className="row">{statusBadge(sel.status)}<span className="badge">{sel.ch}</span><span className="badge">{sel.type}</span><span className="faint">{sel.day} декабря</span></div>
          <div className="muted">Подпись и сценарий подготовил Копирайтер. Обложку сделал Дизайнер.</div>
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn" onClick={() => { setSel(null); go('editor'); }}>Открыть в монтажной</button>
            {sel.status !== 'опубликовано' && (
              role === 'marketer'
                ? <button className="btn primary" onClick={() => { setPosts(posts.map((p) => (p === sel ? { ...p, status: 'на согласовании' } : p))); setSel(null); toast('Отправлено на согласование'); }}>На согласование</button>
                : <button className="btn primary" onClick={() => { setPosts(posts.map((p) => (p === sel ? { ...p, status: 'опубликовано' } : p))); setSel(null); toast('Одобрено и поставлено в автопостинг'); }}>Одобрить и опубликовать</button>
            )}
          </div>
        </Modal>
      )}
      {addDay !== null && (
        <Modal title={`Публикация на ${addDay} декабря`} onClose={() => setAddDay(null)}>
          <input className="input" autoFocus placeholder="Тема" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <div className="grid g2">
            <select className="input" value={draft.ch} onChange={(e) => setDraft({ ...draft, ch: e.target.value })}>{Object.keys(CH_COLOR).map((c) => <option key={c}>{c}</option>)}</select>
            <select className="input" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })}>{['Reels', 'Пост', 'Карусель', 'Stories', 'Статья', 'Видео'].map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <button className="btn" onClick={() => { setDraft({ ...draft, title: 'Идея от ИИ: «3 способа спрятать холодильник на кухне»' }); }}>✦ Предложить тему</button>
            <button className="btn primary" disabled={!draft.title.trim()} onClick={() => { setPosts([...posts, { day: addDay, ...draft, status: 'идея' }]); setAddDay(null); setDraft({ ...draft, title: '' }); toast('Публикация добавлена в календарь'); }}>Добавить</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------- SMM: публикация и аналитика по соцсетям ---------- */
const NETS = ['Instagram', 'VK', 'Яндекс Ритм', 'Telegram'] as const;
type Net = (typeof NETS)[number];
const QUEUE = [
  { when: '24 дек, 10:00', net: 'Instagram' as Net, title: 'Reels: угловая кухня до и после' },
  { when: '24 дек, 12:00', net: 'VK' as Net, title: 'Карусель: 5 идей для прихожей' },
  { when: '24 дек, 15:00', net: 'Telegram' as Net, title: 'Пост: как выбрать фурнитуру' },
  { when: '25 дек, 11:00', net: 'Яндекс Ритм' as Net, title: 'Видео: экскурсия по цеху' },
  { when: '25 дек, 18:00', net: 'Instagram' as Net, title: 'Карусель: кухни в стиле минимализм' },
];

function SmmPublish() {
  const { toast } = useApp();
  const [mode, setMode] = useState<Record<Net, 'авто' | 'вручную'>>({ Instagram: 'авто', VK: 'авто', 'Яндекс Ритм': 'авто', Telegram: 'авто' });
  const [done, setDone] = useState<string[]>([]);
  return (
    <div className="grid g2">
      <div className="card span2">
        <h2>Интеграции</h2>
        <div className="grid g4">
          {NETS.map((n) => (
            <div key={n} className="card" style={{ background: 'var(--surface-2)' }}>
              <div className="row" style={{ justifyContent: 'space-between' }}><b>{n}</b><span className="badge ok">подключено</span></div>
              <div className="faint" style={{ fontSize: 12.5, margin: '6px 0 10px' }}>{n === 'Instagram' ? 'Через сервис автопостинга, без цен и акций' : n === 'Яндекс Ритм' ? 'Автозагрузка, модерация до 5 часов' : 'Через API площадки'}</div>
              <Tabs tabs={['авто', 'вручную'] as const} value={mode[n]} onChange={(v) => { setMode({ ...mode, [n]: v }); toast(`${n}: ${v === 'авто' ? 'автопостинг включён' : 'публикация вручную'}`); }} />
            </div>
          ))}
        </div>
      </div>
      <div className="card span2">
        <h2>Очередь публикаций</h2>
        <table><thead><tr><th>Когда</th><th>Соцсеть</th><th>Публикация</th><th>Режим</th><th /></tr></thead>
          <tbody>{QUEUE.map((q) => {
            const posted = done.includes(q.title);
            return (
              <tr key={q.title}><td className="muted">{q.when}</td><td><span className="badge" style={{ background: CH_COLOR[q.net] }}>{q.net}</span></td><td><b>{q.title}</b></td>
                <td>{posted ? <span className="badge ok">опубликовано</span> : mode[q.net] === 'авто' ? <span className="badge">выйдет автоматически</span> : <span className="badge wait">ждёт сотрудника</span>}</td>
                <td className="n">{!posted && <button className="btn sm" onClick={() => { setDone([...done, q.title]); toast(`Опубликовано в ${q.net} вручную`); }}>Выложить сейчас</button>}</td></tr>
            );
          })}</tbody></table>
        <div className="note" style={{ marginTop: 10 }}>В ручном режиме платформа готовит текст, обложку и видео, сотрудник выкладывает сам и отмечает публикацию.</div>
      </div>
    </div>
  );
}

const NET_DATA: Record<Net, { followers: number[]; reach: number[]; er: string; best: string }> = {
  Instagram: { followers: [21900, 22300, 22800, 23200, 23700, 24100, 24500, 24800], reach: [31, 35, 38, 36, 42, 45, 47, 49], er: '4,8%', best: 'Reels «до/после»' },
  VK: { followers: [13600, 13800, 14000, 14300, 14600, 14900, 15100, 15300], reach: [18, 19, 21, 22, 22, 24, 25, 26], er: '3,1%', best: 'Карусели с планировками' },
  'Яндекс Ритм': { followers: [600, 800, 1000, 1200, 1500, 1700, 1900, 2100], reach: [4, 5, 7, 8, 9, 11, 12, 14], er: '5,6%', best: 'Видео из цеха' },
  Telegram: { followers: [5600, 5700, 5800, 5900, 6000, 6100, 6300, 6400], reach: [7, 7, 8, 8, 9, 9, 10, 10], er: '6,2%', best: 'Советы дизайнера' },
};

function SmmAnalytics() {
  const { toast } = useApp();
  const [net, setNet] = useState<Net>('Instagram');
  const d = NET_DATA[net];
  const W8 = ['н45', 'н46', 'н47', 'н48', 'н49', 'н50', 'н51', 'н52'];
  const growth = d.followers[7] - d.followers[0];
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
        <Tabs tabs={NETS} value={net} onChange={setNet} />
        <button className="btn" onClick={() => { downloadCsv(`vardek-${net}-otchet.csv`, [['Неделя', 'Подписчики', 'Охват, тыс.'], ...W8.map((w, i) => [w, d.followers[i], d.reach[i]])]); toast(`Отчёт по ${net} скачан`); }}>⇩ Отчёт по {net}</button>
      </div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Kpi label="Подписчики" value={fmt(d.followers[7])} hint={`+${fmt(growth)} за 8 недель`} />
        <Kpi label="Охват за неделю" value={`${d.reach[7]} тыс.`} delta={Math.round((d.reach[7] / d.reach[6] - 1) * 100)} />
        <Kpi label="Вовлечённость" value={d.er} />
        <Kpi label="Лучший формат" value={d.best} />
      </div>
      <div className="grid g2">
        <div className="card"><h2>Рост подписчиков · {net}</h2><LineChart labels={W8} series={[{ name: 'Подписчики', data: d.followers, color: 'var(--accent)' }]} /></div>
        <div className="card"><h2>Охват по неделям, тыс. · {net}</h2><LineChart labels={W8} series={[{ name: 'Охват', data: d.reach, color: 'var(--chart-2)' }]} /></div>
      </div>
    </>
  );
}

/* ---------- Монтажная ---------- */
type Clip = { id: number; name: string; dur: number; color: string };
export function Editor() {
  const { toast } = useApp();
  const [clips, setClips] = useState<Clip[]>([
    { id: 1, name: 'Хук: замер кухни', dur: 3, color: '#6d5330' },
    { id: 2, name: 'Цех: раскрой', dur: 5, color: '#4b4f63' },
    { id: 3, name: 'Сборка фасадов', dur: 6, color: '#3e5a4b' },
    { id: 4, name: 'Готовая кухня', dur: 8, color: '#6a4a3a' },
    { id: 5, name: 'CTA: скидка 15%', dur: 4, color: '#7a6230' },
  ]);
  const [sel, setSel] = useState(1);
  const [caption, setCaption] = useState('Кухня 6 м² — как уместить всё');
  const [subs, setSubs] = useState(true);
  const [music, setMusic] = useState('Лёгкий лаунж (без АП)');
  const [ai, setAi] = useState<number | null>(null);
  const total = clips.reduce((s, c) => s + c.dur, 0);
  const cur = clips.find((c) => c.id === sel) ?? clips[0];
  const runAi = () => {
    setAi(0);
    let p = 0;
    const iv = setInterval(() => {
      p += 20; setAi(p);
      if (p >= 100) { clearInterval(iv); setAi(null); setClips((cs) => [...cs].sort((a, b) => a.dur - b.dur).map((c) => ({ ...c, dur: Math.max(2, c.dur - 1) }))); toast('ИИ сократил паузы, выстроил ритм и наложил субтитры'); }
    }, 400);
  };
  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <PageHead title="Монтажка" sub="Видеостудия: Монтажёр собирает ролики из снятого в цеху, версии 9:16, 1:1 и 16:9">
        <button className="btn" onClick={runAi} disabled={ai !== null}>✦ {ai !== null ? `ИИ монтирует… ${ai}%` : 'Смонтировать с ИИ'}</button>
        <button className="btn primary" onClick={() => toast('Ролик отправлен на согласование, 1080×1920')}>Экспорт и согласование</button>
      </PageHead>
      <div className="editor">
        <div className="card">
          <h2>Исходники</h2>
          <div className="list">
            {['Цех_съёмка_08.12.mp4', 'Кухня_Иванова.mov', 'Гардеробная_360.mp4', 'Отзыв_клиента.mp4', 'Логотип_анимация.mov'].map((f, i) => (
              <div key={f} className="li" style={{ alignItems: 'center' }}>
                <span>🎞</span><span style={{ flex: 1, fontSize: 12.5 }}>{f}</span>
                <button className="btn sm" onClick={() => { setClips([...clips, { id: Date.now(), name: f.replace(/\..+$/, ''), dur: 4, color: ['#4b4f63', '#3e5a4b', '#6a4a3a', '#6d5330', '#59406b'][i] }]); toast('Клип добавлен на дорожку'); }}>＋</button>
              </div>
            ))}
          </div>
          <button className="btn sm" style={{ marginTop: 10, width: '100%' }} onClick={() => toast('Загрузка файлов появится после подключения хранилища')}>Загрузить видео</button>
        </div>
        <div className="card">
          <div className="preview" style={{ background: `linear-gradient(160deg, ${cur.color}, #15120e)` }}>
            <div style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ fontSize: 40 }}>▶</div>
              <div className="muted" style={{ fontSize: 12 }}>{cur.name}</div>
            </div>
            <div style={{ position: 'absolute', top: 24, left: 16, right: 16, textAlign: 'center', fontWeight: 800, fontSize: 18 }}>{caption}</div>
            {subs && <div style={{ position: 'absolute', bottom: 40, left: 16, right: 16, textAlign: 'center', background: 'rgb(0 0 0 / 55%)', borderRadius: 8, padding: '4px 8px', fontSize: 13 }}>…и всё это помещается в 6 квадратных метрах</div>}
          </div>
          <div className="timeline">
            <div className="track"><span className="lbl">Видео</span>
              {clips.map((c) => (
                <div key={c.id} className={'clip' + (c.id === sel ? ' sel' : '')} style={{ background: c.color, flex: c.dur }} onClick={() => setSel(c.id)} title={`${c.name}, ${c.dur} с`}>{c.name}</div>
              ))}
            </div>
            <div className="track"><span className="lbl">Текст</span><div className="clip" style={{ background: 'var(--accent-soft)', color: 'var(--accent)', flex: 1 }}>{caption}</div></div>
            <div className="track"><span className="lbl">Музыка</span><div className="clip" style={{ background: 'var(--info-soft)', color: 'var(--info)', flex: 1 }}>♪ {music}</div></div>
            <div className="faint" style={{ fontSize: 12 }}>Длительность: {total} с · формат 9:16</div>
          </div>
        </div>
        <div className="card">
          <h2>Свойства</h2>
          <div className="list" style={{ gap: 10 }}>
            <label className="muted">Клип: <b style={{ color: 'var(--text)' }}>{cur.name}</b></label>
            <label className="muted">Длительность, с
              <input type="range" min={1} max={12} value={cur.dur} style={{ width: '100%' }} onChange={(e) => setClips(clips.map((c) => (c.id === cur.id ? { ...c, dur: +e.target.value } : c)))} /> {cur.dur} с
            </label>
            <button className="btn sm bad" disabled={clips.length < 2} onClick={() => { const rest = clips.filter((c) => c.id !== cur.id); setClips(rest); setSel(rest[0].id); }}>Удалить клип</button>
            <label className="muted">Заголовок<input className="input" value={caption} onChange={(e) => setCaption(e.target.value)} /></label>
            <label className="row"><input type="checkbox" checked={subs} onChange={(e) => setSubs(e.target.checked)} /> Авто-субтитры</label>
            <label className="muted">Музыка
              <select className="input" value={music} onChange={(e) => setMusic(e.target.value)}>{['Лёгкий лаунж (без АП)', 'Энергичный поп (без АП)', 'Акустика (без АП)', 'Без музыки'].map((m) => <option key={m}>{m}</option>)}</select>
            </label>
            <button className="btn sm" onClick={() => setCaption('Сколько стоит кухня на заказ? Считаем вместе')}>✦ Предложить хук</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Контекстная реклама ---------- */
export function Ppc() {
  const { toast, role } = useApp();
  const [camps, setCamps] = useState(CAMPAIGNS);
  const spent = camps.reduce((s, c) => s + c.spent, 0);
  const leads = camps.reduce((s, c) => s + c.leads, 0);
  return (
    <div className="page">
      <PageHead title="Реклама в Яндексе и VK" sub="Яндекс Директ и VK Реклама · цель: заявка до 3 000 ₽, реклама до 15% от продаж">
        <button className="btn" onClick={() => toast('Оптимизатор Директа подбирает минус-слова, результат будет в эфире')}>✦ Минус-слова</button>
        <button className="btn primary" onClick={() => toast(role === 'owner' ? 'Черновик кампании создан' : 'Черновик кампании создан и отправлен на согласование')}>＋ Кампания</button>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Kpi label="Расход, декабрь" value={rub(spent)} hint={`из ${rub(camps.reduce((s, c) => s + c.budget, 0))}`} />
        <Kpi label="Клики" value={fmt(camps.reduce((s, c) => s + c.clicks, 0))} delta={6} />
        <Kpi label="Заявки" value={String(leads)} delta={11} />
        <Kpi label="Цена заявки" value={rub(Math.round(spent / leads))} hint="▼ на 4% дешевле, чем в ноябре" />
      </div>
      <div className="card">
        <h2>Кампании</h2>
        <table>
          <thead><tr><th>Кампания</th><th>Статус</th><th className="n">Бюджет</th><th>Расход</th><th className="n">Клики</th><th className="n">CTR</th><th className="n">CPC</th><th className="n">Заявки</th><th className="n">CPL</th><th /></tr></thead>
          <tbody>{camps.map((c) => (
            <tr key={c.name}><td><b>{c.name}</b></td><td>{statusBadge(c.status)}</td><td className="n">{rub(c.budget)}</td>
              <td style={{ minWidth: 120 }}><div className="bar"><i style={{ width: `${(c.spent / c.budget) * 100}%` }} /></div><span className="faint" style={{ fontSize: 11.5 }}>{rub(c.spent)}</span></td>
              <td className="n">{fmt(c.clicks)}</td><td className="n">{c.ctr}%</td><td className="n">{c.cpc} ₽</td><td className="n">{c.leads}</td>
              <td className="n"><span className={c.cpl > 1500 ? 'down' : ''}>{rub(c.cpl)}</span></td>
              <td className="n"><button className="btn sm" onClick={() => { setCamps(camps.map((x) => (x.name === c.name ? { ...x, status: x.status === 'Идёт' ? 'Пауза' : 'Идёт' } : x))); toast(c.status === 'Идёт' ? 'Кампания на паузе' : 'Кампания запущена'); }}>{c.status === 'Идёт' ? '⏸' : '▶'}</button></td></tr>
          ))}</tbody>
        </table>
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card"><h2>Заявки по кампаниям</h2><HBars rows={camps.map((c) => ({ label: c.name, value: c.leads }))} /></div>
        {PPC_EXTRA.map((b, i) => <BlockView key={i} b={b} />)}
        <div className="card"><h2>Рекомендации Оптимизатора Директа</h2>
          <div className="list">
            {['Поднять ставку на «угловая кухня» на 10%: позиция 4, заявки дешевле среднего', 'Перенести 8 000 ₽ из «Детские» в ретаргетинг: CPL 862 ₽ против 2 350 ₽', 'Добавить 23 минус-слова по «Гардеробные · РСЯ»'].map((r) => (
              <div key={r} className="li" style={{ alignItems: 'center' }}><span style={{ flex: 1 }}>{r}</span><button className="btn sm ok" onClick={() => toast('Рекомендация применена (демо)')}>Применить</button></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Аналитика ---------- */
export function Analytics() {
  const { role } = useApp();
  const showMoney = role !== 'marketer';
  const [ch, setCh] = useState<'Сайт' | 'Instagram' | 'VK' | 'Telegram'>('Сайт');
  const funnels: Record<typeof ch, [string, number][]> = {
    'Сайт': [['Визиты', 41490], ['Просмотр каталога', 18200], ['Калькулятор', 4100], ['Заявка', 552], ['Замер', 248], ['Договор', 131]],
    Instagram: [['Просмотры', 410000], ['Переходы в профиль', 6200], ['Переходы на сайт', 1840], ['Заявки', 96], ['Сделки', 21]],
    VK: [['Просмотры', 214000], ['Переходы в профиль', 3100], ['Переходы на сайт', 1120], ['Заявки', 58], ['Сделки', 14]],
    Telegram: [['Просмотры', 61000], ['Переходы в канал', 900], ['Переходы на сайт', 640], ['Заявки', 31], ['Сделки', 9]],
  };
  const { toast } = useApp();
  const [period, setPeriod] = useState<string>('1–9 декабря');
  const [from, setFrom] = useState('2026-12-01');
  const [to, setTo] = useState('2026-12-09');
  const K: Record<string, number> = { 'Неделя': 0.8, '1–9 декабря': 1, 'Месяц': 3.3, 'Квартал': 9.6, 'Год': 34, 'Свой период': Math.max(0.11, ((new Date(to).getTime() - new Date(from).getTime()) / 864e5 + 1) / 9) };
  const k = K[period] ?? 1;
  const sc = (n: number) => Math.round(n * k);
  const f = funnels[ch].map(([n, v]) => [n, sc(v)] as [string, number]);
  const label = period === 'Свой период' ? `${from.split('-').reverse().join('.')} – ${to.split('-').reverse().join('.')}` : period;
  const download = () => {
    downloadCsv(`vardek-dashboard-${label.replace(/[^0-9a-zа-я.-]+/gi, '_')}.csv`, [
      ['Дашборд Вардек (демо, данные вымышленные)'], ['Период', label], [],
      ['Источник', 'Визиты', 'Заявки', 'Сделки', ...(showMoney ? ['Выручка, ₽', 'Расход, ₽'] : [])],
      ...SOURCES.map((x) => [x.name, sc(x.visits), sc(x.leads), sc(x.deals), ...(showMoney ? [sc(x.revenue), sc(x.cost)] : [])]),
      [], ['Воронка: ' + ch], ...f,
    ]);
    toast('Дашборд скачан: CSV открывается в Excel');
  };
  return (
    <div className="page">
      <PageHead title="Аналитика и воронки" sub={`Откуда пришли люди, сколько оставили заявок и сколько купили. Период: ${label}`}>
        <select className="input" style={{ width: 150 }} value={period} onChange={(e) => setPeriod(e.target.value)}>{Object.keys(K).map((x) => <option key={x}>{x}</option>)}</select>
        {period === 'Свой период' && <><input className="input" type="date" style={{ width: 150 }} value={from} onChange={(e) => setFrom(e.target.value)} /><input className="input" type="date" style={{ width: 150 }} value={to} onChange={(e) => setTo(e.target.value)} /></>}
        <button className="btn primary" onClick={download}>⇩ Скачать дашборд</button>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Kpi label="Визиты" value={fmt(sc(41490))} delta={10} />
        <Kpi label="Заявки" value={fmt(sc(552))} delta={13} />
        <Kpi label="Сделки" value={fmt(sc(131))} delta={8} />
        {showMoney ? <Kpi label="ROMI" value="6 880%" delta={5} /> : <Kpi label="Конверсия в заявку" value="1,33%" delta={3} />}
      </div>
      <div className="card" style={{ marginBottom: 14 }}>
        <h2>Воронка <Tabs tabs={['Сайт', 'Instagram', 'VK', 'Telegram'] as const} value={ch} onChange={setCh} /></h2>
        <div className="funnel">
          {f.map(([name, v], i) => (
            <div key={name} className="fstep">
              <span className="muted">{name}</span>
              <div><div className="fbar" style={{ width: `${Math.max(6, Math.sqrt(v / f[0][1]) * 100)}%` }}>{fmt(v)}</div></div>
              <span className="faint" style={{ fontSize: 12 }}>{i > 0 ? `${((v / f[i - 1][1]) * 100).toFixed(1)}% от пред.` : '100%'}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card" style={{ marginBottom: 14 }}>
        <h2>Источники</h2>
        <table>
          <thead><tr><th>Источник</th><th className="n">Визиты</th><th className="n">Заявки</th><th className="n">Конв.</th><th className="n">Сделки</th>{showMoney && <><th className="n">Выручка</th><th className="n">Расход</th><th className="n">CAC</th></>}</tr></thead>
          <tbody>{SOURCES.map((s) => (
            <tr key={s.name}><td><b>{s.name}</b></td><td className="n">{fmt(sc(s.visits))}</td><td className="n">{fmt(sc(s.leads))}</td><td className="n">{((s.leads / s.visits) * 100).toFixed(1)}%</td><td className="n">{fmt(sc(s.deals))}</td>
              {showMoney && <><td className="n">{rub(sc(s.revenue))}</td><td className="n">{rub(sc(s.cost))}</td><td className="n">{s.cost ? rub(Math.round(s.cost / s.deals)) : '—'}</td></>}</tr>
          ))}</tbody>
        </table>
        {!showMoney && <div className="note" style={{ marginTop: 10 }}>Выручка, расходы и CAC видны директору и собственнику.</div>}
      </div>
      <div className="grid g2">
        <div className="card"><h2>Заявки по источникам</h2><HBars rows={SOURCES.map((s) => ({ label: s.name, value: sc(s.leads) }))} /></div>
        <div className="card"><h2>Трафик и заявки по дням</h2><LineChart labels={DAYS} series={[{ name: 'Заявки ×30', data: LEADS_BY_DAY.map((v) => v * 30), color: 'var(--chart-2)' }, { name: 'Визиты', data: TRAFFIC_BY_DAY, color: 'var(--accent)' }]} /></div>
      </div>
    </div>
  );
}
