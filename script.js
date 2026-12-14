
"use strict";

const $ = id => document.getElementById(id);
const STORAGE = "siteforge_v2_project";

const blocks = [
    { type: "nav", name: "Меню", icon: "☰", group: "Структура" },
    { type: "hero", name: "Главный экран", icon: "▣", group: "Структура" },
    { type: "footer", name: "Подвал сайта", icon: "▤", group: "Структура" },
    { type: "spacer", name: "Отступ", icon: "↕", group: "Структура" },
    { type: "heading", name: "Заголовок", icon: "H", group: "Основное" },
    { type: "text", name: "Текст", icon: "¶", group: "Основное" },
    { type: "button", name: "Кнопка", icon: "▰", group: "Основное" },
    { type: "divider", name: "Разделитель", icon: "―", group: "Основное" },
    { type: "image", name: "Фото", icon: "▧", group: "Медиа" },
    { type: "video", name: "Видео", icon: "▷", group: "Медиа" },
    { type: "gallery", name: "Галерея", icon: "▦", group: "Медиа" },
    { type: "cards", name: "Карточки", icon: "▥", group: "Бизнес" },
    { type: "faq", name: "Вопросы FAQ", icon: "?", group: "Бизнес" },
    { type: "contact", name: "Контакты", icon: "✉", group: "Бизнес" }
];

const blockMap = Object.fromEntries(
    blocks.map(b => [b.type, b])
);

const fonts = [
    "Arial",
    "Georgia",
    "Verdana",
    "Tahoma",
    "Trebuchet MS",
    "Courier New",
    "Segoe UI"
];

let selectedId = null;
let device = "desktop";
let codeTab = "html";
let undoStack = [];
let redoStack = [];
let toastTimer;
let editing = false;

function uid() {
    return "b" + Date.now().toString(36) +
        Math.random().toString(36).slice(2, 9);
}

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function esc(value = "") {
    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}

function num(value, min, max, fallback) {
    const n = Number(value);

    return Number.isFinite(n)
        ? Math.max(min, Math.min(max, n))
        : fallback;
}

function color(value, fallback) {
    return /^#[0-9a-f]{6}$/i.test(value)
        ? value
        : fallback;
}

