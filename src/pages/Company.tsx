import { useState } from 'react';
import { HBars, Kpi, LineChart, PageHead, Tabs, fmt, useApp } from '../ui';

// Разделы компании для собственника и директора. Все цифры вымышленные.

export type Block =
  | { t: 'table'; title: string; head: string[]; rows: (string | number)[][]; span?: boolean }
  | { t: 'bars'; title: string; rows: { label: string; value: number }[]; unit?: string }
  | { t: 'line'; title: string; labels: string[]; series: { name: string; data: number[]; color: string }[]; span?: boolean }
  | { t: 'progress'; title: string; rows: { label: string; value: number; plan: number; unit?: string }[] }
  | { t: 'list'; title: string; rows: { k: string; v: string; tone?: 'ok' | 'bad' | 'wait' }[] };

export type Section = { title: string; sub: string; kpis: { label: string; value: string; delta?: number; hint?: string }[]; tabs: Record<string, Block[]> };

const M = ['июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const A = 'var(--accent)', B = 'var(--chart-2)';

export const COMPANY: Record<string, Section> = {
  overview: {
    title: 'Сводка компании', sub: 'Главные цифры всех направлений на 9 декабря',
    kpis: [
      { label: 'Выручка, декабрь', value: '28,5 млн ₽', delta: 17 },
      { label: 'Чистая прибыль, декабрь', value: '4,1 млн ₽', delta: 9 },
      { label: 'Заказов в производстве', value: '186', delta: 6 },
      { label: 'Вовремя отгружено', value: '94%', delta: 3 },
    ],
    tabs: {
      'Направления': [
        { t: 'list', title: 'Светофор направлений', rows: [
          { k: 'Маркетинг: 552 заявки, цена заявки 1 090 ₽', v: 'в плане', tone: 'ok' },
          { k: 'Продажи: конверсия замер → договор 53%', v: 'в плане', tone: 'ok' },
          { k: 'Производство: загрузка цеха 87%, 3 заказа с риском срока', v: 'внимание', tone: 'wait' },
          { k: 'Логистика: 41 доставка на неделе, 2 переноса', v: 'в плане', tone: 'ok' },
          { k: 'Финансы: дебиторка 3,2 млн ₽, просрочка 640 тыс. ₽', v: 'риск', tone: 'bad' },
          { k: 'Закупки: ЛДСП Egger 16 мм — запас на 6 дней', v: 'внимание', tone: 'wait' },
        ] },
        { t: 'line', title: 'Выручка и прибыль по месяцам, млн ₽', labels: M, series: [
          { name: 'Выручка', data: [19.4, 21.0, 23.8, 25.1, 26.3, 28.5], color: A },
          { name: 'Прибыль', data: [2.6, 2.9, 3.3, 3.6, 3.8, 4.1], color: B },
        ] },
      ],
      'План/факт месяца': [
        { t: 'progress', title: 'Выполнение плана декабря', rows: [
          { label: 'Выручка', value: 28.5, plan: 42, unit: ' млн ₽' },
          { label: 'Договоры', value: 131, plan: 190 },
          { label: 'Изготовлено изделий', value: 214, plan: 320 },
          { label: 'Доставлено и собрано', value: 168, plan: 260 },
          { label: 'Заявки', value: 552, plan: 800 },
        ] },
        { t: 'bars', title: 'Выручка по категориям, декабрь, тыс. ₽', rows: [
          { label: 'Кухни', value: 14200 }, { label: 'Шкафы-купе', value: 5600 }, { label: 'Гардеробные', value: 3900 },
          { label: 'Гостиные', value: 2300 }, { label: 'Ванные', value: 1400 }, { label: 'Детские', value: 1100 },
        ] },
      ],
    },
  },
  sales: {
    title: 'Продажи', sub: 'Салоны, менеджеры, воронка сделок и средний чек',
    kpis: [
      { label: 'Договоры, декабрь', value: '131', delta: 8 },
      { label: 'Средний чек', value: '217 тыс. ₽', delta: 5 },
      { label: 'Конверсия замер → договор', value: '53%', delta: 4 },
      { label: 'Сделок в работе', value: '412', hint: 'на 89 млн ₽' },
    ],
    tabs: {
      'Воронка сделок': [
        { t: 'bars', title: 'Сделки по этапам', rows: [
          { label: 'Новая заявка', value: 552 }, { label: 'Консультация', value: 401 }, { label: 'Замер', value: 248 },
          { label: 'Дизайн-проект', value: 197 }, { label: 'Договор', value: 131 }, { label: 'Предоплата', value: 119 },
        ] },
        { t: 'line', title: 'Договоры по месяцам', labels: M, series: [{ name: 'Договоры', data: [94, 101, 112, 118, 124, 131], color: A }] },
      ],
      'Менеджеры': [
        { t: 'table', title: 'Рейтинг менеджеров, декабрь', span: true, head: ['Менеджер', 'Салон', 'Замеры', 'Договоры', 'Конверсия', 'Выручка'], rows: [
          ['Кирилл Морозов', 'ТЦ «Гранд»', 46, 29, '63%', '6,4 млн ₽'],
          ['Ольга Белова', 'Салон на Ленинском', 52, 27, '52%', '5,9 млн ₽'],
          ['Сергей Яковлев', 'ТЦ «Твой дом»', 41, 22, '54%', '4,8 млн ₽'],
          ['Наталья Гусева', 'Онлайн-отдел', 63, 31, '49%', '6,7 млн ₽'],
          ['Артём Лебедев', 'Салон на Мира', 46, 22, '48%', '4,7 млн ₽'],
        ] },
      ],
      'Салоны': [
        { t: 'bars', title: 'Выручка салонов, тыс. ₽', rows: [
          { label: 'Онлайн-отдел', value: 6700 }, { label: 'ТЦ «Гранд»', value: 6400 }, { label: 'Салон на Ленинском', value: 5900 },
          { label: 'ТЦ «Твой дом»', value: 4800 }, { label: 'Салон на Мира', value: 4700 },
        ] },
        { t: 'list', title: 'Причины отказов после замера', rows: [
          { k: 'Дорого, ушли к конкуренту', v: '38%' }, { k: 'Отложили ремонт', v: '24%' }, { k: 'Не устроил срок', v: '17%' },
          { k: 'Не понравился проект', v: '12%' }, { k: 'Другое', v: '9%' },
        ] },
      ],
    },
  },
  production: {
    title: 'Производство', sub: 'Цех: загрузка участков, заказы в работе, брак и сроки',
    kpis: [
      { label: 'Загрузка цеха', value: '87%', delta: 5 },
      { label: 'Заказов в работе', value: '186' },
      { label: 'Средний срок изготовления', value: '16 дней', delta: 11, hint: 'быстрее, чем в ноябре' },
      { label: 'Брак', value: '1,8%', hint: '▼ на 0,4 п.п. меньше, чем в ноябре' },
    ],
    tabs: {
      'Участки': [
        { t: 'progress', title: 'Загрузка участков на неделю', rows: [
          { label: 'Раскрой (ЧПУ Homag)', value: 92, plan: 100, unit: '%' },
          { label: 'Кромкооблицовка', value: 88, plan: 100, unit: '%' },
          { label: 'Присадка', value: 79, plan: 100, unit: '%' },
          { label: 'Покраска фасадов', value: 96, plan: 100, unit: '%' },
          { label: 'Сборка и упаковка', value: 74, plan: 100, unit: '%' },
        ] },
        { t: 'line', title: 'Выпуск изделий по неделям', labels: ['н45', 'н46', 'н47', 'н48', 'н49', 'н50'], series: [
          { name: 'План', data: [70, 72, 75, 75, 78, 80], color: B }, { name: 'Факт', data: [66, 71, 77, 73, 79, 52], color: A },
        ] },
      ],
      'Заказы в работе': [
        { t: 'table', title: 'Заказы с ближайшим сроком', span: true, head: ['Заказ', 'Изделие', 'Этап', 'Срок', 'Статус'], rows: [
          ['№ 4812', 'Кухня угловая, эмаль', 'Покраска', '11 дек', 'риск срока'],
          ['№ 4819', 'Шкаф-купе 2,4 м', 'Сборка', '11 дек', 'в графике'],
          ['№ 4823', 'Гардеробная', 'Присадка', '12 дек', 'в графике'],
          ['№ 4827', 'Кухня прямая, МДФ', 'Раскрой', '13 дек', 'риск срока'],
          ['№ 4830', 'Гостиная', 'Кромка', '14 дек', 'в графике'],
          ['№ 4834', 'Ванная, тумба + пенал', 'Упаковка', '10 дек', 'готов'],
        ] },
      ],
      'Качество': [
        { t: 'bars', title: 'Причины брака за месяц, шт.', rows: [
          { label: 'Скол кромки', value: 14 }, { label: 'Дефект покраски', value: 9 }, { label: 'Ошибка присадки', value: 6 },
          { label: 'Ошибка в проекте', value: 4 }, { label: 'Повреждение при упаковке', value: 3 },
        ] },
        { t: 'list', title: 'Оборудование', rows: [
          { k: 'ЧПУ Homag: плановое ТО 14 декабря', v: 'по плану', tone: 'ok' },
          { k: 'Кромочник: замена ножей', v: 'нужно', tone: 'wait' },
          { k: 'Покрасочная камера: фильтры', v: 'в норме', tone: 'ok' },
        ] },
      ],
    },
  },
  logistics: {
    title: 'Логистика', sub: 'Доставка, сборка у клиента, машины и бригады',
    kpis: [
      { label: 'Доставок на неделе', value: '41' },
      { label: 'Вовремя', value: '94%', delta: 3 },
      { label: 'Стоимость доставки', value: '3,4% выручки', hint: '▼ на 2% дешевле, чем в ноябре' },
      { label: 'Бригад сборщиков', value: '9', hint: 'загрузка 82%' },
    ],
    tabs: {
      'График': [
        { t: 'table', title: 'Доставки и монтажи на завтра', span: true, head: ['Время', 'Адрес', 'Изделие', 'Машина', 'Бригада'], rows: [
          ['09:00', 'Химки, ул. Молодёжная', 'Кухня', 'ГАЗель-1', 'Бригада 2'],
          ['10:30', 'Москва, Профсоюзная', 'Шкаф-купе', 'ГАЗель-2', 'Бригада 5'],
          ['12:00', 'Одинцово, Говорова', 'Гардеробная', 'ГАЗель-1', 'Бригада 2'],
          ['14:00', 'Москва, Ленинский пр.', 'Кухня', 'Валдай', 'Бригада 1'],
          ['16:30', 'Мытищи, Олимпийский пр.', 'Гостиная', 'ГАЗель-2', 'Бригада 7'],
        ] },
      ],
      'Показатели': [
        { t: 'line', title: 'Доставки по неделям', labels: ['н45', 'н46', 'н47', 'н48', 'н49', 'н50'], series: [
          { name: 'Всего', data: [34, 37, 39, 36, 43, 41], color: A }, { name: 'С переносом', data: [4, 3, 3, 2, 3, 2], color: B },
        ] },
        { t: 'bars', title: 'Загрузка машин, %', rows: [{ label: 'ГАЗель-1', value: 91 }, { label: 'ГАЗель-2', value: 84 }, { label: 'Валдай', value: 72 }, { label: 'Наёмный', value: 35 }], unit: '%' },
      ],
    },
  },
  finance: {
    title: 'Финансы', sub: 'Деньги, прибыль, расходы и дебиторка',
    kpis: [
      { label: 'Остаток на счетах', value: '12,6 млн ₽' },
      { label: 'Валовая маржа', value: '41%', delta: 2 },
      { label: 'Дебиторка', value: '3,2 млн ₽', hint: 'просрочено 640 тыс. ₽' },
      { label: 'ROMI маркетинга', value: '6 880%', delta: 5 },
    ],
    tabs: {
      'P&L': [
        { t: 'table', title: 'Отчёт о прибылях, декабрь (1–9), тыс. ₽', head: ['Статья', 'Факт', 'Доля'], rows: [
          ['Выручка', fmt(28460), '100%'], ['Материалы и фурнитура', fmt(11380), '40%'], ['ФОТ производства', fmt(4270), '15%'],
          ['Маркетинг', fmt(408), '1,4%'], ['Логистика', fmt(970), '3,4%'], ['Аренда и коммунальные', fmt(1850), '6,5%'],
          ['Управление и офис', fmt(2420), '8,5%'], ['Налоги', fmt(3060), '10,8%'], ['Чистая прибыль', fmt(4100), '14,4%'],
        ] },
        { t: 'line', title: 'Движение денег по неделям, млн ₽', labels: ['н45', 'н46', 'н47', 'н48', 'н49', 'н50'], series: [
          { name: 'Поступления', data: [6.1, 6.8, 7.2, 6.5, 7.9, 5.4], color: A }, { name: 'Платежи', data: [5.2, 5.9, 6.4, 6.0, 6.6, 4.8], color: B },
        ] },
      ],
      'Дебиторка': [
        { t: 'table', title: 'Клиенты с долгом', span: true, head: ['Клиент', 'Заказ', 'Сумма', 'Срок оплаты', 'Статус'], rows: [
          ['ООО «Дом-Строй»', '№ 4701', '1 240 000 ₽', '30 ноя', 'просрочено'],
          ['Иванова М. С.', '№ 4755', '186 000 ₽', '12 дек', 'в срок'],
          ['ИП Котов', '№ 4760', '420 000 ₽', '5 дек', 'просрочено'],
          ['ЖК «Сосны» (застройщик)', '№ 4690', '1 120 000 ₽', '20 дек', 'в срок'],
        ] },
      ],
      'Бюджет': [
        { t: 'progress', title: 'Исполнение бюджета декабря, тыс. ₽', rows: [
          { label: 'Маркетинг', value: 408, plan: 1100 }, { label: 'Материалы', value: 11380, plan: 17000 },
          { label: 'Логистика', value: 970, plan: 1500 }, { label: 'Оборудование и ремонт', value: 310, plan: 600 },
        ] },
      ],
    },
  },
  supply: {
    title: 'Закупки и склад', sub: 'Материалы, фурнитура, остатки и поставщики',
    kpis: [
      { label: 'Склад материалов', value: '8,9 млн ₽' },
      { label: 'Позиций ниже минимума', value: '7', hint: 'нужен заказ' },
      { label: 'Оборачиваемость', value: '24 дня', delta: 8, hint: 'быстрее' },
      { label: 'Заказы поставщикам', value: '14', hint: 'на 2,7 млн ₽' },
    ],
    tabs: {
      'Остатки': [
        { t: 'table', title: 'Критичные остатки', span: true, head: ['Материал', 'Остаток', 'Хватит на', 'Поставщик', 'Действие'], rows: [
          ['ЛДСП Egger 16 мм, белый', '84 листа', '6 дней', 'Egger', 'заказать'],
          ['МДФ 19 мм под эмаль', '52 листа', '9 дней', 'Kronospan', 'в плане'],
          ['Петли Blum Clip Top', '640 шт.', '11 дней', 'Blum', 'в плане'],
          ['Направляющие Hettich', '180 компл.', '5 дней', 'Hettich', 'заказать'],
          ['Кромка ПВХ 2 мм', '3 200 м', '14 дней', 'Rehau', 'в норме'],
        ] },
      ],
      'Поставщики': [
        { t: 'bars', title: 'Закупки по поставщикам, тыс. ₽', rows: [{ label: 'Egger', value: 3900 }, { label: 'Blum', value: 2100 }, { label: 'Kronospan', value: 1800 }, { label: 'Hettich', value: 1300 }, { label: 'Rehau', value: 620 }] },
        { t: 'list', title: 'Сроки поставок', rows: [{ k: 'Egger — 5 дней', v: 'в срок', tone: 'ok' }, { k: 'Blum — 12 дней', v: 'задержка 2 дня', tone: 'wait' }, { k: 'Hettich — 7 дней', v: 'в срок', tone: 'ok' }] },
      ],
    },
  },
  hr: {
    title: 'Персонал', sub: 'Команда, выработка и найм',
    kpis: [
      { label: 'Сотрудников', value: '86' },
      { label: 'Выработка на человека', value: '331 тыс. ₽', delta: 6 },
      { label: 'Открытых вакансий', value: '5' },
      { label: 'Текучесть, год', value: '11%', hint: '▼ на 3 п.п. ниже, чем год назад' },
    ],
    tabs: {
      'Структура': [
        { t: 'bars', title: 'Сотрудники по отделам', rows: [{ label: 'Производство', value: 41 }, { label: 'Сборка и монтаж', value: 18 }, { label: 'Продажи и дизайн', value: 14 }, { label: 'Логистика', value: 6 }, { label: 'Маркетинг', value: 3 }, { label: 'Управление', value: 4 }] },
        { t: 'table', title: 'Вакансии', head: ['Должность', 'Откликов', 'Статус'], rows: [['Оператор ЧПУ', 12, 'собеседования'], ['Сборщик мебели', 23, 'тестовый день'], ['Дизайнер-замерщик', 9, 'поиск'], ['Маляр', 4, 'поиск'], ['Водитель-экспедитор', 7, 'оффер']] },
      ],
    },
  },
  service: {
    title: 'Сервис и качество', sub: 'Рекламации, гарантия и отзывы клиентов',
    kpis: [
      { label: 'Открытых рекламаций', value: '9', hint: '▼ на 25% меньше, чем в ноябре' },
      { label: 'Среднее время решения', value: '3,2 дня' },
      { label: 'NPS', value: '72', delta: 4 },
      { label: 'Рейтинг на Картах', value: '4,8', hint: '412 отзывов' },
    ],
    tabs: {
      'Рекламации': [
        { t: 'table', title: 'Открытые рекламации', span: true, head: ['№', 'Клиент', 'Проблема', 'Открыта', 'Ответственный'], rows: [
          ['Р-218', 'Смирнов А.', 'Не закрывается ящик', '7 дек', 'Бригада 2'],
          ['Р-219', 'Ким Е.', 'Скол на фасаде', '8 дек', 'Цех, покраска'],
          ['Р-220', 'Орлов Д.', 'Перекос двери шкафа', '8 дек', 'Бригада 5'],
          ['Р-221', 'Петрова Н.', 'Не та ручка', '9 дек', 'Склад'],
        ] },
      ],
      'Отзывы': [
        { t: 'bars', title: 'Оценки клиентов за квартал', rows: [{ label: '5 звёзд', value: 318 }, { label: '4 звезды', value: 61 }, { label: '3 звезды', value: 19 }, { label: '2 звезды', value: 8 }, { label: '1 звезда', value: 6 }] },
        { t: 'line', title: 'NPS по месяцам', labels: M, series: [{ name: 'NPS', data: [61, 63, 66, 68, 69, 72], color: A }] },
      ],
    },
  },
};

const toneCls = { ok: 'badge ok', bad: 'badge bad', wait: 'badge wait' };

export function BlockView({ b }: { b: Block }) {
  if (b.t === 'table')
    return (
      <div className={'card' + (b.span ? ' span2' : '')} style={{ overflowX: 'auto' }}>
        <h2>{b.title}</h2>
        <table><thead><tr>{b.head.map((h, i) => <th key={h} className={i > 0 && typeof b.rows[0][i] === 'number' ? 'n' : ''}>{h}</th>)}</tr></thead>
          <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => {
            const s = String(c);
            const tone = /риск|просроч|заказать|задержк|не назван|негатив|выше порога/.test(s) ? 'badge bad' : /ждёт|в работе|задание выдано/.test(s) ? 'badge wait' : /готов|в срок|в графике|в норме|оффер|назван|опубликовано|внесено|отвечено|в базе|активно/.test(s) ? 'badge ok' : '';
            return <td key={j} className={typeof c === 'number' ? 'n' : ''}>{j === 0 ? <b>{s}</b> : tone ? <span className={tone}>{s}</span> : s}</td>;
          })}</tr>)}</tbody></table>
      </div>
    );
  if (b.t === 'bars') return <div className="card"><h2>{b.title}</h2><HBars rows={b.rows} unit={b.unit} /></div>;
  if (b.t === 'line') return <div className={'card' + (b.span ? ' span2' : '')}><h2>{b.title}</h2><LineChart labels={b.labels} series={b.series} /></div>;
  if (b.t === 'progress')
    return (
      <div className="card"><h2>{b.title}</h2>
        <div className="list" style={{ gap: 12 }}>{b.rows.map((r) => {
          const pct = Math.round((r.value / r.plan) * 100);
          return (
            <div key={r.label}>
              <div className="row" style={{ justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span>{r.label}</span>
                <span style={{ fontFamily: 'var(--mono)' }}>{r.unit === '%' ? `${r.value}%` : `${fmt(r.value)} / ${fmt(r.plan)}${r.unit ?? ''}`} <span className="faint">{r.unit === '%' ? '' : `· ${pct}%`}</span></span>
              </div>
              <div className="bar"><i style={{ width: `${Math.min(100, pct)}%` }} /></div>
            </div>
          );
        })}</div>
      </div>
    );
  return (
    <div className="card"><h2>{b.title}</h2>
      <div className="list">{b.rows.map((r) => (
        <div key={r.k} className="li" style={{ alignItems: 'center' }}><span style={{ flex: 1 }}>{r.k}</span><span className={r.tone ? toneCls[r.tone] : 'badge'}>{r.v}</span></div>
      ))}</div>
    </div>
  );
}

export function CompanyPage({ id }: { id: string }) {
  return <SpecPage s={COMPANY[id]} />;
}

export function SpecPage({ s, note }: { s: Section; note?: string }) {
  const { toast } = useApp();
  const names = Object.keys(s.tabs);
  const [tab, setTab] = useState(names[0]);
  const cur = s.tabs[tab] ? tab : names[0];
  return (
    <div className="page">
      <PageHead title={s.title} sub={s.sub}>
        <button className="btn" onClick={() => toast('Отчёт сформирован (демо)')}>⇩ Отчёт</button>
        <button className="btn primary" onClick={() => toast('Шеф получил вопрос по разделу и ответит в чате')}>✦ Спросить Шефа</button>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        {s.kpis.map((k) => <Kpi key={k.label} {...k} />)}
      </div>
      {note && <div className="note" style={{ marginBottom: 14 }}>{note}</div>}
      {names.length > 1 && <Tabs tabs={names} value={cur} onChange={setTab} />}
      <div className="grid g2">{s.tabs[cur].map((b, i) => <BlockView key={cur + i} b={b} />)}</div>
    </div>
  );
}
