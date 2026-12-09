import { createContext, useContext, type ReactNode } from 'react';
import type { Role, User } from './data';

export type Ctx = {
  user: User;
  role: Role;
  toast: (t: string) => void;
  go: (id: string) => void;
};
export const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

export const fmt = (n: number) => n.toLocaleString('ru-RU');
export const rub = (n: number) => n.toLocaleString('ru-RU') + ' ₽';

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="pagehead">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="row">{children}</div>
    </div>
  );
}

export function Kpi({ label, value, delta, hint }: { label: string; value: string; delta?: number; hint?: string }) {
  return (
    <div className="card kpi">
      <div className="l">{label}</div>
      <div className="v">{value}</div>
      {delta !== undefined && (
        <div className={'d ' + (delta >= 0 ? 'up' : 'down')}>
          {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}% {hint ?? 'к прошлому периоду'}
        </div>
      )}
      {delta === undefined && hint && <div className="d faint">{hint}</div>}
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: readonly T[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="tabs">
      {tabs.map((t) => (
        <button key={t} className={'tab' + (t === value ? ' active' : '')} onClick={() => onChange(t)}>
          {t}
        </button>
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2>{title}</h2>
          <button className="btn ghost sm" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Линейный график на SVG, без библиотек. */
export function LineChart({ series, labels, height = 180 }: { series: { name: string; data: number[]; color: string }[]; labels: string[]; height?: number }) {
  const w = 600, h = height, pad = 28;
  const max = Math.max(...series.flatMap((s) => s.data)) * 1.1;
  const x = (i: number) => pad + (i * (w - pad * 2)) / (labels.length - 1);
  const y = (v: number) => h - pad - (v / max) * (h - pad * 2);
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block' }}>
        {[0, 0.5, 1].map((f) => (
          <line key={f} x1={pad} x2={w - pad} y1={y(max * f / 1.1)} y2={y(max * f / 1.1)} stroke="rgb(255 255 255 / 7%)" />
        ))}
        {series.map((s) => (
          <g key={s.name}>
            <polyline fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" points={s.data.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
            {s.data.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={s.color}><title>{`${s.name}: ${fmt(v)}`}</title></circle>
            ))}
          </g>
        ))}
        {labels.map((l, i) => (
          <text key={i} x={x(i)} y={h - 6} fontSize="11" fill="#8d8a84" textAnchor="middle">{l}</text>
        ))}
      </svg>
      <div className="row" style={{ gap: 16, fontSize: 12 }}>
        {series.map((s) => (
          <span key={s.name} className="muted"><i style={{ display: 'inline-block', width: 10, height: 3, background: s.color, marginRight: 6, verticalAlign: 'middle' }} />{s.name}</span>
        ))}
      </div>
    </div>
  );
}

export function HBars({ rows, unit = '' }: { rows: { label: string; value: number }[]; unit?: string }) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <div className="list" style={{ gap: 10 }}>
      {rows.map((r) => (
        <div key={r.label}>
          <div className="row" style={{ justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
            <span>{r.label}</span>
            <b>{fmt(r.value)}{unit}</b>
          </div>
          <div className="bar"><i style={{ width: `${(r.value / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

export const statusBadge = (s: string) => {
  const map: Record<string, string> = {
    'работает': 'ok', 'ждёт': 'wait', 'пауза': '', 'одобрено': 'ok', 'отклонено': 'bad',
    'опубликовано': 'ok', 'на согласовании': 'wait', 'в работе': 'info', 'идея': '', 'Идёт': 'ok', 'Пауза': '',
    'подключено': 'ok', 'план': 'gold',
  };
  return <span className={'badge ' + (map[s] ?? '')}>{s}</span>;
};

/** localStorage может быть недоступен (встроенные окна), поэтому все вызовы в try. */
export const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* нет хранилища */ } },
  del(k: string) { try { localStorage.removeItem(k); } catch { /* нет хранилища */ } },
};
