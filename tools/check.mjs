// check.mjs: ตรวจเนื้อหาก่อนขึ้นเว็บ ใช้คำสั่ง  node tools/check.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const files = ['course', 'level-1', 'level-2', 'level-3', 'level-4', 'level-5', 'level-6', 'labs', 'library', 'shop'];
const X = new Function(files.map(f => rd(`content/${f}.js`)).join('\n') + '\nreturn {COURSE,LABS,PROMPTS,TERMS,WORDS,CHALLENGES,SHOP}')();
const bad = [], ids = new Set(), terms = new Set(X.TERMS.map(t => t.k)), used = new Set();
const no = (w, m) => bad.push(`${w}: ${m}`);
for (const l of X.COURSE.lessons) {
  if (!/^[1-6]-\d$/.test(l.id) || ids.has(l.id)) no(l.id, 'เลขบทซ้ำหรือผิดรูปแบบ'); ids.add(l.id);
  for (const k of ['t', 'goal', 'body']) if (!l[k]) no(l.id, 'ขาด ' + k);
  if (!l.quiz.length || l.quiz.some(q => !q.q || q.a.length < 2 || !q.why || new Set(q.a).size !== q.a.length)) no(l.id, 'ควิซไม่ครบ (ต้องมีคำถาม ตัวเลือก และเหตุผล)');
  if (!l.cards.length || l.cards.some(c => c.length !== 2 || !c[0] || !c[1])) no(l.id, 'การ์ดทบทวนไม่ครบ');
  const open = (l.body.match(/^:::\w+/gm) || []).length, close = (l.body.match(/^:::\s*$/gm) || []).length; if (open !== close) no(l.id, `กล่อง ::: เปิด ${open} ปิด ${close}`);
  for (const m of l.body.matchAll(/^:::(\w+)/gm)) if (!['prompt', 'code', 'tip', 'warn', 'story', 'compare', 'table', 'lab', 'check'].includes(m[1])) no(l.id, 'ไม่รู้จักกล่อง ' + m[1]);
  for (const m of l.body.matchAll(/^:::lab (\S+)/gm)) { used.add(m[1]); if (!X.LABS[m[1]]) no(l.id, 'ไม่พบแบบฝึก ' + m[1]); }
  for (const m of l.body.matchAll(/\{\{(.+?)\}\}/g)) { const k = m[1].split('|').pop(); if (!terms.has(k)) no(l.id, 'ไม่พบคำศัพท์ ' + k); }
  for (const [, u] of l.src) if (!/^https:\/\//.test(u)) no(l.id, 'ลิงก์ผิด ' + u);
}
const kinds = [...rd('assets/labs.js').matchAll(/^    (\w+)\(el/gm)].map(m => m[1]);
for (const [k, l] of Object.entries(X.LABS)) {
  if (!kinds.includes(l.k)) no(k, 'ไม่มีชนิดแบบฝึก ' + l.k); if (!used.has(k)) no(k, 'แบบฝึกนี้ไม่ถูกใช้ในบทไหน');
  if (l.k === 'sort' && l.items.some(i => i[1] >= l.bins.length || !i[2])) no(k, 'คำตอบเกินจำนวนช่อง หรือไม่มีเหตุผล');
  if (l.k === 'build') { const v = {}; l.f.forEach((f, i) => { v[f[0]] = l.ex[i]; }); if (l.ex.length !== l.f.length || !l.make(v) || l.make({})) no(k, 'ตัวอย่างหรือผลลัพธ์ผิด'); if (l.tips(v).filter(Boolean).length) no(k, 'ตัวอย่างที่ดีไม่ควรมีคำเตือน'); }
}
for (const t of X.TERMS) { if (!ids.has(t.l)) no(t.k, 'บทที่อ้างถึงไม่มีอยู่'); for (const f of ['th', 'en', 'r', 'd']) if (!t[f]) no(t.k, 'ขาด ' + f); }
if (terms.size !== X.TERMS.length) no('คำศัพท์', 'มีคำซ้ำ');
for (const id of ids) { const w = X.WORDS[id] || []; if (w.length < 3) no(id, 'คำสองภาษาท้ายบทมีไม่ถึง 3 คำ'); for (const k of w) if (!terms.has(k)) no(id, 'ไม่พบคำศัพท์ ' + k); }
for (const i of X.SHOP) for (const f of [`img/icon/item-${i.id}.webp`, `img/scene/day-it-${i.id}.webp`, `img/scene/night-it-${i.id}.webp`]) if (!fs.existsSync(path.join(root, f))) no(i.id, 'ไม่พบรูป ' + f);
for (const m of rd('index.html').matchAll(/(?:src|href)="((?!http|#)[^"?]+)/g)) if (!fs.existsSync(path.join(root, m[1]))) no('index.html', 'ไม่พบไฟล์ ' + m[1]);
if (X.COURSE.lessons.length !== 36) no('หลักสูตร', `มี ${X.COURSE.lessons.length} บท (โค้ดหน้าแรกเขียนไว้ 36)`);
console.log(bad.length ? 'พบปัญหา\n- ' + bad.join('\n- ') : `ผ่าน: ${ids.size} บท ${Object.keys(X.LABS).length} แบบฝึก ${X.COURSE.lessons.reduce((a, l) => a + l.quiz.length, 0)} คำถาม ${X.COURSE.lessons.reduce((a, l) => a + l.cards.length, 0)} การ์ด ${X.PROMPTS.length} พรอมต์ ${X.TERMS.length} คำศัพท์ ${X.CHALLENGES.length} โจทย์`);
process.exit(bad.length ? 1 : 0);