function safeLink(value) {
    const s = String(value || "").trim();

    if (/^#[a-z0-9_-]*$/i.test(s)) return s;

    if (/^(mailto:|tel:)/i.test(s)) return s;

    try {
        const url = new URL(s);

        if (["http:", "https:"].includes(url.protocol)) {
            return url.href;
        }
    } catch {}

    return "#";
}

function safeMedia(value, image = true) {
    const s = String(value || "").trim();

    if (image &&
        /^data:image\/(png|jpeg|webp|gif|avif);base64,[a-z0-9+/=]+$/i.test(s)) {
        return s;
    }

    try {
        const url = new URL(s);

        if (["http:", "https:"].includes(url.protocol)) {
            return url.href;
        }
    } catch {}

    return "";
}

function emptyProject() {
    return {
        name: "Новый проект",
        lang: "ru",
        description: "",
        background: "#ffffff",
        blocks: []
    };
}

function makeBlock(type) {
    const base = {
        id: uid(),
        type,
        anchor: "",
        title: "Ваш заголовок",
        text: "Добавьте описание вашего проекта.",
        button: "Подробнее",
        href: "#",
        image: "",
        alt: "Изображение",
        video: "",
        items: "",
        bg: "#ffffff",
        color: "#1b1c25",
        accent: "#8b5cf6",
        font: "Arial",
        size: 32,
        padding: 35,
        margin: 0,
        radius: 0,
        width: 100,
        align: "center",
        shadow: "none",
        animation: "none",
        height: 60
    };

    const defaults = {
        nav: {
            title: "MyBrand",
            items: "Главная | #\nО нас | #about\nКонтакты | #contact",
            padding: 20,
            size: 23
        },

        hero: {
            title: "Ваше будущее начинается здесь",
            text: "Расскажите посетителям о вашем проекте.",
            button: "Начать",
            bg: "#ede9fe",
            color: "#241740",
            size: 58,
            padding: 75
        },

        heading: {
            title: "Новый заголовок",
            size: 36
        },

        text: {
            text: "Напишите здесь любой текст.",
            size: 17,
            padding: 25
        },

        button: {
            button: "Нажмите сюда",
            padding: 20
        },

        image: {
            padding: 20
        },

        video: {
            padding: 20
        },

        gallery: {
            title: "Наша галерея",
            items: "",
            size: 34
        },

        cards: {
            title: "Наши преимущества",
            items: "Качество | Описание преимущества\nСкорость | Описание преимущества\nПоддержка | Описание преимущества"
        },

        faq: {
            title: "Частые вопросы",
            items: "Первый вопрос? | Ваш ответ\nВторой вопрос? | Ваш ответ"
        },

        contact: {
            anchor: "contact",
            title: "Свяжитесь с нами",
            text: "Мы всегда рады вашим сообщениям.",
            button: "Написать",
            bg: "#f4f0ff"
        },

        footer: {
            title: "MyBrand",
            text: "Все права защищены.",
            bg: "#171721",
            color: "#ffffff",
            size: 20,
            padding: 30
        },

        divider: {
            padding: 15
        },

        spacer: {
            padding: 0,
            height: 60
        }
    };

    return { ...base, ...defaults[type] };
}

// Проверка данных загружаемого проекта

function normalizeProject(raw) {
    if (!raw || !Array.isArray(raw.blocks)) {
        throw new Error("Некорректный файл проекта");
    }

    const result = emptyProject();

    result.name = String(raw.name || "Новый проект").slice(0, 80);

    result.lang = ["ru", "uz", "en"].includes(raw.lang)
        ? raw.lang
        : "ru";

    result.description = String(raw.description || "").slice(0, 500);
    result.background = color(raw.background, "#ffffff");

    const usedIds = new Set();

    result.blocks = raw.blocks.slice(0, 200)
        .filter(b => b && Object.hasOwn(blockMap, b.type))
        .map(b => {
            const normalized = makeBlock(b.type);

            for (const key of Object.keys(normalized)) {
                if (key === "type" || key === "id") continue;

                if (typeof normalized[key] === "string" &&
                    typeof b[key] === "string") {

                    normalized[key] = b[key].slice(
                        0,
                        key === "image" ? 8000000 : 20000
                    );
                }

                if (typeof normalized[key] === "number" &&
                    Number.isFinite(b[key])) {
                    normalized[key] = b[key];
                }
            }

            if (/^[a-z0-9_-]{1,100}$/i.test(b.id) &&
                !usedIds.has(b.id)) {
                normalized.id = b.id;
            }

            usedIds.add(normalized.id);

            return normalized;
        });

    return result;
}

let state = emptyProject();

try {
    const saved = localStorage.getItem(STORAGE);

    if (saved) {
        state = normalizeProject(JSON.parse(saved));
    }
} catch {}

// Стили создаваемого сайта.
// Эти стили экспортируются в отдельный style.css.

const WEBSITE_CSS = `
* {
    box-sizing: border-box;
}

html {
    scroll-behavior: smooth;
}

body {
    margin: 0;
    background: #ffffff;
}

.sf-site {
    min-height: 100vh;
    color: #1b1c25;
    font-family: Arial, sans-serif;
    line-height: 1.6;
    container-type: inline-size;
}

.sf-site * {
    box-sizing: border-box;
}

.sf-section {
    position: relative;
    padding: var(--pad);
    overflow-wrap: anywhere;
}

.sf-section h1,
.sf-section h2,
.sf-section h3,
.sf-section p {
    margin: 0;
}

.sf-section h1,
.sf-section h2 {
    font-weight: 800;
    font-size: var(--size);
    font-size: min(var(--size), max(17px, 8cqi));
    line-height: 1.15;
    letter-spacing: -.035em;
}

.sf-section p {
    white-space: pre-wrap;
}

.sf-hero {
    min-height: 340px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-image: radial-gradient(
        ellipse at top right,
        #ffffff45,
        transparent 65%
    );
}

.sf-hero > div {
    width: 100%;
    max-width: 1000px;
}

.sf-hero p,
.sf-contact p {
    font-size: 16px;
    opacity: .82;
    margin: 20px 0;
}

.sf-button {
    display: inline-block;
    padding: 13px 26px;
    color: white;
    background: var(--accent);
    border-radius: 10px;
    font-size: 15px;
    font-weight: 700;
    text-decoration: none;
    transition: transform .2s, filter .2s;
}

.sf-button:hover {
    transform: translateY(-3px);
    filter: brightness(1.1);
}

.sf-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
}

.sf-brand {
    font-size: var(--size);
    font-weight: 800;
    line-height: 1.2;
}

.sf-links {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    align-items: center;
}

.sf-links a {
    color: inherit;
    text-decoration: none;
    font-size: 14px;
    transition: color .2s;
}

.sf-links a:hover {
    color: var(--accent);
}

.sf-menu-button {
    display: none;
    border: 1px solid currentColor;
    background: transparent;
    color: inherit;
    border-radius: 6px;
    font-size: 18px;
    padding: 5px 10px;
    cursor: pointer;
}

.sf-image,
.sf-video {
    display: inline-block;
    width: 100%;
    max-width: 1000px;
    max-height: 650px;
    object-fit: contain;
    border-radius: 12px;
    vertical-align: middle;
}

.sf-placeholder {
    min-height: 210px;
    border: 2px dashed #b6a1ef;
    border-radius: 12px;
    color: #8f83ad;
    display: grid;
    place-content: center;
    padding: 20px;
    text-align: center;
    font-size: 14px;
}

.sf-grid {
    display: grid;
    grid-template-columns: repeat(
        auto-fit,
        minmax(min(100%, 190px), 1fr)
    );
    gap: 18px;
    margin-top: 25px;
    text-align: left;
}

.sf-card {
    background: #8888880b;
    border: 1px solid #88888835;
    border-radius: 14px;
    padding: 22px;
    transition: transform .25s;
}

.sf-card:hover {
    transform: translateY(-5px);
}

.sf-card b {
    display: block;
    color: var(--accent);
    font-size: 29px;
    margin-bottom: 12px;
}

.sf-card h3 {
    font-size: 19px;
    margin-bottom: 10px;
}

.sf-card p {
    font-size: 14px;
    opacity: .8;
}

.sf-gallery img {
    width: 100%;
    height: 190px;
    object-fit: cover;
    border-radius: 12px;
}

.sf-faq {
    margin: 15px 0 0;
    padding: 16px;
    border: 1px solid #88888835;
    border-radius: 10px;
    text-align: left;
}

.sf-faq summary {
    cursor: pointer;
    font-size: 15px;
    font-weight: 700;
}

.sf-faq p {
    margin-top: 12px;
    font-size: 14px;
    opacity: .85;
}

.sf-line {
    border: 0;
    margin: 0;
    height: 2px;
    background: var(--accent);
}

.sf-footer p {
    font-size: 13px;
    opacity: .7;
    margin-top: 10px;
}

.sf-anim-fade {
    animation: sfFade .8s ease both;
}

.sf-anim-up {
    animation: sfUp .8s ease both;
}

.sf-anim-zoom {
    animation: sfZoom .7s ease both;
}

@keyframes sfFade {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes sfUp {
    from { opacity: 0; transform: translateY(22px); }
    to { opacity: 1; transform: translateY(0); }
}

@keyframes sfZoom {
    from { opacity: 0; transform: scale(.95); }
    to { opacity: 1; transform: scale(1); }
}

@container (max-width: 600px) {
    .sf-section {
        padding: min(var(--pad), 25px);
    }

    .sf-hero {
        min-height: 280px;
    }

    .sf-nav {
        flex-wrap: wrap;
    }

    .sf-menu-button {
        display: inline-block;
    }

    .sf-links {
        display: none;
        width: 100%;
        flex-direction: column;
        align-items: flex-start;
    }

    .sf-links.open {
        display: flex;
    }
}

@media (prefers-reduced-motion: reduce) {
    .sf-site *,
    .sf-site *::before,
    .sf-site *::after {
        animation: none !important;
        transition: none !important;
    }

    html {
        scroll-behavior: auto;
    }
}
`;

// JavaScript создаваемого сайта

const WEBSITE_JS = `
"use strict";

document.querySelectorAll(".sf-menu-button").forEach(button => {
    button.addEventListener("click", () => {
        const menu = button.parentElement.querySelector(".sf-links");

        if (!menu) return;

        const open = menu.classList.toggle("open");

        button.setAttribute("aria-expanded", String(open));
    });
});

document.querySelectorAll(".sf-links a").forEach(link => {
    link.addEventListener("click", () => {
        const nav = link.closest(".sf-nav");

        nav.querySelector(".sf-links").classList.remove("open");

        nav.querySelector(".sf-menu-button")
            .setAttribute("aria-expanded", "false");
    });
});
`;

const injectedCSS = document.createElement("style");

injectedCSS.textContent = WEBSITE_CSS + `
    #canvas.sf-site {
        min-height: 650px;
    }

    #canvas .sf-section {
        animation: none !important;
    }

    @media (max-width: 850px) {
        #canvas.sf-site {
            min-height: 420px;
        }
    }
`;

document.head.appendChild(injectedCSS);

// Сохранение и история изменений

function toast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("visible");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        $("toast").classList.remove("visible");
    }, 2600);
}

