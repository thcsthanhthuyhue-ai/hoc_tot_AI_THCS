/* ===== THƯ VIỆN DÙNG CHUNG CHO CÁC PHÒNG THÍ NGHIỆM ẢO (Chương mở đầu, IV – VII) – giáo viên không cần sửa file này ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const SVGNS = 'http://www.w3.org/2000/svg';
function S(tag, attrs = {}, parent) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) {
    if (k === 'text') e.textContent = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  if (parent) parent.appendChild(e);
  return e;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const rndInt = (a, b) => Math.floor(rnd(a, b + 1));
const fmt = (v, d = 1) => v.toFixed(d).replace('.', ',');
const parseNum = s => parseFloat(String(s).trim().replace(',', '.'));

/* Chuyển tab */
function initTabs() {
  const btns = $$('nav.tabs button');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.classList.toggle('on', x === b));
    $$('section.tab').forEach(s => s.classList.toggle('on', s.id === b.dataset.tab));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.dispatchEvent(new CustomEvent('tabchange', { detail: b.dataset.tab }));
  }));
}

/* Thông báo nhanh */
let toastTimer;
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), Math.max(2400, Math.min(9000, String(msg).length * 65)));
}

/* Hộp phản hồi */
function feedback(el, kind, html) {
  /* giữ lại các lớp riêng (vd. kf, xf) để còn tìm lại được ô phản hồi */
  el.classList.remove('good', 'bad', 'info', 'warn'); el.classList.add('fb', 'show'); if (kind) el.classList.add(kind); el.innerHTML = html;
}

