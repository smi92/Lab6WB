// js/task1.js — Задание 1
const API = 'ajax.php';
const PAGE_SIZE = 10;

let allData = [];      // все загруженные с сервера данные
let filtered = [];     // отфильтрованные по запросу
let shownCount = 0;    // сколько уже отображено
let currentQuery = '';
let currentType = 'nickname';

const resultsEl = document.getElementById('results');
const statusEl  = document.getElementById('status');
const loadMoreBtn = document.getElementById('loadMoreBtn');

/** POST-запрос к ajax.php с ключом type в query */
function fetchData(type) {
  return fetch(`${API}?type=${encodeURIComponent(type)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: '' // тело можно использовать для доп. параметров
  }).then(r => {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  });
}

/** Нормализация: приводим элемент к {title, text} для единообразия */
function normalize(item) {
  if (typeof item === 'string') return { title: item, text: '' };
  return {
    title: item.nickname || item.title || item.name || 'Без названия',
    text: item.text || item.news || item.content || item.email || ''
  };
}

/** Отрисовка очередной порции */
function renderPortion() {
  const portion = filtered.slice(shownCount, shownCount + PAGE_SIZE);
  portion.forEach(item => {
    const n = normalize(item);
    const div = document.createElement('div');
    div.className = 'list-item';
    div.innerHTML = `<div class="title">${escapeHtml(n.title)}</div>
                     ${n.text ? `<div class="meta">${escapeHtml(n.text)}</div>` : ''}`;
    resultsEl.appendChild(div);
  });
  shownCount += portion.length;
  updateStatus();
  loadMoreBtn.style.display = shownCount < filtered.length ? 'inline-block' : 'none';
}

function updateStatus() {
  statusEl.textContent = `Показано ${shownCount} из ${filtered.length} (всего загружено: ${allData.length})`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

/** Фильтрация уже загруженных данных (работает и по новым, и по ранее загруженным) */
function applyFilter() {
  const q = currentQuery.trim().toLowerCase();
  filtered = !q ? allData.slice() : allData.filter(item => {
    const n = normalize(item);
    return (n.title + ' ' + n.text).toLowerCase().includes(q);
  });
  resultsEl.innerHTML = '';
  shownCount = 0;
  renderPortion();
}

/** Полный цикл поиска */
async function doSearch() {
  currentQuery = document.getElementById('searchInput').value;
  currentType = document.getElementById('typeSelect').value;
  resultsEl.innerHTML = '';
  statusEl.textContent = 'Загрузка...';
  loadMoreBtn.style.display = 'none';
  try {
    const data = await fetchData(currentType);
    allData = Array.isArray(data) ? data : [];
    applyFilter();
  } catch (e) {
    statusEl.textContent = 'Ошибка: ' + e.message;
  }
}

/** Дозагрузка */
loadMoreBtn.addEventListener('click', () => {
  // Если в отфильтрованном есть ещё — показываем
  if (shownCount < filtered.length) {
    renderPortion();
  } else {
    // Иначе подгружаем ещё данные с сервера (если сервер умеет пагинацию)
    doSearch();
  }
});

/** Поиск по вводу (с дебаунсом) */
let debounceTimer;
document.getElementById('searchInput').addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(doSearch, 400);
});
document.getElementById('searchBtn').addEventListener('click', doSearch);

// Первичная загрузка
doSearch();