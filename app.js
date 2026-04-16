const ITEMS = {
  morning: [
    { key: "omega3", name: "Omega-3", meta: "NORSAN · morgens" },
    { key: "d3k2", name: "Vitamin D3 + K2", meta: "Sunday · morgens" },
    { key: "q10", name: "Q10", meta: "Sunday · morgens" },
    { key: "creatin", name: "Creatin", meta: "ESN · morgens / flexibel" },
    { key: "collagen", name: "Kollagen", meta: "ESN · morgens / flexibel" },
    { key: "b12folat", name: "B12 + Folat", meta: "Sunday · optional 2–3x/Woche" }
  ],
  evening: [
    { key: "magnesium", name: "Magnesium", meta: "Sunday · 30–60 min vorher" },
    { key: "glycin", name: "Glycin", meta: "Sunday · 30–60 min vorher" },
    { key: "theanin", name: "L-Theanin", meta: "Sunday · optional bei Bedarf" }
  ]
};

const STORAGE_PREFIX = "supp_tracker_";
const tabs = document.querySelectorAll(".tab");
const views = document.querySelectorAll(".view");
const morningList = document.getElementById("morningList");
const eveningList = document.getElementById("eveningList");
const saveBtn = document.getElementById("saveBtn");
const resetBtn = document.getElementById("resetBtn");
const scorePill = document.getElementById("scorePill");
const todayDate = document.getElementById("todayDate");
const calendarGrid = document.getElementById("calendarGrid");
const monthLabel = document.getElementById("monthLabel");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

const now = new Date();
let shownYear = now.getFullYear();
let shownMonth = now.getMonth();

function fmtDate(date) {
  return date.toISOString().split("T")[0];
}

function localToday() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().split("T")[0];
}

function storageKey(dateStr) {
  return STORAGE_PREFIX + dateStr;
}

function getDayData(dateStr) {
  const raw = localStorage.getItem(storageKey(dateStr));
  return raw ? JSON.parse(raw) : {};
}

function saveDayData(dateStr, data) {
  localStorage.setItem(storageKey(dateStr), JSON.stringify(data));
}

function allItems() {
  return [...ITEMS.morning, ...ITEMS.evening];
}

function renderList(container, items, dateStr) {
  const data = getDayData(dateStr);
  container.innerHTML = "";
  items.forEach(item => {
    const row = document.createElement("label");
    row.className = "row";

    const label = document.createElement("div");
    label.className = "label";

    const name = document.createElement("div");
    name.className = "name";
    name.textContent = item.name;

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = item.meta;

    label.appendChild(name);
    label.appendChild(meta);

    const check = document.createElement("input");
    check.type = "checkbox";
    check.dataset.key = item.key;
    check.checked = !!data[item.key];
    check.addEventListener("change", updateScore);

    row.appendChild(label);
    row.appendChild(check);
    container.appendChild(row);
  });
}

function currentChecks() {
  const checks = [...document.querySelectorAll('input[type="checkbox"][data-key]')];
  const data = {};
  checks.forEach(c => data[c.dataset.key] = c.checked);
  return data;
}

function updateScore() {
  const data = currentChecks();
  const total = Object.values(data).filter(Boolean).length;
  scorePill.textContent = `${total} / ${allItems().length}`;
}

function renderToday() {
  const dateStr = localToday();
  const dateObj = new Date(dateStr + "T00:00:00");
  todayDate.textContent = dateObj.toLocaleDateString("de-DE", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });
  renderList(morningList, ITEMS.morning, dateStr);
  renderList(eveningList, ITEMS.evening, dateStr);
  updateScore();
}

function saveToday() {
  const dateStr = localToday();
  saveDayData(dateStr, currentChecks());
  renderCalendar(shownYear, shownMonth);
}

function resetToday() {
  const dateStr = localToday();
  localStorage.removeItem(storageKey(dateStr));
  renderToday();
  renderCalendar(shownYear, shownMonth);
}

function scoreForDate(dateStr) {
  const data = getDayData(dateStr);
  return Object.values(data).filter(Boolean).length;
}

function dayClass(score) {
  if (score >= 7) return "good";
  if (score >= 4) return "mid";
  return "bad";
}

function renderCalendar(year, month) {
  calendarGrid.innerHTML = "";
  monthLabel.textContent = new Date(year, month, 1).toLocaleDateString("de-DE", {
    month: "long", year: "numeric"
  });

  const weekdays = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  weekdays.forEach(d => {
    const el = document.createElement("div");
    el.className = "weekday";
    el.textContent = d;
    calendarGrid.appendChild(el);
  });

  const firstDay = new Date(year, month, 1);
  const firstWeekday = (firstDay.getDay() + 6) % 7; // monday=0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = localToday();

  for (let i = 0; i < firstWeekday; i++) {
    const empty = document.createElement("div");
    empty.className = "day empty";
    calendarGrid.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateStr = fmtDate(new Date(date.getTime() - (date.getTimezoneOffset() * 60000)));
    const score = scoreForDate(dateStr);

    const el = document.createElement("div");
    el.className = "day";
    if (dateStr === today) el.classList.add("today");

    const dayNum = document.createElement("div");
    dayNum.textContent = day;

    const dot = document.createElement("i");
    dot.className = `dot ${dayClass(score)}`;

    const scoreText = document.createElement("div");
    scoreText.style.fontSize = ".78rem";
    scoreText.style.color = "var(--muted)";
    scoreText.textContent = `${score}/9`;

    el.appendChild(dayNum);
    el.appendChild(dot);
    el.appendChild(scoreText);
    calendarGrid.appendChild(el);
  }
}

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    views.forEach(v => v.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});

saveBtn.addEventListener("click", saveToday);
resetBtn.addEventListener("click", resetToday);
prevMonth.addEventListener("click", () => {
  shownMonth--;
  if (shownMonth < 0) { shownMonth = 11; shownYear--; }
  renderCalendar(shownYear, shownMonth);
});
nextMonth.addEventListener("click", () => {
  shownMonth++;
  if (shownMonth > 11) { shownMonth = 0; shownYear++; }
  renderCalendar(shownYear, shownMonth);
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

renderToday();
renderCalendar(shownYear, shownMonth);
