/* text.js: แปลงข้อความบทเรียน (รูปแบบย่อ) ให้เป็น HTML
   ในบรรทัด: **หนา**  [[โค้ด]]  {{คำศัพท์}}  [ข้อความ](https://...)
   ขึ้นบรรทัด: ## หัวข้อ, - รายการ, 1. ลำดับ, > ประโยคที่ควรจำ
   กล่อง: :::ชนิด ชื่อ ... :::  (prompt, code, tip, warn, story, compare, table, lab, check) */
const Text = (() => {
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // คำศัพท์สองภาษา: {{คำไทย}} ในบทเรียนจะมีภาษาอังกฤษกำกับให้เองจาก TERMS ใน content/library.js
  const term = k => TERMS.find(t => t.k === k);
  const same = (a, b) => a.toLowerCase() === b.toLowerCase();
  const inline = t => esc(t)
    .replace(/\[\[(.+?)\]\]/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\{\{(.+?)\}\}/g, (m, w) => { const [show, key] = w.split('|'), t = term(key || show); return `<button type="button" class="term" data-act="term" data-k="${key || show}">${show}</button>${t && !same(show, t.en) ? ` <span class="en" lang="en">${esc(t.en)}</span>` : ''}`; })
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

  const copyBox = (title, text, kind) => `<figure class="copybox ${kind}"><figcaption><span>${esc(title)}</span><button type="button" class="btn small" data-act="copy">คัดลอก</button></figcaption><pre>${esc(text)}</pre></figure>`;

  function box(kind, arg, lines, ctx) {
    const raw = lines.join('\n').trim();
    if (kind === 'prompt') return copyBox(arg || 'พรอมต์', raw, 'is-prompt');
    if (kind === 'code') return copyBox(arg || 'โค้ด', raw, 'is-code');
    if (kind === 'lab') return `<section class="lab" data-lab="${esc(arg)}"></section>`;
    if (kind === 'compare') {
      const [a, b] = (arg || 'แบบเดิม || แบบที่ดีกว่า').split('||').map(x => x.trim());
      return `<div class="compare"><div class="cmp-h"><span>${inline(a)}</span><span>${inline(b)}</span></div>` +
        lines.filter(Boolean).map(l => { const [x, y] = l.replace(/^- /, '').split('||'); return `<div class="cmp-r"><div data-h="${esc(a)}">${inline(x.trim())}</div><div data-h="${esc(b)}">${inline((y || '').trim())}</div></div>`; }).join('') + '</div>';
    }
    if (kind === 'table') {
      const rows = lines.filter(Boolean).map(l => l.split(/(?:^|\s)\|\s/).map(x => x.trim()));
      const head = rows.shift();
      return `<table class="tbl"><thead><tr>${head.map(h => `<th scope="col">${inline(h)}</th>`).join('')}</tr></thead><tbody>` +
        rows.map(r => `<tr>${r.map((c, i) => i ? `<td data-l="${esc(head[i])}">${inline(c)}</td>` : `<th scope="row">${inline(c)}</th>`).join('')}</tr>`).join('') + '</tbody></table>';
    }
    if (kind === 'check') return `<ul class="checks">${lines.filter(Boolean).map((l, i) => { const k = ctx.id + ':' + (ctx.n = (ctx.n || 0) + 1); return `<li><label><input type="checkbox" data-act="check" data-k="${k}" ${Store.data.checks[k] ? 'checked' : ''}><span>${inline(l.replace(/^- /, ''))}</span></label></li>`; }).join('')}</ul>`;
    const name = { tip: 'เคล็ดลับ', warn: 'ระวัง', story: 'ลองนึกภาพ' }[kind] || '';
    return `<aside class="note ${kind}"><strong class="note-h">${esc(arg || name)}</strong>${render(raw, ctx)}</aside>`;
  }

  function render(src, ctx = {}) {
    const out = [], L = src.replace(/\r/g, '').split('\n'); let i = 0;
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      let m;
      if ((m = l.match(/^:::(\w+)\s*(.*)$/))) { const b = []; i++; while (i < L.length && L[i].trim() !== ':::') b.push(L[i++]); i++; out.push(box(m[1], m[2].trim(), b, ctx)); continue; }
      if ((m = l.match(/^## (.*)$/))) { out.push(`<h2>${inline(m[1])}</h2>`); i++; continue; }
      if (/^- /.test(l)) { const b = []; while (i < L.length && /^- /.test(L[i])) b.push(L[i++].slice(2)); out.push(`<ul>${b.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`); continue; }
      if (/^\d+\. /.test(l)) { const b = []; while (i < L.length && /^\d+\. /.test(L[i])) b.push(L[i++].replace(/^\d+\. /, '')); out.push(`<ol>${b.map(x => `<li>${inline(x)}</li>`).join('')}</ol>`); continue; }
      if (/^> /.test(l)) { out.push(`<p class="key">${inline(l.slice(2))}</p>`); i++; continue; }
      const p = []; while (i < L.length && L[i].trim() && !/^(:::|## |- |\d+\. |> )/.test(L[i])) p.push(L[i++]); out.push(`<p>${inline(p.join(' '))}</p>`);
    }
    return out.join('\n');
  }
  return { esc, inline, render, copyBox, term };
})();
