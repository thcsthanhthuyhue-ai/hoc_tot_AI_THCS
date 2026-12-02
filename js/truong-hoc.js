/* =====================================================================
   🏫 QUẢN LÍ DANH SÁCH TRƯỜNG (83 trường của thành phố Huế + trường khác)
   - Nguồn: js/danh-sach-truong.js (dùng chung, đưa lên GitHub) + danh sách tải lên trên máy này.
   - Học sinh, giáo viên gõ vài chữ (có dấu hoặc không) là hiện gợi ý tên trường.
   ===================================================================== */
const LS_TRUONG = 'HTAI_THCS_truong', LS_TRUONG_AN = 'HTAI_THCS_truong_an';
function dsTruong() {
  const an = new Set(store.get(LS_TRUONG_AN, []).map(chuanHoa)), seen = new Set(), out = [];
  (window.DS_TRUONG || []).concat(store.get(LS_TRUONG, [])).forEach(t => { t = String(t || '').trim().replace(/\s+/g, ' '); const k = chuanHoa(t); if (!t || seen.has(k) || an.has(k)) return; seen.add(k); out.push(t); });
  return out.sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
}
/* gợi ý tên trường dưới một ô nhập */
function ganGoiYTruong(inp) {
  if (!inp || inp.dataset.gyt) return; inp.dataset.gyt = '1';
  const box = document.createElement('div'); box.className = 'sugg gyt'; inp.insertAdjacentElement('afterend', box);
  const ve = () => {
    if (inp.readOnly) { box.innerHTML = ''; return; }
    const q = inp.value.trim(), ds = dsTruong();
    const hits = (q ? ds.map(t => [t, diemKhop(t, q)]).filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1]).map(x => x[0]) : ds).slice(0, 8);
    box.innerHTML = q && hits.length === 1 && chuanHoa(hits[0]) === chuanHoa(q) ? '' : hits.map(t => `<div data-t="${esc(t)}">🏫 ${esc(t)}</div>`).join('') + (q ? `<div class="khac" data-t="">➕ Trường khác: dùng đúng tên vừa gõ “${esc(q)}”</div>` : '');
    box.querySelectorAll('div').forEach(d => d.onmousedown = e => { e.preventDefault(); if (d.dataset.t) inp.value = d.dataset.t; box.innerHTML = ''; inp.dispatchEvent(new Event('change')); });
  };
  inp.addEventListener('input', ve); inp.addEventListener('focus', ve); inp.addEventListener('blur', () => setTimeout(() => box.innerHTML = '', 150));
}
/* tự gắn gợi ý cho các ô trường khi chúng xuất hiện */
new MutationObserver(() => ['#sTruong', '#gTr'].forEach(s => { const e = document.querySelector(s); if (e) ganGoiYTruong(e); })).observe(document.documentElement, { childList: true, subtree: true });