function save() {
    try {
        localStorage.setItem(STORAGE, JSON.stringify(state));

        $("status").textContent = "● Сохранено";
        $("status").style.color = "#6ee7b7";

        return true;
    } catch {
        $("status").textContent = "● Не сохранено";
        $("status").style.color = "#ff879a";

        return false;
    }
}

function updateHistoryButtons() {
    $("undo").disabled = !undoStack.length;
    $("redo").disabled = !redoStack.length;
}

function snapshot() {
    undoStack.push(clone(state));

    if (undoStack.length > 15) {
        undoStack.shift();
    }

    redoStack = [];

    updateHistoryButtons();
}

function undo() {
    if (!undoStack.length) return;

    redoStack.push(clone(state));
    state = undoStack.pop();
    selectedId = null;

    renderAll();
    toast("Действие отменено");
}

function redo() {
    if (!redoStack.length) return;

    undoStack.push(clone(state));
    state = redoStack.pop();
    selectedId = null;

    renderAll();
    toast("Действие возвращено");
}

$("undo").onclick = undo;
$("redo").onclick = redo;

function selected() {
    return state.blocks.find(b => b.id === selectedId);
}

// Генерация HTML каждого блока

function parseItems(value) {
    return String(value || "")
        .split("\n")
        .filter(line => line.trim())
        .slice(0, 30)
        .map(line => {
            const parts = line.split("|");

            return [
                parts.shift().trim(),
                parts.join("|").trim()
            ];
        });
}

function buttonHTML(b) {
    return b.button
        ? `<a class="sf-button" href="${esc(safeLink(b.href))}">
               ${esc(b.button)}
           </a>`
        : "";
}

