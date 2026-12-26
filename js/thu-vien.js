/* Học tốt AI THCS – thư viện dùng chung, ngôn ngữ giao diện, đăng kí chương */
/* ===== Thư viện dùng chung cho các thí nghiệm ảo ===== */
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
  el.className = 'fb show ' + kind; el.innerHTML = html;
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

/* ===== Thư viện: lưu trữ, LaTeX→MathML, SHA-256, Excel, hộp thoại ===== */
var TEX_DEC = ',';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { toast('⚠️ Trình duyệt không cho lưu dữ liệu'); return false; } }
};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r2 = x => Math.round((x + 1e-9) * 100) / 100;
const vn2 = x => r2(x).toFixed(2).replace('.', ',');
const pad2 = n => String(n).padStart(2, '0');
function fmtStamp(iso) { const d = new Date(iso); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())} ngày ${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`; }
function fmtDur(s) { s = Math.round(s); return `${Math.floor(s / 60)} phút ${pad2(s % 60)} giây`; }

/* ================== LaTeX → MathML (bộ chuyển đổi gọn, chạy offline) ================== */
const TEX_SYM = { times: '×', cdot: '·', approx: '≈', Rightarrow: '⇒', to: '→', rightarrow: '→', le: '≤', ge: '≥', leq: '≤', geq: '≥', neq: '≠',
  Delta: 'Δ', pi: 'π', '%': '%', ldots: '…', pm: '±', circ: '°', '{': '{', '}': '}', div: ':' };
function tex2mml(src) {
  let i = 0;
  const peek = () => src[i];
  function readGroupRaw() { // đọc {…} thô (cho \text)
    while (src[i] === ' ') i++;
    if (src[i] !== '{') return src[i++] || '';
    let depth = 0, s = '';
    for (i++; i < src.length; i++) {
      if (src[i] === '{') depth++;
      else if (src[i] === '}') { if (depth === 0) { i++; break; } depth--; }
      s += src[i];
    }
    return s;
  }
  function atom() {
    while (src[i] === ' ') i++;
    const c = src[i];
    if (c === undefined) return '';
    if (c === '{') {
      if (src.substr(i, 3) === '{,}') { i += 3; return '<mn>' + TEX_DEC + '</mn>'; }
      i++; const inner = seq('}'); i++; return '<mrow>' + inner + '</mrow>';
    }
    if (c === '\\') {
      i++;
      let name = '';
      if (/[a-zA-Z]/.test(src[i])) { while (/[a-zA-Z]/.test(src[i])) name += src[i++]; }
      else name = src[i++];
      if (name === ',') return '<mspace width="0.17em"/>';
      if (name === ';' || name === ':') return '<mspace width="0.28em"/>';
      if (name === 'quad') return '<mspace width="1em"/>';
      if (name === 'text' || name === 'mathrm' || name === 'textrm') return '<mtext>' + esc(readGroupRaw()) + '</mtext>';
      if (name === 'frac') { const a = atom(), b = atom(); return `<mfrac><mrow>${a}</mrow><mrow>${b}</mrow></mfrac>`; }
      if (name === 'sqrt') { const a = atom(); return `<msqrt><mrow>${a}</mrow></msqrt>`; }
      if (TEX_SYM[name]) return '<mo>' + TEX_SYM[name] + '</mo>';
      return '<mtext>' + esc(name) + '</mtext>';
    }
    if (/[0-9]/.test(c)) {
      let s = '';
      while (i < src.length) {
        if (/[0-9]/.test(src[i])) s += src[i++];
        else if (src.substr(i, 3) === '{,}' && /[0-9]/.test(src[i + 3])) { s += TEX_DEC; i += 3; }
        else if (src[i] === '.' && /[0-9]/.test(src[i + 1])) { s += TEX_DEC; i++; }
        else break;
      }
      return '<mn>' + s + '</mn>';
    }
    if (/[a-zA-Z]/.test(c)) { i++; return '<mi>' + c + '</mi>'; }
    i++;
    if (c === '~') return '<mspace width="0.28em"/>';
    if (c === '-') return '<mo>−</mo>';
    if (c === '*') return '<mo>×</mo>';
    return '<mo>' + esc(c) + '</mo>';
  }
  function seq(stop) {
    let out = '';
    while (i < src.length && src[i] !== stop) {
      while (src[i] === ' ') i++;
      if (i >= src.length || src[i] === stop) break;
      if (src[i] === '^' || src[i] === '_') { i++; out += '<mrow></mrow>'; continue; }
      let base = atom();
      while (src[i] === '^' || src[i] === '_') {
        const op = src[i]; i++;
        while (src[i] === ' ') i++;
        if (op === '^' && src.substr(i, 5) === '\\circ') { i += 5; base += '<mi mathvariant="normal">°</mi>'; continue; }
        const s = atom();
        base = op === '^' ? `<msup><mrow>${base}</mrow><mrow>${s}</mrow></msup>` : `<msub><mrow>${base}</mrow><mrow>${s}</mrow></msub>`;
      }
      out += base;
    }
    return out;
  }
  const body = seq(undefined);
  return '<math display="inline" displaystyle="true"><mrow>' + body + '</mrow></math>';
}
/* Thay mọi $…$ trong một chuỗi HTML bằng MathML */
function texify(html) { return String(html).replace(/\$([^$]+)\$/g, (m, t) => tex2mml(t)); }

/* ================== SHA-256 (thuần JS, không cần mạng) ================== */
const K256 = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
function sha256hex(str) {
  const bytes = new TextEncoder().encode(str), l = bytes.length;
  const buf = new Uint8Array(((l + 9 + 63) >> 6) << 6); buf.set(bytes); buf[l] = 0x80;
  const dv = new DataView(buf.buffer); dv.setUint32(buf.length - 4, (l * 8) >>> 0); dv.setUint32(buf.length - 8, Math.floor(l / 0x20000000));
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], W = new Uint32Array(64);
  const ror = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < buf.length; o += 64) {
    for (let t = 0; t < 16; t++) W[t] = dv.getUint32(o + t * 4);
    for (let t = 16; t < 64; t++) { const x = W[t - 15], y = W[t - 2]; W[t] = (W[t - 16] + (ror(x, 7) ^ ror(x, 18) ^ (x >>> 3)) + W[t - 7] + (ror(y, 17) ^ ror(y, 19) ^ (y >>> 10))) | 0; }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const t1 = (h + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + ((e & f) ^ (~e & g)) + K256[t] + W[t]) | 0;
      const t2 = ((ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
/* ===== MẬT KHẨU QUẢN TRỊ / CẤP CAO (chế độ một máy) =====
   - KHÔNG có mật khẩu hay mã băm mặc định nào trong mã nguồn (mã nguồn công khai trên GitHub).
   - Lần đầu mở 🔐 Quản trị trên một máy, giáo viên tự đặt 2 mật khẩu cho máy đó.
   - Lưu dạng PBKDF2-SHA256 (310 000 vòng) với "muối" ngẫu nhiên riêng của từng máy.
   - Trạng thái đăng nhập chỉ giữ trong bộ nhớ trang (tải lại trang phải nhập lại).
   Chế độ thành phố (Firebase) KHÔNG dùng các mật khẩu này: quyền do tài khoản giáo viên
   và luật bảo mật trên máy chủ Firebase quyết định. */
const LS_PW2 = 'HTAI_THCS_pw2', LS_PW_OLD = 'HTAI_THCS_pw', PW_IT = 310000;
const hexOf = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
const bytesOf = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
const randHex = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return hexOf(a); };
const coSubtle = () => !!(window.crypto && crypto.subtle && crypto.subtle.deriveBits);
async function pbkdf2Hex(pw, salt, it) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hexOf(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytesOf(salt), iterations: it }, k, 256));
}
function shaLoop(pw, salt, it) { let h = sha256hex(salt + '|' + pw); for (let k = 0; k < it; k++) h = sha256hex(h + salt); return h; }
async function pwDerive(pw, rec) { return rec.a === 'pbkdf2' ? pbkdf2Hex(pw, rec.s, rec.i) : shaLoop(pw, rec.s, rec.i); }
const sameStr = (x, y) => { if (typeof x !== 'string' || typeof y !== 'string' || x.length !== y.length) return false; let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return d === 0; };
const pwHas = lvl => { const r = store.get(LS_PW2, {})[lvl]; return !!(r && r.h) || !!store.get(LS_PW_OLD, {})[lvl]; };
async function pwSet(lvl, pw) {
  const rec = coSubtle() ? { a: 'pbkdf2', s: randHex(16), i: PW_IT } : { a: 'sha', s: randHex(16), i: 20000 };
  rec.h = await pwDerive(pw, rec);
  const all = store.get(LS_PW2, {}); all[lvl] = rec; store.set(LS_PW2, all);
  const old = store.get(LS_PW_OLD, {}); if (old[lvl]) { delete old[lvl]; store.set(LS_PW_OLD, old); }
}
async function pwOK(lvl, pw) {
  if (!pw) return false;
  const rec = store.get(LS_PW2, {})[lvl];
  if (rec && rec.h) return sameStr(await pwDerive(pw, rec), rec.h);
  /* mật khẩu riêng đặt bằng bản cũ trên máy này → kiểm tra theo cách cũ rồi nâng cấp */
  const old = store.get(LS_PW_OLD, {})[lvl];
  if (old && sameStr(legacyHash(pw), old)) { await pwSet(lvl, pw); return true; }
  return false;
}
function legacyHash(pw) { const S = 'PDLA-KHTN6|ThanhThuy|v1'; let h = sha256hex(S + '|' + pw); for (let k = 0; k < 20000; k++) h = sha256hex(h + S); return h; }
const PW_MANH = p => p.length >= 8 && /[a-zA-Z]/.test(p) && /\d/.test(p);

/* ================== ZIP + XLSX (tự viết, không cần thư viện) ================== */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zipStore(files) { // files: [{name, data(string)}]
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  files.forEach(f => {
    const name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
    parts.push(new Uint8Array(lh.buffer), name, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
    central.push(new Uint8Array(ch.buffer), name);
    off += 30 + name.length + data.length;
  });
  const csize = central.reduce((s, p) => s + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const xesc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
function colName(n) { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
/* sheet: {title, sub, head:[...], rows:[[...]], widths:[...]} */
/* một sheet của file Excel; ô có thể là số, chữ { v, s } (s: 6 xanh, 7 đỏ, 8 vàng, 9 trắng, 10 điểm một chữ số thập phân; v = null: ô để nhập) hoặc { f, s } (f(dòng) trả về công thức) */
function xlsxSheet(sheet) {
  const R = [], merges = [];
  let r = 1;
  const cell = (c, row, v, s) => {
    const ref = colName(c) + row;
    if (v && typeof v === 'object') { if (v.fn) return `<c r="${ref}" s="${v.s}"><f>${xesc(v.fn(row))}</f><v>${v.v}</v></c>`; if (v.f) return `<c r="${ref}" s="${v.s}" t="str"><f>${xesc(v.f(row))}</f><v></v></c>`; if (v.v === null) return `<c r="${ref}" s="${v.s}"/>`; s = v.s; v = v.v; }
    if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}" s="${s}"><v>${v}</v></c>`;
    return `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xesc(v)}</t></is></c>`;
  };
  const n = sheet.tu ? 4 : sheet.head.length;
  if (sheet.title) { R.push(`<row r="${r}" ht="24" customHeight="1">${cell(0, r, sheet.title, 3)}</row>`); merges.push(`A${r}:${colName(n - 1)}${r}`); r++; }
  (sheet.sub || []).forEach(t => { R.push(`<row r="${r}">${cell(0, r, t, 4)}</row>`); merges.push(`A${r}:${colName(n - 1)}${r}`); r++; });
  if (sheet.title) r++;
  const headRow = r; if (sheet.tu) sheet.tu.forEach(row => { R.push(`<row r="${r}">${row.map((v, c) => cell(c, r, v, 2)).join('')}</row>`); r++; }); else {
  R.push(`<row r="${r}" ht="30" customHeight="1">${sheet.head.map((h, c) => cell(c, r, h, 1)).join('')}</row>`); r++;
  sheet.rows.forEach(row => { R.push(`<row r="${r}">${row.map((v, c) => cell(c, r, v, typeof v === 'number' ? (Number.isInteger(v) ? 2 : 5) : 2)).join('')}</row>`); r++; }); }
  const cols = (sheet.widths || []).map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0">${sheet.tu ? '' : `<pane ${sheet.cot ? `xSplit="${sheet.cot}" ` : ''}ySplit="${headRow}" topLeftCell="${colName(sheet.cot || 0)}${headRow + 1}" activePane="${sheet.cot ? 'bottomRight' : 'bottomLeft'}" state="frozen"/>`}</sheetView></sheetViews>${cols ? '<cols>' + cols + '</cols>' : ''}<sheetData>${R.join('')}</sheetData>${merges.length ? `<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>${sheet.bieuDo ? '<drawing r:id="rId1"/>' : ''}</worksheet>`;
}
/* sheet: một sheet, hoặc mảng nhiều sheet */
function buildXlsx(sheet) {
  const SH = [].concat(sheet), BD = SH.some(x => x.bieuDo) ? xlsxPhanBieuDo(SH) : [];
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="0.00"/><numFmt numFmtId="165" formatCode="0.0"/></numFmts><fonts count="5"><font><sz val="12"/><name val="Times New Roman"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Times New Roman"/></font><font><b/><sz val="15"/><color rgb="FF880E4F"/><name val="Times New Roman"/></font><font><i/><sz val="11"/><name val="Times New Roman"/></font><font><b/><sz val="12"/><name val="Times New Roman"/></font></fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF880E4F"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFD8F3DC"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFD6D6"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF3C4"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="11"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="165" fontId="4" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  return zipStore([
    { name: '[Content_Types].xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${SH.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${BD.filter(x => x.t).map(x => `<Override PartName="/${x.name}" ContentType="${x.t}"/>`).join('')}</Types>` },
    { name: '_rels/.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { name: 'xl/workbook.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${SH.map((x, i) => `<sheet name="${xesc((x.name || 'Sheet' + (i + 1)).slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${BD.length ? '<calcPr calcId="191029" fullCalcOnLoad="1"/>' : ''}</workbook>` },
    { name: 'xl/_rels/workbook.xml.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${SH.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${SH.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
    ...SH.map((x, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: xlsxSheet(x) })),
    { name: 'xl/styles.xml', data: styles }, ...BD]);
}
function download(blob, filename) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
/* Đọc file .xlsx (giải nén bằng DecompressionStream của trình duyệt) */
/* giải nén deflate: dùng sẵn của trình duyệt; iPhone cũ (dưới iOS 16.4) chưa có thì tự giải nén */
async function giaiNenRaw(u8) {
  if (typeof DecompressionStream !== 'undefined') { try { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); } catch (_) {} }
  let p = 0, bit = 0, nb = 0, out = new Uint8Array(Math.max(1024, u8.length * 6)), n = 0;
  const lay = k => { while (nb < k) { if (p >= u8.length) throw new Error('File nén bị hỏng'); bit |= u8[p++] << nb; nb += 8; } const v = bit & ((1 << k) - 1); bit >>>= k; nb -= k; return v; }, can = k => { if (n + k > out.length) { const o = new Uint8Array(Math.max(out.length * 2, n + k)); o.set(out); out = o; } };
  const cay = L => { const c = new Uint16Array(16), o = new Uint16Array(16), s = []; L.forEach(x => c[x]++); c[0] = 0; for (let i = 1; i < 16; i++) o[i] = o[i - 1] + c[i - 1]; L.forEach((x, i) => { if (x) s[o[x]++] = i; }); return { c, s }; };
  const doc = t => { let m = 0, d = 0, q = 0; for (let l = 1; l < 16; l++) { m |= lay(1); const c = t.c[l]; if (m - c < d) return t.s[q + (m - d)]; q += c; d = (d + c) << 1; m <<= 1; } throw new Error('File nén bị hỏng'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = DB.map((_, i) => i < 4 ? 0 : (i >> 1) - 1);
  for (let het = 0; !het;) { het = lay(1); const k = lay(2);
    if (k === 0) { bit = nb = 0; const l = u8[p] | u8[p + 1] << 8; p += 4; can(l); out.set(u8.subarray(p, p + l), n); n += l; p += l; continue; }
    let A, B; if (k === 1) { A = cay([...Array(144).fill(8), ...Array(112).fill(9), ...Array(24).fill(7), ...Array(8).fill(8)]); B = cay(Array(30).fill(5)); }
    else if (k === 2) { const a = lay(5) + 257, b = lay(5) + 1, c = lay(4) + 4, C = Array(19).fill(0); [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15].slice(0, c).forEach(i => C[i] = lay(3)); const t = cay(C), L = []; while (L.length < a + b) { const s = doc(t); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; let r = s === 16 ? 3 + lay(2) : s === 17 ? 3 + lay(3) : 11 + lay(7); while (r--) L.push(v); } } A = cay(L.slice(0, a)); B = cay(L.slice(a)); }
    else throw new Error('File nén bị hỏng');
    for (;;) { const s = doc(A); if (s === 256) break; if (s < 256) { can(1); out[n++] = s; continue; } const l = LB[s - 257] + lay(LE[s - 257]), e = doc(B), d = DB[e] + lay(DE[e]); can(l); for (let i = 0; i < l; i++, n++) out[n] = out[n - d]; } }
  return out.slice(0, n);
}
async function readXlsx(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf);
  let e = u8.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Không phải file Excel (.xlsx) hợp lệ');
  const cnt = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  const files = {}, dec = new TextDecoder();
  for (let k = 0; k < cnt; k++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nl));
    files[name] = { method, csize, lo }; p += 46 + nl + xl + cl;
  }
  async function get(name) {
    const f = files[name]; if (!f) return null;
    const ds = 30 + dv.getUint16(f.lo + 26, true) + dv.getUint16(f.lo + 28, true);
    const data = u8.subarray(f.lo + ds, f.lo + ds + f.csize);
    if (f.method === 0) return dec.decode(data);
    return dec.decode(await giaiNenRaw(data));
  }
  const P = s => new DOMParser().parseFromString(s, 'application/xml');
  const ss = [], sst = await get('xl/sharedStrings.xml');
  if (sst) P(sst).querySelectorAll('si').forEach(si => ss.push(Array.from(si.getElementsByTagName('t')).map(t => t.textContent).join('')));
  const sheetName = Object.keys(files).filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];
  const doc = P(await get(sheetName)), rows = [];
  doc.querySelectorAll('sheetData row').forEach(row => {
    const arr = [];
    row.querySelectorAll('c').forEach(c => {
      const ref = c.getAttribute('r') || '', col = ref.replace(/\d+/g, '').split('').reduce((s, ch) => s * 26 + ch.charCodeAt(0) - 64, 0) - 1;
      const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0];
      let val = '';
      if (t === 's') val = ss[+v.textContent] || '';
      else if (t === 'inlineStr') val = Array.from(c.getElementsByTagName('t')).map(x => x.textContent).join('');
      else if (v) val = v.textContent;
      arr[col >= 0 ? col : arr.length] = val;
    });
    rows.push(Array.from(arr, x => x == null ? '' : String(x).trim()));
  });
  return rows;
}
function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const delim = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === delim) { row.push(cur.trim()); cur = ''; }
    else if (ch === '\n') { row.push(cur.trim()); rows.push(row); row = []; cur = ''; } else if (ch !== '\r') cur += ch;
  }
  if (cur || row.length) { row.push(cur.trim()); rows.push(row); }
  return rows;
}
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();

