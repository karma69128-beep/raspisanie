// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-gray; icon-glyph: calendar-alt;

// =====================================================================
//  Расписание 7 «Г», 2 смена — виджет для Scriptable
//  Данные те же, что на сайте: karma69128-beep.github.io/raspisanie
//
//  Как поставить:
//   1. Scriptable → «+» → вставить весь этот код → назвать «Расписание».
//   2. Домашний экран → долгое нажатие → «+» → Scriptable →
//      выбрать размер (маленький, средний или большой) → «Добавить».
//   3. Нажать на виджет (в режиме редактирования) → Script: «Расписание».
//
//  Если запустить скрипт в самом Scriptable — откроется меню:
//  предпросмотр виджета и уведомления о звонках на перемену.
// =====================================================================

// ---------- Настройки ----------
// Твоя группа на делённых уроках: 1 или 2. 0 — показывать оба кабинета.
const MY_GROUPS = {
  "Английский": 0,      // 1 группа — 57А, 2 группа — 19
  "Казахский язык": 0,  // 1 группа — 8,   2 группа — 44
  "Информатика": 0      // 1 группа — 53,  2 группа — 17
};

// ---------- Звонки: номер урока -> [начало, конец] ----------
const BELLS = {
  0: ["13:15", "13:55"],
  1: ["14:00", "14:40"],
  2: ["14:50", "15:30"],
  3: ["15:45", "16:25"],
  4: ["16:35", "17:15"],
  5: ["17:20", "18:00"],
  6: ["18:05", "18:45"]
};

// ---------- Уроки: день недели (0 = Вс, 1 = Пн ... 6 = Сб) ----------
const SCHEDULE = {
  0: {},
  1: { 1: "Русская литература", 2: "Физика", 3: "Алгебра", 4: "История", 5: "Физра" },
  2: { 1: "Худ. труд", 2: "Английский", 3: "Русский язык", 4: "Казахский язык", 5: "Биология", 6: "Алгебра" },
  3: { 0: "Физика", 1: "Геометрия", 2: "Английский", 3: "Биология", 4: "Химия", 5: "Казахский язык", 6: "Русский язык" },
  4: { 0: "Физра", 1: "Русский язык", 2: "Русская литература", 3: "Физра", 4: "Алгебра", 5: "Казахский язык", 6: "История" },
  5: { 0: "География", 1: "Казахский язык", 2: "Информатика", 3: "Английский", 4: "Физра", 5: "Геометрия", 6: "Всемирная история" },
  6: {}
};

// ---------- Кабинеты ----------
const ROOMS = {
  "Алгебра": "61",
  "Геометрия": "61",
  "Биология": "34",
  "Русский язык": "11",
  "Русская литература": "11",
  "Физика": "62",
  "Химия": "52",
  "География": "54",
  "История": "45",
  "Всемирная история": "45",
  "Английский": "57А / 19",
  "Физра": "Спортзал",
  "Казахский язык": "8 / 44",
  "Информатика": "53 / 17",
  "Худ. труд": "34"
};

// ---------- Учебный год 2026–2027 ----------
const TERMS = [
  { from: "2026-09-01", to: "2026-10-25" },
  { from: "2026-11-02", to: "2026-12-27" },
  { from: "2027-01-11", to: "2027-03-21" },
  { from: "2027-03-29", to: "2027-05-25" }
];
const VACATIONS = [
  { name: "Осенние каникулы", from: "2026-10-26", to: "2026-11-01" },
  { name: "Зимние каникулы", from: "2026-12-28", to: "2027-01-10" },
  { name: "Весенние каникулы", from: "2027-03-22", to: "2027-03-28" },
  { name: "Летние каникулы", from: "2027-05-26", to: "2027-08-31" }
];
const HOLIDAYS = {
  "2026-12-16": "День Независимости",
  "2027-03-08": "Международный женский день",
  "2027-05-01": "Праздник единства народа Казахстана",
  "2027-05-03": "Выходной (перенос с 1 мая)",
  "2027-05-07": "День защитника Отечества",
  "2027-05-09": "День Победы",
  "2027-05-10": "Выходной (перенос с 9 мая)"
};

