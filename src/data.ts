// Все данные демо вымышленные. Внешние сервисы не подключены.

export type Role = 'owner' | 'director' | 'marketer';

export const ROLE_LABEL: Record<Role, string> = {
  owner: 'Собственник',
  director: 'Директор',
  marketer: 'Маркетолог',
};

export type User = { id: string; name: string; role: Role; title: string; login: string; initials: string };

export const USERS: User[] = [
  { id: 'u1', name: 'Дмитрий Тихонов', role: 'owner', title: 'Собственник', login: 'owner', initials: 'ДТ' },
  { id: 'u2', name: 'Елена Смирнова', role: 'director', title: 'Коммерческий директор', login: 'director', initials: 'ЕС' },
  { id: 'u3', name: 'Анна Ковалёва', role: 'marketer', title: 'Маркетолог · SEO', login: 'seo', initials: 'АК' },
  { id: 'u4', name: 'Мария Орлова', role: 'marketer', title: 'Маркетолог · SMM', login: 'smm', initials: 'МО' },
  { id: 'u5', name: 'Олег Петров', role: 'marketer', title: 'Маркетолог · Контекст', login: 'ppc', initials: 'ОП' },
];

export type SectionId =
  | 'home' | 'chats' | 'efir' | 'tasks' | 'agents' | 'seo' | 'smm' | 'editor'
  | 'ppc' | 'analytics' | 'processes' | 'stack' | 'access'
  | 'overview' | 'sales' | 'production' | 'logistics' | 'finance' | 'supply' | 'hr' | 'service';

export type Section = { id: SectionId; label: string; icon: string; group: string; roles: Role[] };

export const SECTIONS: Section[] = [
  { id: 'home', label: 'Главная', icon: '◉', group: 'Работа', roles: ['owner', 'director', 'marketer'] },
  { id: 'chats', label: 'Чаты с агентами', icon: '✦', group: 'Работа', roles: ['owner', 'director', 'marketer'] },
  { id: 'efir', label: 'Эфир агентов', icon: '◎', group: 'Работа', roles: ['owner', 'director', 'marketer'] },
  { id: 'tasks', label: 'Задачи', icon: '☰', group: 'Работа', roles: ['owner', 'director', 'marketer'] },
  { id: 'agents', label: 'Агенты', icon: '⬡', group: 'Работа', roles: ['owner', 'director', 'marketer'] },
  { id: 'overview', label: 'Сводка компании', icon: '◆', group: 'Компания', roles: ['owner'] },
  { id: 'sales', label: 'Продажи', icon: '₽', group: 'Компания', roles: ['owner', 'director'] },
  { id: 'production', label: 'Производство', icon: '⚙', group: 'Компания', roles: ['owner', 'director'] },
  { id: 'logistics', label: 'Логистика', icon: '⇶', group: 'Компания', roles: ['owner', 'director'] },
  { id: 'supply', label: 'Закупки и склад', icon: '▣', group: 'Компания', roles: ['owner', 'director'] },
  { id: 'finance', label: 'Финансы', icon: '∑', group: 'Компания', roles: ['owner'] },
  { id: 'hr', label: 'Персонал', icon: '☺', group: 'Компания', roles: ['owner'] },
  { id: 'service', label: 'Сервис и качество', icon: '✓', group: 'Компания', roles: ['owner', 'director'] },
  { id: 'seo', label: 'SEO-продвижение', icon: '⌕', group: 'Маркетинг', roles: ['owner', 'director', 'marketer'] },
  { id: 'smm', label: 'SMM', icon: '♥', group: 'Маркетинг', roles: ['owner', 'director', 'marketer'] },
  { id: 'editor', label: 'Монтажная', icon: '▶', group: 'Маркетинг', roles: ['owner', 'director', 'marketer'] },
  { id: 'ppc', label: 'Контекстная реклама', icon: '◈', group: 'Маркетинг', roles: ['owner', 'director', 'marketer'] },
  { id: 'analytics', label: 'Аналитика и воронки', icon: '▤', group: 'Маркетинг', roles: ['owner', 'director', 'marketer'] },
  { id: 'processes', label: 'Бизнес-процессы', icon: '⇄', group: 'Управление', roles: ['owner', 'director'] },
  { id: 'stack', label: 'Стек и сервисы', icon: '▦', group: 'Управление', roles: ['owner', 'director', 'marketer'] },
  { id: 'access', label: 'Доступы и роли', icon: '⚿', group: 'Управление', roles: ['owner'] },
];

