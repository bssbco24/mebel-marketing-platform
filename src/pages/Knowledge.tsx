import { useState } from 'react';
import { HBars, Kpi, LineChart, Modal, PageHead, Tabs, downloadCsv, useApp } from '../ui';
import { BlockView } from './Company';

// Самообучение, база знаний и архив отчётов. Все данные демо вымышленные.

const W = ['н45', 'н46', 'н47', 'н48', 'н49', 'н50', 'н51', 'н52'];
const DIRS = ['Все', 'SEO', 'Реклама', 'Нейросети', 'SMM', 'Авито', 'Отзывы', 'Франшиза', 'Радар'] as const;

/* ---------- Самообучение ---------- */

type Retro = { dir: string; week: string; did: string; result: string; lesson: string; applied: boolean };
const RETRO: Retro[] = [
  { dir: 'SMM', week: 'н52', did: '12 Reels «до/после» и 4 ролика из цеха', result: 'Ролики из цеха дали в 2,3 раза больше сохранений', lesson: 'Доля роликов из цеха поднимается с 20% до 30%', applied: true },
  { dir: 'SEO', week: 'н52', did: '6 статей на Дзен, vc.ru и в блог', result: 'Статьи со сравнительными таблицами вошли в топ-10 за 9 дней', lesson: 'В каждой статье-сравнении есть таблица в первом экране', applied: true },
  { dir: 'Реклама', week: 'н52', did: 'Тест 3 объявлений «Кухни на заказ»', result: 'Заголовок со сроком «14 дней» дал CTR 7,1% против 4,8%', lesson: 'Срок изготовления ставится в первый заголовок', applied: true },
  { dir: 'Авито', week: 'н51', did: 'Ответы в чате за 5 минут против 40', result: 'Замеров из чата стало на 38% больше', lesson: 'Агент готовит черновик ответа сразу, менеджер отвечает до 10 минут', applied: true },
  { dir: 'Отзывы', week: 'н51', did: 'Просьба об отзыве через 3 дня после сборки', result: 'Отзывов стало в 2 раза больше, чем при просьбе в день сборки', lesson: 'Просьба уходит на 3-й день', applied: false },
  { dir: 'Нейросети', week: 'н50', did: 'Страница-ответ «МДФ или ЛДСП»', result: 'Алиса начала называть Вардек по этому вопросу через 12 дней', lesson: 'Страницы-ответы делаются под каждый из 30 вопросов', applied: true },
];

type Mistake = { id: number; dir: string; what: string; why: string; rule: string; count: number; last: string };
const MISTAKES: Mistake[] = [
  { id: 1, dir: 'SMM', what: 'Цена в посте Instagram', why: 'В Instagram только публикации, без цен и акций', rule: 'Проверка текста перед публикацией: цены и акции в Instagram блокируются', count: 2, last: '14 дек' },
  { id: 2, dir: 'Реклама', what: 'Минус-слово «массив» отрезало целевые запросы', why: 'Слово было в защищённом списке, агент его не сверил', rule: 'Минус-слова сверяются с защищённым списком', count: 1, last: '9 дек' },
  { id: 3, dir: 'SEO', what: 'Две статьи под один запрос', why: 'Статьи конкурировали друг с другом', rule: 'Перед заданием на статью агент ищет страницы с тем же запросом', count: 3, last: '2 дек' },
  { id: 4, dir: 'SMM', what: 'Не тот логотип на обложке', why: 'Старый файл из папки «Архив»', rule: 'Логотип берётся только из брендбука в базе знаний', count: 1, last: '28 ноя' },
  { id: 5, dir: 'Отзывы', what: 'Ответ на негатив без извинения', why: 'Шаблон был для позитивных отзывов', rule: 'Негативные отзывы: извинение, факт, решение, контакт. Ответ согласует человек', count: 2, last: '21 ноя' },
  { id: 6, dir: 'Авито', what: 'Объявление со сроком 10 дней', why: 'Срок не совпадает с сайтом', rule: 'Сроки и цены сверяются с базой знаний «О компании»', count: 1, last: '15 ноя' },
];