// ---------- Цвета (тёмный стиль iOS) ----------
const C = {
  bg: new Color("#000000"),
  text: new Color("#FFFFFF"),
  dim: new Color("#8E8E93"),
  faint: new Color("#48484A"),
  line: new Color("#2C2C2E"),
  accent: new Color("#0A84FF"),
  green: new Color("#30D158"),
  orange: new Color("#FF9F0A")
};

const DAY_SHORT = ["ВС", "ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ"];
const DAY_ACC = ["воскресенье", "понедельник", "вторник", "среду", "четверг", "пятницу", "субботу"];
const MONTH_SHORT = ["ЯНВ", "ФЕВ", "МАР", "АПР", "МАЯ", "ИЮН", "ИЮЛ", "АВГ", "СЕН", "ОКТ", "НОЯ", "ДЕК"];

// ---------- Утилиты ----------
const pad = n => String(n).padStart(2, "0");
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const inRange = (k, r) => k >= r.from && k <= r.to;
const lessonsOf = day => Object.keys(SCHEDULE[day] || {}).map(Number).sort((a, b) => a - b);

// Дата + "ЧЧ:ММ" -> Date
function at(date, hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m, 0, 0);
}

function plural(n, one, few, many) {
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return one;
  if (a >= 2 && a <= 4 && (b < 10 || b >= 20)) return few;
  return many;
}

function roomOf(subj) {
  const r = ROOMS[subj];
  if (!r) return "";
  if (!r.includes(" / ")) return r;
  const g = MY_GROUPS[subj];
  return g === 1 || g === 2 ? r.split(" / ")[g - 1] : r;
}
function roomText(subj) {
  const r = roomOf(subj);
  if (!r) return "";
  return /^\d/.test(r) ? `каб. ${r}` : r.toLowerCase();
}

// Почему день без уроков (или null, если учебный)
function offReason(date) {
  const k = keyOf(date);
  const vac = VACATIONS.find(v => inRange(k, v));
  if (vac) return vac.name;
  if (HOLIDAYS[k]) return HOLIDAYS[k];
  if (!lessonsOf(date.getDay()).length) return "Выходной";
  if (!TERMS.some(t => inRange(k, t))) return "Каникулы";
  return null;
}

// Ближайший учебный день строго после date
function nextSchoolDate(date) {
  for (let i = 1; i <= 120; i++) {
    const d = addDays(date, i);
    if (!offReason(d)) return d;
  }
  return null;
}

// Уроки дня в виде списка: { n, subj, start: Date, end: Date }
function dayLessons(date) {
  const s = SCHEDULE[date.getDay()];
  return lessonsOf(date.getDay()).map(n => ({
    n, subj: s[n], start: at(date, BELLS[n][0]), end: at(date, BELLS[n][1])
  }));
}

// ---------- Что происходит сейчас ----------
function getState(now) {
  const reason = offReason(now);
  if (!reason) {
    const list = dayLessons(now);
    const first = list[0], last = list[list.length - 1];
    if (now < first.start) {
      return { type: "before", date: now, list, next: first, until: first.start };
    }
    for (let i = 0; i < list.length; i++) {
      const l = list[i], nx = list[i + 1];
      if (now >= l.start && now < l.end) {
        return { type: "lesson", date: now, list, cur: l, next: nx, until: l.end };
      }
      if (nx && now >= l.end && now < nx.start) {
        return { type: "break", date: now, list, prev: l, next: nx, until: nx.start };
      }
    }
    if (now >= last.end) return dayOff(now, "Уроки закончились");
  }
  return dayOff(now, reason);
}

function dayOff(now, reason) {
  const d = nextSchoolDate(now);
  if (!d) return { type: "summer", date: now, reason: reason || "Летние каникулы", list: [] };
  const list = dayLessons(d);
  return { type: "off", date: d, reason, list, next: list[0], until: list[0].start };
}