export const PERMISSIONS: { label: string; owner: boolean; director: boolean; marketer: boolean }[] = [
  { label: 'Видит выручку, маржу и ROMI', owner: true, director: true, marketer: false },
  { label: 'Согласует контент и кампании', owner: true, director: true, marketer: false },
  { label: 'Утверждает бюджеты свыше 100 000 ₽', owner: true, director: false, marketer: false },
  { label: 'Отправляет на согласование', owner: true, director: true, marketer: true },
  { label: 'Создаёт задачи агентам и людям', owner: true, director: true, marketer: true },
  { label: 'Настраивает агентов и промпты', owner: true, director: true, marketer: false },
  { label: 'Редактирует бизнес-процессы', owner: true, director: true, marketer: false },
  { label: 'Управляет доступами и ролями', owner: true, director: false, marketer: false },
];

export type Agent = {
  id: string; name: string; role: string; emoji: string; status: 'работает' | 'ждёт' | 'пауза';
  model: string; today: number; desc: string; skills: string[];
};

export const AGENTS: Agent[] = [
  { id: 'chief', name: 'Шеф', role: 'Главный агент, операционный директор маркетинга', emoji: '👑', status: 'работает', model: 'Claude', today: 34, desc: 'Принимает цели собственника, раскладывает их на задачи агентам, принимает работу и собирает отчёт дня.', skills: ['Планирование', 'Приёмка', 'Сводка дня'] },
  { id: 'seo', name: 'SEO-агент', role: 'Семантика, тексты, позиции', emoji: '🔎', status: 'работает', model: 'Claude', today: 21, desc: 'Собирает ядро, пишет статьи для сайта и Дзена, следит за позициями в Яндексе и Google.', skills: ['Ядро', 'Статьи', 'Аудит страниц'] },
  { id: 'smm', name: 'SMM-агент', role: 'Контент-план и публикации', emoji: '📱', status: 'работает', model: 'Claude', today: 18, desc: 'Ведёт контент-план для Instagram, VK, Telegram, Дзен и Pinterest, пишет подписи и сценарии.', skills: ['Контент-план', 'Сценарии Reels', 'Ответы в комментариях'] },
  { id: 'ppc', name: 'Директ-агент', role: 'Контекстная реклама в Яндексе', emoji: '🎯', status: 'ждёт', model: 'Claude', today: 9, desc: 'Готовит кампании и объявления, следит за расходом и ценой заявки, предлагает минус-слова.', skills: ['Кампании', 'Минус-слова', 'Ставки'] },
  { id: 'video', name: 'Монтаж-агент', role: 'Видео и Reels', emoji: '🎬', status: 'работает', model: 'Claude + видео-модель', today: 6, desc: 'Собирает ролики из исходников, накладывает субтитры и музыку, делает обложки.', skills: ['Нарезка', 'Субтитры', 'Обложки'] },
  { id: 'design', name: 'Дизайн-агент', role: 'Визуал и баннеры', emoji: '🎨', status: 'пауза', model: 'Генерация изображений', today: 4, desc: 'Делает баннеры, карусели и интерьерные рендеры мебели под публикации и рекламу.', skills: ['Баннеры', 'Карусели', 'Рендеры'] },
  { id: 'analyst', name: 'Аналитик', role: 'Воронки и отчёты', emoji: '📊', status: 'работает', model: 'Claude', today: 12, desc: 'Сводит трафик, заявки и продажи по каналам, считает CAC и ROMI, пишет выводы.', skills: ['Воронки', 'Сквозная аналитика', 'Отчёт недели'] },
];