const COMP_LESSONS = [
  { k: 'Конкурент 1 · SMM: серия «Кухня за 30 секунд» набрала 1,2 млн просмотров', v: 'взято в план', tone: 'ok' as const },
  { k: 'Конкурент 2 · SEO: страницы «кухни по районам Москвы» в топ-5 по 40 запросам', v: 'задание на сайт', tone: 'wait' as const },
  { k: 'Конкурент 3 · SMM: прямые эфиры из шоурума по пятницам, вовлечённость 9%', v: 'на согласовании', tone: 'wait' as const },
  { k: 'Конкурент 4 · SEO: статьи с калькулятором стоимости на Дзен', v: 'проверяем', tone: 'wait' as const },
  { k: 'Конкурент 1 · SEO: потерял позиции после массовых статей без фото', v: 'учтено как ошибка', tone: 'bad' as const },
];

export function Learning() {
  const { toast } = useApp();
  const [tab, setTab] = useState<'Ретроспектива' | 'База ошибок' | 'Учимся у конкурентов' | 'Как это работает'>('Ретроспектива');
  const [dir, setDir] = useState<(typeof DIRS)[number]>('Все');
  const [retro, setRetro] = useState(RETRO);
  const [mistakes, setMistakes] = useState(MISTAKES);
  const [add, setAdd] = useState(false);
  const [draft, setDraft] = useState({ dir: 'SMM', what: '', rule: '' });
  const f = <T extends { dir: string }>(xs: T[]) => (dir === 'Все' ? xs : xs.filter((x) => x.dir === dir));
  return (
    <div className="page">
      <PageHead title="Самообучение" sub="Ретроспектива работы, база ошибок и уроки с продвижения конкурентов. Агенты учитывают их в каждой следующей задаче">
        <button className="btn" onClick={() => setAdd(true)}>＋ Ошибка</button>
        <button className="btn primary" onClick={() => toast('Шеф собрал ретроспективу недели: 6 выводов, 2 новых правила')}>⟳ Собрать ретро недели</button>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Kpi label="Выводов из ретро" value="48" hint="за 8 недель" />
        <Kpi label="Правил в работе агентов" value="31" delta={12} />
        <Kpi label="Ошибок в базе" value={String(mistakes.length + 21)} hint="повторы падают" />
        <Kpi label="Повторных ошибок" value="3" hint="▼ было 11 в октябре" />
      </div>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap' }}>
        <Tabs tabs={['Ретроспектива', 'База ошибок', 'Учимся у конкурентов', 'Как это работает'] as const} value={tab} onChange={setTab} />
        {(tab === 'Ретроспектива' || tab === 'База ошибок') && (
          <select className="input" style={{ width: 180 }} value={dir} onChange={(e) => setDir(e.target.value as typeof dir)}>{DIRS.map((d) => <option key={d}>{d}</option>)}</select>
        )}
      </div>
      {tab === 'Ретроспектива' && (
        <div className="card">
          <h2>Что сделали, что получилось, что меняем</h2>
          <table><thead><tr><th>Нед.</th><th>Направление</th><th>Что сделали</th><th>Результат</th><th>Вывод для следующей работы</th><th /></tr></thead>
            <tbody>{f(retro).map((r) => (
              <tr key={r.did}><td className="muted">{r.week}</td><td><span className="badge">{r.dir}</span></td><td>{r.did}</td><td>{r.result}</td><td><b>{r.lesson}</b></td>
                <td className="n">{r.applied ? <span className="badge ok">применено</span> : <button className="btn sm primary" onClick={() => { setRetro(retro.map((x) => (x === r ? { ...x, applied: true } : x))); toast('Вывод добавлен в правила агентов'); }}>Применить</button>}</td></tr>
            ))}</tbody></table>
        </div>
      )}
      {tab === 'База ошибок' && (
        <div className="card">
          <h2>Ошибки и правила, которые их закрывают</h2>
          <table><thead><tr><th>Направление</th><th>Ошибка</th><th>Причина</th><th>Правило для агентов</th><th className="n">Раз</th><th>Последняя</th></tr></thead>
            <tbody>{f(mistakes).map((m) => (
              <tr key={m.id}><td><span className="badge">{m.dir}</span></td><td><b>{m.what}</b></td><td className="muted">{m.why}</td><td>{m.rule}</td><td className="n">{m.count}</td><td className="muted">{m.last}</td></tr>
            ))}</tbody></table>
          <div className="note" style={{ marginTop: 10 }}>Перед каждой задачей агент читает правила своего направления. Если ошибка повторяется, Шеф поднимает её в ретро недели.</div>
        </div>
      )}
      {tab === 'Учимся у конкурентов' && (
        <div className="grid g2">
          <BlockView b={{ t: 'list', title: 'Что сработало и не сработало у конкурентов (SEO и SMM)', rows: COMP_LESSONS }} />
          <div className="card"><h2>Уроки, взятые в работу, по неделям</h2>
            <LineChart labels={W} series={[{ name: 'SEO', data: [1, 1, 2, 2, 3, 4, 4, 5], color: 'var(--accent)' }, { name: 'SMM', data: [0, 1, 1, 2, 2, 3, 4, 4], color: 'var(--chart-2)' }]} />
          </div>
        </div>
      )}
      {tab === 'Как это работает' && (
        <div className="grid g4">
          {[['1. Работа', 'Агенты выполняют задачи по 8 направлениям и записывают, что сделали'], ['2. Результат', 'Через 7–14 дней платформа сверяет цифры: позиции, заявки, охваты'], ['3. Ретро', 'Шеф раз в неделю собирает выводы, ошибки и уроки конкурентов'], ['4. Правила', 'Утверждённые выводы становятся правилами, агенты читают их перед каждой задачей']].map(([h, t]) => (
            <div key={h} className="card"><h2>{h}</h2><p className="muted" style={{ margin: 0 }}>{t}</p></div>
          ))}
        </div>
      )}
      {add && (
        <Modal title="Новая ошибка в базу" onClose={() => setAdd(false)}>
          <select className="input" value={draft.dir} onChange={(e) => setDraft({ ...draft, dir: e.target.value })}>{DIRS.slice(1).map((d) => <option key={d}>{d}</option>)}</select>
          <input className="input" autoFocus placeholder="Что пошло не так" value={draft.what} onChange={(e) => setDraft({ ...draft, what: e.target.value })} />
          <input className="input" placeholder="Правило, чтобы не повторилось" value={draft.rule} onChange={(e) => setDraft({ ...draft, rule: e.target.value })} />
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn primary" disabled={!draft.what.trim()} onClick={() => { setMistakes([{ id: Date.now(), dir: draft.dir, what: draft.what, why: 'добавлено вручную', rule: draft.rule || 'правило предложит Шеф', count: 1, last: 'сегодня' }, ...mistakes]); setAdd(false); setDraft({ ...draft, what: '', rule: '' }); toast('Ошибка добавлена, агенты учтут её в следующих задачах'); }}>Добавить</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------- База знаний ---------- */

const BRAND = [
  ['Миссия', 'Кухни и мебель на заказ от собственной фабрики: быстро, точно по размерам, с гарантией'],
  ['Тон', 'Спокойный и экспертный. На «вы». Без восклицательных знаков и обещаний «лучше всех»'],
  ['Цвета', 'Красный #E5233B, графит #1C1F26, белый. Красный только для акцента'],
  ['Шрифты', 'Заголовки Manrope, цифры Space Grotesk'],
  ['Логотип', 'Знак «В» и надпись «Вардек». Отступ вокруг знака не меньше его высоты'],
  ['Фото', 'Реальные кухни клиентов и цех. Без стоков с чужими интерьерами'],
  ['Нельзя', 'Цены и акции в Instagram, сравнение с конкурентами по названию, обещание сроков меньше 14 дней'],
];

const CONTENT = [
  ['Статья', 'Кухня за 14 дней: как это возможно', 'SEO', 'Дзен, блог, VK', '12 400'],
  ['Статья', 'МДФ или ЛДСП: что выбрать', 'SEO', 'блог, vc.ru', '8 900'],
  ['Пост', '5 угловых кухонь для маленькой квартиры', 'SMM', 'VK, Telegram', '6 100'],
  ['Reels', 'Сборка кухни за 60 секунд', 'SMM', 'Instagram, Ритм', '41 000'],
  ['Сценарий', 'Экскурсия по цеху', 'SMM', 'YouTube, Rutube', '—'],
  ['Ответ', 'Шаблон ответа на негативный отзыв', 'Отзывы', 'Карты, 2ГИС', '—'],
  ['Объявление', 'Кухня на заказ от фабрики', 'Авито', 'Авито', '4 210'],
];

const GUIDES = [
  ['Как согласовать контент-план недели', 'SMM', '3 мин'],
  ['Как внести задание агента на сайт', 'SEO', '4 мин'],
  ['Как остановить рекламную кампанию', 'Реклама', '2 мин'],
  ['Как ответить на обращение с Авито', 'Авито', '3 мин'],
  ['Как опубликовать пост вручную', 'SMM', '2 мин'],
  ['Как скачать отчёт за период', 'Все', '1 мин'],
];

export const PROMPTS: { dir: string; title: string; text: string }[] = [
  { dir: 'SMM', title: 'Контент-план на неделю', text: 'Составь контент-план на неделю для VK, Telegram и Instagram по рубрикам из брендбука. В Instagram без цен и акций.' },
  { dir: 'SMM', title: 'Сценарий Reels', text: 'Напиши сценарий Reels на 30 секунд «до и после» для угловой кухни. Хук в первые 3 секунды.' },
  { dir: 'SEO', title: 'Статья под запрос', text: 'Подготовь статью под запрос «кухня на заказ за 14 дней»: структура, таблица в первом экране, 3 вопроса для блока FAQ.' },
  { dir: 'SEO', title: 'Задание на сайт', text: 'Составь задание сотруднику: что изменить на странице /kuhni, чтобы поднять её в топ-10.' },
  { dir: 'Реклама', title: 'Объявления Директа', text: 'Предложи 5 заголовков для кампании «Шкафы-купе» с учётом выводов ретро.' },
  { dir: 'Отзывы', title: 'Ответ на отзыв', text: 'Подготовь ответ на негативный отзыв по шаблону: извинение, факт, решение, контакт.' },
  { dir: 'Все', title: 'Отчёт за период', text: 'Собери отчёт по всем направлениям за прошлую неделю: цифры, что сработало, что меняем.' },
];

export function Knowledge() {
  const { toast, go } = useApp();
  const [tab, setTab] = useState<'Брендбук Вардек' | 'Контент' | 'Инструкции' | 'Стартовые промпты'>('Брендбук Вардек');
  const [q, setQ] = useState('');
  const m = (s: string) => s.toLowerCase().includes(q.toLowerCase());
  return (
    <div className="page">
      <PageHead title="База знаний" sub="Брендбук, готовый контент, инструкции и стартовые промпты. Агенты сверяются с брендбуком при каждой задаче">
        <button className="btn" onClick={() => toast('Файл загружен в базу знаний (демо)')}>⇧ Загрузить файл</button>
        <button className="btn primary" onClick={() => toast('Материал добавлен, агенты учтут его в работе')}>＋ Материал</button>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Kpi label="Материалов" value="1 284" hint="статьи, посты, сценарии, ответы" />
        <Kpi label="Разделов брендбука" value="7" hint="обновлён 12 декабря" />
        <Kpi label="Инструкций" value="24" />
        <Kpi label="Стартовых промптов" value={String(PROMPTS.length + 31)} hint="показываются как подсказки в чатах" />
      </div>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap' }}>
        <Tabs tabs={['Брендбук Вардек', 'Контент', 'Инструкции', 'Стартовые промпты'] as const} value={tab} onChange={setTab} />
        <input className="input" style={{ width: 220 }} placeholder="Поиск по базе" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {tab === 'Брендбук Вардек' && (
        <div className="card">
          <h2>Брендбук Вардек</h2>
          <table><tbody>{BRAND.filter((r) => m(r.join(' '))).map(([k, v]) => <tr key={k}><td style={{ width: 160 }}><b>{k}</b></td><td>{v}</td></tr>)}</tbody></table>
          <div className="note" style={{ marginTop: 10 }}>Любой текст, картинка и видео проходят проверку по брендбуку до согласования.</div>
        </div>
      )}
      {tab === 'Контент' && (
        <div className="card">
          <h2>Готовые материалы</h2>
          <table><thead><tr><th>Тип</th><th>Название</th><th>Направление</th><th>Где вышло</th><th className="n">Просмотры</th><th /></tr></thead>
            <tbody>{CONTENT.filter((r) => m(r.join(' '))).map((r) => (
              <tr key={r[1]}><td><span className="badge">{r[0]}</span></td><td><b>{r[1]}</b></td><td>{r[2]}</td><td className="muted">{r[3]}</td><td className="n">{r[4]}</td>
                <td className="n"><button className="btn sm" onClick={() => toast('Агент взял материал за образец')}>Как образец</button></td></tr>
            ))}</tbody></table>
        </div>
      )}
      {tab === 'Инструкции' && (
        <div className="grid g3">
          {GUIDES.filter((r) => m(r.join(' '))).map(([t, d, time]) => (
            <button key={t} className="card" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => toast(`Открыта инструкция «${t}»`)}>
              <div className="row" style={{ justifyContent: 'space-between' }}><span className="badge">{d}</span><span className="faint" style={{ fontSize: 12 }}>{time}</span></div>
              <b style={{ display: 'block', marginTop: 8 }}>{t}</b>
            </button>
          ))}
        </div>
      )}
      {tab === 'Стартовые промпты' && (
        <div className="card">
          <h2>Стартовые промпты для сотрудников</h2>
          <table><tbody>{PROMPTS.filter((p) => m(p.title + p.text)).map((p) => (
            <tr key={p.title}><td style={{ width: 90 }}><span className="badge">{p.dir}</span></td><td><b>{p.title}</b><div className="muted" style={{ fontSize: 13 }}>{p.text}</div></td>
              <td className="n"><button className="btn sm primary" onClick={() => go('chats')}>В чат</button></td></tr>
          ))}</tbody></table>
          <div className="note" style={{ marginTop: 10 }}>Эти промпты показываются подсказками над полем ввода в чатах с агентами.</div>
        </div>
      )}
    </div>
  );
}

/* ---------- Архив отчётов ---------- */

const REPORTS = [
  { date: '22 дек', name: 'Еженедельный отчёт по всем направлениям', dir: 'Все', period: 'н51' },
  { date: '22 дек', name: 'SMM: охваты и подписчики по 9 площадкам', dir: 'SMM', period: 'н51' },
  { date: '22 дек', name: 'Реклама Яндекс и VK: расход и заявки', dir: 'Реклама', period: 'н51' },
  { date: '21 дек', name: 'SEO: позиции и статьи', dir: 'SEO', period: 'н51' },
  { date: '20 дек', name: 'Ответы нейросетей: 30 вопросов', dir: 'Нейросети', period: 'н51' },
  { date: '15 дек', name: 'Еженедельный отчёт по всем направлениям', dir: 'Все', period: 'н50' },
  { date: '15 дек', name: 'Авито: объявления и обращения', dir: 'Авито', period: 'н50' },
  { date: '15 дек', name: 'Отзывы: новые, ответы, рейтинг', dir: 'Отзывы', period: 'н50' },
  { date: '1 дек', name: 'Ноябрь: итоги месяца', dir: 'Все', period: 'ноябрь' },
  { date: '1 дек', name: 'Франшиза: заявки партнёров за ноябрь', dir: 'Франшиза', period: 'ноябрь' },
  { date: '1 дек', name: 'Радар конкурентов: ноябрь', dir: 'Радар', period: 'ноябрь' },
];

export function Reports() {
  const { toast } = useApp();
  const [dir, setDir] = useState<(typeof DIRS)[number]>('Все');
  const list = dir === 'Все' ? REPORTS : REPORTS.filter((r) => r.dir === dir);
  return (
    <div className="page">
      <PageHead title="Архив отчётов" sub="Все отчёты по направлениям: еженедельные, месячные и по запросу">
        <button className="btn primary" onClick={() => toast('Шеф собирает отчёт, он появится в архиве через минуту (демо)')}>＋ Отчёт по запросу</button>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Kpi label="Отчётов в архиве" value="214" />
        <Kpi label="За декабрь" value="31" />
        <Kpi label="Еженедельный" value="пн, 9:00" hint="приходит на почту" />
        <Kpi label="Месячный" value="1-го числа" />
      </div>
      <div className="grid g2">
        <div className="card span2">
          <h2>Отчёты <select className="input" style={{ width: 180 }} value={dir} onChange={(e) => setDir(e.target.value as typeof dir)}>{DIRS.map((d) => <option key={d}>{d}</option>)}</select></h2>
          <table><thead><tr><th>Дата</th><th>Отчёт</th><th>Направление</th><th>Период</th><th /></tr></thead>
            <tbody>{list.map((r) => (
              <tr key={r.date + r.name}><td className="muted">{r.date}</td><td><b>{r.name}</b></td><td><span className="badge">{r.dir}</span></td><td className="muted">{r.period}</td>
                <td className="n"><button className="btn sm" onClick={() => downloadCsv(`vardek-${r.dir}-${r.period}.csv`, [['Отчёт', r.name], ['Период', r.period], ['Показатель', 'Значение'], ['Заявки', 143], ['Цена заявки, ₽', 1208], ['Охват', 182000], ['Данные', 'демо, вымышленные']])}>⇩ Скачать</button></td></tr>
            ))}</tbody></table>
        </div>
        <div className="card"><h2>Отчёты по направлениям, декабрь</h2>
          <HBars rows={[{ label: 'SMM', value: 8 }, { label: 'Реклама', value: 6 }, { label: 'SEO', value: 5 }, { label: 'Все', value: 4 }, { label: 'Авито', value: 3 }, { label: 'Отзывы', value: 3 }, { label: 'Радар', value: 2 }]} />
        </div>
      </div>
    </div>
  );
}
