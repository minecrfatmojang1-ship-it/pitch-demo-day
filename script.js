
"use strict";

const $ = id => document.getElementById(id);
const A = $("app");
const T = $("top");
const KEY = "siteforge3";

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[c]));

const uid = () => crypto.randomUUID?.() ||
    Date.now().toString(36) + Math.random().toString(36).slice(2);

const copy = v => JSON.parse(JSON.stringify(v));

const hex = (v, d = "#ffffff") =>
    /^#[0-9a-f]{6}$/i.test(v) ? v : d;

const clamp = (v, a, b, d) =>
    Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : d;

// ==============================
// ТИПЫ ЭЛЕМЕНТОВ
// ==============================

const kinds = {
    nav: ["☰", "Меню"],
    hero: ["▣", "Главный экран"],
    heading: ["H", "Заголовок"],
    text: ["¶", "Текст"],
    image: ["▧", "Фото"],
    button: ["▰", "Кнопка"],
    cards: ["▦", "Карточки"],
    gallery: ["▥", "Галерея"],
    video: ["▷", "Видео"],
    faq: ["?", "FAQ"],
    form: ["✉", "Форма"],
    footer: ["▤", "Подвал"],
    line: ["―", "Линия"],
    space: ["↕", "Отступ"],
    columns: ["▥", "Две колонки"],
    social: ["◎", "Соцсети"]
};

const fonts = [
    "Arial",
    "Georgia",
    "Verdana",
    "Tahoma",
    "Trebuchet MS",
    "Courier New",
    "system-ui"
];

// ==============================
// 12 ГОТОВЫХ ШАБЛОНОВ
// ==============================

const templates = [
    [
        "Кофейня",
        "Свежий кофе. Тепло каждый день.",
        "Авторские напитки и уютное место для встреч.",
        "#78523b",
        "#f3e5d4",
        "Меню | Эспрессо и капучино\nДесерты | Свежая выпечка\nАтмосфера | Уют каждый день"
    ],
    [
        "Магазин",
        "Вещи, которые вдохновляют.",
        "Новая коллекция на каждый день.",
        "#17685b",
        "#e6f5ed",
        "Новинки | Откройте коллекцию\nДоставка | Условия получения\nПоддержка | Поможем выбрать"
    ],
    [
        "Портфолио",
        "Дизайн с характером.",
        "Я создаю цифровые продукты и визуальные истории.",
        "#5639a6",
        "#eee9ff",
        "Веб-дизайн | Интерфейсы\nБрендинг | Айдентика\nПроекты | Мои работы"
    ],
    [
        "Клиника",
        "Здоровье начинается с заботы.",
        "Запишитесь на консультацию и узнайте об услугах.",
        "#166b87",
        "#e3f4f8",
        "Консультации | Приём специалистов\nДиагностика | Информация об услугах\nКонтакты | Свяжитесь с нами"
    ],
    [
        "Ресторан",
        "Вкус, который хочется запомнить.",
        "Авторская кухня и тёплая атмосфера.",
        "#a44b35",
        "#f9e8df",
        "Меню | Блюда дня\nБронирование | Уточните наличие столиков\nСобытия | Семейные вечера"
    ],
    [
        "Школа",
        "Учиться интересно.",
        "Раскройте потенциал каждого ученика.",
        "#315da8",
        "#e8efff",
        "Курсы | Программы обучения\nУчителя | Наша команда\nРасписание | Узнайте подробности"
    ],
    [
        "IT-компания",
        "Технологии для нового мира.",
        "Разрабатываем решения для современного бизнеса.",
        "#3736a7",
        "#e9e8ff",
        "Разработка | Веб-продукты\nАвтоматизация | Бизнес-процессы\nПоддержка | Развитие проектов"
    ],
    [
        "Автосалон",
        "Найдите свой автомобиль.",
        "Каталог автомобилей и консультации.",
        "#283c52",
        "#e4eaf1",
        "Автомобили | Каталог моделей\nТест-драйв | Запросите встречу\nСервис | Узнайте об услугах"
    ],
    [
        "Фитнес",
        "Станьте сильнее.",
        "Тренировки в комфортном темпе.",
        "#577239",
        "#ecf4de",
        "Зал | Оборудование\nТренеры | Поддержка\nЗанятия | Расписание"
    ],
    [
        "Туризм",
        "Откройте новые места.",
        "Планируйте путешествие с нами.",
        "#166d76",
        "#e1f2f1",
        "Горы | Активный отдых\nГорода | Экскурсии\nМаршруты | Выберите поездку"
    ],
    [
        "Недвижимость",
        "Пространство для вашей жизни.",
        "Найдите подходящий дом или квартиру.",
        "#805b37",
        "#f5ece1",
        "Квартиры | Каталог\nДома | Загородная жизнь\nКонсультации | Помощь в выборе"
    ],
    [
        "Блог",
        "Истории, которые остаются.",
        "Идеи, заметки и вдохновение.",
        "#a34570",
        "#fae8f0",
        "Заметки | Новые публикации\nИстории | Личный опыт\nКонтакты | Обратная связь"
    ]
];

// ==============================
// СОЗДАНИЕ БЛОКОВ И ПРОЕКТОВ
// ==============================

function block(type, o = {}) {
    return {
        id: uid(),
        type,
        title: type === "nav" ? "Мой бренд" : "Новый заголовок",
        text: "Добавьте свой текст.",
        button: "Подробнее",
        url: "#",
        items:
            type === "nav"
                ? "Главная | index.html\nО нас | about.html"
                : type === "faq"
                    ? "Вопрос? | Ваш ответ"
                    : type === "gallery"
                        ? ""
                        : type === "social"
                            ? "Telegram | https://t.me/"
                            : "Первый пункт | Описание\nВторой пункт | Описание",
        media: "",
        alt: "Фото",
        bg: type === "hero" ? "#eeeaff" : "#ffffff",
        color: "#202333",
        accent: "#6047e5",
        size: type === "hero" ? 52 : 28,
        pad: type === "hero" ? 65 : 24,
        margin: 0,
        radius: 0,
        width: 100,
        height: 60,
        align: "center",
        font: "system-ui",
        anim: "none",
        anchor: "",
        ...o
    };
}

function page(name = "Главная", slug = "index") {
    return {
        id: uid(),
        name,
        slug,
        bg: "#ffffff",
        blocks: []
    };
}