export type Approval = { id: string; title: string; from: string; kind: string; when: string; body: string; status: 'ждёт' | 'одобрено' | 'отклонено' };

export const APPROVALS: Approval[] = [
  { id: 'a1', title: 'Reels «Кухня 6 м² — как уместить всё»', from: 'SMM-агент', kind: 'Контент', when: '09:42', body: 'Сценарий на 28 сек, монтаж готов, публикация в Instagram и VK завтра в 19:00.', status: 'ждёт' },
  { id: 'a2', title: 'Кампания «Шкафы-купе на заказ» в Яндекс Директ', from: 'Директ-агент', kind: 'Бюджет', when: '09:15', body: 'Бюджет 85 000 ₽ в месяц, 42 объявления, прогноз цены заявки 1 150 ₽.', status: 'ждёт' },
  { id: 'a3', title: 'Статья «Как выбрать фасады для кухни» для Дзена', from: 'SEO-агент', kind: 'Статья', when: 'вчера', body: '6 800 знаков, 4 фото из каталога, ссылки на 3 страницы сайта.', status: 'ждёт' },
  { id: 'a4', title: 'Акция «Скидка 15% на гардеробные в декабре»', from: 'Шеф', kind: 'Оффер', when: 'вчера', body: 'Лендинг, 3 баннера, рассылка в Telegram-канал, старт 12 декабря.', status: 'ждёт' },
];

export const NEWS = [
  { t: '10:02', who: 'Шеф', text: 'Сводка утра: 3 материала ждут согласования, расход Директа в норме, позиции по «кухни на заказ» +4.' },
  { t: '09:51', who: 'Аналитик', text: 'Вчера 47 заявок (+12% к среднему), лучший канал — Яндекс Директ, 19 заявок.' },
  { t: '09:30', who: 'SEO-агент', text: 'Страница «Угловые кухни» вошла в топ-10 Яндекса по запросу «угловая кухня на заказ».' },
  { t: '08:58', who: 'SMM-агент', text: 'Пост «До и после: гостиная» набрал 18 400 просмотров в VK, 212 переходов на сайт.' },
  { t: '08:40', who: 'Директ-агент', text: 'Остановил 6 запросов с ценой клика выше 120 ₽ и без заявок за 14 дней.' },
];

export const EFIR = [
  { t: '10:04', agent: 'Шеф', to: 'SMM-агент', text: 'Поставил задачу: 3 Reels про гардеробные к акции, сдать до четверга.', type: 'задача' },
  { t: '10:01', agent: 'SMM-агент', to: 'Монтаж-агент', text: 'Передал исходники с цеха (12 клипов) и сценарий на монтаж.', type: 'передача' },
  { t: '09:57', agent: 'Монтаж-агент', to: 'SMM-агент', text: 'Черновик ролика «Кухня 6 м²» готов, 28 сек, субтитры наложены.', type: 'результат' },
  { t: '09:50', agent: 'Аналитик', to: 'Шеф', text: 'Отчёт за вчера собран, CAC по Директу 3 420 ₽, по SMM 2 180 ₽.', type: 'отчёт' },
  { t: '09:44', agent: 'SEO-агент', to: 'Шеф', text: 'Статья для Дзена готова, отправил на согласование директору.', type: 'согласование' },
  { t: '09:31', agent: 'Директ-агент', to: 'Шеф', text: 'Нужна проверка: новая кампания на 85 000 ₽, жду решения.', type: 'вопрос' },
  { t: '09:12', agent: 'Дизайн-агент', to: 'SMM-агент', text: 'Карусель «5 ошибок при заказе кухни» — 7 слайдов готовы.', type: 'результат' },
  { t: '08:55', agent: 'Шеф', to: 'все', text: 'План дня: акция на гардеробные, 2 статьи, 4 публикации, проверка позиций.', type: 'план' },
];