function blockHTML(b) {
    const bg = color(b.bg, "#ffffff");
    const fg = color(b.color, "#1b1c25");
    const accent = color(b.accent, "#8b5cf6");

    const size = num(b.size, 12, 100, 32);
    const padding = num(b.padding, 0, 150, 35);
    const margin = num(b.margin, 0, 100, 0);
    const radius = num(b.radius, 0, 60, 0);
    const width = num(b.width, 30, 100, 100);
    const height = num(b.height, 10, 400, 60);

    const font = fonts.includes(b.font) ? b.font : "Arial";

    const align = ["left", "center", "right"].includes(b.align)
        ? b.align
        : "center";

    const shadows = {
        none: "none",
        soft: "0 8px 25px rgba(0,0,0,.08)",
        medium: "0 15px 35px rgba(0,0,0,.15)",
        strong: "0 20px 50px rgba(0,0,0,.28)"
    };

    const shadow = Object.hasOwn(shadows, b.shadow)
        ? shadows[b.shadow]
        : "none";

    const animation = ["fade", "up", "zoom"].includes(b.animation)
        ? "sf-anim-" + b.animation
        : "";

    const anchor = /^[a-z][a-z0-9_-]{0,80}$/i.test(b.anchor)
        ? b.anchor
        : b.id;

    const css = `
        --size:${size}px;
        --pad:${padding}px;
        --accent:${accent};
        background-color:${bg};
        color:${fg};
        font-family:'${font}',sans-serif;
        text-align:${align};
        border-radius:${radius}px;
        width:${width}%;
        margin:${margin}px auto;
        box-shadow:${shadow};
    `;

    let html = "";
    let className = "";

    switch (b.type) {

        case "nav":
            className = "sf-nav";

            html = `
                <div class="sf-brand">${esc(b.title)}</div>

                <button class="sf-menu-button" type="button"
                    aria-label="Меню" aria-expanded="false">☰</button>

                <nav class="sf-links">
                    ${parseItems(b.items).map(([label, href]) =>
                        `<a href="${esc(safeLink(href))}">
                            ${esc(label)}
                        </a>`
                    ).join("")}
                </nav>
            `;
            break;

        case "hero":
            className = "sf-hero";

            html = `
                <div>
                    <h1>${esc(b.title)}</h1>
                    <p>${esc(b.text)}</p>
                    ${buttonHTML(b)}
                </div>
            `;
            break;

        case "heading":
            html = `<h2>${esc(b.title)}</h2>`;
            break;

        case "text":
            html = `
                <p style="font-size:${size}px">
                    ${esc(b.text)}
                </p>
            `;
            break;

        case "button":
            html = buttonHTML(b);
            break;

        case "image": {
            const src = safeMedia(b.image);

            html = src
                ? `<img class="sf-image"
                       src="${esc(src)}"
                       alt="${esc(b.alt)}"
                       referrerpolicy="no-referrer">`
                : `<div class="sf-placeholder">
                      Добавьте изображение
                   </div>`;

            break;
        }

        case "video": {
            const src = safeMedia(b.video, false);

            html = src
                ? `<video class="sf-video"
                          src="${esc(src)}"
                          controls
                          playsinline
                          preload="metadata"></video>`
                : `<div class="sf-placeholder">
                      Добавьте прямую ссылку на MP4-видео
                   </div>`;

            break;
        }

        case "gallery": {
            const images = String(b.items || "")
                .split("\n")
                .map(s => safeMedia(s))
                .filter(Boolean)
                .slice(0, 24);

            html = `<h2>${esc(b.title)}</h2>`;

            html += images.length
                ? `<div class="sf-grid sf-gallery">
                       ${images.map((src, i) =>
                           `<img src="${esc(src)}"
                                 alt="Фото ${i + 1}"
                                 loading="lazy"
                                 referrerpolicy="no-referrer">`
                       ).join("")}
                   </div>`
                : `<div class="sf-placeholder">
                      Добавьте ссылки на фотографии
                   </div>`;

            break;
        }

        case "cards":
            html = `
                <h2>${esc(b.title)}</h2>
                <div class="sf-grid">
                    ${parseItems(b.items).map(([title, text], i) => `
                        <article class="sf-card">
                            <b>${["✦", "◇", "◎", "✳"][i % 4]}</b>
                            <h3>${esc(title)}</h3>
                            <p>${esc(text)}</p>
                        </article>
                    `).join("")}
                </div>
            `;
            break;

        case "faq":
            html = `
                <h2>${esc(b.title)}</h2>

                ${parseItems(b.items).map(([question, answer]) => `
                    <details class="sf-faq">
                        <summary>${esc(question)}</summary>
                        <p>${esc(answer)}</p>
                    </details>
                `).join("")}
            `;
            break;

        case "contact":
            className = "sf-contact";

            html = `
                <h2>${esc(b.title)}</h2>
                <p>${esc(b.text)}</p>
                ${buttonHTML(b)}
            `;
            break;

        case "footer":
            className = "sf-footer";

            html = `
                <h2>${esc(b.title)}</h2>
                <p>${esc(b.text)}</p>
            `;
            break;

        case "divider":
            html = `<hr class="sf-line">`;
            break;

        case "spacer":
            html = `<div style="height:${height}px"></div>`;
            break;
    }

    return `
        <section id="${esc(anchor)}"
            class="sf-section ${className} ${animation}"
            style="${esc(css)}">
            ${html}
        </section>
    `;
}

// Левая панель элементов

function renderPalette() {
    const query = $("search").value.trim().toLowerCase();
    const groups = [...new Set(blocks.map(b => b.group))];

    $("palette").innerHTML = groups.map(group => {
        const items = blocks.filter(b =>
            b.group === group &&
            b.name.toLowerCase().includes(query)
        );

        if (!items.length) return "";

        return `
            <div class="palette-group">
                <h4>${esc(group)}</h4>

                <div class="palette-grid">
                    ${items.map(b => `
                        <button class="element"
                            draggable="true"
                            data-add="${b.type}">
                            <b>${b.icon}</b>
                            ${esc(b.name)}
                        </button>
                    `).join("")}
                </div>
            </div>
        `;
    }).join("") || `<p class="hint">Ничего не найдено.</p>`;
}

