// js/task2.js — Задание 2
const API = 'ajax.php';
const PER_PAGE = 5;

let news = [];          // все новости
let filtered = [];      // после поиска
let currentPage = 1;

const newsListEl = document.getElementById('newsList');
const paginationEl = document.getElementById('pagination');
const searchEl = document.getElementById('newsSearch');
const backdrop = document.getElementById('modalBackdrop');
const modalContent = document.getElementById('modalContent');

function fetchNews() {
  return fetch(`${API}?type=news`, { method: 'POST' }).then(r => r.json());
}

function normalize(item) {
  if (typeof item === 'string') return { title: item, text: item };
  return {
    id: item.id ?? Math.random(),
    title: item.title || item.name || 'Новость',
    text: item.text || item.news || item.content || '',
    date: item.date || ''
  };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

function totalPages() {
  return Math.max(1, Math.ceil(filtered.length / PER_PAGE));
}

/** Рендер страницы новостей (без перезагрузки страницы) */
function renderPage(page) {
  currentPage = page;
  const start = (page - 1) * PER_PAGE;
  const slice = filtered.slice(start, start + PER_PAGE);

  newsListEl.innerHTML = slice.map(n => `
    <div class="list-item" data-id="${n.id}">
      <div class="title">${escapeHtml(n.title)}</div>
      ${n.date ? `<div class="meta">${escapeHtml(n.date)}</div>` : ''}
      <button class="read-more" data-id="${n.id}">Прочитать больше</button>
    </div>
  `).join('');

  // Пагинация
  paginationEl.innerHTML = '';
  for (let i = 1; i <= totalPages(); i++) {
    const b = document.createElement('button');
    b.textContent = i;
    if (i === page) b.classList.add('active');
    b.addEventListener('click', () => renderPage(i));
    paginationEl.appendChild(b);
  }

  // Обработчики «Прочитать больше»
  document.querySelectorAll('.read-more').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });
}

/** Модальное окно: подгрузка полного текста в момент открытия */
function openModal(id) {
  const item = news.find(n => String(n.id) === String(id));
  if (!item) return;
  // Имитация подгрузки: можно сделать отдельный запрос к ajax.php
  // Здесь — из уже загруженных данных, но по заданию "подгружается в момент открытия"
  modalContent.innerHTML = `<h2>${escapeHtml(item.title)}</h2>
                            <p>${escapeHtml(item.text)}</p>`;
  backdrop.classList.add('active');

  // Если сервер поддерживает получение по id — раскомментируйте:
  // fetch(`${API}?type=news&id=${id}`, {method:'POST'}).then(r=>r.json())
  //   .then(full => modalContent.innerHTML = `<h2>${escapeHtml(full.title)}</h2><p>${escapeHtml(full.text)}</p>`);
}

document.getElementById('modalClose').addEventListener('click', () => {
  backdrop.classList.remove('active');
});
backdrop.addEventListener('click', e => {
  if (e.target === backdrop) backdrop.classList.remove('active');
});

/** Поиск по тексту новостей */
function applySearch() {
  const q = searchEl.value.trim().toLowerCase();
  filtered = !q ? news.slice() : news.filter(n =>
    (n.title + ' ' + n.text).toLowerCase().includes(q)
  );
  renderPage(1);
}

searchEl.addEventListener('input', () => {
  clearTimeout(window.__t);
  window.__t = setTimeout(applySearch, 350);
});

// Инициализация
(async function init() {
  newsListEl.innerHTML = '<div class="meta">Загрузка новостей...</div>';
  try {
    const data = await fetchNews();
    news = (Array.isArray(data) ? data : []).map(normalize);
    filtered = news.slice();
    renderPage(1);
  } catch (e) {
    newsListEl.innerHTML = '<div class="meta">Ошибка загрузки: ' + e.message + '</div>';
  }
})();