export type Task = { id: string; title: string; owner: string; dir: string; status: 'Бэклог' | 'В работе' | 'На проверке' | 'Готово'; due: string };

export const TASKS: Task[] = [
  { id: 't1', title: 'Собрать семантику «гардеробные на заказ»', owner: 'SEO-агент', dir: 'SEO', status: 'В работе', due: '11 дек' },
  { id: 't2', title: '3 Reels к акции на гардеробные', owner: 'SMM-агент', dir: 'SMM', status: 'В работе', due: '12 дек' },
  { id: 't3', title: 'Минус-слова для кампании «Кухни»', owner: 'Директ-агент', dir: 'Контекст', status: 'На проверке', due: '10 дек' },
  { id: 't4', title: 'Съёмка в цеху: сборка шкафа', owner: 'Мария Орлова', dir: 'SMM', status: 'Бэклог', due: '13 дек' },
  { id: 't5', title: 'Отчёт по воронке за ноябрь', owner: 'Аналитик', dir: 'Аналитика', status: 'Готово', due: '5 дек' },
  { id: 't6', title: 'Статья «Фасады: МДФ или массив»', owner: 'SEO-агент', dir: 'SEO', status: 'На проверке', due: '10 дек' },
  { id: 't7', title: 'Баннеры для РСЯ, 5 размеров', owner: 'Дизайн-агент', dir: 'Контекст', status: 'Бэклог', due: '14 дек' },
  { id: 't8', title: 'Согласовать бюджет января', owner: 'Елена Смирнова', dir: 'Управление', status: 'Бэклог', due: '20 дек' },
  { id: 't9', title: 'Публикация «До и после: гостиная»', owner: 'SMM-агент', dir: 'SMM', status: 'Готово', due: '8 дек' },
];

export const SITES = [
  { domain: 'mebel-fabrika.ru', type: 'Основной сайт', pages: 412, visits: 38400, top10: 126, trend: +8 },
  { domain: 'kuhni-na-zakaz.ru', type: 'Лендинг «Кухни»', pages: 18, visits: 9100, top10: 34, trend: +14 },
  { domain: 'shkafy-kupe.ru', type: 'Лендинг «Шкафы»', pages: 12, visits: 5200, top10: 19, trend: -3 },
];

export const KEYWORDS = [
  { q: 'кухни на заказ', freq: 48200, ya: 7, g: 12, prev: 11, url: '/kuhni' },
  { q: 'угловая кухня на заказ', freq: 9600, ya: 6, g: 9, prev: 14, url: '/kuhni/uglovye' },
  { q: 'шкаф купе на заказ', freq: 33100, ya: 14, g: 18, prev: 16, url: '/shkafy-kupe' },
  { q: 'гардеробная на заказ', freq: 12400, ya: 21, g: 25, prev: 29, url: '/garderobnye' },
  { q: 'мебель на заказ от производителя', freq: 8700, ya: 4, g: 6, prev: 5, url: '/' },
  { q: 'кухня из массива', freq: 6300, ya: 11, g: 15, prev: 13, url: '/kuhni/massiv' },
  { q: 'прихожая на заказ', freq: 5400, ya: 9, g: 13, prev: 12, url: '/prihozhie' },
  { q: 'детская мебель на заказ', freq: 7100, ya: 17, g: 22, prev: 24, url: '/detskie' },
];

export const SEO_SOURCES = [
  { name: 'Яндекс Дзен', posts: 24, views: 86400, clicks: 1240 },
  { name: 'VC.ru', posts: 6, views: 21300, clicks: 410 },
  { name: 'Яндекс Карты (отзывы)', posts: 148, views: 52100, clicks: 980 },
  { name: 'Avito (услуги)', posts: 12, views: 34800, clicks: 620 },
  { name: 'Pinterest', posts: 64, views: 40200, clicks: 350 },
  { name: 'Отзовик / Профи.ру', posts: 9, views: 11700, clicks: 140 },
];