// «Завтра», «в понедельник», «14 дек»
function whenWords(now, d) {
  const days = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) -
    new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  if (days === 0) return "сегодня";
  if (days === 1) return "завтра";
  if (days < 7) return "в " + DAY_ACC[d.getDay()];
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()].toLowerCase()}`;
}

// ---------- Рисование ----------
function txt(stack, s, size, color, weight = "regular", lines = 1) {
  const t = stack.addText(String(s));
  t.font = weight === "bold" ? Font.boldSystemFont(size)
    : weight === "semibold" ? Font.semiboldSystemFont(size)
    : weight === "medium" ? Font.mediumSystemFont(size)
    : Font.systemFont(size);
  t.textColor = color;
  t.lineLimit = lines;
  t.minimumScaleFactor = 0.7;
  return t;
}

function mono(stack, s, size, color, weight = "regular") {
  const t = stack.addText(String(s));
  t.font = weight === "bold" ? Font.boldMonospacedSystemFont(size)
    : weight === "semibold" ? Font.semiboldMonospacedSystemFont(size)
    : Font.regularMonospacedSystemFont(size);
  t.textColor = color;
  t.lineLimit = 1;
  return t;
}

// Живой обратный отсчёт (iOS сам обновляет его каждую секунду)
function countdown(stack, until, size, color) {
  const t = stack.addDate(until);
  const far = until - new Date() > 20 * 3600 * 1000;
  if (far) t.applyRelativeStyle(); else t.applyTimerStyle();
  t.font = Font.boldMonospacedSystemFont(size);
  t.textColor = color;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  return t;
}

// Тонкая линия на всю ширину колонки
function divider(stack) {
  const d = stack.addStack();
  d.backgroundColor = C.line;
  d.size = new Size(0, 1);
  d.addSpacer();
}

// Шапка: «РАСПИСАНИЕ ......... ПТ, 11 ДЕК»
function header(w, st, now, size) {
  const h = w.addStack();
  h.centerAlignContent();
  txt(h, "РАСПИСАНИЕ", size, C.text, "bold");
  h.addSpacer();
  const d = st.date;
  const shown = `${DAY_SHORT[d.getDay()]}, ${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
  const prefix = keyOf(d) === keyOf(now) ? "" : (whenWords(now, d) === "завтра" ? "ЗАВТРА · " : "");
  txt(h, prefix + shown, size - 3, st.type === "off" ? C.orange : C.dim, "medium");
}

// Подпись и цвет для правого блока
function statusInfo(st, now) {
  if (st.type === "before") return {
    label: `ДО ${st.next.n} УРОКА`, color: C.text,
    subj: st.next.subj, room: roomText(st.next.subj)
  };
  if (st.type === "lesson") return {
    label: `ДО КОНЦА ${st.cur.n} УРОКА`, color: C.green,
    subj: st.cur.subj, room: roomText(st.cur.subj)
  };
  if (st.type === "break") return {
    label: "ДО КОНЦА ПЕРЕМЕНЫ", color: C.orange,
    subj: "Далее: " + st.next.subj, room: roomText(st.next.subj)
  };
  return {
    label: (st.reason || "").toUpperCase(), color: C.text,
    subj: `Уроки ${whenWords(now, st.date)} с ${BELLS[st.next.n][0]}`,
    room: `${st.next.n} урок · ${st.next.subj}`
  };
}

// Строки под таймером
function statusLines(st) {
  const list = st.list;
  if (st.type === "lesson") {
    const lines = [`Звонок в ${BELLS[st.cur.n][1]}`];
    if (st.next) {
      const br = Math.round((st.next.start - st.cur.end) / 60000);
      lines.push(`Перемена ${br} мин`);
      lines.push(`Далее: ${st.next.subj}`);
    } else lines.push("Последний урок");
    return lines;
  }
  if (st.type === "break") {
    const left = list.filter(l => l.n >= st.next.n).length;
    return [`Звонок в ${BELLS[st.next.n][0]}`,
      `Конец в ${BELLS[list[list.length - 1].n][1]}`,
      `Осталось: ${left} ${plural(left, "урок", "урока", "уроков")}`];
  }
  return [`Старт дня в ${BELLS[list[0].n][0]}`,
    `Конец в ${BELLS[list[list.length - 1].n][1]}`,
    `Всего: ${list.length} ${plural(list.length, "урок", "урока", "уроков")}`];
}

