import { PROMPTS } from './Knowledge';
import { useEffect, useRef, useState } from 'react';
import { AGENTS, SITES } from '../data';
import { Modal, store, useApp } from '../ui';

type Artifact = { id: string; title: string; kind: string; body: string };
type Msg = { id: string; from: 'user' | 'ai'; text: string; artifact?: Artifact };
type Chat = { id: string; title: string; agentId: string; projectId: string | null; parentId: string | null; msgs: Msg[]; tasks: { id: string; text: string; done: boolean }[] };
type Project = { id: string; name: string; desc: string };
type State = { projects: Project[]; chats: Chat[]; active: string };

const uid = () => Math.random().toString(36).slice(2, 9);
const agentOf = (id: string) => AGENTS.find((a) => a.id === id) ?? AGENTS[0];

function seed(userName: string): State {
  const projects: Project[] = [
    { id: 'p1', name: 'Акция «Гардеробные −15%»', desc: 'Декабрьская акция: лендинг, реклама, контент' },
    { id: 'p2', name: 'SEO: кухни на заказ', desc: 'Вывод кластера «кухни» в топ-5 Яндекса' },
  ];
  const chats: Chat[] = [
    {
      id: 'master', title: 'Мастер-чат с Шефом', agentId: 'chief', projectId: null, parentId: null, tasks: [
        { id: uid(), text: 'Согласовать кампанию «Шкафы-купе»', done: false },
        { id: uid(), text: 'Проверить Reels «Кухня 6 м²»', done: true },
      ],
      msgs: [
        { id: uid(), from: 'ai', text: `Доброе утро, ${userName}! Сводка на сегодня: 47 заявок вчера (+12%), 4 материала ждут согласования, позиции по «кухни на заказ» выросли с 11 до 7 места. Что берём в работу?` },
        { id: uid(), from: 'user', text: 'Подготовь план на неделю по акции на гардеробные' },
        {
          id: uid(), from: 'ai', text: 'Готово. Разложил акцию на 4 направления и раздал задачи агентам. План ниже, его можно открыть и отправить на согласование.',
          artifact: { id: uid(), title: 'План недели: акция на гардеробные', kind: 'План', body: 'Пн — лендинг и баннеры (Дизайнер)\nВт — кампания в Директе, бюджет 45 000 ₽ (Оптимизатор Директа)\nСр — 3 Reels и карусель (Копирайтер, Монтажёр)\nЧт — статья «Как спланировать гардеробную» на сайт и в Дзен (SEO-автор)\nПт — отчёт по заявкам и цене лида (Аналитик)\n\nЦель: 60 заявок на гардеробные за 2 недели, цена заявки до 1 500 ₽.' },
        },
      ],
    },
    {
      id: 'c2', title: 'Тексты для лендинга', agentId: 'seo', projectId: 'p1', parentId: null, tasks: [],
      msgs: [
        { id: uid(), from: 'user', text: 'Напиши заголовок и подзаголовок для лендинга акции' },
        { id: uid(), from: 'ai', text: 'Вариант: «Гардеробная под ваш размер — скидка 15% до 31 декабря». Подзаголовок: «Бесплатный замер и 3D-проект за 1 день. Производство от 14 дней».' },
      ],
    },
    {
      id: 'c3', title: 'Reels к акции', agentId: 'smm', projectId: 'p1', parentId: null, tasks: [{ id: uid(), text: 'Снять сборку гардеробной в цеху', done: false }],
      msgs: [{ id: uid(), from: 'ai', text: 'Предлагаю 3 ролика: «Гардеробная за 60 сек», «Было/стало: прихожая», «5 ошибок при заказе гардеробной».' }],
    },
    {
      id: 'c4', title: 'Кластер «угловые кухни»', agentId: 'seo', projectId: 'p2', parentId: null, tasks: [],
      msgs: [{ id: uid(), from: 'ai', text: 'Собрал 64 запроса кластера, частотность 41 000 в месяц. Нужны 2 новые страницы и 1 статья.' }],
    },
  ];
  return { projects, chats, active: 'master' };
}