export const SMM_CHANNELS = [
  { name: 'Instagram', followers: 24800, reach: 182000, views: 410000, profile: 6200, clicks: 1840, leads: 96, deals: 21 },
  { name: 'VK', followers: 15300, reach: 96000, views: 214000, profile: 3100, clicks: 1120, leads: 58, deals: 14 },
  { name: 'Telegram', followers: 6400, reach: 38000, views: 61000, profile: 900, clicks: 640, leads: 31, deals: 9 },
  { name: 'Дзен', followers: 3900, reach: 71000, views: 86400, profile: 700, clicks: 1240, leads: 22, deals: 5 },
  { name: 'Pinterest', followers: 2100, reach: 40200, views: 40200, profile: 300, clicks: 350, leads: 6, deals: 1 },
];

export type Post = { day: number; ch: string; title: string; type: string; status: 'идея' | 'в работе' | 'на согласовании' | 'опубликовано' };

export const POSTS: Post[] = [
  { day: 1, ch: 'Instagram', title: 'Reels: сборка кухни за 60 сек', type: 'Reels', status: 'опубликовано' },
  { day: 2, ch: 'VK', title: 'Подборка: 5 угловых кухонь', type: 'Карусель', status: 'опубликовано' },
  { day: 3, ch: 'Telegram', title: 'Как мы сушим массив', type: 'Пост', status: 'опубликовано' },
  { day: 4, ch: 'Instagram', title: 'До и после: гостиная', type: 'Reels', status: 'опубликовано' },
  { day: 5, ch: 'Дзен', title: 'Фасады: МДФ или массив', type: 'Статья', status: 'опубликовано' },
  { day: 8, ch: 'VK', title: 'Отзыв семьи Ивановых', type: 'Видео', status: 'опубликовано' },
  { day: 9, ch: 'Instagram', title: 'Экскурсия по цеху', type: 'Stories', status: 'опубликовано' },
  { day: 10, ch: 'Instagram', title: 'Кухня 6 м² — как уместить всё', type: 'Reels', status: 'на согласовании' },
  { day: 10, ch: 'Telegram', title: 'Анонс акции на гардеробные', type: 'Пост', status: 'в работе' },
  { day: 11, ch: 'Дзен', title: 'Как выбрать фасады для кухни', type: 'Статья', status: 'на согласовании' },
  { day: 12, ch: 'VK', title: 'Старт акции −15%', type: 'Карусель', status: 'в работе' },
  { day: 12, ch: 'Instagram', title: 'Гардеробная мечты', type: 'Reels', status: 'в работе' },
  { day: 15, ch: 'Instagram', title: 'Дизайнер отвечает на вопросы', type: 'Live', status: 'идея' },
  { day: 16, ch: 'Pinterest', title: 'Пины: скандинавские кухни', type: 'Пины', status: 'идея' },
  { day: 17, ch: 'VK', title: 'Розыгрыш журнального стола', type: 'Пост', status: 'идея' },
  { day: 18, ch: 'Telegram', title: 'Новогодний график производства', type: 'Пост', status: 'идея' },
  { day: 19, ch: 'Instagram', title: 'Мебель для маленькой детской', type: 'Reels', status: 'идея' },
  { day: 22, ch: 'Дзен', title: 'Итоги года: 640 проектов', type: 'Статья', status: 'идея' },
  { day: 24, ch: 'Instagram', title: 'Поздравление от команды', type: 'Reels', status: 'идея' },
];