/* Toạ độ con trỏ trong hệ toạ độ SVG (chuột + cảm ứng) */
function svgPoint(svg, evt) {
  const pt = svg.createSVGPoint();
  pt.x = evt.clientX; pt.y = evt.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

/* Kéo thả bằng Pointer Events (chạy trên iOS, Android, PC) */
function makeDraggable(svg, target, { onStart, onMove, onEnd } = {}) {
  let active = false, start = null, id = null;
  target.style.cursor = 'grab';
  target.addEventListener('pointerdown', e => {
    e.preventDefault();
    active = true; id = e.pointerId;
    try { target.setPointerCapture(id); } catch (_) {}
    start = svgPoint(svg, e);
    target.style.cursor = 'grabbing';
    onStart && onStart(start, e);
  });
  target.addEventListener('pointermove', e => {
    if (!active || e.pointerId !== id) return;
    e.preventDefault();
    const p = svgPoint(svg, e);
    onMove && onMove(p, { dx: p.x - start.x, dy: p.y - start.y }, e);
  });
  const end = e => {
    if (!active || e.pointerId !== id) return;
    active = false; target.style.cursor = 'grab';
    onEnd && onEnd(svgPoint(svg, e), e);
  };
  target.addEventListener('pointerup', end);
  target.addEventListener('pointercancel', end);
}

/* Bộ câu hỏi trắc nghiệm */
function buildQuiz(container, questions, { shuffle = true } = {}) {
  container.innerHTML = '';
  container.classList.add('quiz');
  let answered = 0, correct = 0;
  const score = document.createElement('div');
  score.className = 'score';
  const upd = () => score.textContent = `Điểm: ${correct}/${questions.length}  (đã làm ${answered} câu)`;
  questions.forEach((q, i) => {
    const box = document.createElement('div'); box.className = 'q';
    box.innerHTML = `<p>Câu ${i + 1}. ${q.q}</p>`;
    const opts = document.createElement('div'); opts.className = 'opts';
    let order = q.o.map((t, k) => ({ t, k }));
    if (shuffle && !q.keep) order.sort(() => Math.random() - .5);
    const exp = document.createElement('div'); exp.className = 'exp';
    exp.innerHTML = q.e || '';
    order.forEach(({ t, k }, pos) => {
      const b = document.createElement('button'); b.innerHTML = '<b style="color:#880e4f">' + 'ABCD'[pos] + '.</b> ' + t;
      b.addEventListener('click', () => {
        if (box.dataset.done) return;
        box.dataset.done = 1; answered++;
        if (k === q.a) { correct++; b.classList.add('right'); }
        else {
          b.classList.add('wrong');
          $$('button', opts).forEach(x => { if (x.dataset.k == q.a) x.classList.add('right'); });
        }
        exp.classList.add('show'); upd();
        if (answered === questions.length) toast(`Hoàn thành! Em đúng ${correct}/${questions.length} câu.`);
      });
      b.dataset.k = k; opts.appendChild(b);
    });
    box.appendChild(opts); box.appendChild(exp); container.appendChild(box);
  });
  const again = document.createElement('button');
  again.className = 'btn main'; again.textContent = '↻ Làm lại';
  again.onclick = () => buildQuiz(container, questions, { shuffle });
  const r = document.createElement('div'); r.className = 'row';
  r.appendChild(score); r.appendChild(again);
  container.appendChild(r); upd();
}

/* Vòng lặp hoạt hình */
function loop(fn) {
  let last = performance.now(), run = true;
  function f(t) { if (!run) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; fn(dt, t); requestAnimationFrame(f); }
  requestAnimationFrame(f);
  return () => run = false;
}

document.addEventListener('DOMContentLoaded', initTabs);

/* ===== Trò chơi phân loại: chạm thẻ rồi chạm ô (chạy tốt trên điện thoại) ===== */
function sortGame(box, items, bins, { onDone } = {}) {
  box.innerHTML = '';
  let sel = null, right = 0, done = 0;
  const chips = document.createElement('div'); chips.className = 'chips';
  const grid = document.createElement('div'); grid.className = 'bins'; grid.style.setProperty('--n', Math.min(bins.length, 4));
  const fbx = document.createElement('div'); fbx.className = 'fb';
  const sc = document.createElement('div'); sc.className = 'row';
  const order = items.map((_, i) => i).sort(() => Math.random() - .5);
  order.forEach(i => {
    const it = items[i], b = document.createElement('button');
    b.className = 'chip'; b.innerHTML = it.t;
    b.onclick = () => { $$('.chip', chips).forEach(x => x.classList.remove('sel')); sel = { b, it }; b.classList.add('sel'); };
    chips.appendChild(b);
  });
  bins.forEach((name, k) => {
    const d = document.createElement('div'); d.className = 'bin';
    d.innerHTML = `<h4>${name}</h4><div class="in"></div>`;
    d.onclick = () => {
      if (!sel) { toast('Hãy chạm chọn một thẻ trước, rồi chạm vào ô.'); return; }
      const ok = sel.it.bin === k, sp = document.createElement('span');
      sp.innerHTML = sel.it.t + (ok ? ' ✔' : ' ✘'); if (!ok) sp.className = 'no';
      $('.in', d).appendChild(sp); sel.b.classList.remove('sel'); sel.b.classList.add('done');
      done++; if (ok) right++;
      feedback(fbx, ok ? 'good' : 'bad', (ok ? '✔ Đúng! ' : `✘ Chưa đúng – thẻ này thuộc ô "<b>${bins[sel.it.bin]}</b>". `) + (sel.it.e || ''));
      sel = null; upd();
      if (done === items.length) { toast(`Hoàn thành! Đúng ${right}/${items.length}.`); onDone && onDone(right, items.length); }
    };
    grid.appendChild(d);
  });
  const s = document.createElement('span'); s.className = 'score';
  const again = document.createElement('button'); again.className = 'btn ghost'; again.textContent = '↻ Chơi lại';
  again.onclick = () => sortGame(box, items, bins, { onDone });
  const upd = () => s.textContent = `Đúng ${right}/${done} (còn ${items.length - done} thẻ)`;
  sc.append(s, again); upd();
  box.append(chips, grid, fbx, sc);
}

/* ===== Nối cột bằng ô chọn ===== */
function matchGame(box, rows, opts) {
  box.innerHTML = ''; box.classList.add('match');
  rows.forEach(([left, ans]) => {
    const r = document.createElement('div'); r.className = 'mrow';
    r.innerHTML = `<div>${left}</div><select class="sel"><option value="">– chọn –</option>${opts.map(o => `<option>${o}</option>`).join('')}</select><div class="mk"></div>`;
    r.dataset.a = ans; box.appendChild(r);
  });
  const row = document.createElement('div'); row.className = 'row';
  const chk = document.createElement('button'); chk.className = 'btn main'; chk.textContent = '✔ Kiểm tra';
  const sc = document.createElement('span'); sc.className = 'score';
  chk.onclick = () => {
    let k = 0;
    $$('.mrow', box).forEach(r => { const ok = $('select', r).value === r.dataset.a; r.classList.toggle('ok', ok); r.classList.toggle('no', !ok); $('.mk', r).textContent = ok ? '✔' : '✘'; if (ok) k++; });
    sc.textContent = `Đúng ${k}/${rows.length}`; if (k === rows.length) toast('Xuất sắc! Nối đúng tất cả.');
  };
  row.append(chk, sc); box.appendChild(row);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));