$("search").oninput = renderPalette;

function setPanel(panel) {
    ["elements", "layers", "project"].forEach(name => {
        $(name + "Panel").hidden = name !== panel;
    });

    document.querySelectorAll("[data-panel]").forEach(b => {
        b.classList.toggle("active", b.dataset.panel === panel);
    });
}

document.querySelectorAll("[data-panel]").forEach(button => {
    button.onclick = () => setPanel(button.dataset.panel);
});

// Пустой экран при первом запуске

function renderCanvas() {
    const canvas = $("canvas");

    canvas.style.background = color(state.background, "#ffffff");

    if (!state.blocks.length) {
        canvas.innerHTML = `
            <div class="start-screen">
                <div class="start-icon">＋</div>

                <h2>Создайте свой первый сайт</h2>

                <p>
                    Здесь пока ничего нет.
                    Выберите элемент слева и начните
                    создавать свой уникальный сайт.
                </p>

                <button id="firstBlock">
                    ＋ Добавить первый элемент
                </button>
            </div>
        `;

        $("firstBlock").onclick = () => {
            setPanel("elements");

            $("search").value = "";
            renderPalette();
            $("search").focus();

            toast("Выберите любой элемент слева");

            if (window.innerWidth <= 850) {
                $("elementsPanel").scrollIntoView({
                    behavior: "smooth"
                });
            }
        };
    } else {
        canvas.innerHTML = state.blocks.map(b => `
            <div class="builder-block
                ${b.id === selectedId ? "selected" : ""}"
                data-id="${esc(b.id)}">

                <div class="block-tools">
                    <button class="drag-handle"
                        draggable="true"
                        title="Переместить">⠿</button>

                    ${esc(blockMap[b.type].name)}
                </div>

                ${blockHTML(b)}
            </div>
        `).join("");
    }

    $("count").textContent = state.blocks.length + " блоков";
    $("pageTitle").textContent = state.name || "Новый проект";
}

// Структура и слои

function renderLayers() {
    $("layers").innerHTML = state.blocks.map(b => `
        <button class="layer
            ${b.id === selectedId ? "active" : ""}"
            data-layer="${esc(b.id)}">
            <span>${blockMap[b.type].icon}</span>
            <span>${esc(blockMap[b.type].name)}</span>
        </button>
    `).join("") || `<p class="hint">Здесь появятся ваши блоки.</p>`;
}

$("layers").onclick = event => {
    const layer = event.target.closest("[data-layer]");

    if (!layer) return;

    selectBlock(layer.dataset.layer);

    const element = [...document.querySelectorAll(".builder-block")]
        .find(b => b.dataset.id === selectedId);

    element?.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
};

// Создание полей настроек

function field(container, label, key, type = "text", options = {}) {
    const wrapper = document.createElement("label");

    wrapper.textContent = label;

    const b = selected();

    if (!b) return;

    let control;

    if (type === "textarea") {
        control = document.createElement("textarea");
        control.rows = options.rows || 4;

    } else if (type === "select") {
        control = document.createElement("select");

        for (const item of options.values || []) {
            const option = document.createElement("option");

            option.value = Array.isArray(item) ? item[0] : item;
            option.textContent = Array.isArray(item) ? item[1] : item;

            control.appendChild(option);
        }

    } else {
        control = document.createElement("input");
        control.type = type;
    }

    control.dataset.key = key;

    if (type === "range") {
        control.min = options.min;
        control.max = options.max;

        const value = document.createElement("span");
        value.className = "range-value";
        value.textContent = b[key] + (options.unit || "");

        control.addEventListener("input", () => {
            value.textContent = control.value + (options.unit || "");
        });

        wrapper.appendChild(value);
    }

    if (key === "image" &&
        String(b.image).startsWith("data:")) {

        control.value = "";
        control.placeholder = "Фотография загружена";

    } else {
        control.value = b[key] ?? "";
    }

    if (options.placeholder) {
        control.placeholder = options.placeholder;
    }

    wrapper.appendChild(control);
    $(container).appendChild(wrapper);
}

