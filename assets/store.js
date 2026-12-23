/* store.js: จำความคืบหน้าและเหรียญไว้ในเบราว์เซอร์ของเครื่องนี้ (localStorage)
   ห้ามเปลี่ยนชื่อ KEY หรือชื่อช่องข้อมูลโดยไม่แปลงข้อมูลเก่าใน migrate() */
const Store = (() => {
  const KEY = 'sangpen-v1';
  const STEPS = [1, 3, 7, 14, 30, 60];        // จำนวนวันก่อนถามการ์ดใบเดิมอีกครั้ง
  const PAY = { lesson: 20, project: 40, quiz: 5, card: 2, chal: 15, quests: 15 }; // เหรียญที่ได้
  const PER_LEVEL = 60;                       // เหรียญสะสมต่อหนึ่งเลเวล
  const blank = () => ({ v: 1, name: '', done: {}, quiz: {}, cards: {}, days: [], checks: {}, fields: {}, xp: 0, spent: 0, got: {}, own: {}, t: {}, size: 1 });
  let s = blank(), ok = true;

  function migrate(d) { return Object.assign(blank(), d && typeof d === 'object' ? d : {}); }
  try { s = migrate(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { ok = false; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); ok = true; } catch (e) { ok = false; } }

  // วันที่ตามเวลาเครื่องผู้ใช้ รูปแบบ 2026-12-23
  function day(offset = 0) {
    const d = new Date(); d.setDate(d.getDate() + offset);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }
  const level = () => 1 + Math.floor(s.xp / PER_LEVEL);
  const due = () => { const t = day(); return Object.keys(s.cards).filter(k => s.cards[k].due <= t); };
  // สมุดของวันนี้ ใช้คิดเควส 3 ข้อ
  function today() { if (s.t.d !== day()) s.t = { d: day(), lesson: 0, cards: 0, term: 0, chal: 0, had: due().length }; return s.t; }
  function touch() { const t = day(); if (!s.days.includes(t)) { s.days.push(t); s.days = s.days.slice(-800); } }
  // ให้เหรียญ: key กันการได้ซ้ำจากเรื่องเดิม
  function earn(n, key) { if (key) { if (s.got[key]) return 0; s.got[key] = 1; } const a = level(); s.xp += n; if (level() > a) api.leveled = level(); return n; }

  const api = {
    PAY, PER_LEVEL, leveled: 0, day, save, due, today, level,
    get data() { return s; }, get ok() { return ok; },
    coins: () => s.xp - s.spent, into: () => s.xp % PER_LEVEL,
    isDone: id => !!s.done[id],
    answer(id, i, good) { if (!good) return 0; const n = earn(PAY.quiz, 'q:' + id + ':' + i); touch(); save(); return n; },
    finish(lesson, score) {
      today(); let n = 0;
      if (!s.done[lesson.id]) { s.done[lesson.id] = day(); n = earn(lesson.project ? PAY.project : PAY.lesson, 'l:' + lesson.id); }
      if (score != null) s.quiz[lesson.id] = Math.max(score, s.quiz[lesson.id] || 0);
      lesson.cards.forEach((_, i) => { const k = lesson.id + '/' + i; if (!s.cards[k]) s.cards[k] = { b: 0, due: day(1) }; });
      s.t.lesson++; touch(); save(); return n;
    },
    grade(k, good) {
      const c = s.cards[k]; if (!c) return; today();
      c.b = good ? Math.min(c.b + 1, STEPS.length - 1) : 0; c.due = day(good ? STEPS[c.b] : 1);
      s.t.cards++; earn(PAY.card); touch(); save();
    },
    term() { if (!today().term) { s.t.term = 1; save(); } },
    challenge(on) { today().chal = on ? 1 : 0; if (on) { earn(PAY.chal, 'c:' + day()); touch(); } save(); },
    quests() {
      const t = today(), left = due().length;
      return [
        { id: 'lesson', t: Object.keys(s.done).length >= COURSE.lessons.length ? 'กลับไปทวนหนึ่งบท' : 'เรียนหนึ่งบท', ok: t.lesson > 0 },
        t.had ? { id: 'cards', t: `ทบทวนการ์ด ${t.had} ใบ`, ok: left === 0 } : { id: 'term', t: 'เปิดคำศัพท์หนึ่งคำ', ok: !!t.term },
        { id: 'chal', t: 'ทำโจทย์ 5 นาที', ok: !!t.chal }
      ];
    },
    bonus() { const all = api.quests().every(q => q.ok), k = 'd:' + day(); if (!all || s.got[k]) return 0; const n = earn(PAY.quests, k); save(); return n; },
    buy(id, price) { if (s.own[id] || api.coins() < price) return false; s.spent += price; s.own[id] = 1; save(); return true; },
    place(id, on) { if (s.own[id]) { s.own[id] = on ? 1 : 2; save(); } },  // 1 วางอยู่, 2 เก็บไว้
    streak() { let n = 0, i = s.days.includes(day()) ? 0 : -1; while (s.days.includes(day(i))) { n++; i--; } return n; },
    check(k, on) { if (on) s.checks[k] = 1; else delete s.checks[k]; save(); },
    field(tool, id, v) { (s.fields[tool] = s.fields[tool] || {})[id] = v; save(); },
    clearFields(tool) { delete s.fields[tool]; save(); },
    set(k, v) { s[k] = v; save(); },
    exportText() { return 'SANGPEN1:' + btoa(unescape(encodeURIComponent(JSON.stringify(s)))); },
    importText(t) {
      const m = String(t).trim().match(/^SANGPEN1:([A-Za-z0-9+/=\s]+)$/); if (!m) return false;
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g, '')))));
        if (!d || typeof d.done !== 'object' || !Array.isArray(d.days)) return false;
        s = migrate(d); save(); return true;
      } catch (e) { return false; }
    },
    reset() { s = blank(); save(); }
  };
  return api;
})();