/* =====================================================================
   THÀNH PHẦN DÙNG CHUNG MỚI – mỗi bài chỉ cần khai báo dữ liệu (không cần viết lại mã)
   ===================================================================== */
let _ac;
function beep(f = 1200, d = 0.1, n = 1, gap = 0.08) {
  try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)(); for (let i = 0; i < n; i++) { const o = _ac.createOscillator(), g = _ac.createGain(), t = _ac.currentTime + i * (d + gap); o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(_ac.destination); o.start(t); o.stop(t + d); } } catch (_) {}
}
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* ---------- KÍNH HIỂN VI / KÍNH LÚP ẢO ----------
   mau: [{ ten, moTa, ve: (g, R) => void (vẽ mẫu vào nhóm SVG g, toạ độ tâm 0,0, R = bán kính vùng nhìn),
          dong: (g, t) => void (tuỳ chọn: hoạt hình theo thời gian), co: kích thước thật để quy đổi }]
   opt.loai = 'hv' (kính hiển vi) | 'lup' (kính lúp) */
function kinhAo(box, mau, opt = {}) {
  const loai = opt.loai || 'hv', VK = opt.vatKinh || [4, 10, 40], TK = opt.thiKinh || 10;
  box.innerHTML = `<div class="scope"><div><svg class="view" viewBox="-210 -210 420 420"><defs><clipPath id="cv${box.id}"><circle r="200"/></clipPath>
    <filter id="bl${box.id}"><feGaussianBlur id="bd${box.id}" stdDeviation="0"/></filter></defs>
    <g clip-path="url(#cv${box.id})"><rect x="-210" y="-210" width="420" height="420" fill="#fffef4"/><g id="sm${box.id}" filter="url(#bl${box.id})"></g>
    <rect id="dk${box.id}" x="-210" y="-210" width="420" height="420" fill="#000" opacity="0"/></g></svg>
    <p class="cap" id="cap${box.id}"></p></div>
    <div><div class="ctl"><label>🧫 Mẫu vật</label><div class="seg" id="ms${box.id}"></div></div>
    ${loai === 'hv' ? `<div class="ctl"><label>🔭 Vật kính (thị kính ${TK}x)</label><div class="seg" id="vk${box.id}">${VK.map((v, i) => `<button data-v="${v}" class="${i === 0 ? 'on' : ''}">${v}x</button>`).join('')}</div></div>
      <div class="ctl"><label>💡 Đèn / gương</label><div class="seg" id="lt${box.id}"><button data-l="0" class="on">Tắt</button><button data-l="1">Bật</button></div></div>
      <div class="ctl"><label>⚙️ Ốc to (đưa ống kính lên xuống)</label><input type="range" id="oc${box.id}" min="0" max="100" value="5"></div>
      <div class="ctl"><label>🔧 Ốc nhỏ (điều chỉnh rõ nét)</label><input type="range" id="on${box.id}" min="-10" max="10" step="0.5" value="0"></div>`
      : `<div class="ctl"><label>↕️ Khoảng cách từ kính lúp đến vật</label><input type="range" id="oc${box.id}" min="1" max="14" step="0.2" value="13"></div>`}
    <p>Độ phóng đại: <span class="mag" id="mg${box.id}"></span></p><div class="fb" id="fb${box.id}"></div></div></div>`;
  const g = $(`#sm${box.id}`), bd = $(`#bd${box.id}`), dk = $(`#dk${box.id}`);
  const st = { m: 0, vk: VK[0], light: loai === 'lup' ? 1 : 0, target: {} };
  VK.forEach(v => st.target[v] = 25 + Math.random() * 50);
  $(`#ms${box.id}`).innerHTML = mau.map((m, i) => `<button data-i="${i}" class="${i ? '' : 'on'}">${m.ten}</button>`).join('');
  const segOn = (sel, btn) => { $$(sel + ' button').forEach(b => b.classList.toggle('on', b === btn)); };
  function draw() {
    const m = mau[st.m]; g.innerHTML = '';
    let zoom, blur, txt;
    if (loai === 'hv') {
      zoom = st.vk / 10; const pos = +$(`#oc${box.id}`).value + (+$(`#on${box.id}`).value) * 0.35;
      blur = Math.min(14, Math.abs(pos - st.target[st.vk]) * (st.vk / 10) * 0.9);
      txt = `${TK} × ${st.vk} = <b>${TK * st.vk} lần</b>`;
      dk.setAttribute('opacity', st.light ? 0 : 0.93);
    } else {
      const d = +$(`#oc${box.id}`).value, f = 10;
      if (d < f) { zoom = Math.min(6, f / (f - d)) / 2; blur = d < 2 ? 2 : 0; txt = `≈ <b>${fmt(f / (f - d), 1)} lần</b> (ảnh cùng chiều, to hơn vật)`; }
      else { zoom = 0.5; blur = 6 + (d - f) * 2; txt = '<b>ảnh mờ</b> – đặt kính lúp gần vật hơn'; }
      dk.setAttribute('opacity', 0);
    }
    const inner = S('g', { transform: `scale(${zoom})` }, g);
    m.ve(inner, 200 / zoom, st);
    st.inner = inner; bd.setAttribute('stdDeviation', blur.toFixed(2)); st.blur = blur;
    $(`#mg${box.id}`).innerHTML = txt;
    const ok = (loai === 'lup' || st.light) && blur < 1.2;
    $(`#cap${box.id}`).innerHTML = ok ? '✔ Ảnh rõ nét: ' + (m.moTa || m.ten) : (loai === 'hv' && !st.light ? '⚠️ Chưa bật đèn – vùng nhìn tối.' : 'Ảnh còn mờ – hãy điều chỉnh ' + (loai === 'hv' ? (st.vk >= 40 ? '<b>ốc nhỏ</b>' : '<b>ốc to</b>, rồi ốc nhỏ') : 'khoảng cách.'));
    if (ok && !st['ok' + st.m + st.vk]) { st['ok' + st.m + st.vk] = 1; beep(1500, .06, 2); opt.onRo && opt.onRo(m, st.vk); }
  }
  $$(`#ms${box.id} button`).forEach(b => b.onclick = () => { st.m = +b.dataset.i; segOn(`#ms${box.id}`, b); draw(); });
  if (loai === 'hv') {
    $$(`#vk${box.id} button`).forEach(b => b.onclick = () => {
      const v = +b.dataset.v; if (v >= 40 && st.vk < 10) feedback($(`#fb${box.id}`), 'info', 'Nên quan sát ở vật kính nhỏ (4x, 10x) trước, tìm được mẫu rồi mới chuyển sang vật kính lớn.');
      st.vk = v; segOn(`#vk${box.id}`, b); draw(); });
    $$(`#lt${box.id} button`).forEach(b => b.onclick = () => { st.light = +b.dataset.l; segOn(`#lt${box.id}`, b); draw(); });
    $(`#on${box.id}`).oninput = draw;
  }
  $(`#oc${box.id}`).oninput = draw;
  draw();
  if (mau.some(m => m.dong)) loop((dt, t) => { const m = mau[st.m]; if (m.dong && st.inner) m.dong(st.inner, t / 1000); });
  return st;
}