/* Danh sách xuất từ phần mềm trường học hay tách HỌ ĐỆM và TÊN thành 2 cột (tiêu đề "Họ và tên" gộp ô, hoặc "Họ đệm" | "Tên"): ghép lại thành một cột Họ và tên */
/* dòng cuối bảng không phải học sinh: Tổng cộng, Người lập… ("Tống" là họ, khác "Tổng") */
const dongTong = r => { const C = Array.from(r || []).map(v => String(v == null ? '' : v).normalize('NFC').trim().toLowerCase()).filter(Boolean); return C.some(c => /^(tổng|cộng)(\s*[:.=\d(]|\s*$|\s+(cộng|số|học sinh|danh sách|toàn)(?!\p{L}))/u.test(c) || /^(người lập|hiệu trưởng|giáo viên chủ nhiệm|danh sách (này |trên )?(có|gồm))/.test(c) || /^tong cong[\s:.\d]*$/.test(c)); };
function ghepHoTen(goc) {
  const co = goc.findIndex(r => r && r.some(c => /ho va ten|ho ten|^ho$|^ho (va )?(ten |chu )?(dem|lot)$/.test(norm(c)))), rows = co < 0 ? goc : goc.filter((r, k) => k <= co || !dongTong(r));
  const T = v => String(v == null ? '' : v).trim(), chu = v => /\p{L}/u.test(T(v)) && !/\d/.test(T(v));
  const hi = rows.findIndex(r => r && r.some(c => /ho va ten|ho ten|^ho$|^ho (va )?(ten |chu )?(dem|lot)$/.test(norm(c)))); if (hi < 0) return rows;
  const H = rows[hi].map(norm), i = H.findIndex(h => /ho va ten|ho ten|^ho$|^ho (va )?(ten |chu )?(dem|lot)$/.test(h)), dem = /^ho$|(dem|lot)$/.test(H[i]); let j = -1;
  if (dem) j = H.findIndex((h, k) => k !== i && /^ten( hoc sinh| hs)?$/.test(h)); if (j < 0 && (!H[i + 1] || H[i + 1] === 'ten')) j = i + 1; if (j < 0) return rows;
  const D = rows.slice(hi + 1).filter(r => r && T(r[i])); if (!D.length || D.filter(r => chu(r[j])).length < D.length * .6) return dem ? rows.map((r, k) => k === hi ? r.map((c, q) => q === i ? 'Họ và tên' : c) : r) : rows;
  return rows.map((r, k) => { if (!r || k < hi) return r; const o = Array.from(r); if (k === hi) { o[i] = 'Họ và tên'; o[j] = '(tên)'; } else if (chu(r[j])) { o[i] = (T(r[i]) + ' ' + T(r[j])).trim(); o[j] = ''; } return o; });
}

/* ================== Khung giao diện chung ================== */
/* ===== NÚT QUAY LẠI (◀ của trình duyệt / điện thoại): mỗi màn hình mở ra ghi một bước vào lịch sử,
   bấm quay lại chỉ đóng màn hình trên cùng và trở về màn hình ngay trước đó – không thoát khỏi phần mềm ===== */
const NAV = { st: [], d: 0, bay: false, on: !!(window.history && history.pushState), khong: new Set(['exam', 'toast']) };
/* d: số bước đang có trong lịch sử. Lệnh lùi của trình duyệt chạy trễ, nên khi đang lùi (bay) thì chờ xong mới thêm hoặc lùi tiếp */
function navKhop() {
  if (NAV.bay) return; const n = NAV.st.length;
  try { if (NAV.d > n) { NAV.bay = true; history.go(n - NAV.d); setTimeout(() => { if (NAV.bay === true) { NAV.bay = false; NAV.d = (history.state && history.state.n) || 0; navKhop(); } }, 1500); } else while (NAV.d < n) { NAV.d++; history.pushState({ nav: NAV.st[NAV.d - 1].id, n: NAV.d }, ''); } } catch (_) { NAV.bay = false; }
}
function navPush(id, close) {
  if (!NAV.on || NAV.khong.has(id) || NAV.st.some(x => x.id === id)) return;
  NAV.st.push({ id, close }); navKhop();
}
function navDrop(id) { // màn hình được đóng bằng nút trong phần mềm: bỏ bước lịch sử tương ứng
  const i = NAV.st.findIndex(x => x.id === id); if (i < 0) return;
  NAV.st.splice(i, 1); setTimeout(navKhop, 0);
}
window.addEventListener('popstate', e => {
  NAV.d = (e.state && e.state.n) || 0; if (NAV.bay) { NAV.bay = false; return navKhop(); }
  const t = NAV.st.pop(); if (!t) return;
  try { t.close(); } catch (_) {} navKhop();
});
/* ===== KHUNG CỬA SỔ CHUNG: mọi cửa sổ có ◀ Quay lại (góc trái) và – Thu nhỏ · □ Phóng to · ✕ Đóng (góc phải).
   ✕ chỉ đóng ĐÚNG cửa sổ đó – cửa sổ bên dưới (ví dụ 🔐 Quản trị) vẫn mở nguyên. ===== */
const WIN_CTL = '<button class="wbtn wmin" title="Thu nhỏ" aria-label="Thu nhỏ">–</button><button class="wbtn wmax" title="Phóng to / thu về khung 16:9" aria-label="Phóng to">☐</button>';
function winMini(ov, on) { // thu nhỏ thành thanh nhỏ ở đáy màn hình; bấm vào thanh để mở lại
  ov.classList.toggle('wmini', on);
  const L = [...document.querySelectorAll('.wmini')]; L.forEach((o, i) => o.style.setProperty('--wi', i));
  if (!document.querySelector('.ov.show:not(.wmini)')) document.body.style.overflow = ''; else document.body.style.overflow = 'hidden';
}
function winBind(ov, close) { // gắn 3 nút cho một cửa sổ (modal hoặc màn hình toàn phần tự vẽ)
  const mn = ov.querySelector('.wmin'), mx = ov.querySelector('.wmax'), bk = ov.querySelector('.wback');
  if (mn) mn.onclick = e => { e.stopPropagation(); winMini(ov, !ov.classList.contains('wmini')); };
  if (mx) mx.onclick = e => { e.stopPropagation(); if (ov.classList.contains('wmini')) return winMini(ov, false); ov.classList.toggle('wmaxi'); mx.textContent = ov.classList.contains('wmaxi') ? '❐' : '☐'; };
  if (bk) bk.onclick = e => { e.stopPropagation(); if (ov.classList.contains('wmini')) return winMini(ov, false); if (typeof ov._back === 'function' && ov._back() !== false) return; close(); };
  const head = ov.querySelector('.ph, .wtop'); if (head) head.addEventListener('click', e => { if (ov.classList.contains('wmini') && !e.target.closest('button')) winMini(ov, false); });
}
function modal(id, title, bodyHTML, footHTML, narrow) {
  let ov = document.getElementById(id);
  const daMo = !!(ov && ov.classList.contains('show'));
  if (!ov) { ov = document.createElement('div'); ov.className = 'ov'; ov.id = id; }
  document.body.appendChild(ov); // luôn đưa hộp mới mở lên trên cùng
  if (!daMo) { ov.classList.remove('wmini', 'wmaxi'); ov._back = null; }
  ov.classList.toggle('ovnarrow', !!narrow);
  if (!daMo) ov.classList.toggle('tren', !!document.getElementById('scanner')); // mở từ màn hình quét thẻ → nằm trên màn hình quét
  ov.innerHTML = `<div class="panel ${narrow ? 'narrow' : 'win169'}" role="dialog" aria-modal="true"><div class="ph"><button class="wbtn wback" title="Quay lại màn hình trước" aria-label="Quay lại">◀</button><h2>${title}</h2>${WIN_CTL}<button class="x" title="Đóng cửa sổ này" aria-label="Đóng">✕</button></div><div class="pb">${bodyHTML}</div>${footHTML ? `<div class="pf">${footHTML}</div>` : ''}</div>`;
  ov.querySelector('.x').onclick = () => closeModal(id);
  winBind(ov, () => { const x = ov.querySelector('.ph .x'); if (x) x.click(); else closeModal(id); });
  if (ov.classList.contains('wmaxi')) ov.querySelector('.wmax').textContent = '❐';
  ov.classList.add('show'); if (!ov.classList.contains('wmini')) document.body.style.overflow = 'hidden';
  if (!daMo) navPush(id, () => { const o = document.getElementById(id); if (!o || !o.classList.contains('show')) return; const x = o.querySelector('.ph .x'); if (x) x.click(); else closeModal(id); });
  return ov;
}
function closeModal(id) { const o = document.getElementById(id); if (o) { o.classList.remove('show', 'wmini'); winMini(o, false); } if (!document.querySelector('.ov.show')) document.body.style.overflow = ''; navDrop(id); }
function askPassword(title, note) {
  return new Promise(res => {
    const ov = modal('pwBox', title, `<p>${note}</p><input type="password" class="inp" id="pwIn" autocomplete="off" placeholder="Nhập mật khẩu"><div class="fb" id="pwFb"></div>`,
      `<button class="btn ghost" id="pwCancel">Huỷ</button><button class="btn main" id="pwOk">Xác nhận</button>`, true);
    const done = v => { closeModal('pwBox'); res(v); };
    ov.querySelector('.x').onclick = () => done(null);
    $('#pwCancel').onclick = () => done(null);
    const go = () => { const v = $('#pwIn').value; if (!v) return; $('#pwOk').disabled = true; $('#pwOk').textContent = 'Đang kiểm tra…'; setTimeout(() => done(v), 30); };
    $('#pwOk').onclick = go; $('#pwIn').onkeydown = e => { if (e.key === 'Enter') go(); };
    setTimeout(() => $('#pwIn').focus(), 50);
  });
}
function confirmBox(title, html, okText = 'Đồng ý') {
  return new Promise(res => {
    const ov = modal('cfBox', title, html, `<button class="btn ghost" id="cfNo">Quay lại</button><button class="btn main" id="cfYes">${okText}</button>`, true);
    const done = v => { closeModal('cfBox'); res(v); };
    ov.querySelector('.x').onclick = () => done(false); $('#cfNo').onclick = () => done(false); $('#cfYes').onclick = () => done(true);
  });
}


/* ===== Ngôn ngữ giao diện: Tiếng Việt / English / Français ===== */
const R = String.raw;
const L = (vi, en, fr) => ({ vi, en, fr });
/* ===== Cách viết NGẮN GỌN cho ngân hàng câu hỏi song ngữ Việt – Anh (dùng ở chương mở đầu, IV – VII) =====
   Mỗi đoạn chữ viết thành cặp ['tiếng Việt', 'English']; bản tiếng Pháp tạm hiển thị bằng tiếng Anh.
   MC(mức, câu hỏi, [đáp án ĐÚNG, sai, sai, sai], lời giải, hình?)
   TF(câu dẫn, [[mệnh đề, true/false, mức, giải thích], … 4 ý], hình?)
   SA(mức, 'num'|'set', 'đáp án', câu hỏi, lời giải, hình?)
   Luyện tập: MT ghép đôi · FL điền khuyết · MS nhiều đáp án · OD sắp xếp · CL phân loại */
const LL = p => Array.isArray(p) ? L(p[0], p[1], p[1]) : L(p, p, p);
const MC = (lv, q, o, e, img) => ({ lv, q: LL(q), o: o.map(LL), e: LL(e), ...(img ? { img } : {}) });
const TF = (ctx, s, img) => ({ ctx: LL(ctx), s: s.map(([m, d, lv, e]) => [LL(m), d, lv, LL(e)]), ...(img ? { img } : {}) });
const SA = (lv, type, a, q, e, img) => ({ lv, type, a: String(a), q: LL(q), e: LL(e), ...(img ? { img } : {}) });
const MT = (q, pairs) => ({ q: LL(q), pairs: pairs.map(([a, b]) => [LL(a), LL(b)]) });
const FL = (q, a, bank) => ({ q: LL(q), a: [LL(a)], ...(bank ? { bank: bank.map(LL) } : {}) });
const MS = (q, o, a) => ({ q: LL(q), o: o.map(LL), a });
const OD = (q, o) => ({ q: LL(q), o: o.map(LL) });
const CL = (q, g, o) => ({ q: LL(q), g: g.map(LL), o: o.map(([t, k]) => [LL(t), k]) });
const BANKS = {};
let LANG = 'vi';
const tr = o => (o && typeof o === 'object' && 'vi' in o) ? (o[LANG] || o.vi) : o;
const UI = {
  title: L('HỌC TỐT AI THCS', 'LEARN AI WELL – LOWER SECONDARY', 'BIEN APPRENDRE L\'IA – COLLÈGE'),
  subtitle: L('Trí tuệ nhân tạo lớp 6 – 7 – 8 – 9 · Khám phá – Luyện tập – Kiểm tra – Rung chuông vàng – Song ngữ', 'Artificial Intelligence grades 6 – 9 · Explore – Review – Tests – Golden Bell – Bilingual', 'Intelligence artificielle 6e – 3e · Découvrir – Réviser – Contrôles – Cloche d\'or – Bilingue'),
  home: L('Trang chủ', 'Home', 'Accueil'), practice: L('Luyện tập', 'Practice', 'Révision'), test: L('Kiểm tra', 'Test', 'Contrôle'),
  help: L('Hướng dẫn', 'Guide', 'Aide'), admin: L('Quản trị', 'Admin', 'Admin'), visits: L('lượt truy cập', 'visits', 'visites'),
  labNote: L('Chọn một bài: 📘 Kiến thức bài học để ôn lí thuyết, 📝 Luyện tập để tự học có lời giải, 🧪 Kiểm tra để làm bài tính điểm. Giáo viên dùng mục 🪪 Thẻ tương tác để tổ chức cả lớp, cả hội trường trả lời bằng thẻ.', 'Choose a lesson: 📘 Knowledge, 📝 Practice, 🧪 Test. Teachers use 🪪 Interactive cards for whole-class or whole-hall answering.', 'Choisis une leçon : 📘 Savoirs, 📝 Entraînement, 🧪 Contrôle.'),
  openLab: L('Kiến thức bài học', 'Lesson knowledge', 'Savoirs de la leçon'), chapter: L('Kiểm tra tổng hợp Chương I', 'Chapter I review test', 'Contrôle de synthèse du chapitre I'),
  chapterDesc: L('Câu hỏi trộn từ cả 4 bài: đo chiều dài, khối lượng, thời gian, nhiệt độ.', 'Questions mixed from all 4 lessons: length, mass, time, temperature.', 'Questions mélangées des 4 leçons : longueur, masse, temps, température.'),
  topic: L('Chủ đề', 'Topic', 'Thème'), mode: L('Chế độ', 'Mode', 'Mode'), lang: L('Ngôn ngữ', 'Language', 'Langue'),
  name: L('Họ và tên', 'Full name', 'Nom et prénom'), sbd: L('Số báo danh', 'Candidate number', 'Numéro de candidat'), lop: L('Lớp', 'Class', 'Classe'), truong: L('Trường', 'School', 'École'),
  searchHint: L('Gõ vài chữ trong họ tên để tìm trong danh sách, rồi chọn đúng tên của em.', 'Type part of your name to search the list, then pick your name.', 'Tape une partie de ton nom pour chercher dans la liste, puis choisis-le.'),
  free: L('Thí sinh tự do (tự nhập thông tin)', 'Independent candidate (type your details)', 'Candidat libre (saisir ses informations)'),
  noRoster: L('Chưa có danh sách học sinh – hãy tự nhập thông tin.', 'No class list yet – please type your details.', 'Pas encore de liste – saisis tes informations.'),
  notFound: L('Không tìm thấy. Nếu em không có trong danh sách, hãy chọn "Thí sinh tự do".', 'Not found. If you are not on the list, choose "Independent candidate".', 'Introuvable. Si tu n\'es pas sur la liste, choisis « Candidat libre ».'),
  fillAll: L('Hãy nhập đủ Họ và tên, Số báo danh, Lớp, Trường.', 'Please fill in name, candidate number, class and school.', 'Remplis le nom, le numéro, la classe et l\'école.'),
  pickFromList: L('Hãy chọn tên của em trong danh sách gợi ý.', 'Please pick your name from the suggestions.', 'Choisis ton nom dans les suggestions.'),
  start: L('Bắt đầu', 'Start', 'Commencer'), cancel: L('Huỷ', 'Cancel', 'Annuler'), close: L('Đóng', 'Close', 'Fermer'), ok: L('Đồng ý', 'OK', 'OK'), back: L('Quay lại', 'Back', 'Retour'),
  examInfo: L('23 câu · 7,0 điểm: Phần I – 12 câu nhiều lựa chọn (0,25 đ/câu); Phần II – 5 câu đúng sai (tối đa 0,5 đ/câu); Phần III – 6 câu trả lời ngắn (0,25 đ/câu).', '23 questions · 7.0 points: Part I – 12 multiple choice (0.25 each); Part II – 5 true/false (up to 0.5 each); Part III – 6 short answer (0.25 each).', '23 questions · 7,0 points : Partie I – 12 QCM (0,25 chacune) ; Partie II – 5 vrai/faux (jusqu\'à 0,5) ; Partie III – 6 réponses courtes (0,25 chacune).'),
  rulesTitle: L('Quy chế làm bài kiểm tra', 'Test rules', 'Règlement du contrôle'),
  rules: L(`<ol><li>Mỗi lần chỉ hiện <b>một câu</b>; bấm <b>◀ Câu trước</b>, <b>Câu sau ▶</b> để chuyển câu, được sửa câu trả lời <b>trước khi nộp bài</b>.</li><li><b>Không rời khỏi màn hình làm bài</b> (chuyển ứng dụng, thu nhỏ hoặc không phóng to cửa sổ, <b>cửa sổ nổi</b>, chia đôi màn hình, mở cửa sổ khác). Nếu rời màn hình, hệ thống cảnh báo; sau <b>{g} giây</b> chưa quay lại sẽ <b>tự động thu bài</b> và chấm điểm tại thời điểm đó.</li><li>Trang web <b>không thể tự chặn</b> cuộc gọi, Zalo, Messenger hay thông báo. Trước khi làm bài, em phải bật <b>chế độ Không làm phiền</b> (xem hướng dẫn bên dưới).</li><li>Câu trả lời ngắn nhập bằng <b>bàn phím số trên màn hình</b> (0–9, dấu phẩy, dấu trừ).</li><li>Thời gian làm bài: <b>{m} phút</b>. Hết giờ hệ thống tự thu bài.</li></ol>`,
    `<ol><li>Only <b>one question</b> is shown at a time; use <b>◀ Previous</b> and <b>Next ▶</b> to move, and change answers <b>before submitting</b>.</li><li><b>Do not leave the test screen</b> (switching apps, minimising, split screen, other windows). If you leave, a warning appears; if you are not back within <b>{g} seconds</b>, the test is <b>submitted automatically</b> and marked at that moment.</li><li>A web page <b>cannot block</b> calls, Zalo, Messenger or notifications. Before starting, turn on <b>Do Not Disturb</b> (see below).</li><li>Time allowed: <b>{m} minutes</b>. When time is up the test is submitted.</li></ol>`,
    `<ol><li>Une seule <b>question</b> à la fois ; <b>◀ Précédente</b> et <b>Suivante ▶</b> pour changer de question et corriger <b>avant de rendre</b>.</li><li><b>Ne quitte pas l'écran</b> (changer d'appli, réduire, écran partagé, autre fenêtre). Sinon un avertissement apparaît ; si tu ne reviens pas en <b>{g} secondes</b>, la copie est <b>ramassée automatiquement</b> et notée à cet instant.</li><li>Une page web <b>ne peut pas bloquer</b> les appels, Zalo, Messenger ou notifications. Avant de commencer, active le mode <b>Ne pas déranger</b> (voir ci-dessous).</li><li>Durée : <b>{m} minutes</b>. À la fin du temps, la copie est ramassée.</li></ol>`),
  dndHow: L(`<b>Bật Không làm phiền:</b> <i>Android</i>: vuốt từ trên xuống → chạm "Không làm phiền". <i>iPhone/iPad</i>: mở Trung tâm điều khiển → "Tập trung" → "Không làm phiền". <i>Máy tính Windows</i>: bấm biểu tượng chuông góc phải → "Không làm phiền". Tắt cả Zalo/Messenger trên máy tính.`,
    `<b>Turn on Do Not Disturb:</b> <i>Android</i>: swipe down → tap "Do not disturb". <i>iPhone/iPad</i>: Control Centre → "Focus" → "Do Not Disturb". <i>Windows</i>: click the bell icon (bottom right) → "Do not disturb". Close Zalo/Messenger on the computer.`,
    `<b>Activer Ne pas déranger :</b> <i>Android</i> : glisser vers le bas → « Ne pas déranger ». <i>iPhone/iPad</i> : Centre de contrôle → « Concentration » → « Ne pas déranger ». <i>Windows</i> : icône cloche en bas à droite → « Ne pas déranger ». Fermer Zalo/Messenger sur l'ordinateur.`),
  dndCheck: L('Em đã bật chế độ Không làm phiền, đóng các ứng dụng khác và đồng ý với quy chế.', 'I have turned on Do Not Disturb, closed other apps and accept the rules.', 'J\'ai activé Ne pas déranger, fermé les autres applis et j\'accepte le règlement.'),
  mustAgree: L('Em cần đánh dấu xác nhận trước khi bắt đầu.', 'Please tick the confirmation first.', 'Coche d\'abord la confirmation.'),
  part1: L('PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn', 'PART I. Multiple-choice questions', 'PARTIE I. Questions à choix multiples'),
  part2: L('PHẦN II. Câu trắc nghiệm đúng sai', 'PART II. True/false questions', 'PARTIE II. Questions vrai/faux'),
  part3: L('PHẦN III. Câu trắc nghiệm trả lời ngắn', 'PART III. Short-answer questions', 'PARTIE III. Questions à réponse courte'),
  p1note: L('Chọn một phương án đúng.', 'Choose one correct option.', 'Choisis une seule bonne réponse.'),
  p2note: L('Với mỗi ý a), b), c), d) chọn Đúng hoặc Sai.', 'For each statement a), b), c), d) choose True or False.', 'Pour chaque affirmation a), b), c), d) choisis Vrai ou Faux.'),
  p3note: L('Đáp án tối đa 4 kí tự (chữ số, dấu phẩy, dấu trừ).', 'Answer with at most 4 characters (digits, decimal sign, minus).', 'Réponse de 4 caractères au plus (chiffres, virgule, signe moins).'),
  q: L('Câu', 'Question', 'Question'), T: L('Đúng', 'True', 'Vrai'), F: L('Sai', 'False', 'Faux'), answer: L('Đáp án', 'Answer', 'Réponse'),
  next: L('Xác nhận & sang câu tiếp ▶', 'Confirm & next ▶', 'Valider & suivante ▶'), submit: L('📤 Nộp bài', '📤 Submit', '📤 Rendre la copie'),
  prev: L('◀ Câu trước', '◀ Previous', '◀ Précédente'), nextP: L('Câu sau ▶', 'Next ▶', 'Suivante ▶'), check: L('✔ Kiểm tra đáp án', '✔ Check answer', '✔ Vérifier'),
  needMC: L('Hãy chọn một phương án.', 'Please choose an option.', 'Choisis une réponse.'), needTF: L('Hãy chọn Đúng/Sai cho cả 4 ý.', 'Choose True/False for all 4 statements.', 'Choisis Vrai/Faux pour les 4 affirmations.'), needSA: L('Hãy nhập đáp án hợp lệ.', 'Enter a valid answer.', 'Saisis une réponse valide.'),
  progress: L('Câu {a}/{b}', 'Question {a}/{b}', 'Question {a}/{b}'),
  confirmSubmit: L('Nộp bài? Sau khi nộp sẽ không sửa được nữa.', 'Submit now? You cannot change answers afterwards.', 'Rendre la copie ? Tu ne pourras plus modifier.'),
  unanswered: L('Còn {n} câu chưa trả lời. Vẫn nộp bài?', '{n} questions are unanswered. Submit anyway?', 'Il reste {n} questions sans réponse. Rendre quand même ?'),
  correct: L('Chính xác!', 'Correct!', 'Exact !'), wrong: L('Chưa đúng.', 'Not quite.', 'Pas tout à fait.'), right4: L('Đúng {k}/4 ý', '{k}/4 statements right', '{k}/4 affirmations justes'),
  yourAns: L('Em chọn', 'Your answer', 'Ta réponse'), keyAns: L('Đáp án đúng', 'Correct answer', 'Bonne réponse'), explain: L('Lời giải', 'Explanation', 'Explication'),
  result: L('Kết quả', 'Result', 'Résultat'), total: L('Tổng điểm', 'Total', 'Total'), scale10: L('Quy đổi thang 10', 'Out of 10', 'Sur 10'),
  duration: L('Thời gian làm bài', 'Time taken', 'Durée'), submittedAt: L('Nộp lúc', 'Submitted at', 'Rendu à'),
  reviewHidden: L('Giáo viên chưa cho phép xem đáp án và lời giải của bài kiểm tra.', 'Your teacher has not allowed answers and explanations to be shown for this test.', 'Le professeur n\'a pas autorisé l\'affichage des corrigés pour ce contrôle.'),
  again: L('↻ Làm bài mới', '↻ New attempt', '↻ Nouvel essai'),
  warnTitle: L('⚠️ CẢNH BÁO: EM ĐANG RỜI KHỎI BÀI KIỂM TRA', '⚠️ WARNING: YOU ARE LEAVING THE TEST', '⚠️ ATTENTION : TU QUITTES LE CONTRÔLE'),
  warnBody: L('Hãy quay lại ngay. Nếu sau <b>{s}</b> giây em chưa quay lại, hệ thống sẽ <b>tự động thu bài</b>.', 'Come back now. If you are not back within <b>{s}</b> seconds, the test will be <b>submitted automatically</b>.', 'Reviens tout de suite. Si tu n\'es pas revenu dans <b>{s}</b> secondes, la copie sera <b>ramassée automatiquement</b>.'),
  backToTest: L('Quay lại làm bài', 'Back to the test', 'Revenir au contrôle'),
  autoSubmitted: L('Bài làm đã bị thu tự động do rời khỏi màn hình làm bài quá {g} giây.', 'The test was submitted automatically because you left the screen for more than {g} seconds.', 'La copie a été ramassée car tu as quitté l\'écran plus de {g} secondes.'),
  timeUp: L('Hết giờ làm bài – bài đã được thu.', 'Time is up – the test has been submitted.', 'Temps écoulé – la copie a été ramassée.'),
  resume: L('Có bài làm dang dở của {n}. Làm tiếp?', 'There is an unfinished attempt by {n}. Continue?', 'Il y a une copie inachevée de {n}. Continuer ?'),
  warnings: L('Số lần bị cảnh báo', 'Warnings', 'Avertissements'),
  sent: L('☁️ Kết quả đã được gửi về máy chủ của giáo viên.', '☁️ Your result has been sent to the teacher.', '☁️ Ton résultat a été envoyé au professeur.'),
  sendFail: L('⚠️ Chưa gửi được lên máy chủ – kết quả vẫn được lưu trên máy này.', '⚠️ Could not reach the server – the result is saved on this device.', '⚠️ Serveur injoignable – le résultat est enregistré sur cet appareil.'),
  visitsTitle: L('Số lượt truy cập', 'Number of visits', 'Nombre de visites'), today: L('Hôm nay', 'Today', 'Aujourd\'hui'), luyKe: L('(lũy kế)', '(cumulative)', '(cumulé)'), banTruoc: L('Bản phần mềm trước (ước tính từ lượt truy cập trang web trường cũ)', 'Previous version (estimated from visits to the old school website)', 'Version précédente (estimation d’après les visites de l’ancien site de l’école)'), banNay: L('Bản hiện tại (bộ đếm tự động)', 'Current version (automatic counter)', 'Version actuelle (compteur automatique)'),
  allTime: L('Lũy kế', 'In total', 'Au total'),
  localCount: L('Đang đếm trên thiết bị này (chưa kết nối máy chủ).', 'Counted on this device only (no server connected).', 'Compté sur cet appareil uniquement (pas de serveur).'),
  practiceDone: L('Hoàn thành luyện tập', 'Practice finished', 'Entraînement terminé'),
  finishPractice: L('🏁 Kết thúc luyện tập', '🏁 Finish practice', '🏁 Terminer'),
  sound: L('Âm thanh', 'Sound', 'Son'),
  dur: L('{m} phút {s} giây', '{m} min {s} s', '{m} min {s} s'),
  cheer1: L('🌟 CHÚC MỪNG EM {n} ĐÃ HOÀN THÀNH XUẤT SẮC BÀI THI CỦA MÌNH! 🌟', '🌟 CONGRATULATIONS {n}! YOU HAVE COMPLETED YOUR TEST WITH EXCELLENCE! 🌟', '🌟 FÉLICITATIONS {n} ! TU AS RÉUSSI TON CONTRÔLE DE FAÇON EXCELLENTE ! 🌟'),
  cheer2: L('Chúc mừng em {n} đã hoàn thành tốt phần thi của mình!', 'Congratulations {n}! You did a good job on this test!', 'Bravo {n} ! Tu as bien réussi ton contrôle !'),
  cheer3: L('Em {n}: bài làm của em ở mức độ khá. Cố gắng lên nhé!', '{n}: your work is at a fairly good level. Keep it up!', '{n} : ton travail est d\'un assez bon niveau. Continue tes efforts !'),
  cheer4: L('Chúc mừng em {n} đã hoàn thành phần thi. Bài làm của em ở mức độ đạt yêu cầu.', 'Well done {n}, you have completed the test. Your work meets the requirements.', 'Bravo {n}, tu as terminé le contrôle. Ton travail atteint le niveau requis.'),
  cheer5: L('Em {n}: bài làm của em chưa đạt yêu cầu. Em hãy cố gắng đọc đề thật kĩ và ôn lại bài nhé – lần sau chắc chắn sẽ tốt hơn!', '{n}: your work does not yet meet the requirements. Read each question very carefully and revise – you will do better next time!', '{n} : ton travail n\'atteint pas encore le niveau requis. Lis chaque question très attentivement et révise – tu feras mieux la prochaine fois !'),
  rankTitle: L('Vị thứ của em', 'Your ranking', 'Ton classement'), rankLoading: L('Đang tính vị thứ…', 'Calculating…', 'Calcul en cours…'),
  rankAll: L('Toàn bộ thí sinh', 'All candidates', 'Tous les candidats'), rankSch: L('Trong trường', 'In your school', 'Dans ton école'), rankCls: L('Trong lớp', 'In your class', 'Dans ta classe'),
  rankNote: L('Xếp theo điểm, bằng điểm thì ai làm nhanh hơn xếp trên; tính bài tốt nhất của mỗi học sinh ở cùng chủ đề, chế độ {m}.', 'Ranked by score, then by shorter time; best attempt per pupil, same topic, mode {m}.', 'Classement par note puis par durée ; meilleure copie de chaque élève, même thème, mode {m}.'),
  rankLocal: L('(Chưa kết nối máy chủ nên chỉ tính các bài làm trên thiết bị này.)', '(No server connected: only attempts on this device are counted.)', '(Pas de serveur : seules les copies de cet appareil sont comptées.)'),
  video: L('Video mô phỏng', 'Video simulation', 'Simulation vidéo'), replay: L('Phát lại', 'Replay', 'Rejouer'),
  gvSource: L('Đề của giáo viên', 'Teacher\'s test', 'Sujet du professeur'),
  levels: { B: L('Biết', 'Knowledge', 'Connaissance'), H: L('Hiểu', 'Understanding', 'Compréhension'), V: L('Vận dụng', 'Application', 'Application') }
};
const ui = (k, vars) => { let s = tr(UI[k]) || k; if (vars) for (const v in vars) s = s.split('{' + v + '}').join(vars[v]); return s; };
/* ===== DANH SÁCH CHƯƠNG – BÀI: mỗi chương tự đăng kí bằng themChuong() trong chuongN/du-lieu.js ===== */
const TOPICS = [], CHAPS = [], CH_TITLE = {};
function themChuong(c) {
  const so = c.so, dir = c.thuMuc || ('chuong' + so);
  CH_TITLE[so] = c.ten;
  (c.bai || []).forEach(b => TOPICS.push(Object.assign({ ch: so }, b, { lab: b.lab ? dir + '/' + b.lab : '' })));
  CHAPS.push({ id: 'CH' + so, n: so, icon: '🏆', name: c.kiemTra.name, desc: c.kiemTra.desc });
  CHAPS.sort((x, y) => x.n - y.n);
}
const isCH = id => /^CH\d+$/.test(id);
const chTopics = id => TOPICS.filter(t => t.ch === +String(id).slice(2));
const ALLT = () => CHAPS.flatMap(c => [...TOPICS.filter(t => t.ch === c.n), c]);
const topicName = (id, lang) => { if (/^EX_/.test(id)) return (BANKS[id] && BANKS[id].title) || 'Đề của trường'; if (id === 'GV') return (BANKS.GV && BANKS.GV.title) || 'Đề của giáo viên'; const t = CHAPS.find(c => c.id === id) || TOPICS.find(x => x.id === id); if (!t) return id; const o = t.name; return lang ? o[lang] : tr(o); };

/* ===== Hình minh hoạ cho câu hỏi (vẽ bằng SVG, không cần mạng, không phụ thuộc ngôn ngữ) ===== */
const IMGK = {};
function IMG(spec) {
  if (!spec || !IMGK[spec.k]) return '';
  const body = IMGK[spec.k](spec);
  if (spec.video) return `<div class="qimg qvid"><div class="vbadge">🎬 ${typeof ui === 'function' ? ui('video') : 'Video'}</div>${body}<div><button type="button" class="btn ghost sm" onclick="replayVid(this)">↻ ${typeof ui === 'function' ? ui('replay') : 'Replay'}</button></div></div>`;
  return `<div class="qimg">${body}</div>`;
}
function replayVid(b) { const s = b.closest('.qvid').querySelector('svg'); try { s.pauseAnimations(); s.setCurrentTime(0); s.unpauseAnimations(); } catch (_) {} }
const svgOpen = (w, h) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" style="width:100%;max-width:${Math.min(w, 620)}px;height:auto;font-family:Arial,sans-serif">`;
const dec = v => String(v).replace('.', TEX_DEC);

/* Nhãn số (1), (2)… và 4 ô biểu tượng – dùng chung cho các chương */
const numLbl = (x, y, n, c = '#880e4f') => `<text x="${x}" y="${y}" font-size="20" font-weight="800" text-anchor="middle" fill="${c}">(${n})</text>`;
/* 4 ô biểu tượng đánh số (1)–(4) */
/* Hình vẽ riêng thay cho biểu tượng dễ gây hiểu nhầm (dùng trong icons4: e: ['VK', 'ONG', …])
   VK = vi khuẩn hình que (có thành tế bào, vùng nhân, roi) – không dùng 🦠 vì biểu tượng này thường chỉ virus
   ONG = ống nhòm (hai ống song song) – không dùng 🔭 (kính thiên văn) */
const ICON_VE = {
  VK: `<path d="M-34 -14 h50 a14 14 0 0 1 0 28 h-50 a14 14 0 0 1 0 -28z" fill="#ce93d8" stroke="#6a1b9a" stroke-width="4"/><path d="M-28 -6 h40 a6 6 0 0 1 0 12 h-40 a6 6 0 0 1 0 -12z" fill="#f3e5f5"/><path d="M-12 0 q6 -6 12 0 t12 0" stroke="#4a148c" stroke-width="3" fill="none" stroke-dasharray="3 2"/><path d="M30 0 q10 -12 20 0 t14 4" stroke="#6a1b9a" stroke-width="3" fill="none"/><text y="44" font-size="14" text-anchor="middle" fill="#4a148c">vi khuẩn</text>`,
  ONG: `<rect x="-36" y="-26" width="26" height="46" rx="8" fill="#455a64"/><rect x="10" y="-26" width="26" height="46" rx="8" fill="#455a64"/><rect x="-12" y="-14" width="24" height="16" rx="4" fill="#607d8b"/><circle cx="-23" cy="22" r="13" fill="#90caf9" stroke="#263238" stroke-width="4"/><circle cx="23" cy="22" r="13" fill="#90caf9" stroke="#263238" stroke-width="4"/>`
};
IMGK.icons4 = ({ e = ['🌳', '🚲', '🐟', '🏠'] }) => {
  let s = svgOpen(560, 170) + `<rect width="560" height="170" fill="#fbf6ea"/>`;
  e.forEach((t, i) => { const x = 20 + i * 135; s += `<rect x="${x}" y="12" width="120" height="110" rx="14" fill="#fff" stroke="#c9b6d9" stroke-width="2"/>` + (ICON_VE[t] ? `<g transform="translate(${x + 60} 64)">${ICON_VE[t]}</g>` : `<text x="${x + 60}" y="92" font-size="62" text-anchor="middle">${t}</text>`) + numLbl(x + 60, 155, i + 1); });
  return s + '</svg>';
};