function renderInspector() {
    const b = selected();

    $("noSelection").hidden = !!b;
    $("properties").hidden = !b;

    if (!b) return;

    editing = false;

    $("selectedName").textContent = blockMap[b.type].name;

    [
        "contentFields",
        "designFields",
        "layoutFields",
        "advancedFields"
    ].forEach(id => $(id).replaceChildren());

    const type = b.type;

    if ([
        "nav", "hero", "heading", "cards",
        "gallery", "faq", "contact", "footer"
    ].includes(type)) {
        field("contentFields", "Заголовок / название", "title");
    }

    if (["hero", "text", "contact", "footer"].includes(type)) {
        field("contentFields", "Основной текст", "text", "textarea");
    }

    if (["hero", "button", "contact"].includes(type)) {
        field("contentFields", "Текст кнопки", "button");

        field("contentFields", "Ссылка кнопки", "href", "text", {
            placeholder: "https://t.me/username или #contact"
        });
    }

    if (type === "image") {
        field("contentFields", "Ссылка на фото", "image");
        field("contentFields", "Описание фотографии", "alt");

        const label = document.createElement("label");

        label.textContent = "Загрузить фото с компьютера";

        const upload = document.createElement("input");

        upload.type = "file";
        upload.accept = "image/*";

        upload.addEventListener("change", uploadImage);

        label.appendChild(upload);
        $("contentFields").appendChild(label);
    }

    if (type === "video") {
        field("contentFields", "Прямая ссылка на MP4", "video");
    }

    if (type === "nav") {
        field(
            "contentFields",
            "Пункты меню: название | ссылка",
            "items",
            "textarea",
            { rows: 7 }
        );
    }

    if (["cards", "faq"].includes(type)) {
        field(
            "contentFields",
            "Каждый элемент: заголовок | текст",
            "items",
            "textarea",
            { rows: 8 }
        );
    }

    if (type === "gallery") {
        field(
            "contentFields",
            "Ссылки на фото — каждая с новой строки",
            "items",
            "textarea",
            { rows: 7 }
        );
    }

    if (type === "spacer") {
        field("contentFields", "Высота отступа", "height", "range", {
            min: 10,
            max: 400,
            unit: " px"
        });
    }

    field("designFields", "Цвет фона", "bg", "color");
    field("designFields", "Цвет текста", "color", "color");
    field("designFields", "Цвет акцентов", "accent", "color");

    field("designFields", "Шрифт", "font", "select", {
        values: fonts
    });

    field("designFields", "Размер основного текста / заголовка",
        "size", "range", {
            min: 12,
            max: 100,
            unit: " px"
        });

    field("designFields", "Выравнивание", "align", "select", {
        values: [
            ["left", "Слева"],
            ["center", "По центру"],
            ["right", "Справа"]
        ]
    });

    field("designFields", "Тень", "shadow", "select", {
        values: [
            ["none", "Без тени"],
            ["soft", "Мягкая"],
            ["medium", "Средняя"],
            ["strong", "Сильная"]
        ]
    });

    field("layoutFields", "Ширина блока", "width", "range", {
        min: 30,
        max: 100,
        unit: "%"
    });

    field("layoutFields", "Внутренний отступ", "padding", "range", {
        min: 0,
        max: 150,
        unit: " px"
    });

    field("layoutFields", "Внешний отступ", "margin", "range", {
        min: 0,
        max: 100,
        unit: " px"
    });

    field("layoutFields", "Закругление", "radius", "range", {
        min: 0,
        max: 60,
        unit: " px"
    });

    field("advancedFields", "Анимация появления", "animation", "select", {
        values: [
            ["none", "Без анимации"],
            ["fade", "Плавное появление"],
            ["up", "Появление снизу"],
            ["zoom", "Увеличение"]
        ]
    });

    field("advancedFields", "ID секции для ссылок", "anchor", "text", {
        placeholder: "about"
    });

    $("advancedFields").insertAdjacentHTML(
        "beforeend",
        `<p class="hint">
            Например, ID about позволяет создать кнопку со ссылкой #about.
            Анимации видны в режиме предпросмотра.
         </p>`
    );

    const index = state.blocks.indexOf(b);

    $("moveUp").disabled = index === 0;
    $("moveDown").disabled = index === state.blocks.length - 1;
}

$("properties").addEventListener("focusin", () => {
    editing = false;
});

$("properties").addEventListener("input", event => {
    const control = event.target;
    const key = control.dataset.key;
    const b = selected();

    if (!key || !b) return;

    if (!editing) {
        snapshot();
        editing = true;
    }

    b[key] = control.type === "range"
        ? Number(control.value)
        : control.value;

    renderCanvas();
    save();
});

// Основные действия редактора

function renderAll() {
    if (!selected()) {
        selectedId = null;
    }

    $("projectName").value = state.name;
    $("siteLang").value = state.lang;
    $("siteDescription").value = state.description;
    $("siteBackground").value = state.background;

    renderCanvas();
    renderLayers();
    renderInspector();
    updateHistoryButtons();
    save();
}

function selectBlock(id) {
    selectedId = id;

    renderCanvas();
    renderLayers();
    renderInspector();
}

function addBlock(type, index = state.blocks.length) {
    if (!Object.hasOwn(blockMap, type)) return;

    if (state.blocks.length >= 200) {
        toast("Достигнут лимит блоков проекта");
        return;
    }

    snapshot();

    const block = makeBlock(type);

    state.blocks.splice(index, 0, block);
    selectedId = block.id;

    renderAll();
    toast("Добавлен элемент: " + blockMap[type].name);
}

$("palette").onclick = event => {
    const button = event.target.closest("[data-add]");

    if (button) addBlock(button.dataset.add);
};

$("canvas").addEventListener("click", event => {
    if (event.target.closest("a")) {
        event.preventDefault();
    }

    const menu = event.target.closest(".sf-menu-button");

    if (menu) {
        const links = menu.parentElement.querySelector(".sf-links");

        links?.classList.toggle("open");
        return;
    }

    if (event.target.closest("summary, video")) {
        return;
    }

    const block = event.target.closest(".builder-block");

    if (block && block.dataset.id !== selectedId) {
        selectBlock(block.dataset.id);
    }
});

$("deselect").onclick = () => {
    selectedId = null;
    renderAll();
};

$("remove").onclick = () => {
    if (!selected()) return;

    snapshot();

    state.blocks = state.blocks.filter(b => b.id !== selectedId);
    selectedId = null;

    renderAll();
    toast("Элемент удалён");
};