/* Vẽ nhanh: tế bào, sinh vật hiển vi (toạ độ trong vùng nhìn) */
const VE = {
  luoiTB(g, R, { w = 70, h = 34, mau = '#f6f0d8', vien = '#a1887f', nhan = '#8d6e63', lechHang = true, hat = 0, hatMau = '#43a047' } = {}) {
    const r = seeded(7);
    for (let y = -R; y < R; y += h) for (let x = -R - w; x < R + w; x += w) {
      const ox = lechHang && Math.round((y + R) / h) % 2 ? w / 2 : 0;
      S('rect', { x: x + ox, y, width: w, height: h, fill: mau, stroke: vien, 'stroke-width': 2 }, g);
      S('ellipse', { cx: x + ox + w * (0.3 + r() * 0.4), cy: y + h / 2, rx: Math.min(8, w / 7), ry: Math.min(6, h / 4), fill: nhan, opacity: .85 }, g);
      for (let k = 0; k < hat; k++) S('ellipse', { cx: x + ox + 6 + r() * (w - 12), cy: y + 5 + r() * (h - 10), rx: 4, ry: 2.6, fill: hatMau }, g);
    }
  },
  te(g, R, { n = 12, r0 = 40, mau = '#ffe0d6', vien = '#c48b7e', nhan = '#6d4c41' } = {}) {
    const r = seeded(3);
    for (let i = 0; i < n; i++) { const cx = (r() - .5) * 1.6 * R, cy = (r() - .5) * 1.6 * R, rr = r0 * (0.8 + r() * 0.4);
      let d = ''; for (let a = 0; a <= 12; a++) { const ang = a / 12 * Math.PI * 2, k = rr * (0.85 + r() * 0.3); d += (a ? 'L' : 'M') + (cx + k * Math.cos(ang)).toFixed(1) + ' ' + (cy + k * Math.sin(ang)).toFixed(1); }
      S('path', { d: d + 'Z', fill: mau, stroke: vien, 'stroke-width': 2, opacity: .9 }, g); S('circle', { cx, cy, r: rr * 0.18, fill: nhan }, g); }
  },
  trungCa(g) { [[-60, -30], [55, 40], [-20, 80]].forEach(([x, y]) => { S('circle', { cx: x, cy: y, r: 70, fill: '#ffe082', stroke: '#f9a825', 'stroke-width': 3, opacity: .9 }, g); S('circle', { cx: x + 18, cy: y - 14, r: 14, fill: '#ffb300' }, g); }); },
  vk(g, R, { kieu = 'que', n = 60, mau = '#5e35b1' } = {}) {
    const r = seeded(11);
    for (let i = 0; i < n; i++) { const x = (r() - .5) * 1.8 * R, y = (r() - .5) * 1.8 * R, a = r() * 180;
      if (kieu === 'que') S('rect', { x: x - 9, y: y - 3, width: 18, height: 6, rx: 3, fill: mau, transform: `rotate(${a} ${x} ${y})` }, g);
      else if (kieu === 'cau') for (let k = 0; k < 4; k++) S('circle', { cx: x + k * 7 * Math.cos(a), cy: y + k * 7 * Math.sin(a), r: 3.4, fill: mau }, g);
      else S('path', { d: `M${x - 12} ${y} q4 -6 8 0 t8 0 t8 0`, stroke: mau, 'stroke-width': 3, fill: 'none', transform: `rotate(${a} ${x} ${y})` }, g); }
  },
  trungRoi(g, x, y, s = 1, a = 0) {
    const e = S('g', { transform: `translate(${x} ${y}) rotate(${a}) scale(${s})` }, g);
    S('path', { d: 'M-40 0 Q-10 -18 30 -4 Q38 0 30 4 Q-10 18 -40 0Z', fill: '#66bb6a', stroke: '#2e7d32', 'stroke-width': 2 }, e);
    for (let k = 0; k < 6; k++) S('ellipse', { cx: -24 + k * 9, cy: (k % 2 ? 3 : -3), rx: 4, ry: 2.5, fill: '#1b5e20' }, e);
    S('circle', { cx: 24, cy: -2, r: 3, fill: '#e53935' }, e);
    S('path', { class: 'roi', d: 'M32 0 q14 -10 26 0 t26 0', stroke: '#2e7d32', 'stroke-width': 2, fill: 'none' }, e); return e;
  },
  trungGiay(g, x, y, s = 1, a = 0) {
    const e = S('g', { transform: `translate(${x} ${y}) rotate(${a}) scale(${s})` }, g);
    S('path', { d: 'M-55 0 C-50 -26 30 -30 55 -6 C60 6 40 24 0 22 C-30 20 -58 14 -55 0Z', fill: '#e1f5fe', stroke: '#0277bd', 'stroke-width': 2 }, e);
    for (let k = 0; k < 28; k++) { const t = k / 28 * Math.PI * 2; S('line', { x1: 56 * Math.cos(t), y1: 24 * Math.sin(t), x2: 64 * Math.cos(t), y2: 29 * Math.sin(t), stroke: '#0277bd', 'stroke-width': 1 }, e); }
    S('ellipse', { cx: -5, cy: 2, rx: 12, ry: 8, fill: '#90a4ae' }, e); S('path', { d: 'M10 -4 Q22 6 8 14', stroke: '#01579b', fill: 'none', 'stroke-width': 2 }, e); return e;
  },
  amip(g, x, y, s = 1) {
    const e = S('g', { transform: `translate(${x} ${y}) scale(${s})` }, g);
    S('path', { d: 'M-40 -6 C-50 -40 -10 -30 0 -44 C14 -58 30 -30 44 -26 C66 -18 40 6 52 22 C60 40 20 34 6 46 C-12 58 -24 30 -44 30 C-64 28 -32 10 -40 -6Z', fill: '#fce4ec', stroke: '#7b1fa2', 'stroke-width': 2 }, e);
    S('circle', { cx: 0, cy: 0, r: 10, fill: '#9575cd' }, e); return e;
  },
  sopNam(g, R) {
    const r = seeded(5);
    for (let i = 0; i < 9; i++) { let x = (r() - .5) * R * 1.6, y = (r() - .5) * R * 1.6, d = `M${x} ${y}`;
      for (let k = 0; k < 8; k++) { x += (r() - .5) * 60; y += (r() - .5) * 60; d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; }
      S('path', { d, stroke: '#9e9e9e', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, g);
      S('line', { x1: x, y1: y, x2: x, y2: y - 40, stroke: '#9e9e9e', 'stroke-width': 3 }, g); S('circle', { cx: x, cy: y - 48, r: 11, fill: '#37474f' }, g); }
  }
};

/* ---------- KHÁM PHÁ HÌNH: chạm vào các điểm đánh số để xem tên và chức năng; có chế độ tự kiểm tra ----------
   cfg: { w, h, nen: (svg) => void hoặc chuỗi SVG, diem: [{ x, y, ten, mo }] } */
function khamPha(box, cfg) {
  box.innerHTML = `<div class="xp"><div><svg class="stage" viewBox="0 0 ${cfg.w} ${cfg.h}"></svg></div><div><div class="card info" style="margin:0"><h3 class="xt">Chạm vào các số trên hình</h3><div class="xd note">Mỗi số là một bộ phận. Xem hết các bộ phận rồi bấm “Tự kiểm tra”.</div></div>
    <div class="row"><button class="btn warm xq">🎯 Tự kiểm tra</button><span class="score xs"></span></div><div class="fb xf"></div></div></div>`;
  const svg = $('svg', box);
  if (typeof cfg.nen === 'function') cfg.nen(svg); else svg.innerHTML = cfg.nen || '';
  let quiz = null, ok = 0, seen = new Set();
  cfg.diem.forEach((d, i) => {
    const h = S('g', { class: 'hot', transform: `translate(${d.x} ${d.y})` }, svg);
    S('circle', { class: 'dot', r: 15 }, h); S('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', text: i + 1 }, h);
    h.addEventListener('click', () => {
      if (quiz) { const want = quiz[0]; const right = want === i; feedback($('.xf', box), right ? 'good' : 'bad', right ? `✔ Đúng: <b>${d.ten}</b>` : `✘ Đó là “${d.ten}”. Hãy tìm “<b>${cfg.diem[want].ten}</b>”.`);
        if (right) { ok++; quiz.shift(); beep(1400, .06); } next(); return; }
      seen.add(i); h.classList.add('seen'); $('.xt', box).innerHTML = `${i + 1}. ${d.ten}`; $('.xd', box).innerHTML = d.mo || '';
      $('.xs', box).textContent = `Đã xem ${seen.size}/${cfg.diem.length}`;
    });
  });
  function next() {
    if (!quiz) return;
    if (!quiz.length) { $('.xt', box).textContent = '🎉 Hoàn thành!'; $('.xd', box).textContent = `Em đã tìm đúng ${ok} bộ phận.`; quiz = null; return; }
    $('.xt', box).innerHTML = `🎯 Chạm vào: <b>${cfg.diem[quiz[0]].ten}</b>`; $('.xd', box).textContent = `Còn ${quiz.length} bộ phận.`;
  }
  $('.xq', box).onclick = () => { quiz = shuffle(cfg.diem.map((_, i) => i)); ok = 0; next(); };
}

