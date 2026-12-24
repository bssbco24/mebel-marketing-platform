import { useEffect, useState } from 'react';
import { ADMIN, APPROVALS, ROLE_LABEL, SECTIONS, type SectionId, type User } from './data';
import { AppCtx, Logo, store } from './ui';
import Chats from './pages/Chats';
import { CompanyPage } from './pages/Company';
import { Knowledge, Learning, Reports } from './pages/Knowledge';
import { DirectionPage } from './pages/Directions';
import { Access, Agents, Efir, Home, Processes, Stack, Tasks } from './pages/Work';
import { Analytics, Editor, Ppc, Seo, Smm } from './pages/Marketing';

type Theme = 'light' | 'dark';
function ThemeToggle({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  return (
    <div className="themetoggle" role="group" aria-label="Тема">
      <button className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}>☀ День</button>
      <button className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}>☾ Ночь</button>
    </div>
  );
}

const readHash = () => (location.hash.replace(/^#\/?/, '') || 'home') as SectionId;

function Login({ onLogin, theme, setTheme }: { onLogin: (u: User) => void; theme: Theme; setTheme: (t: Theme) => void }) {
  const [login, setLogin] = useState('Админ');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState(false);
  return (
    <div className="login">
      <div style={{ position: 'fixed', top: 14, right: 18, width: 190 }}><ThemeToggle theme={theme} setTheme={setTheme} /></div>
      <div className="loginbox">
        <div className="card loginhero">
          <Logo size={52} />
          <h1>Вардек · платформа <span className="gold">цифрового маркетинга</span></h1>
          <p className="muted">8 направлений маркетинга, 23 ИИ-агента, самообучение, база знаний и отчёты в одном кабинете.</p>
          <div className="note" style={{ marginTop: 18 }}>Демо-версия: данные вымышленные, внешние сервисы не подключены. Вход для показа: <b>Админ</b>, пароль <b>12345678</b></div>
        </div>
        <form className="card" style={{ padding: 24 }} onSubmit={(e) => { e.preventDefault(); const ok = pass.replace(/\s/g, '') === '12345678'; setErr(!ok); if (ok) onLogin(ADMIN); }}>
          <h2 style={{ marginBottom: 14 }}>Вход в личный кабинет</h2>
          <label className="muted" style={{ display: 'block', margin: '0 0 6px' }}>Логин</label>
          <input className="input" autoCapitalize="none" autoCorrect="off" autoComplete="username" value={login} onChange={(e) => setLogin(e.target.value)} />
          <label className="muted" style={{ display: 'block', margin: '12px 0 6px' }}>Пароль</label>
          <input className="input" type="password" inputMode="numeric" autoComplete="current-password" autoFocus value={pass} onChange={(e) => setPass(e.target.value)} />
          {err && <div className="down" style={{ fontSize: 12.5, marginTop: 6 }}>Неверный пароль. В демо пароль: 12345678</div>}
          <button className="btn primary" style={{ width: '100%', marginTop: 14, padding: 12 }} type="submit">Войти</button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const id = store.get('mebel-user');
    return id === ADMIN.id ? ADMIN : null;
  });
  const [section, setSection] = useState<SectionId>(readHash);
  const [toastText, setToastText] = useState<string | null>(null);
  const [approvals, setApprovals] = useState(APPROVALS);
  const [menu, setMenu] = useState(false);
  const [theme, setThemeState] = useState<Theme>(() => {
    const t = store.get('mebel-theme');
    if (t === 'light' || t === 'dark') return t;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const setTheme = (t: Theme) => { setThemeState(t); store.set('mebel-theme', t); };
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  useEffect(() => {
    const f = () => setSection(readHash());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  useEffect(() => {
    if (!toastText) return;
    const t = setTimeout(() => setToastText(null), 2600);
    return () => clearTimeout(t);
  }, [toastText]);

  if (!user) return <Login theme={theme} setTheme={setTheme} onLogin={(u) => { store.set('mebel-user', u.id); setUser(u); location.hash = 'home'; }} />;

  const visible = SECTIONS.filter((s) => s.roles.includes(user.role));
  const current = visible.find((s) => s.id === section) ? section : 'home';
  const go = (id: string) => { location.hash = id; setMenu(false); };
  const groups = [...new Set(visible.map((s) => s.group))];
  const pending = approvals.filter((a) => a.status === 'ждёт').length;

  const page = {
    home: <Home approvals={approvals} setApprovals={setApprovals} />,
    chats: <Chats key={user.id} />,
    efir: <Efir />, tasks: <Tasks />, agents: <Agents />, seo: <Seo />, smm: <Smm />, editor: <Editor />,
    ppc: <Ppc />, analytics: <Analytics />, processes: <Processes />, stack: <Stack />, access: <Access />,
    llm: <DirectionPage key="llm" id="llm" />, avito: <DirectionPage key="avito" id="avito" />, reviews: <DirectionPage key="reviews" id="reviews" />,
    franchise: <DirectionPage key="franchise" id="franchise" />, radar: <DirectionPage key="radar" id="radar" />,
    learning: <Learning />, knowledge: <Knowledge />, reports: <Reports />,
    overview: <CompanyPage key="overview" id="overview" />, sales: <CompanyPage key="sales" id="sales" />,
    production: <CompanyPage key="production" id="production" />, logistics: <CompanyPage key="logistics" id="logistics" />,
    finance: <CompanyPage key="finance" id="finance" />, supply: <CompanyPage key="supply" id="supply" />,
    hr: <CompanyPage key="hr" id="hr" />, service: <CompanyPage key="service" id="service" />,
  }[current];

  return (
    <AppCtx.Provider value={{ user, role: user.role, toast: setToastText, go }}>
      <div className="app">
        <nav className={'side' + (menu ? ' open' : '')}>
          <div className="brand">
            <Logo />
            <div><b>Вардек · Платформа</b><small>демо платформы</small></div>
            <button className="btn ghost sm mobilemenu" style={{ marginLeft: 'auto' }} onClick={() => setMenu(false)}>✕</button>
          </div>
          <div className="status-strip"><i /> Онлайн · 23 агента</div>
          {groups.map((g) => (
            <div key={g}>
              <div className="navgroup">{g}</div>
              {visible.filter((s) => s.group === g).map((s) => (
                <button key={s.id} className={'navbtn' + (s.id === current ? ' active' : '')} onClick={() => go(s.id)}>
                  <span className="ic">{s.icon}</span>{s.label}
                  {s.id === 'home' && pending > 0 && <span className="cnt">{pending}</span>}
                </button>
              ))}
            </div>
          ))}
          <ThemeToggle theme={theme} setTheme={setTheme} />
          <div className="me">
            <div className="avatar">{user.initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 13 }}>{user.name}</b><div className="faint" style={{ fontSize: 11.5 }}>{ROLE_LABEL[user.role]}</div></div>
            <button className="btn sm" title="Выйти" onClick={() => { store.del('mebel-user'); setUser(null); }}>Выйти</button>
          </div>
        </nav>
        <main className="main">
          <div className="mobilemenu" style={{ padding: '10px 16px 0' }}><button className="btn sm" onClick={() => setMenu(true)}>☰ Меню</button></div>
          {page}
        </main>
      </div>
      {toastText && <div className="toast">{toastText}</div>}
    </AppCtx.Provider>
  );
}