// Строка урока: «0 13:15 География»
function lessonRow(stack, l, st, now, opts) {
  const isCur = st.type === "lesson" && st.cur.n === l.n;
  const isNext = (st.type === "break" || st.type === "before") && st.next.n === l.n;
  const isPast = st.type !== "off" && now >= l.end;

  const row = stack.addStack();
  row.centerAlignContent();
  row.spacing = 6;
  const v = opts.compact ? 0 : 1;
  row.setPadding(v, 4, v, 4);
  if (isCur || isNext) {
    row.backgroundColor = isCur ? new Color("#30D158", 0.18) : new Color("#FF9F0A", 0.16);
    row.cornerRadius = 5;
  }

  const numColor = isCur ? C.green : isNext ? C.orange : isPast ? C.faint : C.dim;
  const subjColor = isPast ? C.faint : C.text;
  const w = isCur || isNext ? "semibold" : "regular";

  mono(row, l.n, opts.size, numColor, w);
  mono(row, opts.range ? `${BELLS[l.n][0]}–${BELLS[l.n][1]}` : BELLS[l.n][0], opts.size, isPast ? C.faint : C.dim, w);
  txt(row, l.subj, opts.size + 1, subjColor, w);
  if (opts.rooms) {
    row.addSpacer();
    const r = roomOf(l.subj);
    if (r) txt(row, r, opts.size, isPast ? C.faint : C.dim);
  }
}

// ---------- Средний виджет (как на скриншоте) ----------
function medium(w, st, now) {
  w.setPadding(12, 14, 12, 14);
  header(w, st, now, 14);
  w.addSpacer(4);

  const body = w.addStack();
  body.topAlignContent();

  const left = body.addStack();
  left.layoutVertically();
  left.spacing = 1;
  left.size = new Size(172, 0);
  for (const l of st.list) lessonRow(left, l, st, now, { size: 11, compact: true });

  body.addSpacer(10);

  const right = body.addStack();
  right.layoutVertically();
  const info = statusInfo(st, now);
  right.addSpacer(2);
  txt(right, info.label, 10, C.dim, "medium");
  countdown(right, st.until, 24, info.color);
  txt(right, info.subj, 11, C.text, "semibold");
  if (info.room) txt(right, info.room, 10, C.dim);
  right.addSpacer(5);
  divider(right);
  right.addSpacer(5);
  for (const s of statusLines(st)) txt(right, s, 10, C.dim);
}

// ---------- Маленький виджет ----------
function small(w, st, now) {
  w.setPadding(14, 14, 14, 14);
  const d = st.date;
  const h = w.addStack();
  txt(h, "7 «Г»", 12, C.text, "bold");
  h.addSpacer();
  txt(h, `${DAY_SHORT[d.getDay()]}, ${d.getDate()}`, 11, C.dim, "medium");
  w.addSpacer();
  const info = statusInfo(st, now);
  txt(w, info.label, 10, C.dim, "medium");
  countdown(w, st.until, 26, info.color);
  w.addSpacer(4);
  txt(w, info.subj, 13, C.text, "semibold", 2);
  if (info.room) txt(w, info.room, 11, C.dim);
  w.addSpacer();
  txt(w, statusLines(st)[0], 10, C.dim);
}

// ---------- Большой виджет: уроки + звонки и перемены ----------
function large(w, st, now) {
  w.setPadding(16, 16, 14, 16);
  header(w, st, now, 16);
  w.addSpacer(8);

  // Блок статуса
  const top = w.addStack();
  top.bottomAlignContent();
  const info = statusInfo(st, now);
  const a = top.addStack();
  a.layoutVertically();
  txt(a, info.label, 11, C.dim, "medium");
  countdown(a, st.until, 30, info.color);
  top.addSpacer(12);
  const b = top.addStack();
  b.layoutVertically();
  txt(b, info.subj, 13, C.text, "semibold");
  if (info.room) txt(b, info.room, 11, C.dim);
  txt(b, statusLines(st)[0], 11, C.dim);

  w.addSpacer(8);
  divider(w);
  w.addSpacer(6);

  // Таблица уроков с переменами между ними
  for (let i = 0; i < st.list.length; i++) {
    const l = st.list[i], nx = st.list[i + 1];
    lessonRow(w, l, st, now, { size: 12, range: true, rooms: true });
    if (nx) {
      const br = Math.round((nx.start - l.end) / 60000);
      const isBreakNow = st.type === "break" && st.prev.n === l.n;
      const r = w.addStack();
      r.setPadding(0, 22, 0, 4);
      txt(r, `перемена ${br} мин`, 9, isBreakNow ? C.orange : C.faint, isBreakNow ? "semibold" : "regular");
    }
  }
  w.addSpacer();
}