/* ---------- SẮP XẾP THỨ TỰ: chạm lần lượt các bước theo đúng thứ tự ---------- */
function sapXep(box, items, { tieuDe = 'Chạm lần lượt các bước theo đúng thứ tự' } = {}) {
  box.innerHTML = `<div class="ord"><p class="note">${tieuDe}</p><div class="pool"></div><h4 style="margin:8px 0 0">Thứ tự của em:</h4><div class="ans"></div>
    <div class="row"><button class="btn main ck">✔ Kiểm tra</button><button class="btn ghost rs">↻ Làm lại</button><span class="score sc"></span></div><div class="fb ff"></div></div>`;
  const pool = $('.pool', box), ans = $('.ans', box);
  shuffle(items.map((t, i) => ({ t, i }))).forEach(o => { const b = document.createElement('button'); b.className = 'it'; b.innerHTML = o.t; b.dataset.i = o.i;
    b.onclick = () => { (b.parentNode === pool ? ans : pool).appendChild(b); b.classList.remove('ok', 'no'); }; pool.appendChild(b); });
  $('.ck', box).onclick = () => {
    const bs = $$('button.it', ans); if (bs.length < items.length) return feedback($('.ff', box), 'info', 'Hãy chọn đủ tất cả các bước.');
    let k = 0; bs.forEach((b, j) => { const r = +b.dataset.i === j; b.classList.toggle('ok', r); b.classList.toggle('no', !r); if (r) k++; });
    $('.sc', box).textContent = `Đúng vị trí ${k}/${items.length}`;
    feedback($('.ff', box), k === items.length ? 'good' : 'bad', k === items.length ? '🎉 Chính xác toàn bộ thứ tự!' : 'Các bước tô đỏ đang sai vị trí. Chạm vào để đưa về, rồi sắp lại.');
    if (k === items.length) beep(1500, .07, 3);
  };
  $('.rs', box).onclick = () => sapXep(box, items, { tieuDe });
}