$("duplicate").onclick = () => {
    const b = selected();

    if (!b || state.blocks.length >= 200) return;

    snapshot();

    const copy = clone(b);

    copy.id = uid();
    copy.anchor = "";

    state.blocks.splice(state.blocks.indexOf(b) + 1, 0, copy);
    selectedId = copy.id;

    renderAll();
    toast("Копия создана");
};

function move(direction) {
    const index = state.blocks.findIndex(b => b.id === selectedId);
    const next = index + direction;

    if (index < 0 || next < 0 || next >= state.blocks.length) {
        return;
    }

    snapshot();

    [state.blocks[index], state.blocks[next]] =
        [state.blocks[next], state.blocks[index]];

    renderAll();
}

$("moveUp").onclick = () => move(-1);
$("moveDown").onclick = () => move(1);

// Drag & Drop

$("palette").addEventListener("dragstart", event => {
    const button = event.target.closest("[data-add]");

    if (!button) return;

    event.dataTransfer.setData(
        "text/plain",
        "add:" + button.dataset.add
    );

    event.dataTransfer.effectAllowed = "copy";

    $("canvas").classList.add("dragging");
});

$("canvas").addEventListener("dragstart", event => {
    const handle = event.target.closest(".drag-handle");

    if (!handle) {
        event.preventDefault();
        return;
    }

    const block = handle.closest(".builder-block");

    event.dataTransfer.setData(
        "text/plain",
        "move:" + block.dataset.id
    );

    event.dataTransfer.effectAllowed = "move";

    $("canvas").classList.add("dragging");
});

function clearDrop() {
    document.querySelectorAll(".drop-before, .drop-after")
        .forEach(b => {
            b.classList.remove("drop-before", "drop-after");
        });
}

$("canvas").addEventListener("dragover", event => {
    event.preventDefault();
    clearDrop();

    const target = event.target.closest(".builder-block");

    if (!target) return;

    const rect = target.getBoundingClientRect();

    target.classList.add(
        event.clientY < rect.top + rect.height / 2
            ? "drop-before"
            : "drop-after"
    );
});

$("canvas").addEventListener("drop", event => {
    event.preventDefault();

    const data = event.dataTransfer.getData("text/plain");
    const target = event.target.closest(".builder-block");

    let index = state.blocks.length;

    if (target) {
        index = state.blocks.findIndex(b => b.id === target.dataset.id);

        const rect = target.getBoundingClientRect();

        if (event.clientY > rect.top + rect.height / 2) {
            index++;
        }
    }

    clearDrop();
    $("canvas").classList.remove("dragging");

    if (data.startsWith("add:")) {
        addBlock(data.slice(4), index);
        return;
    }

    if (data.startsWith("move:")) {
        const id = data.slice(5);
        const oldIndex = state.blocks.findIndex(b => b.id === id);

        if (oldIndex < 0) return;

        snapshot();

        const [block] = state.blocks.splice(oldIndex, 1);

        if (oldIndex < index) index--;

        state.blocks.splice(index, 0, block);
        selectedId = block.id;

        renderAll();
    }
});

document.addEventListener("dragend", () => {
    clearDrop();
    $("canvas").classList.remove("dragging");
});

// Загрузка фотографий

