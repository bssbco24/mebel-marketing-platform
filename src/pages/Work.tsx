import { useState } from 'react';
import { AGENTS, EFIR, NEWS, PERMISSIONS, PROCESSES, ROLE_LABEL, SECTIONS, STACK, TASKS, USERS, type Approval, type Task, LEADS_BY_DAY, DAYS, TRAFFIC_BY_DAY } from '../data';
import { Kpi, LineChart, Modal, PageHead, Tabs, fmt, statusBadge, useApp } from '../ui';

/* ---------- Лента и согласования ---------- */
export function Home({ approvals, setApprovals }: { approvals: Approval[]; setApprovals: (a: Approval[]) => void }) {
  const { user, role, toast, go } = useApp();
  const canApprove = role !== 'marketer';
  const decide = (id: string, status: Approval['status']) => {
    setApprovals(approvals.map((a) => (a.id === id ? { ...a, status } : a)));
    toast(status === 'одобрено' ? 'Одобрено, агент получил решение' : 'Отклонено, агент доработает');
  };
  const pending = approvals.filter((a) => a.status === 'ждёт');
  return (
    <div className="page">
      <PageHead title={`Добрый день, ${user.name.split(' ')[0]}`} sub={`${user.title} · среда, 9 декабря`}>
        <button className="btn" onClick={() => go('chats')}>✦ Написать Шефу</button>
        <button className="btn primary" onClick={() => go('tasks')}>＋ Поставить задачу</button>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Kpi label="Заявки вчера" value="47" delta={12} />
        <Kpi label="Визиты сайта вчера" value={fmt(1840)} delta={9} />
        {role === 'marketer' ? <Kpi label="Публикаций за неделю" value="14" delta={8} /> : <Kpi label="Выручка с маркетинга, декабрь" value="28,5 млн ₽" delta={17} />}
        <Kpi label="Ждут согласования" value={String(pending.length)} hint="материалов и бюджетов" />
      </div>
      <div className="grid g2">
        <div className="card">
          <h2>На согласование <span className="badge wait">{pending.length} ждут</span></h2>
          {!canApprove && <div className="note" style={{ marginBottom: 10 }}>Роль «Маркетолог» отправляет на согласование. Решение принимают директор и собственник.</div>}
          <div className="list">
            {approvals.map((a) => (
              <div key={a.id} className="li">
                <div style={{ flex: 1 }}>
                  <div className="row"><b>{a.title}</b></div>
                  <div className="muted" style={{ fontSize: 13 }}>{a.body}</div>
                  <div className="row" style={{ marginTop: 6 }}>
                    <span className="badge">{a.kind}</span><span className="faint" style={{ fontSize: 12 }}>{a.from} · {a.when}</span>
                  </div>
                </div>
                <div className="row" style={{ flexDirection: 'column', alignItems: 'flex-end' }}>
                  {a.status === 'ждёт' && canApprove ? (
                    <>
                      <button className="btn ok sm" onClick={() => decide(a.id, 'одобрено')}>Одобрить</button>
                      <button className="btn bad sm" onClick={() => decide(a.id, 'отклонено')}>Вернуть</button>
                    </>
                  ) : statusBadge(a.status)}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2>Лента новостей <button className="btn sm" onClick={() => go('efir')}>Эфир агентов →</button></h2>
          <div className="list">
            {NEWS.map((n, i) => (
              <div key={i} className="li"><span className="time">{n.t}</span><div><b>{n.who}</b><div className="muted">{n.text}</div></div></div>
            ))}
          </div>
        </div>
        <div className="card span2">
          <h2>Трафик и заявки, 1–9 декабря <button className="btn sm" onClick={() => go('analytics')}>Вся аналитика →</button></h2>
          <div className="grid g2">
            <LineChart labels={DAYS} series={[{ name: 'Визиты сайта', data: TRAFFIC_BY_DAY, color: 'var(--accent)' }]} />
            <LineChart labels={DAYS} series={[{ name: 'Заявки', data: LEADS_BY_DAY, color: 'var(--chart-2)' }]} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Эфир агентов ---------- */
export function Efir() {
  const { toast } = useApp();
  const [filter, setFilter] = useState('Все');
  const [feed, setFeed] = useState(EFIR);
  const names = ['Все', ...AGENTS.map((a) => a.name)];
  const items = feed.filter((e) => filter === 'Все' || e.agent === filter || e.to === filter);
  const typeCls: Record<string, string> = { 'задача': 'info', 'передача': 'violet', 'результат': 'ok', 'отчёт': 'gold', 'согласование': 'wait', 'вопрос': 'bad', 'план': 'gold' };
  return (
    <div className="page">
      <PageHead title="Эфир агентов" sub="Что агенты делают прямо сейчас: задачи, передачи, результаты и вопросы">
        <button className="btn" onClick={() => {
          setFeed([{ t: 'сейчас', agent: 'Шеф', to: 'все', text: 'Проверка статуса: все агенты на связи, очередь задач 11.', type: 'отчёт' }, ...feed]);
          toast('Шеф опросил агентов');
        }}>⟳ Опросить агентов</button>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        {AGENTS.slice(0, 4).map((a) => (
          <div key={a.id} className="card row" style={{ flexWrap: 'nowrap' }}>
            <span style={{ fontSize: 24 }}>{a.emoji}</span>
            <div style={{ flex: 1 }}><b>{a.name}</b><div className="faint" style={{ fontSize: 12 }}>{a.today} действий сегодня</div></div>
            {statusBadge(a.status)}
          </div>
        ))}
      </div>
      <div className="row" style={{ marginBottom: 12 }}>
        <select className="input" style={{ width: 260 }} value={filter} onChange={(e) => setFilter(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select>
      </div>
      <div className="card">
        <div className="list">
          {items.length === 0 && <div className="empty">Событий нет</div>}
          {items.map((e, i) => (
            <div key={i} className="li">
              <span className="time">{e.t}</span>
              <div style={{ flex: 1 }}>
                <div className="row"><b>{e.agent}</b><span className="faint">→ {e.to}</span><span className={'badge ' + (typeCls[e.type] ?? '')}>{e.type}</span></div>
                <div className="muted">{e.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Задачи ---------- */
const COLS: Task['status'][] = ['Бэклог', 'В работе', 'На проверке', 'Готово'];
export function Tasks() {
  const { toast } = useApp();
  const [tasks, setTasks] = useState(TASKS);
  const [dir, setDir] = useState('Все');
  const [show, setShow] = useState(false);
  const [draft, setDraft] = useState({ title: '', owner: 'SEO-автор', dir: 'SEO', due: '15 дек' });
  const dirs = ['Все', 'SEO', 'SMM', 'Контекст', 'Аналитика', 'Управление'];
  const move = (id: string, d: number) => setTasks(tasks.map((t) => {
    if (t.id !== id) return t;
    const i = Math.min(3, Math.max(0, COLS.indexOf(t.status) + d));
    return { ...t, status: COLS[i] };
  }));
  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <PageHead title="Задачи" sub="Задачи людей и агентов по всем направлениям">
        <button className="btn primary" onClick={() => setShow(true)}>＋ Новая задача</button>
      </PageHead>
      <div className="row" style={{ marginBottom: 12 }}>
        {dirs.map((d) => <button key={d} className={'btn sm' + (dir === d ? ' primary' : '')} onClick={() => setDir(d)}>{d}</button>)}
      </div>
      <div className="kanban">
        {COLS.map((c) => {
          const list = tasks.filter((t) => t.status === c && (dir === 'Все' || t.dir === dir));
          return (
            <div key={c} className="col">
              <h3>{c} <span className="faint">{list.length}</span></h3>
              {list.map((t) => (
                <div key={t.id} className="tcard">
                  <div style={{ fontWeight: 600, marginBottom: 6 }}>{t.title}</div>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <span className="badge">{t.dir}</span><span className="faint" style={{ fontSize: 12 }}>до {t.due}</span>
                  </div>
                  <div className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
                    <span className="muted" style={{ fontSize: 12.5 }}>{t.owner}</span>
                    <span className="row" style={{ gap: 4 }}>
                      <button className="btn sm" disabled={c === 'Бэклог'} onClick={() => move(t.id, -1)}>←</button>
                      <button className="btn sm" disabled={c === 'Готово'} onClick={() => move(t.id, 1)}>→</button>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      {show && (
        <Modal title="Новая задача" onClose={() => setShow(false)}>
          <input className="input" autoFocus placeholder="Что сделать" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <div className="grid g3">
            <select className="input" value={draft.owner} onChange={(e) => setDraft({ ...draft, owner: e.target.value })}>
              {[...AGENTS.map((a) => a.name), ...USERS.map((u) => u.name)].map((n) => <option key={n}>{n}</option>)}
            </select>
            <select className="input" value={draft.dir} onChange={(e) => setDraft({ ...draft, dir: e.target.value })}>
              {dirs.slice(1).map((d) => <option key={d}>{d}</option>)}
            </select>
            <input className="input" value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} />
          </div>
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn primary" disabled={!draft.title.trim()} onClick={() => {
              setTasks([{ id: String(Date.now()), status: 'Бэклог', ...draft }, ...tasks]);
              setShow(false); setDraft({ ...draft, title: '' }); toast('Задача создана');
            }}>Создать</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------- Агенты ---------- */
export function Agents() {
  const { role, toast, go } = useApp();
  const [agents, setAgents] = useState(AGENTS);
  const [sel, setSel] = useState<string | null>(null);
  const a = agents.find((x) => x.id === sel);
  const canEdit = role !== 'marketer';
  return (
    <div className="page">
      <PageHead title="Агенты" sub="23 агента в 5 группах. Агент готовит, Контролёр проверяет, человек решает">
        <button className="btn" disabled={!canEdit} onClick={() => toast('Мастер создания агента откроется в рабочей версии')}>＋ Новый агент</button>
      </PageHead>
      {[...new Set(agents.map((a) => a.group))].map((g) => (
      <div key={g} style={{ marginBottom: 22 }}>
      <div className="navgroup" style={{ padding: '0 0 10px' }}>{g} · {agents.filter((a) => a.group === g).length}</div>
      <div className="grid g3">
        {agents.filter((a) => a.group === g).map((x) => (
          <div key={x.id} className="card">
            <div className="row" style={{ flexWrap: 'nowrap', marginBottom: 8 }}>
              <span style={{ fontSize: 28 }}>{x.emoji}</span>
              <div style={{ flex: 1 }}><h3>{x.name}</h3><div className="faint" style={{ fontSize: 12.5 }}>{x.role}</div></div>
              {statusBadge(x.status)}
            </div>
            <p className="muted" style={{ margin: '0 0 10px', fontSize: 13 }}>{x.desc}</p>
            <div className="row" style={{ marginBottom: 12 }}><span className="badge">{x.model}</span>{x.skills.map((s) => <span key={s} className="badge wait">Без согласования: {s.toLowerCase()}</span>)}</div>
            <div className="row">
              <button className="btn sm primary" onClick={() => go('chats')}>Открыть чат</button>
              <button className="btn sm" onClick={() => setSel(x.id)}>Настройки</button>
              <button className="btn sm" disabled={!canEdit} onClick={() => { setAgents(agents.map((y) => (y.id === x.id ? { ...y, status: y.status === 'пауза' ? 'работает' : 'пауза' } : y))); toast(x.status === 'пауза' ? `${x.name} запущен` : `${x.name} на паузе`); }}>
                {x.status === 'пауза' ? '▶ Запустить' : '⏸ Пауза'}
              </button>
            </div>
          </div>
        ))}
      </div>
      </div>
      ))}
      {a && (
        <Modal title={`${a.emoji} ${a.name}`} onClose={() => setSel(null)}>
          {!canEdit && <div className="note">Маркетолог видит настройки, менять их могут директор и собственник.</div>}
          <label className="muted">Роль</label>
          <input className="input" defaultValue={a.role} disabled={!canEdit} />
          <label className="muted">Модель</label>
          <input className="input" defaultValue={a.model} disabled={!canEdit} />
          <label className="muted">Инструкция</label>
          <textarea className="input" rows={4} defaultValue={a.desc} disabled={!canEdit} />
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn primary" disabled={!canEdit} onClick={() => { setSel(null); toast('Настройки агента сохранены'); }}>Сохранить</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------- Бизнес-процессы ---------- */
export function Processes() {
  const { toast } = useApp();
  return (
    <div className="page">
      <PageHead title="Бизнес-процессы" sub="Как работа проходит через людей и агентов">
        <button className="btn primary" onClick={() => toast('Редактор процессов появится в рабочей версии')}>＋ Новый процесс</button>
      </PageHead>
      <div className="grid">
        {PROCESSES.map((p) => (
          <div key={p.name} className="card">
            <h2>{p.name} <button className="btn sm" onClick={() => toast(`Процесс «${p.name}» запущен в тестовом режиме`)}>▶ Запустить</button></h2>
            <div className="row" style={{ gap: 6 }}>
              {p.steps.map((s, i) => (
                <span key={s} className="row" style={{ gap: 6 }}>
                  <span className={'badge ' + (i === 0 ? 'gold' : '')} style={{ padding: '6px 10px', fontSize: 12.5 }}>{i + 1}. {s}</span>
                  {i < p.steps.length - 1 && <span className="faint">→</span>}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Стек ---------- */
export function Stack() {
  const { toast, role } = useApp();
  return (
    <div className="page">
      <PageHead title="Стек и сервисы" sub="Сервисы, которые подключим к платформе. В демо все в статусе «план»" />
      <div className="grid g2">
        {STACK.map((g) => (
          <div key={g.group} className="card">
            <h2>{g.group}</h2>
            <div className="list">
              {g.items.map(([n, d, s]) => (
                <div key={n} className="li" style={{ alignItems: 'center' }}>
                  <div style={{ flex: 1 }}><b>{n}</b><div className="faint" style={{ fontSize: 12.5 }}>{d}</div></div>
                  {statusBadge(s)}
                  <button className="btn sm" disabled={role === 'marketer'} onClick={() => toast(`Подключение ${n} будет на следующем этапе`)}>Подключить</button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Доступы ---------- */
export function Access() {
  const { toast } = useApp();
  const [t, setT] = useState<'Сотрудники' | 'Права ролей' | 'Видимость разделов'>('Сотрудники');
  return (
    <div className="page">
      <PageHead title="Доступы и роли" sub="Только для собственника">
        <button className="btn primary" onClick={() => toast('Приглашение сотрудника появится в рабочей версии')}>＋ Пригласить</button>
      </PageHead>
      <Tabs tabs={['Сотрудники', 'Права ролей', 'Видимость разделов'] as const} value={t} onChange={setT} />
      <div className="card">
        {t === 'Сотрудники' && (
          <table>
            <thead><tr><th>Сотрудник</th><th>Должность</th><th>Роль</th><th>Логин</th><th /></tr></thead>
            <tbody>{USERS.map((u) => (
              <tr key={u.id}><td><b>{u.name}</b></td><td className="muted">{u.title}</td><td><span className="badge gold">{ROLE_LABEL[u.role]}</span></td><td className="faint">{u.login}</td>
                <td className="n"><button className="btn sm" onClick={() => toast('Изменение роли будет в рабочей версии')}>Изменить</button></td></tr>
            ))}</tbody>
          </table>
        )}
        {t === 'Права ролей' && (
          <table>
            <thead><tr><th>Право</th><th>Собственник</th><th>Директор</th><th>Маркетолог</th></tr></thead>
            <tbody>{PERMISSIONS.map((p) => (
              <tr key={p.label}><td>{p.label}</td>{[p.owner, p.director, p.marketer].map((v, i) => <td key={i}>{v ? <span className="up">✓</span> : <span className="faint">—</span>}</td>)}</tr>
            ))}</tbody>
          </table>
        )}
        {t === 'Видимость разделов' && (
          <table>
            <thead><tr><th>Раздел</th><th>Собственник</th><th>Директор</th><th>Маркетолог</th></tr></thead>
            <tbody>{SECTIONS.map((s) => (
              <tr key={s.id}><td>{s.icon} {s.label}</td>{(['owner', 'director', 'marketer'] as const).map((r) => <td key={r}>{s.roles.includes(r) ? <span className="up">✓</span> : <span className="faint">—</span>}</td>)}</tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