/* ---------- KHOÁ LƯỠNG PHÂN TƯƠNG TÁC ----------
   cay: { q: 'câu hỏi', c: [ {t:'Có …', n: nút con | 'Tên loài'}, {t:'Không …', n: …} ] }
   sv: [{ em:'🦋', ten:'Bướm' }] – chọn một sinh vật rồi trả lời từng câu hỏi để tìm ra tên */
function khoaLP(box, cay, sv) {
  box.innerHTML = `<div class="key2"><p class="note">① Chọn một sinh vật. ② Trả lời lần lượt các câu hỏi của khoá lưỡng phân để xác định tên.</p><div class="orgs"></div>
    <div class="card" style="margin:8px 0"><div class="path"></div><div class="node"></div><div class="row opts"></div></div><div class="fb kf"></div><p class="score ks"></p></div>`;
  let cur = null, node = null, path = [], done = new Set();
  $('.orgs', box).innerHTML = sv.map((s, i) => `<button data-i="${i}"><span class="em">${s.em}</span>${s.ten}</button>`).join('');
  $$('.orgs button', box).forEach(b => b.onclick = () => { $$('.orgs button', box).forEach(x => x.classList.toggle('sel', x === b)); cur = sv[+b.dataset.i]; node = cay; path = []; show(); });
  function show() {
    $('.path', box).innerHTML = path.map(p => `<span>${p}</span>`).join('➜');
    if (typeof node === 'string') {
      const ok = node === cur.ten; $('.node', box).innerHTML = `Kết quả: <b>${node}</b>`; $('.opts', box).innerHTML = '';
      feedback($('.kf', box), ok ? 'good' : 'bad', ok ? `✔ Chính xác! Khoá lưỡng phân đã xác định được <b>${cur.ten}</b>.` : `✘ Kết quả chưa khớp với ${cur.ten}. Xem lại đặc điểm ở bước em vừa chọn.`);
      if (ok) { done.add(cur.ten); beep(1500, .06, 2); } $('.ks', box).textContent = `Đã xác định đúng ${done.size}/${sv.length} sinh vật.`; return;
    }
    $('.node', box).textContent = `${cur.em} ${cur.ten}: ${node.q}`; $('.kf', box).classList.remove('show', 'good', 'bad', 'info');
    $('.opts', box).innerHTML = ''; node.c.forEach(c => { const b = document.createElement('button'); b.className = 'btn'; b.innerHTML = c.t; b.onclick = () => { path.push(c.t); node = c.n; show(); }; $('.opts', box).appendChild(b); });
  }
}