async function uploadImage(event) {
    const file = event.target.files[0];
    const id = selectedId;

    if (!file) return;

    if (!file.type.startsWith("image/") ||
        file.size > 15 * 1024 * 1024) {

        toast("Выберите изображение размером до 15 МБ");
        return;
    }

    const url = URL.createObjectURL(file);

    try {
        const img = new Image();

        img.src = url;
        await img.decode();

        const scale = Math.min(
            1,
            1600 / Math.max(img.naturalWidth, img.naturalHeight)
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(
            1,
            Math.round(img.naturalWidth * scale)
        );

        canvas.height = Math.max(
            1,
            Math.round(img.naturalHeight * scale)
        );

        const ctx = canvas.getContext("2d");

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const data = canvas.toDataURL("image/webp", 0.8);

        const block = state.blocks.find(b =>
            b.id === id && b.type === "image"
        );

        if (!block) return;

        snapshot();
        block.image = data;

        renderAll();

        toast(
            $("status").textContent.includes("Не сохранено")
                ? "Фото добавлено. Сохраните проект в JSON."
                : "Фотография загружена"
        );

    } catch {
        toast("Не удалось загрузить фотографию");

    } finally {
        URL.revokeObjectURL(url);
    }
}

// Размер экрана

document.querySelectorAll("[data-device]").forEach(button => {
    button.onclick = () => {
        device = button.dataset.device;

        $("page").classList.remove("tablet", "mobile");

        if (device !== "desktop") {
            $("page").classList.add(device);
        }

        document.querySelectorAll("[data-device]").forEach(b => {
            b.classList.toggle("active", b === button);
        });

        $("dimensions").textContent = {
            desktop: "Desktop",
            tablet: "Tablet · 768 px",
            mobile: "Mobile · 390 px"
        }[device];
    };
});

// Название и настройки проекта

[
    ["projectName", "name"],
    ["siteLang", "lang"],
    ["siteDescription", "description"],
    ["siteBackground", "background"]
].forEach(([id, key]) => {
    let started = false;

    $(id).addEventListener("focus", () => {
        started = false;
    });

    $(id).addEventListener("input", event => {
        if (!started) {
            snapshot();
            started = true;
        }

        state[key] = event.target.value;

        renderCanvas();
        save();
    });

    $(id).addEventListener("blur", () => {
        started = false;
    });
});

function download(name, data, type = "text/plain") {
    const blob = new Blob([data], {
        type: type + ";charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = name;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Новый проект

$("newProject").onclick = () => {
    if (!confirm("Создать новый проект? Текущий сайт будет заменён.")) {
        return;
    }

    snapshot();

    state = emptyProject();
    selectedId = null;

    renderAll();
    setPanel("elements");

    toast("Создан новый пустой проект");
};

// Сохранение редактируемого проекта

$("saveProject").onclick = () => {
    download(
        "siteforge-project.json",
        JSON.stringify(state, null, 2),
        "application/json"
    );

    toast("Файл проекта создан");
};

$("openProject").onclick = () => {
    $("projectFile").click();
};

$("projectFile").onchange = async event => {
    const file = event.target.files[0];

    if (!file) return;

    try {
        if (file.size > 25 * 1024 * 1024) {
            throw new Error("Слишком большой файл проекта");
        }

        const next = normalizeProject(
            JSON.parse(await file.text())
        );

        if (!confirm("Открыть проект вместо текущего?")) return;

        snapshot();

        state = next;
        selectedId = null;

        renderAll();
        toast("Проект открыт");

    } catch (error) {
        toast(error.message || "Не удалось открыть проект");

    } finally {
        event.target.value = "";
    }
};

// Генерация HTML, CSS и JS

function generateHTML(single = false) {
    const content = state.blocks.map(blockHTML).join("\n");

    const styles = single
        ? `<style>\n${WEBSITE_CSS}\n</style>`
        : '<link rel="stylesheet" href="style.css">';

    const script = single
        ? `<script>\n${WEBSITE_JS}\n</script>`
        : '<script src="script.js" defer></script>';

    return `<!DOCTYPE html>
<html lang="${esc(state.lang)}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="${esc(state.description)}">
    <title>${esc(state.name || "Мой сайт")}</title>
    ${styles}
</head>
<body>
    <main class="sf-site" style="background:${color(state.background, "#ffffff")}">
        ${content}
    </main>
    ${script}
</body>
</html>`;
}

function getCode() {
    if (codeTab === "css") {
        return WEBSITE_CSS.trim();
    }

    if (codeTab === "js") {
        return WEBSITE_JS.trim();
    }

    return generateHTML();
}

// Предпросмотр

$("preview").onclick = () => {
    if (!state.blocks.length) {
        toast("Сначала добавьте элементы сайта");
        return;
    }

    $("previewFrame").srcdoc = generateHTML(true);

    $("previewFrame").classList.remove("tablet", "mobile");

    if (device !== "desktop") {
        $("previewFrame").classList.add(device);
    }

    $("previewModal").hidden = false;
};

function closePreview() {
    $("previewModal").hidden = true;
    $("previewFrame").srcdoc = "";
}

$("closePreview").onclick = closePreview;

// Просмотр исходного кода

$("code").onclick = () => {
    if (!state.blocks.length) {
        toast("Добавьте хотя бы один элемент");
        return;
    }

    $("codeModal").hidden = false;
    $("codeOutput").value = getCode();
};

$("closeCode").onclick = () => {
    $("codeModal").hidden = true;
};

document.querySelectorAll("[data-code]").forEach(button => {
    button.onclick = () => {
        codeTab = button.dataset.code;

        document.querySelectorAll("[data-code]").forEach(b => {
            b.classList.toggle("active", b === button);
        });

        $("codeOutput").value = getCode();
    };
});

// Копирование исходного кода

$("copyCode").onclick = async () => {
    try {
        await navigator.clipboard.writeText(getCode());
        toast("Код скопирован");

    } catch {
        $("codeOutput").focus();
        $("codeOutput").select();

        toast("Нажмите Ctrl+C для копирования");
    }
};

// Скачивание отдельных файлов

$("downloadCode").onclick = () => {
    const names = {
        html: "index.html",
        css: "style.css",
        js: "script.js"
    };

    const types = {
        html: "text/html",
        css: "text/css",
        js: "text/javascript"
    };

    download(names[codeTab], getCode(), types[codeTab]);
};

$("downloadSingle").onclick = () => {
    download("index.html", generateHTML(true), "text/html");

    toast("Самостоятельный HTML-файл создан");
};

// Горячие клавиши

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closePreview();
        $("codeModal").hidden = true;
    }

    const ctrl = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();

    if (ctrl && key === "s") {
        event.preventDefault();

        toast(
            save()
                ? "Проект сохранён"
                : "Не хватает места. Экспортируйте проект в JSON."
        );
    }

    if (event.target.matches(
        "input, textarea, select, [contenteditable]"
    )) return;

    if (!$("previewModal").hidden ||
        !$("codeModal").hidden) return;

    if (ctrl && key === "z") {
        event.preventDefault();

        if (event.shiftKey) redo();
        else undo();
    }

    if (ctrl && key === "y") {
        event.preventDefault();
        redo();
    }

    if (ctrl && key === "d" && selected()) {
        event.preventDefault();
        $("duplicate").click();
    }

    if (event.key === "Delete" && selected()) {
        $("remove").click();
    }
});

// Запуск конструктора

renderPalette();
renderAll();