function project(name = "Новый сайт", t = -1) {
    const p = {
        id: uid(),
        name,
        updated: Date.now(),
        pages: [page()]
    };

    if (templates[t]) {
        const [n, title, desc, accent, bg, items] = templates[t];

        const styles = {
            accent,
            bg,
            color: "#25233a"
        };

        p.name = name || n;

        p.pages[0].blocks = [
            block("nav", {
                title: n,
                items: "Главная | index.html\nО нас | about.html",
                ...styles
            }),

            block("hero", {
                title,
                text: desc,
                button: "Узнать больше",
                url: "#features",
                ...styles
            }),

            block("cards", {
                title: "Наши возможности",
                items,
                anchor: "features",
                accent
            }),

            block("footer", {
                title: n,
                text: "Контакты и информация",
                ...styles
            })
        ];

        const about = page("О нас", "about");

        about.blocks = [
            block("nav", {
                title: n,
                ...styles
            }),

            block("heading", {
                title: "О нас",
                ...styles
            }),

            block("text", {
                text: desc
            }),

            block("form", {
                title: "Связаться с нами",
                accent
            })
        ];

        p.pages.push(about);

        const home = p.pages[0].blocks;

        const extra = (type, o) =>
            block(type, { accent, ...o });

        if ([0, 4].includes(t)) {
            home.splice(3, 0, extra("faq", {
                title: "Планируете визит?",
                items:
                    "Как узнать меню? | Свяжитесь с нами.\n" +
                    "Можно ли забронировать? | Уточните свободное время."
            }));
        }

        if ([1, 7, 10].includes(t)) {
            home.splice(3, 0, extra("columns", {
                title: "Как это работает",
                items:
                    "Выберите | Посмотрите предложения\n" +
                    "Свяжитесь | Уточните детали"
            }));
        }

        if ([2, 6, 11].includes(t)) {
            home[1].align = "left";
            home[1].pad = 85;

            home.splice(3, 0, extra("text", {
                text: "Расскажите подробнее о своих проектах и опыте.",
                size: 18,
                align: "left"
            }));
        }

        if ([3, 5, 8, 9].includes(t)) {
            home.splice(3, 0, extra("form", {
                title: "Задать вопрос",
                button: "Написать",
                bg
            }));
        }
    }

    return p;
}

// ==============================
// СОХРАНЕНИЕ ДАННЫХ
// ==============================

let exportDraft = null;
let savedOK = true;

let db = {
    projects: [],
    theme: "light"
};

let pId = null;
let gId = null;
let sel = null;
let device = "desktop";
let past = [];
let future = [];
let drag = null;
let noticeTimer;
let tab = "elements";

try {
    const raw = JSON.parse(localStorage.getItem(KEY));

    if (Array.isArray(raw?.projects)) {
        db = raw;
    }
} catch {}

const P = () => db.projects.find(p => p.id === pId);
const G = () => P()?.pages.find(g => g.id === gId);
const B = () => G()?.blocks.find(b => b.id === sel);

function toast(s) {
    $("toast").textContent = s;
    $("toast").classList.add("show");

    clearTimeout(noticeTimer);

    noticeTimer = setTimeout(() => {
        $("toast").classList.remove("show");
    }, 2600);
}

function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(db));

        savedOK = true;

        if ($("status")) {
            $("status").textContent = "Сохранено";
        }

        return true;

    } catch {
        savedOK = false;

        if ($("status")) {
            $("status").textContent = "Не сохранено";
        }

        toast("Хранилище заполнено. Скачайте JSON проекта.");

        return false;
    }
}

function snapshot() {
    if (!P()) return;

    past.push(copy(P()));

    if (past.length > 20) {
        past.shift();
    }

    future = [];

    historyButtons();
}

function historyButtons() {
    if ($("undo")) {
        $("undo").disabled = !past.length;
        $("redo").disabled = !future.length;
    }
}

function restore(from, to) {
    if (!from.length || !P()) return;

    to.push(copy(P()));

    db.projects[
        db.projects.findIndex(p => p.id === pId)
    ] = from.pop();

    if (!G()) {
        gId = P().pages[0].id;
    }

    sel = null;

    save();
    editor();
}

function change(fn, redraw = true) {
    snapshot();

    fn();

    P().updated = Date.now();

    save();

    if (redraw) {
        editor();
    }
}

function openProject(id) {
    pId = id;
    gId = P().pages[0].id;

    sel = null;
    past = [];
    future = [];
    tab = "elements";

    editor();
}

function newProject(t = -1) {
    const name = prompt(
        "Название сайта",
        templates[t]?.[0] || "Мой сайт"
    );

    if (name === null) return;

    const p = project(name.trim() || "Мой сайт", t);

    db.projects.unshift(p);

    save();
    openProject(p.id);
}

function theme() {
    db.theme = db.theme === "dark" ? "light" : "dark";

    document.body.classList.toggle(
        "dark",
        db.theme === "dark"
    );

    save();
}

document.body.classList.toggle(
    "dark",
    db.theme === "dark"
);

// ==============================
// ГЛАВНЫЙ ЭКРАН
// ==============================

function brand() {
    return `
        <div class="brand">
            <span class="mark">S</span>
            SiteForge
        </div>
    `;
}

const btn = (s, a, cls = "") => `
    <button class="${cls}" data-action="${a}">
        ${s}
    </button>
`;

function dashboard() {
    pId = null;
    sel = null;

    T.innerHTML = brand() + `
        <div class="row">
            ${btn("Импорт JSON", "import")}
            ${btn("◐ Тема", "theme")}
            ${btn("+ Создать", "new", "primary")}
        </div>
    `;

    A.innerHTML = `
        <div class="dash">

            <div class="welcome">
                <div>
                    <h1>Создайте свой сайт.</h1>

                    <p>
                        Начните с чистого листа
                        или выберите готовый дизайн.
                    </p>

                    ${btn("+ Новый сайт", "new")}
                </div>

                <strong
                    style="font-size:64px;color:#bfb3ff"
                    aria-hidden="true">
                    ✳
                </strong>
            </div>

            <div class="section-head">
                <h2>Мои сайты</h2>

                <input id="projectSearch"
                    placeholder="Поиск проектов">
            </div>

            <div class="cards" id="projects"></div>

            <div class="section-head">
                <h2>Готовые шаблоны</h2>
                <small>12 редактируемых дизайнов</small>
            </div>

            <div class="cards">
                ${templates.map(([n, title, d, c], i) => `
                    <article class="tile">

                        <div class="thumb"
                            style="background:linear-gradient(130deg,${c},#202033)">

                            <span>${esc(n)}</span>

                            <strong>${esc(title)}</strong>

                            <em>Подробнее →</em>
                        </div>

                        <div class="tile-body">
                            <h3>${esc(n)}</h3>

                            <button class="wide"
                                data-action="template:${i}">

                                Использовать шаблон
                            </button>
                        </div>

                    </article>
                `).join("")}
            </div>

        </div>
    `;

    renderProjects();
}