/* ---------- thẻ 🏫 Trường trong Admin ---------- */
const _renderAdmin1 = renderAdmin;
renderAdmin = function (tab) {
  _renderAdmin1(tab === 'tr' ? 'res' : tab);
  const tabs = $('#admin .adm-tabs'); if (!tabs || $('#admin [data-t="tr"]')) return;
  const b = document.createElement('button'); b.dataset.t = 'tr'; b.textContent = '🏫 Trường (' + dsTruong().length + ')';
  const tk = $('#admin [data-t="tk"]'); tk ? tabs.insertBefore(b, tk) : tabs.appendChild(b);
  const sec = document.createElement('div'); sec.className = 'adm-sec'; sec.id = 'adm-tr'; tabs.parentNode.appendChild(sec);
  b.onclick = () => { $$('#admin .adm-tabs button').forEach(x => x.classList.toggle('on', x === b)); $$('#admin .adm-sec').forEach(s => s.classList.toggle('on', s === sec)); veTruong(); };
  if (tab === 'tr') b.click();
};
function veTruong() {
  const sec = $('#adm-tr'); if (!sec) return;
  const ds = dsTruong(), cua = new Set((window.DS_TRUONG || []).map(chuanHoa)); const tb = $('#admin [data-t="tr"]'); if (tb) tb.textContent = '🏫 Trường (' + ds.length + ')';
  sec.innerHTML = `<p>Danh sách trường dùng để học sinh, giáo viên <b>gõ vài chữ là chọn được tên trường</b> (khi ôn tập, kiểm tra, đăng kí tài khoản). Hiện có <b>${ds.length}</b> trường.</p>
    <div class="row"><button class="btn" id="trTpl">⬇ Tải file mẫu (Excel)</button><label class="btn main">⬆ Tải danh sách trường lên (.xlsx, .csv)<input type="file" id="trFile" accept=".xlsx,.csv" hidden></label><button class="btn" id="trXlsx">⬇ Xuất danh sách (Excel)</button><button class="btn warm" id="trJs">⬇ Tải file danh-sach-truong.js (đưa lên GitHub)</button></div>
    <fieldset class="fs"><legend>📋 Dán danh sách (mỗi dòng một trường – dán thẳng từ Excel, Word)</legend><textarea class="inp" id="trDan" rows="4" placeholder="THCS Nguyễn Tri Phương&#10;THCS Phan Sào Nam&#10;…"></textarea><div class="row"><button class="btn main" id="trDanGo">➕ Thêm các trường đã dán</button></div></fieldset>
    <fieldset class="fs"><legend>➕ Nhập thêm trường khác</legend><div class="row"><input class="inp" id="trMoi" placeholder="Ví dụ: THCS Thủy Bằng" style="max-width:360px"><button class="btn main" id="trMoiGo">Thêm</button></div></fieldset>
    <div class="row"><input class="inp" id="trQ" placeholder="🔎 Tìm trường…" style="max-width:300px"></div>
    <div class="adm-wrap"><table class="adm-table" id="trT"></table></div><div class="fb" id="trFb"></div>
    <p class="note">💡 Trường tải lên chỉ lưu trên <b>máy này</b>. Để <b>mọi máy học sinh</b> có cùng danh sách: bấm <b>⬇ Tải file danh-sach-truong.js</b> rồi trên GitHub vào thư mục <code>js</code> → Add file → Upload files → kéo file đó vào (thay file cũ) → Commit.</p>`;
  const veBang = () => { const q = $('#trQ').value.trim(); $('#trT').innerHTML = '<tr><th>#</th><th>Tên trường</th><th>Nguồn</th><th></th></tr>' + dsTruong().filter(t => !q || khopTu(t, q)).map((t, i) => `<tr><td>${i + 1}</td><td class="l">${esc(t)}</td><td>${cua.has(chuanHoa(t)) ? 'File chung' : 'Máy này'}</td><td><button class="btn sm ghost" data-xoa="${esc(t)}">Xoá</button></td></tr>`).join('');
    $$('#trT [data-xoa]').forEach(b => b.onclick = async () => { if (!await requireSuper('Xoá trường "' + esc(b.dataset.xoa) + '" khỏi danh sách.')) return; const k = chuanHoa(b.dataset.xoa); store.set(LS_TRUONG, store.get(LS_TRUONG, []).filter(t => chuanHoa(t) !== k)); if (cua.has(k)) store.set(LS_TRUONG_AN, store.get(LS_TRUONG_AN, []).concat(b.dataset.xoa)); veTruong(); }); };
  const them = async (list, nguon) => {
    list = list.map(t => String(t || '').trim().replace(/\s+/g, ' ')).filter(t => t.length > 2 && !/^(stt|tên trường|ten truong|trường)$/i.test(t));
    if (!list.length) return feedback($('#trFb'), 'bad', 'Không đọc được tên trường nào.');
    if (!await requireSuper(`Thêm <b>${list.length}</b> trường vào danh sách (${nguon}).`)) return;
    const cu = store.get(LS_TRUONG, []), an = store.get(LS_TRUONG_AN, []).filter(t => !list.some(x => chuanHoa(x) === chuanHoa(t)));
    const truoc = dsTruong().length; store.set(LS_TRUONG, cu.concat(list)); store.set(LS_TRUONG_AN, an);
    veTruong(); feedback($('#trFb'), 'good', `✔ Đã thêm ${dsTruong().length - truoc} trường mới (bỏ qua tên trùng). Tổng: ${dsTruong().length} trường.`);
  };
  $('#trQ').oninput = veBang; veBang();
  $('#trMoiGo').onclick = () => them([$('#trMoi').value], 'nhập tay');
  $('#trDanGo').onclick = () => them($('#trDan').value.split(/\r?\n/).map(l => { const c = l.split('\t').map(x => x.trim()).filter(Boolean); return c.find(x => /[a-zA-ZÀ-ỹ]/.test(x) && !/^\d+$/.test(x)) || ''; }), 'dán');
  $('#trFile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const rows = /\.csv$/i.test(f.name) ? parseCSV(await f.text()) : await readXlsx(await f.arrayBuffer());
      const hi = rows.findIndex(r => r.some(c => /ten truong|truong/.test(norm(c)))), col = hi >= 0 ? rows[hi].findIndex(c => /ten truong|truong/.test(norm(c))) : -1;
      const list = (hi >= 0 ? rows.slice(hi + 1).map(r => r[col]) : rows.map(r => (r || []).find(c => /[a-zA-ZÀ-ỹ]/.test(String(c || ''))) || ''));
      await them(list, 'file ' + f.name);
    } catch (er) { feedback($('#trFb'), 'bad', '✘ ' + esc(er.message)); }
    e.target.value = '';
  };
  $('#trTpl').onclick = () => download(buildXlsx({ name: 'Truong', title: 'DANH SÁCH TRƯỜNG', sub: ['Mỗi dòng một trường – giữ nguyên dòng tiêu đề'], head: ['STT', 'Tên trường', 'Phường/xã (không bắt buộc)'], widths: [6, 40, 26], rows: [[1, 'THCS Thanh Thủy', 'Thanh Thủy'], [2, 'THCS …', '']] }), 'Mau_DanhSachTruong.xlsx');
  $('#trXlsx').onclick = () => download(buildXlsx({ name: 'Truong', title: 'DANH SÁCH TRƯỜNG', sub: ['Học tốt AI THCS'], head: ['STT', 'Tên trường'], widths: [6, 44], rows: dsTruong().map((t, i) => [i + 1, t]) }), 'DanhSachTruong.xlsx');
  $('#trJs').onclick = () => download(new Blob([`/* DANH SÁCH TRƯỜNG – Học tốt AI THCS (tạo lúc ${new Date().toLocaleString('vi-VN')}) */\nwindow.DS_TRUONG = ${JSON.stringify(dsTruong(), null, 2)};\n`], { type: 'text/javascript;charset=utf-8' }), 'danh-sach-truong.js');
}
