/* labs.js: เครื่องยนต์ของแบบฝึก เนื้อหาอยู่ใน content/labs.js
   แต่ละชนิดคือฟังก์ชันที่รับกล่องเปล่า (el) กับข้อมูล (L) แล้ววาดและคุมการกดเอง */
const Labs = (() => {
  const { esc, inline, copyBox } = Text;
  const h = (el, html) => { el.innerHTML = html; };
  const on = (el, sel, fn, ev = 'click') => el.querySelectorAll(sel).forEach((n, i) => n.addEventListener(ev, e => fn(n, i, e)));
  const seg = (name, items, cur) => `<div class="seg" role="group" aria-label="${esc(name)}">${items.map((x, i) => `<button type="button" aria-pressed="${i === cur}" data-i="${i}">${esc(x)}</button>`).join('')}</div>`;
  const shuffle = (a, seed) => { const r = a.map((x, i) => i); let s = seed; for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = s % (i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const refocus = (el, sel) => { const n = el.querySelector(sel); if (n) n.focus({ preventScroll: true }); };

  const K = {
    nextword(el, L) {
      let c = 0, pick = null;
      const paint = () => {
        const p = L.ctx[c].p, words = [...p].sort((a, b) => a[0].localeCompare(b[0], 'th'));
        h(el, `${seg('บริบท', L.ctx.map(x => x.l), c)}
<p class="say">${esc(L.s)}<span class="blank">${pick ? esc(pick) : '?'}</span></p>
${pick == null ? `<p class="hint">คำไหนน่าจะมาต่อที่สุดในบริบทนี้</p><div class="opts">${words.map(w => `<button type="button" class="chip" data-w="${esc(w[0])}">${esc(w[0])}</button>`).join('')}</div>`
          : `<div class="bars">${p.map(w => `<div class="bar ${w[0] === pick ? 'me' : ''}"><span>${esc(w[0])}</span><i style="width:${w[1] * 1.5}%"></i><b>${w[1]}%</b></div>`).join('')}</div>
<p class="fb ${pick === p[0][0] ? 'ok' : 'no'}">${pick === p[0][0] ? 'ตรงกับที่น่าจะเป็นที่สุดในบริบทนี้ ลองเปลี่ยนบริบทด้านบนดู' : `บริบทนี้คำที่น่าจะมาที่สุดคือ "${esc(p[0][0])}" ลองเปลี่ยนบริบทแล้วทายใหม่`}</p>`}`);
        on(el, '.seg button', (b, i) => { c = i; pick = null; paint(); refocus(el, '.seg [aria-pressed=true]'); });
        on(el, '.chip', b => { pick = b.dataset.w; paint(); });
      }; paint();
    },
    desk(el, L) {
      const s = new Set([0, 3, 4]);
      const paint = f => {
        const list = L.items.filter((_, i) => s.has(i)), sum = list.reduce((a, x) => a + x[1], 0), good = list.filter(x => x[2]).length, junk = list.length - good;
        const msg = sum > L.cap ? ['no', 'ล้นโต๊ะ ของบางส่วนจะตกหล่นหรือถูกย่อ Claude อาจลืมบรีฟที่สำคัญ'] : good < 3 ? ['no', 'ยังขาดของที่ต้องใช้ Claude จะเดาแทน'] : junk ? ['mid', 'ของครบแล้ว แต่ยังมีเรื่องอื่นแย่งความสนใจอยู่'] : ['ok', 'โต๊ะนี้พร้อมทำงาน มีเฉพาะของที่ใช้'];
        h(el, `<div class="desk" role="img" aria-label="ใช้พื้นที่ไป ${sum} จาก ${L.cap}">${list.map(x => `<i class="${x[2] ? 'g' : 'j'}" style="flex:${x[1]}"></i>`).join('')}${sum < L.cap ? `<i class="e" style="flex:${L.cap - sum}"></i>` : ''}</div>
<p class="hint">ใช้พื้นที่ ${sum}% ของโต๊ะ (ตัวเลขสมมติ)</p>
<div class="opts col">${L.items.map((x, i) => `<button type="button" class="pickrow" aria-pressed="${s.has(i)}"><span>${esc(x[0])}</span><b>${x[1]}%</b></button>`).join('')}</div><p class="fb ${msg[0]}" aria-live="polite">${msg[1]}</p>`);
        on(el, '.pickrow', (b, i) => { s.has(i) ? s.delete(i) : s.add(i); paint(i); });
        if (f != null) el.querySelectorAll('.pickrow')[f].focus({ preventScroll: true });
      }; paint();
    },
    sort(el, L) {
      let i = 0, ok = 0, ans = null;
      const paint = () => {
        if (i >= L.items.length) { h(el, `<p class="big">ตอบถูก ${ok} จาก ${L.items.length}</p><p>${ok === L.items.length ? 'แยกได้แม่นทุกข้อ' : 'ข้อที่พลาดมักเป็นข้อที่ใช้ได้สองทาง ลองอ่านเหตุผลอีกรอบ'}</p><button type="button" class="btn ghost" data-r>เล่นอีกรอบ</button>`); on(el, '[data-r]', () => { i = 0; ok = 0; ans = null; paint(); }); return; }
        const [t, b, why] = L.items[i];
        h(el, `<p class="hint">ข้อ ${i + 1} จาก ${L.items.length}</p><p class="big">${esc(t)}</p>
<div class="opts">${L.bins.map((x, j) => `<button type="button" class="chip ${ans != null ? (j === b ? 'right' : j === ans ? 'wrong' : '') : ''}" ${ans != null ? 'disabled' : ''}>${esc(x)}</button>`).join('')}</div>
${ans != null ? `<p class="fb ${ans === b ? 'ok' : 'no'}"><strong>${ans === b ? 'ใช่' : 'ลองคิดอีกมุม: ' + esc(L.bins[b])}</strong> ${esc(why)}</p><button type="button" class="btn" data-n>${i + 1 < L.items.length ? 'ข้อต่อไป' : 'ดูผล'}</button>` : ''}`);
        on(el, '.chip', (n, j) => { ans = j; if (j === b) ok++; paint(); refocus(el, '[data-n]'); });
        on(el, '[data-n]', () => { i++; ans = null; paint(); refocus(el, '.chip,[data-r]'); });
      }; paint();
    },
    spot(el, L) {
      const s = new Set(); let shown = false;
      const paint = f => {
        const hit = L.parts.filter((p, i) => !!p[1] === s.has(i)).length;
        h(el, `<p class="ask">${esc(L.ask)}</p><div class="opts col">${L.parts.map((p, i) => `<button type="button" class="line ${shown ? (p[1] ? 'flag' : 'fine') : ''}" aria-pressed="${s.has(i)}" ${shown ? 'disabled' : ''}>${esc(p[0])}</button>${shown ? `<p class="why ${!!p[1] === s.has(i) ? 'ok' : 'no'}"><strong>${p[1] ? 'ควรแตะ' : 'ไม่ต้องแตะ'}</strong> ${esc(p[2])}</p>` : ''}`).join('')}</div>
${shown ? `<p class="fb ${hit === L.parts.length ? 'ok' : 'mid'}">ตัดสินถูก ${hit} จาก ${L.parts.length} ข้อ</p><button type="button" class="btn ghost" data-r>ลองใหม่</button>` : `<button type="button" class="btn" data-c ${s.size ? '' : 'disabled'}>ตรวจคำตอบ</button>`}`);
        on(el, '.line', (n, i) => { s.has(i) ? s.delete(i) : s.add(i); paint(i); });
        on(el, '[data-c]', () => { shown = true; paint(); });
        on(el, '[data-r]', () => { shown = false; s.clear(); paint(); });
        if (f != null) el.querySelectorAll('.line')[f].focus({ preventScroll: true });
      }; paint();
    },
    ab(el, L) {
      let c = 0;
      const paint = () => { const x = c ? L.b : L.a; h(el, `${seg('แบบ', [L.a[0], L.b[0]], c)}<p class="ask">สิ่งที่สั่ง</p><pre class="mono">${esc(x[1])}</pre><p class="ask">สิ่งที่ได้</p><pre class="mono out">${esc(x[2])}</pre><p class="fb ${c ? 'ok' : 'mid'}">${esc(x[3])}</p>`); on(el, '.seg button', (b, i) => { c = i; paint(); refocus(el, '.seg [aria-pressed=true]'); }); };
      paint();
    },
    step(el, L) {
      let i = 0;
      const paint = f => {
        const [a, b, t, d] = L.steps[i], n = L.nodes.length;
        const lo = Math.min(a, b), hi = Math.max(a, b), at = x => (x + .5) / n * 100;
        h(el, `<div class="route" style="--n:${n}" aria-hidden="true"><span class="rail"></span><span class="leg ${b < a ? 'rev' : ''}" style="left:${at(lo)}%;width:${at(hi) - at(lo)}%"></span>${L.nodes.map((x, j) => `<span class="node ${j === b ? 'to' : j === a ? 'from' : ''}"><i></i>${esc(x)}</span>`).join('')}</div>
<div aria-live="polite"><p class="hint">ขั้น ${i + 1} จาก ${L.steps.length}</p><p class="big">${esc(t)}</p><p>${esc(d)}</p></div><div class="row"><button type="button" class="btn ghost" data-p ${i ? '' : 'disabled'}>ก่อนหน้า</button><button type="button" class="btn" data-n>${i + 1 < L.steps.length ? 'ขั้นต่อไป' : 'เริ่มใหม่'}</button></div>`);
        on(el, '[data-p]', () => { i--; paint('[data-n]'); }); on(el, '[data-n]', () => { i = (i + 1) % L.steps.length; paint('[data-n]'); });
        if (f) refocus(el, f);
      }; paint();
    },
    build(el, L, id) {
      const get = () => Object.assign({}, Store.data.fields[id]);
      h(el, `<div class="form">${L.f.map(([k, l, ph, one]) => `<label><span>${esc(l)}</span>${one ? `<input id="f-${id}-${k}" data-k="${k}" placeholder="${esc(ph)}" autocomplete="off">` : `<textarea id="f-${id}-${k}" data-k="${k}" rows="2" placeholder="${esc(ph)}"></textarea>`}</label>`).join('')}</div>
<div class="row"><button type="button" class="btn ghost" data-ex>ใส่ตัวอย่าง</button><button type="button" class="btn ghost" data-cl>ล้าง</button></div><div class="built"></div>`);
      const fields = el.querySelectorAll('[data-k]');
      const grow = n => { if (n.tagName === 'TEXTAREA') { n.style.height = 'auto'; n.style.height = n.scrollHeight + 2 + 'px'; } };
      const show = () => {
        const v = {}; Object.entries(get()).forEach(([k, x]) => { if (x && x.trim()) v[k] = x.trim(); });
        const out = L.make(v), tips = Object.keys(v).length ? L.tips(v).filter(Boolean) : [];
        h(el.querySelector('.built'), out ? copyBox('ผลลัพธ์', out, L.code ? 'is-code' : 'is-prompt') + (tips.length ? `<ul class="tips">${tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '') : '<p class="hint">กรอกช่องแรก แล้วผลลัพธ์จะขึ้นตรงนี้</p>');
      };
      const load = () => { const v = get(); fields.forEach(n => { n.value = v[n.dataset.k] || ''; grow(n); }); show(); };
      fields.forEach(n => n.addEventListener('input', () => { Store.field(id, n.dataset.k, n.value); grow(n); show(); }));
      on(el, '[data-ex]', () => { L.f.forEach((f, i) => Store.field(id, f[0], L.ex[i])); load(); });
      on(el, '[data-cl]', () => { Store.clearFields(id); load(); fields[0].focus(); });
      load();
    },
    play(el, L) {
      let code = Object.assign({}, L.code), cur = 'html', t;
      const names = { html: 'HTML โครง', css: 'CSS หน้าตา', js: 'JavaScript การตอบสนอง' };
      h(el, `<div class="seg" role="group" aria-label="ภาษา">${Object.keys(names).map(k => `<button type="button" data-l="${k}" aria-pressed="${k === cur}">${names[k]}</button>`).join('')}</div>
<label class="vh" for="play-code">โค้ด</label><textarea id="play-code" class="code" spellcheck="false" autocapitalize="off" autocorrect="off" rows="9"></textarea>
<p class="ask">ผลที่เห็น</p><iframe class="view" title="ผลลัพธ์ของโค้ด" sandbox="allow-scripts"></iframe><ul class="tasks"></ul><button type="button" class="btn ghost" data-r>เริ่มใหม่</button>`);
      const ta = el.querySelector('textarea'), fr = el.querySelector('iframe');
      const run = () => { fr.srcdoc = `<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${code.css}</style>${code.html}<script>try{${code.js}}catch(e){document.body.insertAdjacentHTML('beforeend','<pre style="color:#b3261e;white-space:pre-wrap">โค้ดผิดพลาด: '+e.message+'</pre>')}<\/script>`; };
      const tasks = () => h(el.querySelector('.tasks'), L.tasks.map(([x, f]) => { const k = f(code); return `<li class="${k ? 'done' : ''}">${Scene.icon(k ? 'check' : 'pen')}<span>${esc(x)}${k ? ' <b>สำเร็จ</b>' : ''}</span></li>`; }).join(''));
      const tab = k => { cur = k; ta.value = code[k]; el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === k)); };
      on(el, '.seg button', b => tab(b.dataset.l));
      ta.addEventListener('input', () => { code[cur] = ta.value; tasks(); clearTimeout(t); t = setTimeout(run, 450); });
      on(el, '[data-r]', () => { code = Object.assign({}, L.code); tab(cur); tasks(); run(); });
      tab('html'); tasks(); run();
    },
    box(el) {
      const v = { pad: 4, size: 13, rad: 0, btn: 28, gap: 2 };
      const R = [['pad', 'ระยะขอบใน', 0, 32], ['gap', 'ระยะห่างระหว่างบรรทัด', 0, 20], ['size', 'ขนาดตัวหนังสือ', 11, 22], ['btn', 'ความสูงปุ่ม', 24, 60], ['rad', 'ความมนของมุม', 0, 28]];
      h(el, `<div class="stage"><div class="demo"><b>ชาอัสสัมส้มโอ</b><span>หวานน้อย เนื้อส้มโอสด 45 บาท</span><em>สั่งแก้วนี้</em></div></div><div class="sl">${R.map(([k, l, a, b]) => `<label for="bx-${k}"><span>${l}</span><output id="bo-${k}"></output><input type="range" id="bx-${k}" min="${a}" max="${b}" value="${v[k]}"></label>`).join('')}</div><div class="fbw" aria-live="polite"></div><pre class="mono css"></pre>`);
      const paint = () => {
        const d = el.querySelector('.demo'); d.style.cssText = `padding:${v.pad}px;border-radius:${v.rad}px;gap:${v.gap}px;font-size:${v.size}px`; const b = d.querySelector('em'); b.style.cssText = `height:${v.btn}px;border-radius:${Math.min(v.rad, v.btn / 2)}px`;
        R.forEach(([k]) => { el.querySelector('#bo-' + k).textContent = v[k] + ' px'; });
        const bad = [v.size < 16 && 'ตัวหนังสือเล็กกว่า 16 px อ่านยากบนมือถือ', v.btn < 44 && 'ปุ่มเตี้ยกว่า 44 px นิ้วแตะพลาดง่าย', v.pad < 12 && 'ขอบในแน่นไป ตัวหนังสือชนขอบ', v.gap < 6 && 'บรรทัดชิดกันจนแยกชื่อกับรายละเอียดไม่ออก'].filter(Boolean);
        h(el.querySelector('.fbw'), bad.length ? `<ul class="tips">${bad.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p class="fb ok">อ่านง่ายและกดสบายแล้ว ความมนเลือกตามบุคลิกของร้านได้เลย</p>');
        el.querySelector('.css').textContent = `.card {\n  padding: ${v.pad}px;\n  gap: ${v.gap}px;\n  font-size: ${v.size}px;\n  border-radius: ${v.rad}px;\n}\n.card button {\n  height: ${v.btn}px;\n}`;
      };
      R.forEach(([k]) => el.querySelector('#bx-' + k).addEventListener('input', e => { v[k] = +e.target.value; paint(); })); paint();
    },
    relation(el, L) {
      const B = L.branches.map(x => [...x]); let c = 0, edited = false;
      const rows = () => L.orders.map(o => { const b = B.find(x => x[0] === o[1]); return `<tr class="${o[1] === B[c][0] ? 'hl' : ''}"><td>${o[0]}</td><td><code>${o[1]}</code></td><td>${esc(o[2])}</td><td>${esc(b[2])}</td></tr>`; }).join('');
      const note = () => { const n = L.orders.filter(o => o[1] === B[c][0]).length; return edited ? `แก้เบอร์ที่เดียว ออเดอร์ ${n} ใบของสาขา${B[c][1]}เห็นเบอร์ใหม่ทันที` : `สาขา${B[c][1]}ถูกอ้างถึง ${n} ครั้ง ด้วยรหัส ${B[c][0]}`; };
      h(el, `<p class="ask">ตารางสาขา</p>${seg('สาขา', B.map(b => b[0] + ' ' + b[1]), c)}<label class="inl" for="rel-tel"><span>เบอร์โทร</span><input id="rel-tel" inputmode="tel" autocomplete="off"></label><p class="ask">ตารางออเดอร์</p><div class="scroll"><table class="data"><thead><tr><th>เลขที่</th><th>รหัส</th><th>รายการ</th><th>เบอร์ที่ดึงมา</th></tr></thead><tbody></tbody></table></div><p class="fb ok" aria-live="polite"></p>`);
      const inp = el.querySelector('#rel-tel');
      const paint = () => { h(el.querySelector('tbody'), rows()); el.querySelector('.fb').textContent = note(); el.querySelectorAll('.seg button').forEach((b, i) => b.setAttribute('aria-pressed', i === c)); };
      on(el, '.seg button', (b, i) => { c = i; edited = false; inp.value = B[c][2]; paint(); });
      inp.value = B[c][2]; inp.addEventListener('input', () => { B[c][2] = inp.value; edited = true; paint(); }); paint();
    },
    perm(el, L) {
      let r = 0, rls = false;
      const paint = f => {
        const see = L.rows.filter(x => !rls || r === 2 || (r === 1 && x[0] === 'มหาวิทยาลัย'));
        const bad = !rls && r < 2;
        const msg = !rls ? (r === 0 ? 'ยังไม่ล็อกอินก็ดึงข้อมูลได้ครบทุกแถว นี่คือข้อมูลรั่วที่เจอบ่อยที่สุดในแอปที่เพิ่งสร้าง' : r === 1 ? 'สาขาหนึ่งเห็นยอดของทุกสาขา แม้หน้าจอจะซ่อนไว้ก็ยังดึงออกมาได้' : 'ฝ่ายบัญชีควรเห็นครบอยู่แล้ว จึงดูเหมือนปกติ ลองสลับเป็นคนอื่นดู')
          : (r === 0 ? 'ไม่ล็อกอิน ไม่ได้อะไรเลย ถูกต้อง' : r === 1 ? 'เห็นเฉพาะแถวของสาขาตัวเอง' : 'เห็นครบตามหน้าที่');
        h(el, `${seg('ผู้ใช้', L.roles, r)}<label class="switch"><input type="checkbox" id="perm-rls" ${rls ? 'checked' : ''}><i></i><span>เปิดกติการายแถว (RLS)</span></label><div class="scroll"><table class="data"><thead><tr><th>สาขา</th><th>รายการ</th><th class="n">ยอดเงิน</th></tr></thead><tbody>${see.length ? see.map(x => `<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td><td class="n">${x[2].toLocaleString('en-US')}</td></tr>`).join('') : '<tr><td colspan="3">ไม่มีแถวที่คุณมีสิทธิ์เห็น</td></tr>'}</tbody></table></div><p class="fb ${bad ? 'no' : 'ok'}" aria-live="polite">${msg}</p>`);
        on(el, '.seg button', (b, i) => { r = i; paint('.seg [aria-pressed=true]'); });
        on(el, '#perm-rls', b => { rls = b.checked; paint('#perm-rls'); }, 'change');
        if (f) refocus(el, f);
      }; paint();
    },
    git(el) {
      const MAIN = ['เพิ่มเวลาเปิดร้าน', 'แก้ราคาเป็น 45 บาท', 'เพิ่มปุ่มนำทาง'], TRY = ['ลองปุ่มสีเขียว', 'ลองตัวหนังสือใหญ่'];
      let C, br, msg;
      const init = () => { C = [{ b: 0, m: 'หน้าเว็บแรก', f: ['ชื่อร้าน'] }]; br = null; msg = 'เริ่มจาก commit แรก ลองกด "แก้งาน แล้ว commit"'; };
      const last = b => [...C].reverse().find(x => x.b === b);
      const paint = f => {
        const m = last(0), t = br && br.open ? last(1) : null, X = i => 26 + i * 44, w = Math.max(320, X(C.length - 1) + 40);
        let line = '', prev = { 0: null, 1: null };
        C.forEach((c, i) => {
          const y = c.b ? 78 : 30;
          if (prev[c.b] != null) line += `<path class="g${c.b}" d="M${X(prev[c.b])} ${y}H${X(i)}"/>`;
          else if (c.b) line += `<path class="g1" d="M${X(c.from)} 30Q${X(c.from) + 20} 78 ${X(i)} 78"/>`;
          if (c.merge != null) line += `<path class="g1" d="M${X(c.merge)} 78Q${X(i) - 18} 78 ${X(i)} 30"/>`;
          prev[c.b] = i; if (c.merge != null) prev[1] = null;
        });
        const dots = C.map((c, i) => `<g><circle class="d${c.b} ${c.bad ? 'bad' : ''}" cx="${X(i)}" cy="${c.b ? 78 : 30}" r="9"/><title>${esc(c.m)}</title></g>`).join('');
        const nMain = MAIN.filter(x => m.f.includes(x)).length, canTry = t && TRY.filter(x => t.f.includes(x)).length < 2;
        h(el, `<div class="scroll"><svg class="gitg" viewBox="0 0 ${w} 104" style="width:${w}px" role="img" aria-label="เส้นทาง commit ทั้งหมด ${C.length} จุด">${line}${dots}</svg></div>
<div class="gitv"><div class="${m.bad ? 'broke' : ''}"><b>เว็บจริง (main)</b>${m.bad ? '<p>หน้าเว็บเปิดไม่ขึ้น</p>' : `<ul>${m.f.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`}</div>${t ? `<div><b>เส้นทดลอง</b><ul>${t.f.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}</div>
<div class="opts"><button type="button" class="chip" data-a="c" ${nMain >= MAIN.length || m.bad ? 'disabled' : ''}>แก้งาน แล้ว commit</button><button type="button" class="chip" data-a="x" ${m.bad ? 'disabled' : ''}>เผลอทำพัง</button><button type="button" class="chip" data-a="r" ${m.bad ? '' : 'disabled'}>ย้อนกลับ</button><button type="button" class="chip" data-a="b" ${br || m.bad ? 'disabled' : ''}>แยก branch</button><button type="button" class="chip" data-a="t" ${canTry ? '' : 'disabled'}>ทดลองในเส้นแยก</button><button type="button" class="chip" data-a="m" ${t && t.f.some(x => TRY.includes(x)) && !m.bad ? '' : 'disabled'}>merge กลับ</button><button type="button" class="chip" data-a="0">เริ่มใหม่</button></div><p class="fb ${m.bad ? 'no' : 'ok'}" aria-live="polite">${esc(msg)}</p>`);
        const A = {
          c() { const x = MAIN[nMain]; C.push({ b: 0, m: x, f: [...m.f, x] }); msg = `บันทึกจุดใหม่: "${x}" ย้อนมาที่จุดนี้ได้เสมอ`; },
          x() { C.push({ b: 0, m: 'ลบไฟล์ผิด', f: m.f, bad: 1 }); msg = 'เว็บจริงพังแล้ว ไม่ต้องตกใจ กดย้อนกลับ'; },
          r() { C.push({ b: 0, m: 'ย้อน "ลบไฟล์ผิด"', f: m.f }); msg = 'กลับมาใช้ได้แล้ว สังเกตว่าประวัติตอนพังยังอยู่ จึงกลับไปดูได้ว่าเกิดอะไรขึ้น'; },
          b() { br = { open: 1 }; C.push({ b: 1, from: C.lastIndexOf(m), m: 'เริ่มเส้นทดลอง', f: [...m.f] }); msg = 'แยกเส้นทดลองแล้ว แก้อะไรในเส้นนี้ เว็บจริงไม่เปลี่ยน'; },
          t() { const x = TRY.find(y => !t.f.includes(y)); C.push({ b: 1, m: x, f: [...t.f, x] }); msg = `"${x}" อยู่แค่ในเส้นทดลอง เว็บจริงยังเหมือนเดิม`; },
          m() { C.push({ b: 0, m: 'รวมเส้นทดลอง', f: [...new Set([...m.f, ...t.f])], merge: C.lastIndexOf(t) }); br = null; msg = 'รวมแล้ว สิ่งที่ทดลองไว้ขึ้นเว็บจริง'; },
          0() { init(); }
        };
        on(el, '[data-a]', b => { const a = b.dataset.a; A[a](); paint(a); });
        if (f != null) { const n = el.querySelector(`[data-a="${f}"]`); (n && !n.disabled ? n : el.querySelector('.chip:not(:disabled)')).focus({ preventScroll: true }); const s = el.querySelector('.scroll'); s.scrollLeft = s.scrollWidth; }
      }; init(); paint();
    }
  };

  function mount(root) {
    root.querySelectorAll('[data-lab]').forEach(box => {
      const id = box.dataset.lab, L = LABS[id]; if (!L || box.dataset.on) return; box.dataset.on = 1;
      box.setAttribute('aria-label', L.t);
      box.innerHTML = `<header><h3>${esc(L.t)}</h3><p>${inline(L.how)}</p></header><div class="labin"></div>${L.note ? `<footer>${esc(L.note)}</footer>` : ''}`;
      K[L.k](box.querySelector('.labin'), L, id);
    });
  }
  return { mount, shuffle, kinds: Object.keys(K) };
})();