// ---------- Летние каникулы ----------
function summer(w, st) {
  w.setPadding(16, 16, 16, 16);
  txt(w, "РАСПИСАНИЕ", 14, C.text, "bold");
  w.addSpacer();
  txt(w, st.reason, 20, C.text, "bold", 2);
  txt(w, "Новый учебный год начнётся 1 сентября", 12, C.dim, "regular", 2);
  w.addSpacer();
}

// Когда виджету обновиться: на ближайшем звонке
function nextRefresh(st, now) {
  const marks = [];
  for (const l of st.list) marks.push(l.start, l.end);
  const future = marks.filter(m => m > now).sort((a, b) => a - b);
  const soon = new Date(now.getTime() + 15 * 60 * 1000);
  return future.length && future[0] < soon ? new Date(future[0].getTime() + 1000) : soon;
}

function buildWidget(family, now = new Date()) {
  const st = getState(now);
  const w = new ListWidget();
  w.backgroundColor = C.bg;
  w.url = "https://karma69128-beep.github.io/raspisanie/";
  if (st.type === "summer") summer(w, st);
  else if (family === "small") small(w, st, now);
  else if (family === "large" || family === "extraLarge") large(w, st, now);
  else medium(w, st, now);
  w.refreshAfterDate = nextRefresh(st, now);
  return w;
}

// ---------- Уведомления о звонках ----------
const NOTIF_PREFIX = "raspisanie-7g-";

async function scheduleBells() {
  // убрать старые
  const pending = await Notification.allPending();
  const old = pending.map(n => n.identifier).filter(id => id && id.startsWith(NOTIF_PREFIX));
  if (old.length) Notification.removePending(old);

  const now = new Date();
  let d = offReason(now) ? nextSchoolDate(now) : now;
  let count = 0, days = 0;
  while (d && days < 5) {
    const list = dayLessons(d);
    for (let i = 0; i < list.length; i++) {
      const l = list[i], nx = list[i + 1];
      if (l.end <= now) continue;
      const n = new Notification();
      n.identifier = `${NOTIF_PREFIX}${keyOf(d)}-${l.n}`;
      n.sound = "default";
      if (nx) {
        const br = Math.round((nx.start - l.end) / 60000);
        const room = roomText(nx.subj);
        n.title = `🔔 Перемена ${br} мин`;
        n.body = `Далее ${nx.n} урок: ${nx.subj}${room ? " · " + room : ""} в ${BELLS[nx.n][0]}`;
      } else {
        n.title = "🔔 Уроки закончились";
        n.body = "Можно идти домой!";
      }
      n.setTriggerDate(l.end);
      await n.schedule();
      count++;
    }
    days++;
    d = nextSchoolDate(d);
  }
  return { count, days };
}

async function clearBells() {
  const pending = await Notification.allPending();
  const ids = pending.map(n => n.identifier).filter(id => id && id.startsWith(NOTIF_PREFIX));
  if (ids.length) Notification.removePending(ids);
  return ids.length;
}

// ---------- Запуск ----------
if (config.runsInWidget) {
  Script.setWidget(buildWidget(config.widgetFamily));
} else {
  const menu = new Alert();
  menu.title = "Расписание 7 «Г»";
  menu.message = "Что сделать?";
  menu.addAction("Показать средний виджет");
  menu.addAction("Показать маленький виджет");
  menu.addAction("Показать большой виджет");
  menu.addAction("🔔 Уведомления о звонках на 5 дней");
  menu.addDestructiveAction("Выключить уведомления");
  menu.addCancelAction("Закрыть");
  const choice = await menu.presentSheet();

  if (choice === 0) await buildWidget("medium").presentMedium();
  else if (choice === 1) await buildWidget("small").presentSmall();
  else if (choice === 2) await buildWidget("large").presentLarge();
  else if (choice === 3) {
    const r = await scheduleBells();
    const a = new Alert();
    a.title = "Готово";
    a.message = `Поставлено ${r.count} ${plural(r.count, "уведомление", "уведомления", "уведомлений")} о звонках на ${r.days} ${plural(r.days, "учебный день", "учебных дня", "учебных дней")}. Запускай этот пункт раз в неделю.`;
    a.addAction("OK");
    await a.present();
  } else if (choice === 4) {
    const n = await clearBells();
    const a = new Alert();
    a.title = "Уведомления выключены";
    a.message = `Удалено: ${n}`;
    a.addAction("OK");
    await a.present();
  }
}
Script.complete();
