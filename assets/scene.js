/* scene.js: ประกอบฉากหน้าร้านจากภาพหลายชั้น (img/scene) และรวมไอคอน
   ตำแหน่งของแต่ละชั้นอยู่ใน assets/layers.js ซึ่งสร้างจากโมเดล 3 มิติในโฟลเดอร์ art */
const Scene = (() => {
  const night = () => { const h = new Date().getHours(); return h >= 18 || h < 6 || matchMedia('(prefers-color-scheme: dark)').matches; };
  const pos = b => `left:${b[0] / LAYERS.w * 100}%;top:${b[1] / LAYERS.h * 100}%;width:${(b[2] - b[0]) / LAYERS.w * 100}%`;
  function draw(own, live = true) {
    const m = night() ? 'night' : 'day', L = LAYERS[m];
    const lay = (n, cls = '', st = '') => `<img class="lay ${cls}" src="img/scene/${m}-${n}.webp" alt="" draggable="false" style="${pos(L[n])};${st}">`;
    const a = L.arm, sh = LAYERS.shoulder, org = `transform-origin:${(sh[0] - a[0]) / (a[2] - a[0]) * 100}% ${(sh[1] - a[1]) / (a[3] - a[1]) * 100}%`;
    const items = SHOP.filter(i => own[i.id] === 1).map(i => lay('it-' + i.id, 'item')).join('');
    return `<div class="canvas ${m} ${live ? 'live' : ''}"><img class="base" src="img/scene/${m}-base.webp" alt="" draggable="false">${items}
<div class="who hero">${lay('char')}${lay('blink', 'blink')}${lay('arm', 'arm', org)}</div><div class="who pet">${lay('cat')}</div><div class="who bot">${lay('robot')}</div></div>`;
  }
  const img = (n, cls = '', alt = '') => `<img class="i3 ${cls}" src="img/icon/${n}.webp" alt="${alt}" draggable="false">`;
  const P = {
    sound: 'M4 10v4h4l5 4V6L8 10zM16 9q2 3 0 6M18.5 6.5q4 5.5 0 11', back: 'M15 5l-7 7l7 7', next: 'M9 5l7 7l-7 7', check: 'M5 12l5 5L20 7', close: 'M6 6l12 12M18 6L6 18', play: 'M8 5l11 7l-11 7z', search: 'M10 4a6 6 0 1 0 0 12a6 6 0 0 0 0-12zM15 15l5 5',
    pen: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4', room: 'M4 20V5h16v15zM4 10h16M9 10v10', sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', flag: 'M5 22V3h13l-3 5l3 5H5',
    plan: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3', note: 'M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h6', book: 'M4 5q4-2 8 0q4-2 8 0v14q-4-2-8 0q-4-2-8 0zM12 5v14', bug: 'M8 9h8v6a4 4 0 0 1-8 0zM9 9a3 3 0 0 1 6 0M4 8l4 2M20 8l-4 2M3 14h5M16 14h5M5 20l3-3M19 20l-3-3', star: 'M12 3l2.7 5.8l6.3.8l-4.6 4.3l1.2 6.2L12 17l-5.6 3.1l1.2-6.2L3 9.6l6.3-.8z'
  };
  const icon = n => `<svg class="ic ${n === 'play' || n === 'star' ? 'solid' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  return { draw, img, icon, night };
})();
