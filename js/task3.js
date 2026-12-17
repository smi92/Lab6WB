// js/task3.js — Усложнённое задание: расписание
const SCHEDULE_URL = 'data/schedule.json';
const BELLS_URL = 'data/bells.json';
const COOKIE_KEY = 'scheduleFilters';

let schedule = [];
let bells = {};
let currentDay = '';
let filters = { subject: '', course: '', group: '', day: '' };

const DAYS = ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];

const listEl = document.getElementById('scheduleList');
const weekInfoEl = document.getElementById('weekInfo');

/* ---------- Учебная неделя ---------- */
function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function renderWeekInfo() {
  const now = new Date();
  const weekNo = getWeekNumber(now);
  const parity = weekNo % 2 === 0 ? 'верхняя' : 'нижняя';
  const dateStr = now.toLocaleDateString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  });
  weekInfoEl.innerHTML = `${dateStr} — <strong>${parity}</strong> неделя`;
  weekInfoEl.title = `Порядковый номер недели: ${weekNo}`;
}

/* ---------- Загрузка данных ---------- */
async function loadData() {
  const [s, b] = await Promise.all([
    fetch(SCHEDULE_URL).then(r => r.json()),
    fetch(BELLS_URL).then(r => r.json())
  ]);
  schedule = s;
  bells = b;
}

/* ---------- Фильтрация ---------- */
function getFiltered() {
  const f = filters;
  return schedule.filter(item => {
    if (f.subject && !item.subject.toLowerCase().includes(f.subject.toLowerCase())) return false;
    if (f.course && String(item.course) !== String(f.course)) return false;
    if (f.group && !item.group.toLowerCase().includes(f.group.toLowerCase())) return false;
    if (f.day && item.day !== f.day) return false;
    return true;
  });
}

/* ---------- Рендер ---------- */
function render() {
  const data = getFiltered();
  listEl.innerHTML = '';
  if (!data.length) {
    listEl.innerHTML = '<div class="meta">Ничего не найдено</div>';
    return;
  }
  data.forEach(item => {
    const div = document.createElement('div');
    div.className = 'schedule-item';
    div.innerHTML = `
      <div class="head">
        <span><strong>${item.lesson}. ${item.subject}</strong></span>
        <span>${item.time} · ауд. ${item.room}</span>
      </div>
      <div class="extra">
        <div>Преподаватель: ${item.teacher}</div>
        <div>Тип: ${item.type}</div>
        <div>Курс: ${item.course}, группа: ${item.group}</div>
        <div>${item.full || ''}</div>
        <div>Звонки: ${bells[item.lesson] || item.time}</div>
      </div>
    `;
    div.addEventListener('click', () => div.classList.toggle('open'));
    listEl.appendChild(div);
  });
}

/* ---------- Cookies: сохранение/загрузка фильтров ---------- */
function saveFilters() {
  Cookies.set(COOKIE_KEY, filters);
}

function loadFilters() {
  const saved = Cookies.get(COOKIE_KEY);
  if (!saved || typeof saved !== 'object') return false;
  filters = { subject: '', course: '', group: '', day: '', ...saved };
  // Подсветка изменённых полей
  const map = { subject: 'fSubject', course: 'fCourse', group: 'fGroup', day: 'fDay' };
  Object.entries(map).forEach(([key, id]) => {
    const el = document.getElementById(id);
    el.value = filters[key] || '';
    if (filters[key]) el.classList.add('changed');
  });
  return true;
}

/* ---------- Инициализация ---------- */
async function init() {
  renderWeekInfo();
  currentDay = DAYS[new Date().getDay()];

  await loadData();

  const hadSaved = loadFilters();

  // Если фильтры не сохранены — показываем текущий день
  if (!hadSaved) {
    filters.day = currentDay;
    document.getElementById('fDay').value = currentDay;
  }

  // Обработчики фильтров
  const bind = (id, key) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      filters[key] = el.value;
      el.classList.toggle('changed', !!el.value);
      saveFilters();
      render();
    });
  };
  bind('fSubject', 'subject');
  bind('fCourse', 'course');
  bind('fGroup', 'group');
  bind('fDay', 'day');

  render();
}

init();