export const CAMPAIGNS = [
  { name: 'Кухни на заказ · Поиск', status: 'Идёт', budget: 120000, spent: 74300, clicks: 1980, ctr: 6.4, cpc: 37.5, leads: 68, cpl: 1093 },
  { name: 'Шкафы-купе · Поиск', status: 'Идёт', budget: 70000, spent: 41200, clicks: 1310, ctr: 5.1, cpc: 31.4, leads: 33, cpl: 1248 },
  { name: 'Гардеробные · РСЯ', status: 'Идёт', budget: 45000, spent: 29800, clicks: 2410, ctr: 1.2, cpc: 12.4, leads: 17, cpl: 1753 },
  { name: 'Ретаргетинг · РСЯ', status: 'Идёт', budget: 25000, spent: 18100, clicks: 1640, ctr: 1.9, cpc: 11.0, leads: 21, cpl: 862 },
  { name: 'Мастер кампаний · Детские', status: 'Пауза', budget: 30000, spent: 9400, clicks: 520, ctr: 2.3, cpc: 18.1, leads: 4, cpl: 2350 },
];

export const DAYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
export const TRAFFIC_BY_DAY = [1420, 1510, 1380, 1620, 1710, 1290, 1180, 1690, 1840];
export const LEADS_BY_DAY = [38, 41, 35, 44, 47, 30, 27, 45, 47];

export const SOURCES = [
  { name: 'Яндекс Директ', visits: 7360, leads: 143, deals: 31, revenue: 6820000, cost: 173000 },
  { name: 'SEO (Яндекс + Google)', visits: 21400, leads: 118, deals: 27, revenue: 5940000, cost: 95000 },
  { name: 'Instagram', visits: 1840, leads: 96, deals: 21, revenue: 4410000, cost: 60000 },
  { name: 'VK', visits: 1120, leads: 58, deals: 14, revenue: 2880000, cost: 45000 },
  { name: 'Telegram', visits: 640, leads: 31, deals: 9, revenue: 1910000, cost: 15000 },
  { name: 'Дзен и площадки', visits: 2930, leads: 34, deals: 7, revenue: 1380000, cost: 20000 },
  { name: 'Прямые и сарафан', visits: 6200, leads: 71, deals: 22, revenue: 5120000, cost: 0 },
];

export const PROCESSES = [
  { name: 'Публикация контента', steps: ['Идея от SMM-агента', 'Сценарий', 'Съёмка или генерация', 'Монтаж', 'Согласование директора', 'Публикация', 'Статистика через 72 ч'] },
  { name: 'Запуск рекламной кампании', steps: ['Бриф от Шефа', 'Семантика', 'Объявления и баннеры', 'Согласование бюджета', 'Запуск', 'Контроль цены заявки', 'Отчёт недели'] },
  { name: 'SEO-статья', steps: ['Запрос из ядра', 'ТЗ', 'Текст', 'Проверка уникальности', 'Согласование', 'Публикация на сайте и в Дзене', 'Позиции через 14 дней'] },
  { name: 'Заявка → сделка', steps: ['Заявка с сайта или соцсети', 'Метка источника', 'CRM', 'Замер', 'Договор', 'Производство', 'Отзыв и UGC'] },
];

export const STACK = [
  { group: 'ИИ и агенты', items: [['Claude', 'Главный агент и агенты направлений', 'план'], ['n8n', 'Сценарии и автопостинг', 'план'], ['Генерация видео', 'Монтаж и AI-ролики', 'план']] },
  { group: 'Реклама и SEO', items: [['Яндекс Директ', 'Контекстная реклама', 'план'], ['Яндекс Вебмастер', 'Индексация и запросы', 'план'], ['Топвизор', 'Позиции', 'план'], ['Google Search Console', 'Позиции в Google', 'план']] },
  { group: 'Соцсети', items: [['Instagram', 'Reels, Stories, посты', 'план'], ['VK', 'Посты, клипы, реклама', 'план'], ['Telegram', 'Канал и бот заявок', 'план'], ['Дзен', 'Статьи', 'план'], ['Pinterest', 'Пины', 'план']] },
  { group: 'Аналитика и продажи', items: [['Яндекс Метрика', 'Трафик и цели', 'план'], ['Calltouch / Roistat', 'Сквозная аналитика', 'план'], ['amoCRM / Битрикс24', 'Сделки', 'план'], ['Google Таблицы', 'Отчёты', 'план']] },
];

export const MONTHS_SHORT = ['дек'];