/* ---------- ĐỒ THỊ ĐƯỜNG ĐƠN GIẢN ---------- */
function doThi(svg, { w = 520, h = 300, xMax, yMax, xLab = '', yLab = '', ds = [], diem = [] }) {
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = '';
  const L = 56, B = h - 40, W = w - L - 16, H = B - 16, X = x => L + x / xMax * W, Y = y => B - y / yMax * H;
  for (let k = 0; k <= 5; k++) { const yv = yMax * k / 5; S('line', { x1: L, y1: Y(yv), x2: L + W, y2: Y(yv), stroke: '#eee' }, svg); S('text', { x: L - 6, y: Y(yv) + 4, 'text-anchor': 'end', 'font-size': 12, text: fmt(yv, yv % 1 ? 1 : 0) }, svg); }
  for (let k = 0; k <= 5; k++) { const xv = xMax * k / 5; S('text', { x: X(xv), y: B + 16, 'text-anchor': 'middle', 'font-size': 12, text: fmt(xv, xv % 1 ? 1 : 0) }, svg); }
  S('line', { x1: L, y1: B, x2: L + W, y2: B, stroke: '#333' }, svg); S('line', { x1: L, y1: B, x2: L, y2: 16, stroke: '#333' }, svg);
  S('text', { x: L + W, y: h - 6, 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, text: xLab }, svg); S('text', { x: 6, y: 12, 'font-size': 13, 'font-weight': 700, text: yLab }, svg);
  ds.forEach(d => S('polyline', { points: d.pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' '), fill: 'none', stroke: d.mau || '#c2185b', 'stroke-width': 3 }, svg));
  diem.forEach(p => S('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5, fill: p[2] || '#c2185b' }, svg));
  return { X, Y };
}