function makeReply(agentId: string, text: string): Omit<Msg, 'id' | 'from'> {
  const t = text.toLowerCase();
  const a = agentOf(agentId);
  const art = (title: string, kind: string, body: string): Artifact => ({ id: uid(), title, kind, body });
  if (/контент|план|недел/.test(t))
    return { text: `${a.name}: собрал контент-план. Открой артефакт, чтобы посмотреть и отправить на согласование.`, artifact: art('Контент-план на неделю', 'Контент-план', 'Пн · Instagram · Reels «Сборка шкафа за 60 сек»\nВт · VK · Карусель «5 идей для прихожей»\nСр · Telegram · Пост «Как выбрать фурнитуру»\nЧт · Дзен · Статья «Кухня из массива: плюсы и минусы»\nПт · Instagram · Stories «Экскурсия по цеху»\nСб · VK · Отзыв клиента (видео)\nВс · Яндекс Ритм · Видео «Скандинавская кухня»') };
  if (/стать|текст|seo|сео/.test(t))
    return { text: `${a.name}: написал черновик статьи на 5 800 знаков под запрос «кухни на заказ». Ключевые слова распределены, есть 3 ссылки на каталог.`, artifact: art('Статья: «Кухня на заказ: 7 шагов»', 'Статья', '1. Замер помещения\n2. Выбор планировки (прямая, угловая, П-образная)\n3. Материалы фасадов: МДФ, массив, эмаль\n4. Столешница и фурнитура\n5. 3D-проект и смета\n6. Производство 14–21 день\n7. Доставка и сборка\n\nCTA: «Закажите бесплатный замер»') };
  if (/реклам|директ|кампан|объявл/.test(t))
    return { text: `${a.name}: подготовил кампанию на поиске: 18 групп, 54 объявления, прогноз 1 100–1 300 ₽ за заявку при бюджете 60 000 ₽.`, artifact: art('Кампания «Кухни · Поиск»', 'Кампания', 'Заголовок 1: Кухни на заказ от фабрики\nЗаголовок 2: Скидка 15% · 3D-проект за 1 день\nТекст: Своё производство, гарантия 5 лет, рассрочка 0%.\nБыстрые ссылки: Каталог · Цены · Отзывы · Замер\nМинус-слова: бесплатно, своими руками, икеа, б/у') };
  if (/видео|ролик|reels|монтаж/.test(t))
    return { text: `${a.name}: собрал черновик ролика 24 сек: 6 клипов, субтитры, трек без авторских прав. Можно открыть в Монтажной.`, artifact: art('Ролик «Гардеробная за 60 сек»', 'Видео', 'Хук 0–3 с: «Сколько стоит гардеробная на заказ?»\n3–15 с: сборка в цеху, ускорение ×4\n15–21 с: готовая гардеробная, проход камерой\n21–24 с: «Скидка 15% до 31 декабря» + кнопка') };
  if (/отч|статист|воронк|заявк|продаж/.test(t))
    return { text: `${a.name}: за 9 дней декабря 354 заявки и 131 сделка. Лучший CAC у Telegram (1 670 ₽), худший у Дзена (2 860 ₽). Рекомендую перенести 15% бюджета РСЯ в ретаргетинг.`, artifact: art('Отчёт по воронке, 1–9 декабря', 'Отчёт', 'Визиты сайта: 41 490\nЗаявки: 552 (1,3%)\nЗамеры: 248\nДоговоры: 131\nВыручка: 28,5 млн ₽\nРасходы на маркетинг: 408 000 ₽\nROMI: 6 880%') };
  if (/сайт|лендинг/.test(t))
    return { text: `${a.name}: сделал прототип лендинга: первый экран, калькулятор стоимости, галерея работ, форма замера. Ссылка появится во вкладке «Сайты».`, artifact: art('Прототип лендинга', 'Сайт', 'Экран 1: Оффер + форма «Бесплатный замер»\nЭкран 2: Калькулятор стоимости\nЭкран 3: 12 реализованных проектов\nЭкран 4: Как мы работаем, 5 шагов\nЭкран 5: Отзывы и гарантия') };
  const generic = [
    'Принял. Разбил на задачи и передал агентам, отчёт пришлю в эфир.',
    'Сделаю. Нужны ли согласования директора перед публикацией?',
    'Понял задачу. Предлагаю начать с анализа конкурентов и вернуться с вариантами через час.',
  ];
  return { text: `${a.name}: ${generic[text.length % generic.length]}` };
}

type RightTab = 'Артефакты' | 'Сайты' | 'Ветки' | 'Задачи';

