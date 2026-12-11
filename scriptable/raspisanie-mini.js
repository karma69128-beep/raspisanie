// Расписание 7 «Г» — виджет Scriptable (короткая версия)
const BELLS = [["13:15","13:55"],["14:00","14:40"],["14:50","15:30"],["15:45","16:25"],["16:35","17:15"],["17:20","18:00"],["18:05","18:45"]];
const S = {
  1: [null, "Русская литература", "Физика", "Алгебра", "История", "Физра"],
  2: [null, "Худ. труд", "Английский", "Русский язык", "Казахский язык", "Биология", "Алгебра"],
  3: ["Физика", "Геометрия", "Английский", "Биология", "Химия", "Казахский язык", "Русский язык"],
  4: ["Физра", "Русский язык", "Русская литература", "Физра", "Алгебра", "Казахский язык", "История"],
  5: ["География", "Казахский язык", "Информатика", "Английский", "Физра", "Геометрия", "Всемирная история"]
};
const ROOMS = { "Алгебра": "61", "Геометрия": "61", "Биология": "34", "Русский язык": "11", "Русская литература": "11", "Физика": "62", "Химия": "52", "География": "54", "История": "45", "Всемирная история": "45", "Английский": "57А / 19", "Физра": "спортзал", "Казахский язык": "8 / 44", "Информатика": "53 / 17", "Худ. труд": "34" };
const OFF = [["2026-12-16", "2026-12-16"], ["2026-12-28", "2027-01-10"], ["2027-03-08", "2027-03-08"], ["2027-03-22", "2027-03-28"], ["2027-05-01", "2027-05-10"], ["2027-05-26", "2027-08-31"]];
const DAYS = ["ВС", "ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ"];
const MON = ["ЯНВ", "ФЕВ", "МАР", "АПР", "МАЯ", "ИЮН", "ИЮЛ", "АВГ", "СЕН", "ОКТ", "НОЯ", "ДЕК"];
const WHITE = Color.white(), GRAY = new Color("#8E8E93"), DARK = new Color("#48484A");
const GREEN = new Color("#30D158"), ORANGE = new Color("#FF9F0A");

const p2 = n => String(n).padStart(2, "0");
const key = d => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
const at = (d, t) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), +t.slice(0, 2), +t.slice(3));
const isSchool = d => S[d.getDay()] && !OFF.some(r => key(d) >= r[0] && key(d) <= r[1]);
const lessons = d => S[d.getDay()].map((s, n) => s && { n, s, a: at(d, BELLS[n][0]), b: at(d, BELLS[n][1]) }).filter(x => x);
const room = s => ROOMS[s] ? (/^\d/.test(ROOMS[s]) ? "каб. " + ROOMS[s] : ROOMS[s]) : "";

// Что сейчас
const now = new Date();
let day = new Date(now), list = isSchool(day) ? lessons(day) : [];
if (!list.length || now >= list[list.length - 1].b) {
  for (let i = 1; i < 120; i++) {
    day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (isSchool(day)) break;
  }
  list = lessons(day);
}
let label, until, color = WHITE, title, sub, cur = -1, nxt = -1;
const i = list.findIndex(l => now < l.b);
const L = list[i];
if (now >= L.a) {
  cur = L.n; label = "ДО КОНЦА " + L.n + " УРОКА"; until = L.b; color = GREEN;
  title = L.s; sub = room(L.s);
} else if (i > 0) {
  nxt = L.n; label = "ДО КОНЦА ПЕРЕМЕНЫ"; until = L.a; color = ORANGE;
  title = "Далее: " + L.s; sub = room(L.s);
} else {
  nxt = L.n; label = "ДО " + L.n + " УРОКА"; until = L.a;
  title = L.s; sub = room(L.s);
}

// Виджет
const w = new ListWidget();
w.backgroundColor = Color.black();
w.setPadding(12, 14, 12, 14);
w.url = "https://karma69128-beep.github.io/raspisanie/";
const t = (st, s, size, c, bold) => {
  const x = st.addText(String(s));
  x.font = bold ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  x.textColor = c; x.lineLimit = 1; x.minimumScaleFactor = 0.7;
  return x;
};

const head = w.addStack();
t(head, "РАСПИСАНИЕ", 14, WHITE, true);
head.addSpacer();
t(head, DAYS[day.getDay()] + ", " + day.getDate() + " " + MON[day.getMonth()], 11, GRAY);
w.addSpacer(4);

const body = w.addStack();
const left = body.addStack();
left.layoutVertically();
left.size = new Size(172, 0);
for (const l of list) {
  const r = left.addStack();
  r.spacing = 6;
  r.setPadding(0, 4, 0, 4);
  const hl = l.n === cur || l.n === nxt;
  if (hl) { r.backgroundColor = new Color(l.n === cur ? "#30D158" : "#FF9F0A", 0.18); r.cornerRadius = 5; }
  const past = now >= l.b;
  const n = r.addText(l.n + " " + BELLS[l.n][0]);
  n.font = Font.regularMonospacedSystemFont(11);
  n.textColor = hl ? (l.n === cur ? GREEN : ORANGE) : past ? DARK : GRAY;
  t(r, l.s, 12, past ? DARK : WHITE, hl);
}
body.addSpacer(10);

const right = body.addStack();
right.layoutVertically();
t(right, label, 10, GRAY, true);
const timer = right.addDate(until);
if (until - now > 20 * 3600000) timer.applyRelativeStyle(); else timer.applyTimerStyle();
timer.font = Font.boldMonospacedSystemFont(24);
timer.textColor = color;
timer.minimumScaleFactor = 0.6;
t(right, title, 11, WHITE, true);
if (sub) t(right, sub, 10, GRAY);
right.addSpacer(6);
const last = list[list.length - 1];
t(right, "Старт дня в " + BELLS[list[0].n][0], 10, GRAY);
t(right, "Конец в " + BELLS[last.n][1], 10, GRAY);
const left2 = list.filter(l => now < l.b).length;
t(right, "Осталось уроков: " + left2, 10, GRAY);

const marks = list.flatMap(l => [l.a, l.b]).filter(m => m > now);
w.refreshAfterDate = marks.length && marks[0] - now < 900000 ? marks[0] : new Date(+now + 900000);

if (config.runsInWidget) Script.setWidget(w);
else await w.presentMedium();
Script.complete();