function renderProjects() {
    const q = $("projectSearch").value.toLowerCase();

    $("projects").innerHTML = `
        <button class="new-tile" data-action="new">
            <b>+</b>
            Создать с нуля
        </button>
    ` + db.projects
        .filter(p => p.name.toLowerCase().includes(q))
        .map(p => `
            <article class="tile">

                <div class="thumb" style="background:#403579">
                    <span>${p.pages.length} стр.</span>
                    <strong>${esc(p.name)}</strong>
                </div>

                <div class="tile-body">

                    <h3>${esc(p.name)}</h3>

                    <small>
                        ${new Date(p.updated).toLocaleDateString("ru")}
                    </small>

                    <div class="row">

                        ${btn("Открыть", "open:" + p.id, "primary")}

                        ${btn("⧉", "clone:" + p.id)}

                        ${btn("✎", "rename:" + p.id)}

                        ${btn("✕", "delete:" + p.id, "danger")}

                    </div>

                </div>

            </article>
        `).join("");
}

// ==============================
// БЕЗОПАСНАЯ ОБРАБОТКА ССЫЛОК
// ==============================

function link(v) {
    v = String(v || "").trim();

    if (/^(#[\w-]*|[\w-]+\.html(?:#[\w-]+)?|mailto:[^\s]+|tel:[+\d -]+)$/i.test(v)) {
        return v;
    }

    try {
        const u = new URL(v);

        if (["http:", "https:"].includes(u.protocol)) {
            return u.href;
        }
    } catch {}

    return "#";
}

function media(v) {
    if (/^data:image\/(png|jpeg|webp|gif|avif);base64,[a-z0-9+/=]+$/i.test(v)) {
        return v;
    }

    const l = link(v);

    return /^https?:/.test(l) ? l : "";
}

const pairs = v => String(v || "")
    .split("\n")
    .filter(Boolean)
    .slice(0, 30)
    .map(s => {
        const [a, ...b] = s.split("|");

        return [
            a.trim(),
            b.join("|").trim()
        ];
    });

const anchor = b => /^[a-z][\w-]*$/i.test(b.anchor)
    ? b.anchor
    : "b-" + b.id;

// ==============================
// CSS СОЗДАВАЕМОГО САЙТА
// ==============================

const WEBSITE_CSS = `
* {
    box-sizing: border-box;
}

body {
    margin: 0;
}

.sf {
    font: 16px/1.6 system-ui, sans-serif;
    min-height: 100vh;
    container-type: inline-size;
    display: flow-root;
    color: #222;
}

.sf-sec {
    overflow-wrap: anywhere;
    padding: var(--pad);
    animation: none;
}

.sf-sec h1,
.sf-sec h2,
.sf-sec p {
    margin: 0;
}

.sf-sec h1,
.sf-sec h2 {
    font-size: min(var(--size), max(18px, 8cqi));
    line-height: 1.13;
    letter-spacing: -.035em;
}

.sf-sec p {
    white-space: pre-wrap;
}

.sf-hero {
    min-height: 300px;
    display: grid;
    place-content: center;
    gap: 18px;
}

.sf-btn {
    display: inline-block;
    background: var(--a);
    color: #fff;
    border: 0;
    border-radius: 8px;
    padding: 12px 23px;
    font: 600 15px system-ui;
    text-decoration: none;
    cursor: pointer;
    transition: .2s;
}

.sf-btn:hover {
    filter: brightness(1.12);
    transform: translateY(-2px);
}

.sf-nav {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    align-items: center;
    flex-wrap: wrap;
}

.sf-nav a,
.sf-social a {
    color: inherit;
    text-decoration: none;
    margin: 0 8px;
}

.sf-nav a:hover,
.sf-social a:hover {
    color: var(--a);
}

.sf-grid {
    display: grid;

    grid-template-columns: repeat(
        auto-fit,
        minmax(min(100%, 175px), 1fr)
    );

    gap: 16px;
    margin-top: 20px;
}

.sf-card {
    padding: 20px;
    border: 1px solid #8884;
    border-radius: 12px;
    text-align: left;
}

.sf-card h3 {
    margin: 0 0 10px;
}

.sf-img,
.sf-video {
    max-width: 100%;
    max-height: 580px;
    border-radius: 10px;
    vertical-align: middle;
}

.sf-gallery img {
    width: 100%;
    height: 180px;
    object-fit: cover;
}

.sf-empty {
    padding: 50px 10px;
    border: 1px dashed #aaa;
    color: #777;
}

.sf-sec details {
    padding: 12px;
    border: 1px solid #8884;
    border-radius: 8px;
    margin: 10px 0;
    text-align: left;
}

.sf-sec summary {
    cursor: pointer;
    font-weight: 600;
}

.sf-form {
    display: grid;
    gap: 10px;
    max-width: 500px;
    margin: 20px auto 0;
    text-align: left;
}

.sf-form input,
.sf-form textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid #9997;
    border-radius: 6px;
    font: inherit;
    background: white;
    color: #222;
}

.sf-line {
    border: 0;
    height: 2px;
    background: var(--a);
}

.sf-reveal {
    opacity: 0;
    transform: translateY(22px);
    transition: .65s;
}

.sf-reveal.zoom {
    transform: scale(.96);
}

.sf-reveal.fade {
    transform: none;
}

.sf-reveal.visible {
    opacity: 1;
    transform: none;
}

.sf-editor .sf-reveal {
    opacity: 1;
    transform: none;
}

.sf-footer h2 {
    font-size: min(var(--size), 28px);
}

@container (max-width: 540px) {
    .sf-sec {
        padding: min(var(--pad), 24px);
    }

    .sf-nav {
        justify-content: center;
    }

    .sf-hero {
        min-height: 230px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .sf-reveal {
        opacity: 1;
        transform: none;
        transition: none;
    }
}
`;

// ==============================
// JS СОЗДАВАЕМОГО САЙТА
// ==============================

const WEBSITE_JS = `
"use strict";

document.querySelectorAll(".sf-form").forEach(f => {
    f.addEventListener("submit", e => {
        e.preventDefault();

        const d = new FormData(f);
        const target = f.dataset.email;

        if (!target) {
            f.querySelector("output").textContent =
                "Форма не подключена. Укажите email владельца сайта.";

            return;
        }

        location.href =
            "mailto:" + target +
            "?subject=" +
            encodeURIComponent("Сообщение с сайта") +
            "&body=" +
            encodeURIComponent(
                [...d].map(([k, v]) => k + ": " + v).join("\\n")
            );
    });
});

const r = document.querySelectorAll(".sf-reveal");

if ("IntersectionObserver" in window) {
    const o = new IntersectionObserver(es => {
        es.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add("visible");
                o.unobserve(e.target);
            }
        });
    });

    r.forEach(e => o.observe(e));

} else {
    r.forEach(e => e.classList.add("visible"));
}
`;

const st = document.createElement("style");

st.textContent = WEBSITE_CSS + `
    .sf-editor {
        min-height: 570px;
    }

    .sf-editor .sf-form input {
        color: #222;
    }

    @media (max-width: 760px) {
        .sf-editor {
            min-height: 340px;
        }
    }
`;

document.head.append(st);

// ==============================
// ГЕНЕРАЦИЯ HTML БЛОКОВ
// ==============================

function blockHTML(b) {
    const title = esc(b.title);
    const text = esc(b.text);
    const a = hex(b.accent, "#6047e5");
    const img = media(b.media);
    const items = pairs(b.items);

    const button = `
        <a class="sf-btn" href="${esc(link(b.url))}">
            ${esc(b.button)}
        </a>
    `;

    let h = "";

    switch (b.type) {

        case "nav":
            h = `
                <nav class="sf-nav">
                    <b>${title}</b>

                    <div>
                        ${items.map(([n, u]) => `
                            <a href="${esc(link(u))}">
                                ${esc(n)}
                            </a>
                        `).join("")}
                    </div>
                </nav>
            `;
            break;

        case "hero":
            h = `
                <h1>${title}</h1>
                <p>${text}</p>
                <div>${button}</div>
            `;
            break;

        case "heading":
            h = `<h2>${title}</h2>`;
            break;

        case "text":
            h = `
                <p style="font-size:${clamp(b.size, 12, 100, 18)}px">
                    ${text}
                </p>
            `;
            break;

        case "button":
            h = button;
            break;

        case "image":
            h = img
                ? `
                    <img class="sf-img"
                        src="${esc(img)}"
                        alt="${esc(b.alt)}"
                        referrerpolicy="no-referrer">
                `
                : `
                    <div class="sf-empty">
                        Добавьте фото
                    </div>
                `;
            break;

        case "video":
            h = img?.startsWith("http")
                ? `
                    <video class="sf-video"
                        controls
                        preload="metadata"
                        src="${esc(img)}">
                    </video>
                `
                : `
                    <div class="sf-empty">
                        Добавьте ссылку на MP4
                    </div>
                `;
            break;

        case "gallery":
            h = `
                <h2>${title}</h2>

                <div class="sf-grid sf-gallery">
                    ${String(b.items)
                        .split("\n")
                        .map(media)
                        .filter(Boolean)
                        .slice(0, 20)
                        .map(u => `
                            <img src="${esc(u)}"
                                alt="Фото галереи"
                                loading="lazy">
                        `).join("")
                        || '<div class="sf-empty">Добавьте фото</div>'
                    }
                </div>
            `;
            break;

        case "cards":
        case "columns":
            h = `
                <h2>${title}</h2>

                <div class="sf-grid">
                    ${items
                        .slice(0, b.type === "columns" ? 2 : 30)
                        .map(([n, d]) => `
                            <article class="sf-card">
                                <h3>${esc(n)}</h3>
                                <p>${esc(d)}</p>
                            </article>
                        `).join("")
                    }
                </div>
            `;
            break;

        case "faq":
            h = `
                <h2>${title}</h2>

                ${items.map(([n, d]) => `
                    <details>
                        <summary>${esc(n)}</summary>
                        <p>${esc(d)}</p>
                    </details>
                `).join("")}
            `;
            break;

        case "form":
            h = `
                <h2>${title}</h2>

                <form class="sf-form"
                    data-email="${esc(
                        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.url)
                            ? b.url
                            : ""
                    )}">

                    <input name="Имя"
                        placeholder="Имя" required>

                    <input name="Email"
                        type="email"
                        placeholder="Email" required>

                    <textarea name="Сообщение"
                        placeholder="Сообщение" required>
                    </textarea>

                    <button class="sf-btn">
                        ${esc(b.button)}
                    </button>

                    <output></output>
                </form>
            `;
            break;

        case "footer":
            h = `
                <h2>${title}</h2>
                <p>${text}</p>
            `;
            break;

        case "line":
            h = '<hr class="sf-line">';
            break;

        case "space":
            h = `
                <div style="height:${clamp(b.height, 10, 400, 60)}px">
                </div>
            `;
            break;

        case "social":
            h = `
                <div class="sf-social">
                    ${items.map(([n, u]) => `
                        <a href="${esc(link(u))}">
                            ${esc(n)}
                        </a>
                    `).join("")}
                </div>
            `;
            break;
    }

    const style = `
        --a:${a};
        --pad:${clamp(b.pad, 0, 120, 24)}px;
        --size:${clamp(b.size, 12, 100, 28)}px;
        background:${hex(b.bg)};
        color:${hex(b.color, "#202333")};
        font-family:${fonts.includes(b.font) ? b.font : "Arial"},sans-serif;
        text-align:${["left", "center", "right"].includes(b.align) ? b.align : "center"};
        width:${clamp(b.width, 30, 100, 100)}%;
        margin:${clamp(b.margin, 0, 80, 0)}px auto;
        border-radius:${clamp(b.radius, 0, 60, 0)}px;
    `;

    return `
        <section id="${esc(anchor(b))}"
            class="sf-sec sf-${b.type}
                ${["fade", "up", "zoom"].includes(b.anim)
                    ? "sf-reveal " + b.anim
                    : ""}"

            style="${esc(style)}">

            ${h}

        </section>
    `;
}

// ==============================
// ВИЗУАЛЬНЫЙ РЕДАКТОР
// ==============================

function editor() {
    const p = P();
    const g = G();

    if (!p || !g) {
        return dashboard();
    }

    T.innerHTML = brand() + `
        <div class="row grow">

            ${btn("← Мои сайты", "home")}

            <strong>${esc(p.name)}</strong>

            <small id="status">
                ${savedOK ? "Сохранено" : "Не сохранено"}
            </small>

        </div>

        <div class="row">

            <button id="undo"
                data-action="undo"
                title="Отмена">↶</button>

            <button id="redo"
                data-action="redo"
                title="Возврат">↷</button>

            ${btn("◐", "theme")}

            ${btn("Просмотр", "preview")}

            ${btn("Экспорт", "export", "primary")}

        </div>
    `;

    A.innerHTML = `
        <div class="editor">

            <aside class="side">

                <h3>Страницы</h3>

                <div class="row">

                    <select id="pages" class="grow">

                        ${p.pages.map(x => `
                            <option
                                value="${esc(x.id)}"
                                ${x.id === gId ? "selected" : ""}>

                                ${esc(x.name)}

                            </option>
                        `).join("")}

                    </select>

                    ${btn("+", "addpage")}

                </div>

                <div class="row" style="margin-top:6px">

                    ${btn("✎", "renamepage")}

                    ${btn("Удалить", "delpage", "danger")}

                </div>

                <label>
                    Фон страницы

                    <input id="pageBg"
                        type="color"
                        value="${hex(g.bg)}">
                </label>

                <div class="row">

                    ${btn("Элементы", "elements",
                        tab === "elements" ? "active" : "")}

                    ${btn("Слои", "layers",
                        tab === "layers" ? "active" : "")}

                </div>

                <div id="leftPanel"></div>

                <h3>Проект</h3>

                ${btn("Скачать JSON", "savejson", "wide")}

            </aside>

            <section class="stage">

                <div class="stagebar">

                    <div class="row">

                        ${["desktop", "tablet", "mobile"]
                            .map((d, i) => btn(
                                ["ПК", "Планшет", "Телефон"][i],
                                "device:" + d,
                                device === d ? "active" : ""
                            )).join("")
                        }

                    </div>

                    <small id="count"></small>

                </div>

                <div class="workspace">

                    <div class="paper"
                        data-device="${device}">

                        <div class="browserbar">

                            ● ● ●　
                            ${esc(g.slug)}.html

                        </div>

                        <div id="canvas"
                            class="canvas sf sf-editor">
                        </div>

                    </div>

                </div>

            </section>

            <aside class="inspector" id="inspector">

            </aside>

        </div>
    `;

    renderLeft();
    canvas();
    inspector();
    historyButtons();
}

function renderLeft() {
    const l = $("leftPanel");

    if (!l) return;

    if (tab === "elements") {

        l.innerHTML = `
            <h3>Добавить элемент</h3>

            <small>
                Нажмите или перетащите блок
            </small>

            <input id="searchBlocks"
                placeholder="Найти элемент"
                style="margin-top:8px">

            <div id="palette" class="palette"></div>
        `;

        palette();

    } else {

        l.innerHTML = `
            <h3>Структура страницы</h3>

            <div class="list">

                ${G().blocks.map(b => btn(
                    kinds[b.type][0] + " " +
                    esc(
                        b.title === "Новый заголовок"
                            ? kinds[b.type][1]
                            : b.title
                    ),
                    "select:" + b.id,
                    sel === b.id ? "active" : ""
                )).join("")
                || "<small>Пока нет блоков</small>"}

            </div>
        `;
    }
}

function palette() {
    const q = $("searchBlocks").value.toLowerCase();

    $("palette").innerHTML = Object.entries(kinds)
        .filter(([k, v]) => v[1].toLowerCase().includes(q))
        .map(([k, v]) => `
            <button draggable="true"
                data-add="${k}"
                data-action="add:${k}">

                <b>${v[0]}</b>

                ${v[1]}

            </button>
        `).join("");
}

function canvas() {
    const g = G();
    const c = $("canvas");

    if (!g || !c) return;

    c.style.background = hex(g.bg);

    c.innerHTML = g.blocks.map(b => `
        <div class="block
            ${sel === b.id ? "selected" : ""}"

            data-block="${esc(b.id)}">

            <span class="block-tag">

                <span class="handle"
                    draggable="true"
                    data-move="${esc(b.id)}">

                    ⠿

                </span>

                ${kinds[b.type][1]}

            </span>

            ${blockHTML(b)}

        </div>
    `).join("") || `
        <div class="blank">

            <b>+</b>

            <h2>Чистый лист</h2>

            <p>
                Добавьте первый элемент из левой панели.
            </p>

            <button data-action="add:heading">
                Добавить заголовок
            </button>

        </div>
    `;

    $("count").textContent = g.blocks.length + " блоков";
}

// ==============================
// ПАНЕЛЬ НАСТРОЕК
// ==============================

function field(key, label, type = "text", opts = []) {
    const b = B();

    let h = "";

    if (type === "select") {

        h = `
            <select data-key="${key}">

                ${opts.map(o => `
                    <option
                        value="${esc(o)}"
                        ${b[key] === o ? "selected" : ""}>

                        ${esc(o)}

                    </option>
                `).join("")}

            </select>
        `;

    } else if (type === "textarea") {

        h = `
            <textarea data-key="${key}" rows="4">${esc(b[key])}</textarea>
        `;

    } else {

        h = `
            <input
                data-key="${key}"
                type="${type}"

                value="${esc(
                    type === "color"
                        ? hex(b[key])
                        : key === "media" && b.media.startsWith("data:")
                            ? ""
                            : b[key]
                )}"

                ${type === "range"
                    ? `min="${opts[0]}" max="${opts[1]}"`
                    : ""}>
        `;
    }

    return `
        <label>
            ${label}

            ${h}
        </label>
    `;
}

function inspector() {
    const b = B();
    const el = $("inspector");

    if (!b) {
        el.innerHTML = `
            <h3>Настройки блока</h3>

            <div class="empty">
                Выберите элемент на странице,
                чтобы изменить текст и оформление.
            </div>
        `;

        return;
    }

    const f = field;
    const t = b.type;
    const has = (...x) => x.includes(t);

    el.innerHTML = `
        <h3>${kinds[t][1]}</h3>

        <div class="row">

            ${btn("↑", "up")}

            ${btn("↓", "down")}

            ${btn("⧉ Копия", "dup")}

            ${btn("✕", "remove", "danger")}

        </div>

        <details open>

            <summary>Содержимое</summary>

            ${has(
                "nav", "hero", "heading",
                "cards", "columns", "faq",
                "gallery", "footer", "form"
            ) ? f("title", "Заголовок") : ""}

            ${has("hero", "text", "footer")
                ? f("text", "Текст", "textarea")
                : ""}

            ${has("hero", "button", "form")
                ? f("button", "Надпись кнопки") +
                  f("url",
                    t === "form"
                        ? "Email получателя (откроется почтовое приложение)"
                        : "Ссылка / страница.html / #ID")
                : ""}

            ${has(
                "nav", "cards", "columns",
                "faq", "social", "gallery"
            ) ? f(
                "items",

                t === "gallery"
                    ? "Ссылки на фото, по одной в строке"
                    : "Каждая строка: название | значение",

                "textarea"
            ) : ""}

            ${has("image", "video")
                ? f("media",
                    t === "video"
                        ? "Прямая ссылка на MP4"
                        : "URL фотографии")
                : ""}

            ${t === "image"
                ? f("alt", "Описание фото") + `
                    <label>
                        Загрузить фото

                        <input id="imageFile"
                            type="file"
                            accept="image/*">
                    </label>
                `
                : ""}

            ${t === "space"
                ? f("height", "Высота", "range", [10, 400])
                : ""}

        </details>

        <details open>

            <summary>Оформление</summary>

            <div class="split">

                ${f("bg", "Фон", "color")}

                ${f("color", "Текст", "color")}

            </div>

            ${f("accent", "Акцент", "color")}

            ${f("font", "Шрифт", "select", fonts)}

            ${f("size",
                "Размер заголовка / текста",
                "range",
                [12, 100])}

            ${f("align",
                "Выравнивание",
                "select",
                ["left", "center", "right"])}

        </details>

        <details>

            <summary>Размеры и отступы</summary>

            ${f("width", "Ширина, %",
                "range", [30, 100])}

            ${f("pad", "Внутренний отступ",
                "range", [0, 120])}

            ${f("margin", "Внешний отступ",
                "range", [0, 80])}

            ${f("radius", "Скругление",
                "range", [0, 60])}

        </details>

        <details>

            <summary>Анимация и ссылки</summary>

            ${f("anim",
                "Появление при прокрутке",
                "select",
                ["none", "fade", "up", "zoom"])}

            ${f("anchor",
                "ID блока для ссылки #ID")}

        </details>

        <small>
            Изменения сохраняются автоматически.
        </small>
    `;
}

function select(id) {
    sel = id;

    canvas();
    inspector();

    if (tab === "layers") {
        renderLeft();
    }
}

function add(type, index = G().blocks.length) {
    if (!Object.hasOwn(kinds, type)) return;

    if (G().blocks.length >= 200) {
        return toast("Максимум 200 блоков на странице");
    }

    change(() => {
        const b = block(type);

        G().blocks.splice(index, 0, b);

        sel = b.id;
    });
}

function slugify(s) {
    return s
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function nextSlug(g) {
    let n = 2;

    while (g.pages.some(x => x.slug === "page-" + n)) {
        n++;
    }

    return "page-" + n;
}

// ==============================
// МОДАЛЬНЫЕ ОКНА
// ==============================

function show(title, html) {
    $("modalTitle").textContent = title;
    $("modalBody").innerHTML = html;

    $("modal").showModal();
}

$("close").onclick = () => {
    $("modal").close();
};

// ==============================
// ЭКСПОРТ HTML, CSS, JS
// ==============================

function html(g, single = false) {
    const css = single
        ? `<style>${WEBSITE_CSS}</style>`
        : '<link rel="stylesheet" href="style.css">';

    const js = single
        ? `<script>${WEBSITE_JS}<\/script>`
        : '<script src="script.js" defer><\/script>';

    return `<!doctype html>
<html lang="ru">
<head>
    <meta charset="utf-8">

    <meta name="viewport"
        content="width=device-width,initial-scale=1">

    <title>${esc(P().name + " — " + g.name)}</title>

    ${css}
</head>
<body>

    <main class="sf"
        style="background:${hex(g.bg)}">

        ${g.blocks.map(blockHTML).join("\n")}

    </main>

    ${js}

</body>
</html>`;
}

function files() {
    return Object.fromEntries([
        ...P().pages.map(g => [
            g.slug + ".html",
            html(g)
        ]),

        ["style.css", WEBSITE_CSS.trim()],

        ["script.js", WEBSITE_JS.trim()]
    ]);
}

function download(name, data, type = "text/plain") {
    const u = URL.createObjectURL(
        new Blob([data], { type })
    );

    const a = document.createElement("a");

    a.href = u;
    a.download = name;

    document.body.append(a);

    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(u), 1000);
}

function exportModal() {
    const f = files();

    exportDraft = f;

    show("Экспорт исходного кода", `
        <p class="muted">
            Все страницы, CSS и JS.
            Редактируйте код перед скачиванием.

            Изменения применяются только к экспортируемым
            файлам, не к визуальным блокам.
        </p>

        <div class="row" style="margin-top:12px">

            <select id="filePick" class="grow">

                ${Object.keys(f).map(n => `
                    <option>${esc(n)}</option>
                `).join("")}

            </select>

            ${btn("Копировать", "copycode")}

            ${btn("Скачать файл", "downloadcode")}

        </div>

        <textarea class="code"
            id="out"
            spellcheck="false">
        </textarea>

        ${btn(
            "↓ Скачать весь сайт ZIP",
            "zip",
            "primary"
        )}
    `);

    $("out").value = f[$("filePick").value];

    $("filePick").onchange = () => {
        $("out").value = f[$("filePick").value];
    };

    $("out").oninput = () => {
        f[$("filePick").value] = $("out").value;
    };
}

// ==============================
// ГЕНЕРАЦИЯ ZIP БЕЗ БИБЛИОТЕК
// ==============================

function zipFiles(f) {
    const enc = new TextEncoder();

    const parts = [];
    const central = [];

    let offset = 0;

    function crc(a) {
        let c = ~0;

        for (const x of a) {
            c ^= x;

            for (let i = 0; i < 8; i++) {
                c = (c >>> 1) ^
                    ((c & 1) ? 0xedb88320 : 0);
            }
        }

        return (~c) >>> 0;
    }

    function hdr(n, vals) {
        const a = new Uint8Array(n);
        const d = new DataView(a.buffer);

        for (const [pos, len, v] of vals) {
            if (len === 2) {
                d.setUint16(pos, v, true);
            } else {
                d.setUint32(pos, v, true);
            }
        }

        return a;
    }

    for (const [n, s] of Object.entries(f)) {
        const name = enc.encode(n);
        const data = enc.encode(s);

        const c = crc(data);

        const l = hdr(30, [
            [0, 4, 0x04034b50],
            [4, 2, 20],
            [6, 2, 2048],
            [14, 4, c],
            [18, 4, data.length],
            [22, 4, data.length],
            [26, 2, name.length]
        ]);

        const cdir = hdr(46, [
            [0, 4, 0x02014b50],
            [4, 2, 20],
            [6, 2, 20],
            [8, 2, 2048],
            [16, 4, c],
            [20, 4, data.length],
            [24, 4, data.length],
            [28, 2, name.length],
            [42, 4, offset]
        ]);

        parts.push(l, name, data);
        central.push(cdir, name);

        offset += l.length + name.length + data.length;
    }

    const size = central.reduce(
        (s, a) => s + a.length,
        0
    );

    const count = Object.keys(f).length;

    const end = hdr(22, [
        [0, 4, 0x06054b50],
        [8, 2, count],
        [10, 2, count],
        [12, 4, size],
        [16, 4, offset]
    ]);

    const out = new Uint8Array(
        offset + size + 22
    );

    let i = 0;

    for (const a of [...parts, ...central, end]) {
        out.set(a, i);
        i += a.length;
    }

    return out;
}

// ==============================
// ПРЕДПРОСМОТР
// ==============================

function preview() {
    const g = G();

    show("Предпросмотр: " + g.name, `
        <div class="row" style="margin-bottom:10px">

            ${P().pages.map(x => btn(
                esc(x.name),
                "pv:" + x.id
            )).join("")}

        </div>

        <iframe id="frame"
            sandbox="allow-scripts"
            title="Предпросмотр">
        </iframe>
    `);

    previewPage(g);
}

function previewPage(g) {
    const f = $("frame");

    f.srcdoc = html(g, true).replace(
        "</body>",

        '<script>document.addEventListener("click",e=>{const a=e.target.closest("a");if(a&&/^[\\w-]+\\.html/.test(a.getAttribute("href")||"")){e.preventDefault();}});<\/script></body>'
    );

    f.style.width =
        device === "mobile"
            ? "min(390px,100%)"
            : device === "tablet"
                ? "min(768px,100%)"
                : "100%";
}

// ==============================
// ИМПОРТ ПРОЕКТА
// ==============================

function normalize(raw) {
    if (
        !raw ||
        !Array.isArray(raw.pages) ||
        !raw.pages.length
    ) {
        throw Error("Неверный файл проекта");
    }

    const p = project(
        String(raw.name || "Импорт").slice(0, 80)
    );

    const used = new Set();

    p.pages = raw.pages.slice(0, 40).map((g, i) => {
        let s = i === 0
            ? "index"
            : slugify(String(g.slug || ""));

        if (!s || used.has(s)) {
            s = "page-" + (i + 1);
        }

        while (used.has(s)) {
            s += "-x";
        }

        used.add(s);

        const q = page(
            String(g.name || "Страница").slice(0, 80),
            s
        );

        q.bg = hex(g.bg);

        q.blocks = (
            Array.isArray(g.blocks) ? g.blocks : []
        )
            .slice(0, 200)

            .filter(b => b && Object.hasOwn(kinds, b.type))

            .map(b => {
                const n = block(b.type);

                for (const k in n) {
                    if (
                        !["id", "type"].includes(k) &&
                        typeof n[k] === typeof b[k]
                    ) {
                        n[k] = typeof b[k] === "string"
                            ? b[k].slice(
                                0,
                                k === "media" ? 8000000 : 30000
                            )
                            : b[k];
                    }
                }

                return n;
            });

        return q;
    });

    return p;
}

// ==============================
// ОБРАБОТЧИКИ ВСЕХ КНОПОК
// ==============================

document.addEventListener("click", async e => {
    const trigger = e.target.closest("[data-action]");

    if (!trigger) {
        const target = e.target.closest("#canvas .block");

        if (target) {
            if (e.target.closest("a,button")) {
                e.preventDefault();
            }

            if (
                !e.target.closest("summary,video,input,textarea") &&
                sel !== target.dataset.block
            ) {
                select(target.dataset.block);
            }
        }

        return;
    }

    const [act, id] = trigger.dataset.action.split(":");

    const p = P();
    const g = G();
    const b = B();

    switch (act) {

        case "home":
            dashboard();
            break;

        case "theme":
            theme();
            break;

        case "new":
            newProject();
            break;

        case "template":
            newProject(+id);
            break;

        case "open":
            openProject(id);
            break;

        case "clone": {
            const src = db.projects.find(x => x.id === id);

            if (src) {
                const q = copy(src);

                q.id = uid();
                q.name += " (копия)";
                q.updated = Date.now();

                db.projects.unshift(q);

                save();
                renderProjects();
            }

            break;
        }

        case "rename": {
            const q = db.projects.find(x => x.id === id);

            const n = prompt("Название", q.name);

            if (n?.trim()) {
                q.name = n.trim();

                save();
                renderProjects();
            }

            break;
        }

        case "delete":
            if (confirm("Удалить этот проект?")) {
                db.projects = db.projects.filter(
                    x => x.id !== id
                );

                save();
                renderProjects();
            }

            break;

        case "import":
            $("importFile").click();
            break;

        case "undo":
            restore(past, future);
            break;

        case "redo":
            restore(future, past);
            break;

        case "addpage": {
            if (p.pages.length >= 40) {
                return toast("Максимум 40 страниц");
            }

            const n = prompt(
                "Название страницы",
                "Новая страница"
            );

            if (n?.trim()) {
                const s = prompt(
                    "Имя HTML-файла (латиница, без .html)",
                    nextSlug(p)
                );

                if (s === null) return;

                const k = slugify(s);

                if (!k || p.pages.some(x => x.slug === k)) {
                    return toast("Имя уже занято или неверно");
                }

                change(() => {
                    const q = page(n.trim(), k);

                    p.pages.push(q);

                    gId = q.id;
                    sel = null;
                });
            }

            break;
        }

        case "renamepage": {
            const n = prompt("Название страницы", g.name);

            if (n?.trim()) {
                change(() => {
                    g.name = n.trim();
                });
            }

            break;
        }

        case "delpage":
            if (g.slug === "index") {
                toast("Главную страницу удалить нельзя");

            } else if (confirm("Удалить страницу?")) {
                change(() => {
                    p.pages = p.pages.filter(
                        x => x.id !== gId
                    );

                    gId = p.pages[0].id;
                    sel = null;
                });
            }

            break;

        case "elements":
        case "layers":
            tab = act;
            editor();
            break;

        case "add":
            add(id);
            break;

        case "select":
            select(id);
            break;

        case "remove":
            if (b) {
                change(() => {
                    g.blocks = g.blocks.filter(
                        x => x.id !== sel
                    );

                    sel = null;
                });
            }

            break;

        case "dup":
            if (b && g.blocks.length < 200) {
                change(() => {
                    const q = copy(b);

                    q.id = uid();
                    q.anchor = "";

                    g.blocks.splice(
                        g.blocks.indexOf(b) + 1,
                        0,
                        q
                    );

                    sel = q.id;
                });
            }

            break;

        case "up":
        case "down":
            if (b) {
                const i = g.blocks.indexOf(b);

                const j = i + (
                    act === "up" ? -1 : 1
                );

                if (j >= 0 && j < g.blocks.length) {
                    change(() => {
                        [g.blocks[i], g.blocks[j]] =
                            [g.blocks[j], g.blocks[i]];
                    });
                }
            }

            break;

        case "device":
            device = id;
            editor();
            break;

        case "preview":
            preview();
            break;

        case "pv":
            previewPage(
                p.pages.find(x => x.id === id)
            );
            break;

        case "export":
            exportModal();
            break;

        case "copycode":
            try {
                await navigator.clipboard.writeText(
                    $("out").value
                );

                toast("Код скопирован");

            } catch {
                $("out").select();

                toast("Нажмите Ctrl+C");
            }

            break;

        case "downloadcode":
            download(
                $("filePick").value,
                $("out").value
            );

            break;

        case "zip":
            download(
                "siteforge-site.zip",
                zipFiles(exportDraft || files()),
                "application/zip"
            );

            break;

        case "savejson":
            download(
                "siteforge-project.json",
                JSON.stringify(p, null, 2),
                "application/json"
            );

            break;
    }
});

// ==============================
// РЕДАКТИРОВАНИЕ В РЕАЛЬНОМ ВРЕМЕНИ
// ==============================

let focused = null;

document.addEventListener("focusin", () => {
    focused = null;
});

document.addEventListener("input", e => {
    const t = e.target;

    if (t.id === "projectSearch") {
        return renderProjects();
    }

    if (t.id === "searchBlocks") {
        return palette();
    }

    const b = B();

    if (t.id === "pageBg" || t.dataset.key && b) {

        if (focused !== t) {
            snapshot();
            focused = t;
        }

        if (t.id === "pageBg") {
            G().bg = t.value;

        } else {
            b[t.dataset.key] =
                t.type === "range"
                    ? +t.value
                    : t.value;
        }

        P().updated = Date.now();

        canvas();
        save();
    }
});

// ==============================
// ВЫБОР СТРАНИЦ И ЗАГРУЗКА ФОТО
// ==============================

document.addEventListener("change", async e => {
    const t = e.target;

    if (t.id === "pages") {
        gId = t.value;
        sel = null;

        editor();
    }

    if (t.id === "importFile") {
        try {
            const f = t.files[0];

            if (!f) return;

            if (f.size > 25000000) {
                throw Error("Файл слишком большой");
            }

            const p = normalize(
                JSON.parse(await f.text())
            );

            db.projects.unshift(p);

            save();
            openProject(p.id);

        } catch (err) {
            toast(err.message);

        } finally {
            t.value = "";
        }
    }

    if (t.id === "imageFile" && B()) {
        const f = t.files[0];
        const b = B();

        if (!f) return;

        if (
            !f.type.startsWith("image/") ||
            f.size > 15000000
        ) {
            return toast("Выберите фото до 15 МБ");
        }

        const u = URL.createObjectURL(f);

        try {
            const im = new Image();

            im.src = u;

            await im.decode();

            const c = document.createElement("canvas");

            const s = Math.min(
                1,
                1400 / Math.max(im.width, im.height)
            );

            c.width = Math.max(
                1,
                Math.round(im.width * s)
            );

            c.height = Math.max(
                1,
                Math.round(im.height * s)
            );

            c.getContext("2d").drawImage(
                im, 0, 0, c.width, c.height
            );

            if (B() === b) {
                change(() => {
                    b.media = c.toDataURL(
                        "image/webp",
                        .8
                    );
                });
            }

        } catch {
            toast("Не удалось открыть фото");

        } finally {
            URL.revokeObjectURL(u);
        }
    }
});

document.addEventListener("submit", e => {
    if (e.target.closest("#canvas")) {
        e.preventDefault();
    }
});

// ==============================
// DRAG & DROP
// ==============================

document.addEventListener("dragstart", e => {
    const a = e.target.closest(
        "[data-add],[data-move]"
    );

    if (!a) return;

    drag = a.dataset.add
        ? ["add", a.dataset.add]
        : ["move", a.dataset.move];

    e.dataTransfer.setData(
        "text/plain",
        drag.join(":")
    );

    e.dataTransfer.effectAllowed =
        drag[0] === "add" ? "copy" : "move";
});

function clearDrop() {
    document.querySelectorAll(".before,.after")
        .forEach(x => {
            x.classList.remove("before", "after");
        });
}

document.addEventListener("dragover", e => {
    if (!drag || !e.target.closest("#canvas")) {
        return;
    }

    e.preventDefault();

    clearDrop();

    const x = e.target.closest(".block");

    if (x) {
        x.classList.add(
            e.clientY <
                x.getBoundingClientRect().top +
                x.offsetHeight / 2
                ? "before"
                : "after"
        );
    }
});

document.addEventListener("drop", e => {
    if (!drag || !e.target.closest("#canvas")) {
        return;
    }

    e.preventDefault();

    const g = G();

    const x = e.target.closest(".block");

    let i = x
        ? g.blocks.findIndex(
            b => b.id === x.dataset.block
        )
        : g.blocks.length;

    if (
        x &&
        e.clientY >
            x.getBoundingClientRect().top +
            x.offsetHeight / 2
    ) {
        i++;
    }

    const [a, id] = drag;

    drag = null;

    clearDrop();

    if (a === "add") {
        add(id, i);

    } else {
        change(() => {
            const old = g.blocks.findIndex(
                b => b.id === id
            );

            if (old < 0) return;

            const [b] = g.blocks.splice(old, 1);

            if (old < i) {
                i--;
            }

            g.blocks.splice(i, 0, b);

            sel = id;
        });
    }
});

document.addEventListener("dragend", () => {
    drag = null;

    clearDrop();
});

// ==============================
// ГОРЯЧИЕ КЛАВИШИ
// ==============================

document.addEventListener("keydown", e => {
    if (!P() || $("modal").open) return;

    const ctrl = e.ctrlKey || e.metaKey;

    const k = e.key.toLowerCase();

    if (ctrl && k === "s") {
        e.preventDefault();

        if (save()) {
            toast("Проект сохранён");
        }
    }

    if (e.target.matches("input,textarea,select")) {
        return;
    }

    if (ctrl && k === "z") {
        e.preventDefault();

        if (e.shiftKey) {
            restore(future, past);
        } else {
            restore(past, future);
        }
    }

    if (ctrl && k === "y") {
        e.preventDefault();

        restore(future, past);
    }
});

// ==============================
// ЗАПУСК SITEFORGE 3.0
// ==============================

dashboard();