export default function Chats() {
  const { user, toast } = useApp();
  const key = 'mebel-chats-v2-' + user.id;
  const [st, setSt] = useState<State>(() => {
    try { const s = store.get(key); if (s) return JSON.parse(s) as State; } catch { /* пусто */ }
    return seed(user.name.split(' ')[0]);
  });
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [tab, setTab] = useState<RightTab>('Артефакты');
  const [openArt, setOpenArt] = useState<Artifact | null>(null);
  const [newProj, setNewProj] = useState(false);
  const [projName, setProjName] = useState('');
  const [showRight, setShowRight] = useState(true);
  const [taskText, setTaskText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { store.set(key, JSON.stringify(st)); }, [st, key]);
  const chat = st.chats.find((c) => c.id === st.active) ?? st.chats[0];
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chat.msgs.length, typing]);

  const update = (id: string, fn: (c: Chat) => Chat) => setSt((s) => ({ ...s, chats: s.chats.map((c) => (c.id === id ? fn(c) : c)) }));
  const open = (id: string) => setSt((s) => ({ ...s, active: id }));

  const newChat = (agentId: string, projectId: string | null = null) => {
    const a = agentOf(agentId);
    const c: Chat = { id: uid(), title: `Новый чат · ${a.name}`, agentId, projectId, parentId: null, tasks: [], msgs: [{ id: uid(), from: 'ai', text: `Привет! Я ${a.name}, ${a.role.toLowerCase()}. Чем помочь?` }] };
    setSt((s) => ({ ...s, chats: [c, ...s.chats], active: c.id }));
  };

  const branch = (msgId: string) => {
    const idx = chat.msgs.findIndex((m) => m.id === msgId);
    const c: Chat = { ...chat, id: uid(), title: `Ветка: ${chat.title}`, parentId: chat.id, msgs: chat.msgs.slice(0, idx + 1), tasks: [] };
    setSt((s) => ({ ...s, chats: [c, ...s.chats], active: c.id }));
    toast('Создана ветка от выбранного сообщения');
  };

  const send = () => {
    const text = input.trim();
    if (!text || typing) return;
    const id = chat.id;
    update(id, (c) => ({ ...c, title: c.msgs.length <= 1 && c.title.startsWith('Новый чат') ? text.slice(0, 40) : c.title, msgs: [...c.msgs, { id: uid(), from: 'user', text }] }));
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const r = makeReply(chat.agentId, text);
      update(id, (c) => ({ ...c, msgs: [...c.msgs, { id: uid(), from: 'ai', ...r }] }));
      setTyping(false);
    }, 900);
  };

  const branches = st.chats.filter((c) => c.parentId === chat.id || (chat.parentId && (c.id === chat.parentId || c.parentId === chat.parentId) && c.id !== chat.id));
  const artifacts = chat.msgs.flatMap((m) => (m.artifact ? [m.artifact] : []));
  const general = st.chats.filter((c) => !c.projectId && c.id !== 'master');

  return (
    <div className={'chat' + (showRight ? '' : ' noright')}>
      <aside className="chatside">
        <button className="btn primary" style={{ marginBottom: 10 }} onClick={() => newChat('chief')}>＋ Новый чат</button>
        <button className={'chatitem' + (st.active === 'master' ? ' active' : '')} onClick={() => open('master')}>👑 <span className="t"><b>Мастер-чат с Шефом</b></span></button>

        <div className="navgroup">Агенты</div>
        {AGENTS.filter((a) => a.id !== 'chief').map((a) => (
          <button key={a.id} className="chatitem" onClick={() => {
            const ex = st.chats.find((c) => c.agentId === a.id && !c.projectId && !c.parentId);
            if (ex) open(ex.id); else newChat(a.id);
          }}>{a.emoji} <span className="t">{a.name}</span></button>
        ))}

        <div className="navgroup row" style={{ justifyContent: 'space-between' }}>
          <span>Проекты</span>
          <button className="btn ghost sm" onClick={() => setNewProj(true)}>＋</button>
        </div>
        {st.projects.map((p) => (
          <div key={p.id}>
            <div className="chatitem" style={{ color: 'var(--text)' }}>📁 <span className="t">{p.name}</span>
              <button className="btn ghost sm" style={{ marginLeft: 'auto', padding: '0 6px' }} title="Новый чат в проекте" onClick={() => newChat('chief', p.id)}>＋</button>
            </div>
            {st.chats.filter((c) => c.projectId === p.id).map((c) => (
              <button key={c.id} className={'chatitem' + (c.id === st.active ? ' active' : '')} style={{ paddingLeft: 30 }} onClick={() => open(c.id)}>
                {c.parentId ? '↳' : agentOf(c.agentId).emoji} <span className="t">{c.title}</span>
              </button>
            ))}
          </div>
        ))}

        <div className="navgroup">Недавние чаты</div>
        {general.length === 0 && <div className="faint" style={{ padding: '4px 10px', fontSize: 12.5 }}>Пока нет</div>}
        {general.map((c) => (
          <button key={c.id} className={'chatitem' + (c.id === st.active ? ' active' : '')} onClick={() => open(c.id)}>
            {c.parentId ? '↳' : agentOf(c.agentId).emoji} <span className="t">{c.title}</span>
          </button>
        ))}
        <button className="btn sm ghost faint" style={{ marginTop: 12 }} onClick={() => { store.del(key); setSt(seed(user.name.split(' ')[0])); toast('Чаты сброшены к демо-данным'); }}>Сбросить демо-чаты</button>
      </aside>

      <section className="chatcenter">
        <div className="chathead">
          <span style={{ fontSize: 20 }}>{agentOf(chat.agentId).emoji}</span>
          <div style={{ minWidth: 0 }}>
            <b>{chat.title}</b>
            <div className="faint" style={{ fontSize: 12 }}>
              {agentOf(chat.agentId).name}
              {chat.projectId && ' · ' + st.projects.find((p) => p.id === chat.projectId)?.name}
              {chat.parentId && <> · ветка от <a href="#" onClick={(e) => { e.preventDefault(); open(chat.parentId!); }}>родительского чата</a></>}
            </div>
          </div>
          <div className="row" style={{ marginLeft: 'auto' }}>
            <select className="input" style={{ width: 'auto', padding: '5px 8px' }} value={chat.agentId} onChange={(e) => update(chat.id, (c) => ({ ...c, agentId: e.target.value }))}>
              {AGENTS.map((a) => <option key={a.id} value={a.id}>{a.emoji} {a.name}</option>)}
            </select>
            <button className="btn sm" onClick={() => setShowRight(!showRight)}>{showRight ? 'Скрыть панель' : 'Панель ⟩'}</button>
          </div>
        </div>

        <div className="msgs">
          <div className="msgwrap">
            {chat.msgs.map((m) => (
              <div key={m.id} className={'msg ' + m.from}>
                {m.from === 'ai' && <div className="avatar">{agentOf(chat.agentId).emoji}</div>}
                <div className="bubble">
                  {m.from === 'ai' && <div className="who">{agentOf(chat.agentId).name}</div>}
                  <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
                  {m.artifact && (
                    <button className="artref" onClick={() => setOpenArt(m.artifact!)}>
                      <span style={{ fontSize: 18 }}>📄</span>
                      <span style={{ textAlign: 'left' }}><b>{m.artifact.title}</b><br /><span className="faint" style={{ fontSize: 12 }}>{m.artifact.kind} · открыть</span></span>
                    </button>
                  )}
                  <div className="msgact">
                    <button className="btn ghost sm" onClick={() => branch(m.id)}>⑂ Ветка отсюда</button>
                    <button className="btn ghost sm" onClick={() => { navigator.clipboard?.writeText(m.text); toast('Скопировано'); }}>Копировать</button>
                    <button className="btn ghost sm" onClick={() => { update(chat.id, (c) => ({ ...c, tasks: [...c.tasks, { id: uid(), text: m.text.slice(0, 70), done: false }] })); setTab('Задачи'); toast('Добавлено в задачи чата'); }}>В задачу</button>
                  </div>
                </div>
              </div>
            ))}
            {typing && <div className="msg ai"><div className="avatar">{agentOf(chat.agentId).emoji}</div><div className="typing"><i /><i /><i /></div></div>}
            <div ref={endRef} />
          </div>
        </div>

        <div className="composer">
          <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            <span className="faint" style={{ fontSize: 12 }}>Подсказки:</span>
            {PROMPTS.slice(0, 5).map((p) => <button key={p.title} className="btn ghost sm" title={p.text} onClick={() => setInput(p.text)}>✦ {p.title}</button>)}
          </div>
          <div className="box">
            <textarea placeholder={`Напишите ${agentOf(chat.agentId).name}… (попробуйте: «контент-план», «статья», «кампания», «ролик», «отчёт», «лендинг»)`} value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div className="row">
                <button className="btn ghost sm" onClick={() => toast('Загрузка файлов появится после подключения хранилища')}>📎 Файл</button>
                <button className="btn ghost sm" onClick={() => toast('Голосовой ввод появится в рабочей версии')}>🎙 Голос</button>
              </div>
              <button className="btn primary sm" onClick={send} disabled={!input.trim() || typing}>Отправить ↑</button>
            </div>
          </div>
        </div>
      </section>

      {showRight && (
        <aside className="chatright">
          <div className="tabs" style={{ width: '100%' }}>
            {(['Артефакты', 'Сайты', 'Ветки', 'Задачи'] as RightTab[]).map((t) => (
              <button key={t} className={'tab' + (tab === t ? ' active' : '')} style={{ flex: 1, padding: '6px 4px', fontSize: 12.5 }} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
          {tab === 'Артефакты' && (
            <div className="list">
              {artifacts.length === 0 && <div className="empty">Артефакты появятся, когда агент сделает документ, план, статью или ролик</div>}
              {artifacts.map((a) => (
                <button key={a.id} className="artref" style={{ width: '100%' }} onClick={() => setOpenArt(a)}>
                  <span>📄</span><span style={{ textAlign: 'left' }}><b>{a.title}</b><br /><span className="faint" style={{ fontSize: 12 }}>{a.kind}</span></span>
                </button>
              ))}
            </div>
          )}
          {tab === 'Сайты' && (
            <div className="list">
              {SITES.map((s) => (
                <div key={s.domain} className="li">
                  <span>🌐</span>
                  <div style={{ flex: 1 }}><b>{s.domain}</b><div className="faint" style={{ fontSize: 12 }}>{s.type} · {s.top10} запросов в топ-10</div></div>
                  <button className="btn sm" onClick={() => toast('Предпросмотр сайта откроется после подключения')}>Открыть</button>
                </div>
              ))}
              {artifacts.filter((a) => a.kind === 'Сайт').map((a) => (
                <div key={a.id} className="li"><span>🧩</span><div style={{ flex: 1 }}><b>{a.title}</b><div className="faint" style={{ fontSize: 12 }}>черновик из этого чата</div></div>
                  <button className="btn sm" onClick={() => setOpenArt(a)}>Открыть</button></div>
              ))}
            </div>
          )}
          {tab === 'Ветки' && (
            <div className="list">
              {branches.length === 0 && <div className="empty">Веток пока нет. Наведите на сообщение и нажмите «Ветка отсюда»</div>}
              {branches.map((b) => (
                <button key={b.id} className="chatitem" onClick={() => open(b.id)}>⑂ <span className="t">{b.title}</span><span className="faint" style={{ marginLeft: 'auto', fontSize: 11 }}>{b.msgs.length} сообщ.</span></button>
              ))}
            </div>
          )}
          {tab === 'Задачи' && (
            <div>
              <div className="row" style={{ marginBottom: 10, flexWrap: 'nowrap' }}>
                <input className="input" placeholder="Новая задача чата" value={taskText} onChange={(e) => setTaskText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && taskText.trim()) { update(chat.id, (c) => ({ ...c, tasks: [...c.tasks, { id: uid(), text: taskText.trim(), done: false }] })); setTaskText(''); } }} />
                <button className="btn sm" onClick={() => { if (!taskText.trim()) return; update(chat.id, (c) => ({ ...c, tasks: [...c.tasks, { id: uid(), text: taskText.trim(), done: false }] })); setTaskText(''); }}>＋</button>
              </div>
              {chat.tasks.length === 0 && <div className="empty">Задач нет</div>}
              {chat.tasks.map((t) => (
                <label key={t.id} className="li" style={{ cursor: 'pointer' }}>
                  <input type="checkbox" checked={t.done} onChange={() => update(chat.id, (c) => ({ ...c, tasks: c.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) }))} />
                  <span style={{ textDecoration: t.done ? 'line-through' : 'none', color: t.done ? 'var(--faint)' : undefined }}>{t.text}</span>
                </label>
              ))}
            </div>
          )}
        </aside>
      )}

      {openArt && (
        <Modal title={openArt.title} onClose={() => setOpenArt(null)}>
          <span className="badge gold" style={{ width: 'fit-content' }}>{openArt.kind}</span>
          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0, background: 'var(--surface-2)', padding: 14, borderRadius: 12 }}>{openArt.body}</pre>
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn" onClick={() => { navigator.clipboard?.writeText(openArt.body); toast('Скопировано'); }}>Копировать</button>
            <button className="btn primary" onClick={() => { setOpenArt(null); toast('Отправлено на согласование директору'); }}>На согласование</button>
          </div>
        </Modal>
      )}
      {newProj && (
        <Modal title="Новый проект" onClose={() => setNewProj(false)}>
          <input className="input" autoFocus placeholder="Например: Запуск YouTube-канала" value={projName} onChange={(e) => setProjName(e.target.value)} />
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn primary" disabled={!projName.trim()} onClick={() => {
              const p = { id: uid(), name: projName.trim(), desc: '' };
              setSt((s) => ({ ...s, projects: [...s.projects, p] }));
              setProjName(''); setNewProj(false); newChat('chief', p.id); toast('Проект создан');
            }}>Создать</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

