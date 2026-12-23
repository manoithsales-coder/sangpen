/* app.js: หน้าจอทั้งหมดของแอป
   ที่อยู่หลังเครื่องหมาย # บอกว่าอยู่หน้าไหน เช่น #lesson-1-2 */
const App = (() => {
  const { esc, inline, render, copyBox } = Text, { icon, img } = Scene, S = Store;
  const $ = (q, r = document) => r.querySelector(q);
  const main = $('#main'), layer = $('#layer');
  const all = COURSE.lessons, byId = id => all.find(l => l.id === id), dot = id => id.replace('-', '.');
  const next = () => all.find(l => !S.isDone(l.id));
  const doneCount = () => all.filter(l => S.isDone(l.id)).length;
  const lv = n => COURSE.levels[n - 1], inLevel = n => all.filter(l => l.level === n);
  const levelNow = () => { const n = next(); return n ? n.level : 6; };
  const dayNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const challenge = () => { const pool = CHALLENGES.filter(c => c[0] <= levelNow()); return pool[dayNo() % pool.length]; };
  const quiz = {};      // คำตอบของควิซที่กำลังทำ
  let route = '', review = null, bubble = 0, tToast;

  function toast(t, coins) { const el = $('#toast'); el.innerHTML = `<span>${esc(t)}</span>${coins ? `<b>${img('coin')}+${coins}</b>` : ''}`; el.classList.add('on'); clearTimeout(tToast); tToast = setTimeout(() => el.classList.remove('on'), 2600); }
  function sheet(html, label) {
    layer.innerHTML = `<dialog class="pop" aria-label="${esc(label)}"><button type="button" class="x" data-act="close" aria-label="ปิด">${icon('close')}</button>${html}</dialog>`;
    const d = $('dialog', layer); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { if (d.isConnected) layer.innerHTML = ''; }); d.showModal(); return d;
  }
  const bar = (v, cls = '') => `<span class="bar3 ${cls}"><i style="width:${Math.min(100, Math.max(0, v))}%"></i></span>`;
  const coinPill = () => `<a class="pill" href="#shop" aria-label="มี ${S.coins()} เหรียญ เปิดร้านแต่งบ้าน">${img('coin')}<b>${S.coins().toLocaleString('en-US')}</b></a>`;
  const top = (title, back = '#today') => `<header class="top"><a class="sq" href="${back}" aria-label="กลับ">${icon('back')}</a><h1>${esc(title)}</h1>${coinPill()}</header>`;

  /* ---------- หน้าแรก: ฉากหน้าร้าน ---------- */
  function lines() {
    const n = next(), nm = S.data.name ? S.data.name : '', due = S.due().length, st = S.streak(), a = [];
    if (!doneCount()) a.push(`สวัสดี${nm ? ' ' + nm : ''} กดปุ่มเขียวเริ่มบทแรกได้เลย`);
    else if (!n) a.push('เรียนครบทุกบทแล้ว วันนี้สร้างอะไรดี');
    else a.push(`กลับมาแล้ว${nm ? ' ' + nm : ''} ต่อที่บท ${dot(n.id)} กันเลย`);
    if (due) a.push(`ครูส้มมีการ์ดรอถาม ${due} ใบ`);
    if (st > 1) a.push(`เรียนต่อเนื่องมา ${st} วันแล้ว`);
    const seen = all.filter(l => S.isDone(l.id)).flatMap(l => l.cards); if (seen.length) { const c = seen[(dayNo() + bubble) % seen.length]; a.push(`จำได้ไหม: ${c[0]}`); }
    a.push('ลองแตะปุ่ม "ร้าน" แลกเหรียญเป็นของแต่งบ้านได้');
    return a;
  }
  function vToday() {
    const n = next(), d = doneCount(), q = S.quests(), qd = q.filter(x => x.ok).length, due = S.due().length, st = S.streak(), L = lines();
    const goal = n ? n.level * 6 : 36;
    return `<div class="home"><section class="game" aria-label="หน้าร้านของคุณ">
<div class="view">${Scene.draw(S.data.own)}
 <a class="me" href="#me" aria-label="โปรไฟล์ เลเวล ${S.level()}"><span class="ring" style="--p:${S.into() / S.PER_LEVEL * 100}">${img('avatar')}</span><b>${S.level()}</b></a>
 <div class="hud"><span class="pill" aria-label="เรียนต่อเนื่อง ${st} วัน">${img('flame', st ? '' : 'off')}<b>${st}</b></span>${coinPill()}</div>
 <nav class="side" aria-label="เมนู"><button type="button" data-act="quests" class="${qd < 3 ? 'dot' : ''}">${img('quest')}<span>เควส</span></button><a href="#shop">${img('shop')}<span>ร้าน</span></a><a href="#tools">${img('library')}<span>คลัง</span></a></nav>
 <a class="npc ${due ? 'dot' : ''}" href="#review" aria-label="ครูส้ม ทบทวนการ์ด${due ? ` รออยู่ ${due} ใบ` : ''}">${img('teacher')}<span>ครูส้ม</span></a>
 <button type="button" class="tap" data-act="talk" aria-label="คุยกับตัวละคร"></button><p class="say3" aria-live="polite">${esc(L[bubble % L.length])}</p>
</div>
<div class="tray"><span class="grip" aria-hidden="true"></span>
 <div class="now"><div><small>${n ? `บทต่อไป ใช้เวลา ${n.min} นาที` : 'จบหลักสูตรแล้ว'}</small><h1>${n ? `${dot(n.id)} ${esc(n.t)}` : 'เลือกบทไหนก็กลับไปอ่านได้'}</h1></div><a class="go green" href="${n ? '#lesson-' + n.id : '#map'}" aria-label="${n ? 'เริ่มบท ' + dot(n.id) : 'เปิดแผนที่บทเรียน'}">${icon('play')}</a></div>
 <p class="count"><b>${d}</b> / 36 บท</p>
 <span class="bar3 big"><i style="width:${d / 36 * 100}%"></i><em style="left:${(goal - 1) / 36 * 100}%;width:${100 / 36}%"></em></span>
 <div class="stats"><div><small>เควสวันนี้</small><b>${qd} / 3</b>${bar(qd / 3 * 100, 'red')}</div><div><small>การ์ดรอถาม</small><b>${due} ใบ</b></div><div><small>เรียนมาแล้ว</small><b>${S.data.days.length} วัน</b></div></div>
 <div class="big3"><a class="btn3" href="#review">${img('cards')}<span>ทบทวน</span></a><a class="btn3 mid" href="#map" aria-label="แผนที่บทเรียน">${img('book')}<span>บทเรียน</span></a><button type="button" class="btn3" data-act="quests">${img('challenge')}<span>โจทย์</span></button></div>
</div></section></div>`;
  }
  function questSheet() {
    const c = challenge(), on = !!S.today().chal, qs = S.quests();
    sheet(`<div class="pophead">${img('quest')}<div><h2>เควสวันนี้</h2><p>ครบสามข้อ รับเพิ่ม ${S.PAY.quests} เหรียญ</p></div></div>
<ul class="qlist">${qs.map(q => `<li class="${q.ok ? 'ok' : ''}"><i>${q.ok ? icon('check') : ''}</i><span>${esc(q.t)}</span>${q.ok ? '' : q.id === 'chal' ? '' : `<a class="btn small" href="${q.id === 'lesson' ? (next() ? '#lesson-' + next().id : '#map') : q.id === 'cards' ? '#review' : '#terms'}" data-act="close">ไปทำ</a>`}</li>`).join('')}</ul>
<div class="chal"><h3>${esc(c[1])}</h3><p>${esc(c[2])}</p><label class="switch"><input type="checkbox" data-act="chal" ${on ? 'checked' : ''}><i></i><span>${on ? 'ทำแล้ว' : 'ทำเสร็จแล้วแตะตรงนี้ รับ ' + S.PAY.chal + ' เหรียญ'}</span></label></div>`, 'เควสวันนี้');
  }

  /* ---------- แผนที่บทเรียน ---------- */
  const X = [38, 78, 106, 98, 66, 38], ROW = 92;
  function vMap() {
    const n = next();
    return `${top('แผนที่บทเรียน')}<div class="col"><label class="find">${icon('search')}<span class="vh">ค้นหาบทเรียน</span><input id="find" type="search" placeholder="ค้นหาบทเรียน" autocomplete="off"></label><div id="hits"></div><div id="levels">${COURSE.levels.map(l => {
      const ls = inLevel(l.n), d = ls.filter(x => S.isDone(x.id)).length;
      const pts = ls.map((_, i) => [X[i], ROW * i + 42]); let path = `M${pts[0]}`; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i], m = (b + e) / 2; path += `C${a} ${m} ${c} ${m} ${c} ${e}`; }
      return `<section class="lvl" id="level-${l.n}"><header>${img('l' + l.n, d === 6 ? '' : d || (n && n.level === l.n) ? '' : 'dim')}<div><h2>ชั้น ${l.n} ${esc(l.t)}</h2><p>${esc(l.d)}</p><div class="lp">${bar(d / 6 * 100, 'gr')}<b>${d}/6</b></div></div></header>
<ol class="path" style="height:${ROW * 6}px"><svg viewBox="0 0 150 ${ROW * 6}" width="150" height="${ROW * 6}" aria-hidden="true"><path d="${path}"/></svg>${ls.map((x, i) => {
        const k = S.isDone(x.id), cur = n && n.id === x.id, sc = S.data.quiz[x.id];
        return `<li style="top:${ROW * i}px;--x:${X[i]}px" class="${k ? 'done' : cur ? 'cur' : ''}"><a href="#lesson-${x.id}"><span class="node ${x.project ? 'pj' : ''}">${k ? icon('check') : x.project ? icon('star') : x.no}</span>${cur ? `<span class="pin">${img('avatar')}</span>` : ''}<span class="nt"><b>${esc(x.t)}</b><small>${k ? (sc == null || sc >= 100 ? 'เรียนแล้ว' : `เรียนแล้ว ควิซ ${sc}%`) : `${x.min} นาที`}</small></span></a></li>`;
      }).join('')}</ol></section>`;
    }).join('')}</div></div>`;
  }
  function findLessons(t) {
    t = t.trim().toLowerCase(); $('#levels').hidden = !!t; if (!t) { $('#hits').innerHTML = ''; return; }
    const hit = all.filter(l => (l.t + ' ' + l.goal + ' ' + l.body).toLowerCase().includes(t));
    $('#hits').innerHTML = hit.length ? `<ul class="rows">${hit.map(l => `<li><a href="#lesson-${l.id}"><b>${dot(l.id)} ${esc(l.t)}</b><small>${esc(l.goal)}</small></a></li>`).join('')}</ul>` : `<p class="empty">ไม่พบบทที่มีคำว่า "${esc(t)}" ลองคำที่สั้นลง</p>`;
  }

  /* ---------- บทเรียน ---------- */
  function vLesson(id) {
    const l = byId(id); if (!l) return vMap();
    const L = lv(l.level); quiz[id] = quiz[id] || {};
    return `<header class="top read"><a class="sq" href="#map" aria-label="กลับไปแผนที่">${icon('back')}</a><span class="bar3 big" aria-hidden="true"><i id="rp" style="width:0"></i></span>${coinPill()}</header>
<article class="lesson s${S.data.size}"><header class="lh">${img('l' + l.level)}<div><small>ชั้น ${l.level} ${esc(L.t)}</small><h1>${dot(id)} ${esc(l.t)}</h1></div></header>
<p class="goal"><b>จบบทนี้แล้วคุณจะ</b> ${esc(l.goal)}</p>
<div class="body">${render(l.body, { id })}</div>
${wordBox(id)}<section class="quiz" id="quiz"><h2>เช็กความเข้าใจ</h2><div id="qs"></div></section><div id="end"></div>
${l.src.length ? `<footer class="src"><h2>อ่านต่อจากแหล่งทางการ</h2><ul>${l.src.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>${l.fact ? `<p>ตรวจข้อมูลฟีเจอร์ในบทนี้เมื่อ ${COURSE.checked} ถ้าหน้าจอของคุณต่างไป ให้ยึดตามศูนย์ช่วยเหลือ</p>` : ''}</footer>` : ''}</article>`;
  }
  function paintQuiz(l, focus) {
    const A = quiz[l.id];
    $('#qs').innerHTML = l.quiz.map((q, i) => {
      const o = Labs.shuffle(q.a, l.level * 100 + l.no * 10 + i), a = A[i];
      return `<fieldset class="q"><legend>${inline(q.q)}</legend>${o.map(j => `<button type="button" class="ans ${a != null ? (j === 0 ? 'right' : j === a ? 'wrong' : 'mute') : ''}" data-act="ans" data-q="${i}" data-a="${j}" ${a != null ? 'disabled' : ''}>${inline(q.a[j])}</button>`).join('')}${a != null ? `<p class="fb ${a === 0 ? 'ok' : 'no'}" tabindex="-1"><strong>${a === 0 ? 'ถูกต้อง' : 'ยังไม่ใช่'}</strong> ${inline(q.why)}</p>` : ''}</fieldset>`;
    }).join('');
    const left = l.quiz.length - Object.keys(A).length, was = S.isDone(l.id), i = all.indexOf(l), nx = all[i + 1];
    $('#end').innerHTML = left ? `<p class="hint c">ตอบอีก ${left} ข้อ เพื่อปิดบทนี้</p>` : A.closed ? `<div class="row c">${nx ? `<a class="btn wide" href="#lesson-${nx.id}">บทต่อไป ${dot(nx.id)}</a>` : ''}<a class="btn ghost" href="#today">กลับหน้าร้าน</a></div>` : `<button type="button" class="btn wide or" data-act="finish">${was ? 'ปิดบทนี้อีกครั้ง' : `จบบท รับ ${l.project ? S.PAY.project : S.PAY.lesson} เหรียญ`}</button>`;
    if (focus != null) { const f = document.querySelectorAll('.q')[focus]; const p = f && f.querySelector('.fb'); if (p) p.focus({ preventScroll: true }); }
  }
  function finish(l) {
    const A = quiz[l.id], good = l.quiz.filter((_, i) => A[i] === 0).length, first = !S.isDone(l.id), n = S.finish(l, Math.round(good / l.quiz.length * 100)); A.closed = 1;
    const full = first && inLevel(l.level).every(x => S.isDone(x.id)), nx = next(), extra = S.bonus(), up = S.leveled; S.leveled = 0; paintQuiz(l);
    $('.top .pill b').textContent = S.coins().toLocaleString('en-US');
    sheet(`<div class="win">${full ? img('l' + l.level, 'huge') : img(up ? 'trophy' : 'avatar', 'huge')}<h2>${full ? `ผ่านชั้น ${l.level} แล้ว` : up ? `ขึ้นเลเวล ${up}` : first ? 'จบไปอีกบท' : 'ทวนเรียบร้อย'}</h2>
<p>${full ? `คุณเรียนครบทุกบทของ "${esc(lv(l.level).t)}"` : `ตอบถูก ${good} จาก ${l.quiz.length} ข้อ`}</p>${n + extra ? `<p class="gain">${img('coin')}<b>+${n + extra}</b></p>` : ''}${extra ? '<p>รวมโบนัสทำเควสครบสามข้อแล้ว</p>' : ''}
${first && l.cards.length ? `<p>พรุ่งนี้ครูส้มจะถามการ์ดจากบทนี้ ${l.cards.length} ใบ</p>` : ''}
<div class="row c">${nx ? `<a class="btn wide" href="#lesson-${nx.id}" data-act="close">เรียนต่อ ${dot(nx.id)}</a>` : ''}<a class="btn ghost" href="#today" data-act="close">กลับหน้าร้าน</a></div></div>`, 'ผลการเรียน');
  }

  /* ---------- ทบทวนการ์ด ---------- */
  function vReview() {
    const due = S.due(), known = Object.keys(S.data.cards); if (!review) review = { list: due.slice(0, 20), i: 0, open: false, ok: 0, extra: false };
    const R = review, k = R.list[R.i], card = k && (() => { const [id, i] = k.split('/'), l = byId(id); return l && l.cards[i] ? { q: l.cards[i][0], a: l.cards[i][1], l } : null; })();
    let body;
    if (card) body = `<div class="teach">${img('teacher')}<p>${R.open ? 'ตรงกับที่คิดไว้ไหม' : 'นึกคำตอบในใจก่อน แล้วค่อยเปิด'}</p></div><p class="hint c">ใบที่ ${R.i + 1} จาก ${R.list.length}</p>
<div class="flash ${R.open ? 'open' : ''}"><p class="fq">${esc(card.q)}</p>${R.open ? `<p class="fa" tabindex="-1">${esc(card.a)}</p><a href="#lesson-${card.l.id}">อ่านบท ${dot(card.l.id)} อีกครั้ง</a>` : ''}</div>
<div class="row c">${R.open ? `<button type="button" class="btn wide redb" data-act="g0">ยังจำไม่ได้</button><button type="button" class="btn wide greenb" data-act="g1">จำได้</button>` : '<button type="button" class="btn wide or" data-act="flip">เปิดคำตอบ</button>'}</div>`;
    else if (R.list.length) body = `<div class="teach">${img('teacher')}<p>จำได้ ${R.ok} จาก ${R.list.length} ใบ ${R.ok === R.list.length ? 'เก่งมาก' : 'ใบที่ลืมจะกลับมาถามพรุ่งนี้'}</p></div><div class="row c"><a class="btn wide" href="#today">กลับหน้าร้าน</a>${known.length ? '<button type="button" class="btn ghost" data-act="extra">สุ่มฝึกเพิ่ม 5 ใบ</button>' : ''}</div>`;
    else body = `<div class="teach">${img('teacher')}<p>${known.length ? 'วันนี้ไม่มีการ์ดค้าง ไปเรียนบทใหม่ได้เลย' : 'จบบทเรียนแล้วจะมีการ์ดมาที่นี่ ฉันจะถามคุณในวันถัดไป แล้วเว้นห่างขึ้นเรื่อย ๆ ตามที่จำได้'}</p></div><div class="row c">${next() ? `<a class="btn wide" href="#lesson-${next().id}">เรียนบท ${dot(next().id)}</a>` : ''}${known.length ? '<button type="button" class="btn ghost" data-act="extra">สุ่มฝึก 5 ใบ</button>' : ''}</div>`;
    return `${top('ทบทวนกับครูส้ม')}<div class="col narrow">${body}</div>`;
  }

  /* ---------- ร้านแต่งบ้าน ---------- */
  function vShop() {
    const c = S.coins();
    return `${top('ร้านแต่งบ้าน')}<div class="col"><div class="peek">${Scene.draw(S.data.own, false)}</div><p class="hint c">เหรียญได้จากการเรียน ตอบควิซ ทบทวน และทำโจทย์</p>
<ul class="goods">${SHOP.map(i => { const o = S.data.own[i.id]; return `<li class="${o ? 'own' : ''}">${img('item-' + i.id)}<b>${i.t}</b><small>${i.d}</small>${o ? `<button type="button" class="btn small ${o === 1 ? 'ghost' : ''}" data-act="place" data-k="${i.id}">${o === 1 ? 'เก็บเข้ากล่อง' : 'เอาออกมาวาง'}</button>` : `<button type="button" class="btn small or" data-act="buy" data-k="${i.id}" ${c < i.p ? 'disabled' : ''} aria-label="แลก${i.t} ${i.p} เหรียญ">${img('coin')}${i.p}</button>`}</li>`; }).join('')}</ul></div>`;
  }

  /* ---------- คลัง ---------- */
  const TAB = [['tools', 'เครื่องมือ'], ['prompts', 'พรอมต์'], ['terms', 'คำศัพท์']];
  const libTop = t => `${top('คลังของช่าง')}<nav class="seg tabs" aria-label="หมวดของคลัง">${TAB.map(([k, n]) => `<a href="#${k}" ${k === t ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  function vTools() { return `${libTop('tools')}<div class="col"><ul class="rows tools">${Object.entries(LABS).filter(([, l]) => l.tool).map(([k, l]) => `<li><a href="#tool-${k.replace('builder-', '')}"><i>${icon(l.icon)}</i><span><b>${esc(l.t)}</b><small>${esc(l.d)}</small></span></a></li>`).join('')}</ul></div>`; }
  function vTool(k) { const id = 'builder-' + k; return LABS[id] ? `${top(LABS[id].t, '#tools')}<div class="col"><section class="lab" data-lab="${id}"></section><p class="hint c">สิ่งที่กรอกจำไว้ในเครื่องนี้ กลับมาแก้ต่อได้</p></div>` : vTools(); }
  function vPrompts() { const g = [...new Set(PROMPTS.map(p => p[0]))]; return `${libTop('prompts')}<div class="col"><p class="hint c">เปลี่ยนข้อความใน [วงเล็บเหลี่ยม] เป็นของคุณ แล้วส่งได้เลย</p>${g.map(c => `<h2 class="gh">${c}</h2>${PROMPTS.filter(p => p[0] === c).map(p => `<details class="pr"><summary><b>${esc(p[1])}</b><small>${esc(p[2])}</small></summary>${copyBox('พรอมต์', p[3], 'is-prompt')}</details>`).join('')}`).join('')}</div>`; }
  /* คำศัพท์สองภาษา */
  const canSay = 'speechSynthesis' in window;
  const sayBtn = t => canSay ? `<button type="button" class="say" data-act="say" data-k="${esc(t.k)}" aria-label="ฟังเสียง ${esc(t.en)}">${icon('sound')}</button>` : '';
  const wordRow = t => `<li><button type="button" class="w" data-act="term" data-k="${esc(t.k)}"><b>${esc(t.th)}</b><span class="en" lang="en">${esc(t.en)}</span><small>${esc(t.r)}</small></button>${sayBtn(t)}</li>`;
  const wordBox = id => WORDS[id] ? `<section class="words"><h2>คำที่ควรรู้สองภาษา</h2><p class="hint">แตะคำเพื่อดูความหมาย${canSay ? ' แตะลำโพงเพื่อฟังเสียง' : ''}</p><ul>${WORDS[id].map(k => wordRow(Text.term(k))).join('')}</ul></section>` : '';
  function vTerms() { return `${libTop('terms')}<div class="col"><a class="btn or wordgo" href="#words">ฝึกคำศัพท์ 10 ข้อ</a><label class="find">${icon('search')}<span class="vh">ค้นหาคำศัพท์</span><input id="findt" type="search" placeholder="ค้นหาไทยหรืออังกฤษ" autocomplete="off"></label><section class="words list"><ul id="terms">${TERMS.map(wordRow).join('')}</ul><p class="empty" id="noterm" hidden>ไม่พบคำนี้ ลองพิมพ์สั้นลง</p></section></div>`; }
  function openTerm(k) { const t = Text.term(k); if (!t) return; S.term(); sheet(`<div class="termh"><div><h2>${esc(t.th)}</h2><p class="en" lang="en">${esc(t.en)}</p><p class="hint">อ่านว่า ${esc(t.r)}</p></div>${sayBtn(t)}</div><p>${esc(t.d)}</p><div class="row"><a class="btn small" href="#lesson-${t.l}" data-act="close">ไปบท ${dot(t.l)}</a></div>`, t.th); bonus(); }
  // ฝึกคำศัพท์: สลับไทยเป็นอังกฤษ และอังกฤษเป็นไทย เริ่มจากคำในบทที่เรียนแล้ว
  let wq = null;
  function newWords() {
    const seen = [...new Set(all.filter(l => S.isDone(l.id)).flatMap(l => WORDS[l.id]))], base = [...new Set([...seen, ...inLevel(1).flatMap(l => WORDS[l.id]), ...inLevel(2).flatMap(l => WORDS[l.id])])];
    const pool = (seen.length >= 10 ? seen : base).map(Text.term).filter(t => t.th.toLowerCase() !== t.en.toLowerCase()), r = Date.now() % 233280;
    wq = { i: 0, ok: 0, a: null, miss: [], list: Labs.shuffle(pool, r).slice(0, 10).map((j, n) => { const t = pool[j], o = Labs.shuffle(TERMS, r + n * 7 + 1).map(x => TERMS[x]).filter(x => x.k !== t.k && x.en !== t.en).slice(0, 3); const four = [t, ...o]; return { t, th: n % 2 === 0, o: Labs.shuffle(four, r + n + 3).map(x => four[x]) }; }) };
  }
  function vWords() {
    if (!wq) newWords(); const q = wq.list[wq.i];
    if (!q) return `${top('ฝึกคำศัพท์', '#terms')}<div class="col narrow"><div class="teach">${img('teacher')}<p>ตอบถูก ${wq.ok} จาก ${wq.list.length} คำ ${wq.miss.length ? 'คำที่พลาดอยู่ด้านล่าง' : 'จำได้ทุกคำเลย'}</p></div>${wq.miss.length ? `<section class="words list"><ul>${wq.miss.map(wordRow).join('')}</ul></section>` : ''}<div class="row c"><button type="button" class="btn wide or" data-act="wagain">ฝึกอีกชุด</button><a class="btn ghost" href="#terms">กลับไปรวมคำ</a></div></div>`;
    const f = t => q.th ? t.en : t.th, done = wq.a != null;
    return `${top('ฝึกคำศัพท์', '#terms')}<div class="col narrow"><p class="hint c">ข้อ ${wq.i + 1} จาก ${wq.list.length}</p><div class="flash wordq"><p class="hint">${q.th ? 'ภาษาอังกฤษคือคำไหน' : 'แปลว่าอะไร'}</p><p class="fq" ${q.th ? '' : 'lang="en"'}>${esc(q.th ? q.t.th : q.t.en)}</p></div>
<div class="wopts">${q.o.map((t, j) => `<button type="button" class="ans ${done ? (t === q.t ? 'right' : j === wq.a ? 'wrong' : 'mute') : ''}" data-act="wans" data-i="${j}" ${done ? 'disabled' : ''} ${q.th ? 'lang="en"' : ''}>${esc(f(t))}</button>`).join('')}</div>
${done ? `<div class="fb ${q.o[wq.a] === q.t ? 'ok' : 'no'} wfb" tabindex="-1"><p><b>${esc(q.t.th)}</b> <span class="en" lang="en">${esc(q.t.en)}</span> อ่านว่า ${esc(q.t.r)}</p>${sayBtn(q.t)}</div><div class="row c"><button type="button" class="btn wide" data-act="wnext">${wq.i + 1 < wq.list.length ? 'ข้อต่อไป' : 'ดูผล'}</button></div>` : ''}</div>`;
  }

  /* ---------- โปรไฟล์ ---------- */
  function vMe() {
    const d = S.data, L = S.level();
    return `${top('โปรไฟล์')}<div class="col"><section class="card prof">${img('avatar')}<div><label for="nick">ชื่อเล่น</label><input id="nick" maxlength="20" value="${esc(d.name)}" placeholder="ให้เรียกว่าอะไรดี" autocomplete="off"><p><b>เลเวล ${L}</b> อีก ${S.PER_LEVEL - S.into()} เหรียญขึ้นเลเวล ${L + 1}</p>${bar(S.into() / S.PER_LEVEL * 100)}</div></section>
<section class="card"><h2>เหรียญตราประจำชั้น</h2><ul class="badges">${COURSE.levels.map(l => { const n = inLevel(l.n).filter(x => S.isDone(x.id)).length; return `<li>${img('l' + l.n, n === 6 ? '' : 'gray')}<b>${esc(l.t)}</b><small>${n === 6 ? 'ผ่านแล้ว' : `${n} / 6 บท`}</small></li>`; }).join('')}</ul></section>
<section class="card"><h2>ขนาดตัวหนังสือในบทเรียน</h2><div class="seg" role="group" aria-label="ขนาดตัวหนังสือ">${['ปกติ', 'ใหญ่', 'ใหญ่มาก'].map((x, i) => `<button type="button" data-act="size" data-i="${i + 1}" aria-pressed="${d.size === i + 1}">${x}</button>`).join('')}</div></section>
<section class="card"><h2>ย้ายไปเครื่องอื่น</h2><p>ความคืบหน้าเก็บอยู่ในเบราว์เซอร์ของเครื่องนี้ คัดลอกรหัสสำรองไปวางที่อีกเครื่องเพื่อเรียนต่อ</p>${S.ok ? '' : '<p class="fb no">เบราว์เซอร์นี้ไม่ยอมให้บันทึก ปิดหน้าแล้วความคืบหน้าจะหาย ลองเปิดนอกโหมดส่วนตัว</p>'}<div class="row"><button type="button" class="btn" data-act="export">คัดลอกรหัสสำรอง</button><button type="button" class="btn ghost" data-act="import">วางรหัสจากเครื่องอื่น</button></div></section>
<section class="card"><h2>เกี่ยวกับคู่มือนี้</h2><p>รุ่น ${COURSE.version} ตรวจข้อมูลฟีเจอร์ล่าสุดเมื่อ ${COURSE.checked} จากศูนย์ช่วยเหลือและเอกสารของ Anthropic คู่มือนี้จัดทำขึ้นเอง ไม่ใช่สื่อทางการของ Anthropic</p><button type="button" class="btn small ghost" data-act="reset">ล้างความคืบหน้า</button></section></div>`;
  }

  // คำทับศัพท์ที่เบราว์เซอร์ชอบตัดกลางคำ ให้อยู่ติดกันเสมอ
  const GLUE = /พรอมต์|อาร์ติแฟกต์|โทเคน|ฟรอนต์เอนด์|แบ็กเอนด์|เอเจนต์|สเปก|บรีฟ|สกิล|รีวิว|ดีไซน์|แดชบอร์ด|โปรเจกต์|เทอร์มินัล/;
  function mend(root) {
    const w = document.createTreeWalker(root, 4), L = []; while (w.nextNode()) if (GLUE.test(w.currentNode.data) && !w.currentNode.parentElement.closest('pre,textarea,.nb,script')) L.push(w.currentNode);
    L.forEach(n => { const f = document.createDocumentFragment(); n.data.split(new RegExp(`(${GLUE.source})`)).forEach((t, i) => { if (i % 2) { const s = document.createElement('span'); s.className = 'nb'; s.textContent = t; f.append(s); } else f.append(t); }); n.replaceWith(f); });
  }
  new MutationObserver(() => { mend(main); mend(layer); }).observe(document.body, { childList: true, subtree: true });

  /* ---------- เปลี่ยนหน้า ---------- */
  function go() {
    const h = location.hash.slice(1) || 'today', prev = route; route = h; let html, m;
    if (h !== 'review') review = null; if (h !== 'words') wq = null;
    if ((m = h.match(/^lesson-(\d-\d)$/))) { if (quiz[m[1]] && quiz[m[1]].closed) delete quiz[m[1]]; html = vLesson(m[1]); }
    else if ((m = h.match(/^level-\d$/)) || h === 'map') html = vMap();
    else if ((m = h.match(/^tool-(\w+)$/))) html = vTool(m[1]);
    else html = ({ today: vToday, review: vReview, shop: vShop, tools: vTools, prompts: vPrompts, terms: vTerms, words: vWords, me: vMe }[h] || vToday)();
    document.body.dataset.v = h.split('-')[0]; main.innerHTML = html; Labs.mount(main);
    const l = h.startsWith('lesson-') && byId(h.slice(7)); if (l) paintQuiz(l);
    document.title = l ? `${dot(l.id)} ${l.t} | สร้างเป็น` : 'สร้างเป็น คู่มือเรียน Claude';
    const cur = h === 'map' && $('.path .cur'), lvl = h.startsWith('level-') && document.getElementById(h);
    if (cur && doneCount() > 2) cur.scrollIntoView({ block: 'center' }); else if (lvl) lvl.scrollIntoView(); else scrollTo(0, 0);
    if (prev) main.focus({ preventScroll: true });
  }
  const again = () => { main.innerHTML = ({ today: vToday, review: vReview, shop: vShop, words: vWords, me: vMe }[route] || vToday)(); };
  function bonus() { const n = S.bonus(); if (n) toast('เควสวันนี้ครบแล้ว', n); if (S.leveled) { const u = S.leveled; S.leveled = 0; setTimeout(() => toast(`ขึ้นเลเวล ${u}`), n ? 2700 : 0); } }
  function ask(title, text, yes, fn) { const d = sheet(`<h2>${title}</h2>${text}<div class="row"><button type="button" class="btn redb" data-yes>${yes}</button><button type="button" class="btn ghost" data-act="close">ไม่ทำ</button></div>`, title); $('[data-yes]', d).onclick = () => { if (fn(d) !== false) d.close(); }; }
  async function copy(t, btn) {
    let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) { } a.remove(); }
    toast(ok ? 'คัดลอกแล้ว' : 'คัดลอกไม่ได้ ลองกดค้างที่ข้อความแทน'); if (ok && btn) { const o = btn.textContent; btn.textContent = 'คัดลอกแล้ว'; setTimeout(() => { btn.textContent = o; }, 1600); }
  }

  const act = {
    close: () => { const d = $('dialog', layer); if (d) d.close(); },
    quests: questSheet, talk: () => { bubble++; const L = lines(), b = $('.say3'); b.textContent = L[bubble % L.length]; b.classList.remove('pop1'); void b.offsetWidth; b.classList.add('pop1'); },
    chal: b => { const first = !S.data.got['c:' + S.day()]; S.challenge(b.checked); const n = b.checked && first ? S.PAY.chal : 0; questSheet(); if (n) toast('ทำโจทย์วันนี้แล้ว', n); setTimeout(bonus, n ? 2700 : 0); if (route === 'today' || !route) again(); },
    term: b => openTerm(b.dataset.k), copy: b => copy(b.closest('figure').querySelector('pre').textContent, b),
    say: b => { const u = new SpeechSynthesisUtterance(b.dataset.k === 'CLAUDE.md' ? 'Claude dot M D' : Text.term(b.dataset.k).en); u.lang = 'en-US'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); },
    wans: b => { const q = wq.list[wq.i]; wq.a = +b.dataset.i; if (q.o[wq.a] === q.t) wq.ok++; else wq.miss.push(q.t); S.term(); again(); const f = $('.wfb'); if (f) f.focus({ preventScroll: true }); bonus(); },
    wnext: () => { wq.i++; wq.a = null; again(); main.focus({ preventScroll: true }); }, wagain: () => { newWords(); again(); },
    check: b => S.check(b.dataset.k, b.checked),
    ans: b => { const l = byId(route.slice(7)), i = +b.dataset.q, a = +b.dataset.a; quiz[l.id][i] = a; const n = S.answer(l.id, i, a === 0); paintQuiz(l, i); if (n) { toast('ตอบถูก', n); $('.top .pill b').textContent = S.coins().toLocaleString('en-US'); } },
    finish: () => finish(byId(route.slice(7))),
    flip: () => { review.open = true; again(); const f = $('.fa'); if (f) f.focus({ preventScroll: true }); },
    g0: () => grade(false), g1: () => grade(true),
    extra: () => { const k = Object.keys(S.data.cards); review = { list: Labs.shuffle(k, Date.now() % 233280).slice(0, 5).map(i => k[i]), i: 0, open: false, ok: 0, extra: true }; again(); },
    buy: b => { const i = SHOP.find(x => x.id === b.dataset.k); if (S.buy(i.id, i.p)) { again(); scrollTo({ top: 0, behavior: 'smooth' }); toast(`ได้${i.t}มาแล้ว วางไว้หน้าร้านให้เลย`); } },
    place: b => { S.place(b.dataset.k, S.data.own[b.dataset.k] !== 1); again(); },
    size: b => { S.set('size', +b.dataset.i); document.querySelectorAll('[data-act=size]').forEach(x => x.setAttribute('aria-pressed', x === b)); toast('เปลี่ยนขนาดตัวหนังสือแล้ว'); },
    export: () => copy(S.exportText()),
    import: () => ask('วางรหัสสำรอง', '<p>ความคืบหน้าในเครื่องนี้จะถูกแทนที่ด้วยข้อมูลในรหัส</p><label class="vh" for="imp">รหัสสำรอง</label><textarea id="imp" rows="4" placeholder="SANGPEN1:..."></textarea><p class="fb no" id="impe" hidden>รหัสไม่ถูกต้อง คัดลอกมาให้ครบทั้งก้อน</p>', 'แทนที่ด้วยรหัสนี้', d => { if (S.importText($('#imp', d).value)) { toast('ย้ายข้อมูลมาแล้ว'); again(); return true; } $('#impe', d).hidden = false; return false; }),
    reset: () => ask('ล้างความคืบหน้าทั้งหมด', '<p>บทที่เรียน เหรียญ ของแต่งบ้าน และข้อความในเครื่องมือจะหายถาวร ถ้าไม่แน่ใจให้คัดลอกรหัสสำรองไว้ก่อน</p>', 'ล้างทั้งหมด', () => { S.reset(); location.hash = '#today'; go(); toast('เริ่มใหม่แล้ว'); })
  };
  function grade(good) { const R = review; if (!R.extra) S.grade(R.list[R.i], good); if (good) R.ok++; R.i++; R.open = false; again(); if (!R.extra) bonus(); main.focus({ preventScroll: true }); }

  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.matches('input[type=checkbox]')) return; if (b.tagName === 'A') { act.close(); return; } act[b.dataset.act](b); });
  document.addEventListener('change', e => { const b = e.target.closest('input[data-act]'); if (b) act[b.dataset.act](b); });
  document.addEventListener('input', e => {
    const t = e.target; if (t.id === 'find') findLessons(t.value); else if (t.id === 'nick') S.set('name', t.value.trim());
    else if (t.id === 'findt') { const q = t.value.trim().toLowerCase(); let n = 0; document.querySelectorAll('#terms li').forEach(li => { const t = Text.term(li.firstChild.dataset.k); li.hidden = q && !(t.th + ' ' + t.en + ' ' + t.r + ' ' + t.d + ' ' + t.k).toLowerCase().includes(q); n += !li.hidden; }); $('#noterm').hidden = n > 0; }
  });
  addEventListener('scroll', () => { const r = $('#rp'), q = $('#quiz'); if (r && q) r.style.width = Math.min(100, scrollY / Math.max(1, q.offsetTop + q.offsetHeight - innerHeight) * 100) + '%'; }, { passive: true });
  addEventListener('hashchange', go);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && route === 'today' && !$('dialog', layer)) again(); });   // ข้ามวันแล้วเปิดกลับมา
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
  go();
  return { go };
})();
