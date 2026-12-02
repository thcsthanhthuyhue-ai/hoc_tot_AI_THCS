/* ================== QUẢN TRỊ HAI LỚP MẬT KHẨU – Học tốt AI THCS ==================
   Lớp 1 (vòng ngoài): một mật khẩu chung cho người được xem – CHỈ XEM và TẢI XUỐNG (danh sách, kết quả),
     không xoá, không thay đổi. Mã nguồn chỉ chứa MÃ BĂM PBKDF2-SHA256 (310 000 vòng, có muối), không chứa mật khẩu.
   Lớp 2 (cao cấp): tài khoản giáo viên đăng ký bằng EMAIL + mật khẩu riêng, phải được QUẢN TRỊ phê duyệt.
     – Chế độ một máy: tài khoản lưu trên máy (mã băm); tài khoản đầu tiên là quản trị chính của máy, duyệt các tài khoản sau.
     – Chế độ thành phố (Firebase): dùng tài khoản email của Firebase; quản trị tổng phê duyệt; quy tắc máy chủ tách dữ liệu
       theo trường và theo giáo viên.
   Giáo viên chỉ xem kết quả của mình và của học sinh trường mình; quản trị chính xem được tất cả. */
const OUTER = { s: '91d8fe4d43e7467bcd5a940f44c01b09', i: 310000, h: '9a5c50b2fc598dd37c42f161957a412b36b15763b8a6622c04738e00cc32f49e' };
const LS_TK = 'HTAI_THCS_taikhoan';
let ADMIN_LV = 0;          // 0: chưa vào · 1: chỉ xem (mật khẩu vòng ngoài) · 2: cao cấp (tài khoản giáo viên đã duyệt)
let GVU = null;            // tài khoản giáo viên đang đăng nhập (chế độ một máy)
const tkAll = () => store.get(LS_TK, []);
/* ghi nhớ đăng nhập trên máy này: lưu email lần trước và (nếu chọn) giữ đăng nhập 30 ngày */
const LS_NHO = 'HTAI_THCS_nho', LS_EMAIL = 'HTAI_THCS_email', NHO_NGAY = 30;
function tuDangNhap() {
  const n = store.get(LS_NHO, null); if (!n || !n.email || !(n.until > Date.now())) return null;
  const a = tkAll().find(x => x.email === n.email && x.approved && !x.khoa && x.rec && x.rec.h.slice(0, 12) === n.dau);
  if (!a) { localStorage.removeItem(LS_NHO); return null; }
  return a;
}
const quenNho = () => localStorage.removeItem(LS_NHO);
const tkSave = a => store.set(LS_TK, a);
const chuanTruong = s => norm(String(s || '')).replace(/^(truong )?(thcs|trung hoc co so)\s*/, '').trim();
const gvEmail = () => CITY.on() ? ((CITY.U && CITY.U.email) || '') : (GVU ? GVU.email : '');
const laQTChinh = () => CITY.on() ? CITY.isSuper() : !!(GVU && GVU.role === 'admin');

async function outerOK(pw) {
  if (!pw) return false;
  try { return sameStr(coSubtle() ? await pbkdf2Hex(pw, OUTER.s, OUTER.i) : '', OUTER.h); } catch (_) { return false; }
}
/* ---- LỚP 1: vào khu quản trị (chỉ xem) ---- */
async function adminLogin() {
  if (ADMIN_OK) return true;
  if (!CITY.on()) { const a = tuDangNhap(); if (a) { GVU = a; ADMIN_OK = true; ADMIN_LV = 2; toast('🔓 Đã đăng nhập tự động: ' + a.email); return true; } }
  const pw = await askPassword('🔐 Quản trị – lớp 1 (vòng ngoài)', 'Nhập <b>mật khẩu vòng ngoài</b> để <b>xem</b> và <b>tải xuống</b> danh sách, kết quả.<br><small>Muốn thay đổi, xoá, tạo đề, chấm thẻ… cần đăng nhập <b>tài khoản cao cấp</b> (email đã được quản trị phê duyệt).</small>');
  if (pw === null) return false;
  if (!await outerOK(pw)) { toast('✘ Sai mật khẩu vòng ngoài'); return false; }
  ADMIN_OK = true; if (ADMIN_LV < 1) ADMIN_LV = 1; return true;
}
/* ---- LỚP 2: tài khoản cao cấp ---- */
async function superOK(what, failMsg) {
  if (CITY.on()) { if (CITY.U && sessionStorage.getItem('HTAI_city_ok') === CITY.U.uid) return true; const ok = await cityLogin(); if (ok) ADMIN_LV = 2; return ok; }
  if (GVU) return true;
  const a = tuDangNhap(); if (a) { GVU = a; ADMIN_OK = true; ADMIN_LV = 2; return true; }
  const ok = await dangNhapCaoCap(what); if (ok) { ADMIN_OK = true; ADMIN_LV = 2; } return ok;
}
function dangNhapCaoCap(what) {
  return new Promise(res => {
    const first = !tkAll().length;
    const ov = modal('tkLogin', '🛡 Tài khoản cao cấp (giáo viên)', `${what ? `<p class="note">${what}</p>` : ''}
      <div class="adm-tabs"><button data-t="in" class="${first ? '' : 'on'}">Đăng nhập</button><button data-t="reg" class="${first ? 'on' : ''}">Đăng ký bằng email</button></div>
      <div class="adm-sec ${first ? '' : 'on'}" id="tk-in"><form id="kForm" onsubmit="return false" autocomplete="on"><div class="form-grid"><label>Email<input id="kEm" name="email" type="email" autocomplete="username" value="${esc(store.get(LS_EMAIL, ''))}"></label><label>Mật khẩu cao cấp<input id="kPw" name="password" type="password" autocomplete="current-password"></label></div>
        <label class="chk"><input type="checkbox" id="kNho" checked> 💾 <b>Ghi nhớ đăng nhập trên máy này</b> (${NHO_NGAY} ngày, không phải nhập lại email, mật khẩu). <small>Chỉ chọn trên máy riêng của thầy/cô, không chọn trên máy dùng chung.</small></label>
        <div class="row"><button class="btn main" id="kGo" type="submit">Đăng nhập</button></div></form></div>
      <div class="adm-sec ${first ? 'on' : ''}" id="tk-reg">${first ? '<p class="good">Máy này chưa có tài khoản nào. Tài khoản đăng ký đầu tiên trở thành <b>QUẢN TRỊ CHÍNH</b> của máy và phê duyệt các tài khoản giáo viên đăng ký sau.</p>' : '<p class="note">Sau khi đăng ký, tài khoản ở trạng thái <b>chờ phê duyệt</b>. Quản trị chính đăng nhập → 🔐 Quản trị → 👤 Tài khoản GV → bấm <b>Duyệt</b>.</p>'}
        <div class="form-grid"><label>Email<input id="gEm" type="email" autocomplete="email" placeholder="ten@gmail.com"></label><label>Họ và tên<input id="gTen" autocomplete="name"></label>
        <label>Trường<input id="gTr" autocomplete="off" placeholder="THCS Thanh Thủy"></label><label>Mật khẩu cao cấp (≥ 8 kí tự, có chữ, số và kí tự đặc biệt)<input id="gPw" type="password" autocomplete="new-password"></label><label>Nhập lại<input id="gPw2" type="password" autocomplete="new-password"></label></div>
        <div class="row"><button class="btn main" id="gGo">Đăng ký</button></div></div><div class="fb" id="kFb"></div>`, `<button class="btn ghost" id="kX">Đóng</button>`, true);
    const done = v => { closeModal('tkLogin'); res(v); }, fb = (k, m) => feedback($('#kFb'), k, m);
    ov.querySelector('.x').onclick = () => done(false); $('#kX').onclick = () => done(false);
    $$('#tkLogin .adm-tabs button').forEach(b => b.onclick = () => { $$('#tkLogin .adm-tabs button').forEach(x => x.classList.toggle('on', x === b)); $$('#tkLogin .adm-sec').forEach(s => s.classList.toggle('on', s.id === 'tk-' + b.dataset.t)); });
    $('#gGo').onclick = async () => {
      const em = $('#gEm').value.trim().toLowerCase(), ten = $('#gTen').value.trim(), tr0 = $('#gTr').value.trim(), p1 = $('#gPw').value, p2 = $('#gPw2').value;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return fb('bad', 'Email chưa hợp lệ.');
      if (!ten || !tr0) return fb('bad', 'Nhập họ tên và trường.');
      if (!(p1.length >= 8 && /[a-zA-Z]/.test(p1) && /\d/.test(p1) && /[^a-zA-Z0-9]/.test(p1))) return fb('bad', 'Mật khẩu cần ít nhất 8 kí tự, có chữ, số và kí tự đặc biệt.');
      if (p1 !== p2) return fb('bad', 'Hai lần nhập mật khẩu chưa khớp.');
      if (await outerOK(p1)) return fb('bad', 'Mật khẩu cao cấp phải khác mật khẩu vòng ngoài.');
      const all = tkAll(); if (all.some(a => a.email === em)) return fb('bad', 'Email này đã đăng ký.');
      const rec = coSubtle() ? { a: 'pbkdf2', s: randHex(16), i: PW_IT } : { a: 'sha', s: randHex(16), i: 20000 }; rec.h = await pwDerive(p1, rec);
      const role = all.length ? 'gv' : 'admin';
      all.push({ email: em, ten, truong: tr0, rec, role, approved: role === 'admin', at: new Date().toISOString() }); tkSave(all);
      if (role === 'admin') { GVU = all[all.length - 1]; store.set(LS_EMAIL, em); toast('✔ Đã tạo tài khoản QUẢN TRỊ CHÍNH'); done(true); }
      else { fb('good', `✔ Đã đăng ký <b>${esc(em)}</b>. Tài khoản đang <b>chờ quản trị phê duyệt</b>.`); $('#kEm').value = em; }
    };
    const go = async () => {
      const em = $('#kEm').value.trim().toLowerCase(), pw = $('#kPw').value, a = tkAll().find(x => x.email === em);
      if (!a || !sameStr(await pwDerive(pw, a.rec), a.rec.h)) return fb('bad', '✘ Sai email hoặc mật khẩu.');
      if (!a.approved) return fb('info', '⏳ Tài khoản đang <b>chờ quản trị phê duyệt</b>.');
      if (a.khoa) return fb('bad', '⛔ Tài khoản đã bị quản trị khoá.');
      GVU = a; store.set(LS_EMAIL, a.email);
      if ($('#kNho').checked) store.set(LS_NHO, { email: a.email, until: Date.now() + NHO_NGAY * 864e5, dau: a.rec.h.slice(0, 12) }); else quenNho();
      try { if (window.PasswordCredential) navigator.credentials.store(new PasswordCredential({ id: a.email, password: pw, name: a.ten })); } catch (_) {}
      toast('✔ Xin chào ' + a.ten); done(true);
    };
    if ($('#kEm').value) setTimeout(() => $('#kPw').focus(), 50);
    $('#kGo').onclick = go; $('#kPw').onkeydown = e => { if (e.key === 'Enter') go(); };
  });
}

/* ---- lọc dữ liệu theo quyền ---- */
function duocXem(r) {
  if (ADMIN_LV < 2 || laQTChinh()) return true;      // chỉ xem: xem mọi kết quả trên máy này; quản trị chính: tất cả
  const me = gvEmail();
  if (r.gv) return r.gv === me;                         // kết quả thuộc phiên / đề của một giáo viên cụ thể
  return !!GVU && chuanTruong(r.truong) === chuanTruong(GVU.truong); // kết quả tự do: chỉ trường của giáo viên
}
const _filtered0 = filtered;
filtered = function () { return _filtered0().filter(duocXem); };

/* ---- giao diện quản trị: băng trạng thái + thẻ tài khoản ---- */
const _renderAdmin0 = renderAdmin;
renderAdmin = function (tab) {
  _renderAdmin0(tab === 'tk' ? 'res' : tab);
  const box = $('#admin .bd') || $('#admin .modal-body') || $('#admin');
  const tabs = $('#admin .adm-tabs');
  if (tabs && !$('#admin [data-t="tk"]')) {
    const b = document.createElement('button'); b.dataset.t = 'tk'; b.textContent = '👤 Tài khoản GV'; tabs.appendChild(b);
    const sec = document.createElement('div'); sec.className = 'adm-sec'; sec.id = 'adm-tk'; tabs.parentNode.appendChild(sec);
    b.onclick = () => { $$('#admin .adm-tabs button').forEach(x => x.classList.toggle('on', x === b)); $$('#admin .adm-sec').forEach(s => s.classList.toggle('on', s === sec)); veTK(); };
  }
  const bar = document.createElement('div'); bar.className = 'lvbar ' + (ADMIN_LV >= 2 ? 'lv2' : 'lv1');
  bar.innerHTML = ADMIN_LV >= 2
    ? `🛡 <b>Cao cấp</b> – ${esc(gvEmail())}${laQTChinh() ? ' (quản trị chính)' : GVU ? ' · trường ' + esc(GVU.truong) : ''} · được thay đổi, xoá, tạo đề, chấm bài.${tuDangNhap() ? ' 💾 Đang ghi nhớ đăng nhập trên máy này.' : ''} <button class="btn sm ghost" id="lvOut">Thoát tài khoản cao cấp</button>`
    : `👁 <b>Chế độ CHỈ XEM</b> (mật khẩu vòng ngoài): được xem và ⬇ tải xuống danh sách, kết quả; mọi thay đổi cần <button class="btn sm" id="lvUp">🛡 Đăng nhập tài khoản cao cấp</button>`;
  if (tabs) tabs.parentNode.insertBefore(bar, tabs);
  if ($('#lvUp')) $('#lvUp').onclick = async () => { if (await superOK('')) renderAdmin(tab); };
  if ($('#lvOut')) $('#lvOut').onclick = () => { GVU = null; ADMIN_LV = 1; quenNho(); localStorage.removeItem('HTAI_city_nho'); if (CITY.on()) { sessionStorage.removeItem('HTAI_city_ok'); } renderAdmin(tab); };
  if (ADMIN_LV < 2) $$('#admin .adm-sec button, #admin .adm-sec label.btn').forEach(b => { if (/Xoá|Lưu|Dùng đề|Tải .*lên|Định dạng|Mã làm bài|Đổi|Tạo|Phát|Kết nối|🗑|💾|⬆/.test(b.textContent) && !/⬇|Kết xuất|Tải file mẫu|Tải mẫu/.test(b.textContent)) b.classList.add('can2'); });
  const sb = $('#admin [data-t="sec"]'); if (sb) { sb.remove(); const ss = $('#adm-sec'); if (ss) ss.remove(); }
  if (tab === 'tk') { const b = $('#admin [data-t="tk"]'); if (b) b.click(); }
};
function veTK() {
  const sec = $('#adm-tk'); if (!sec) return;
  if (CITY.on()) { sec.innerHTML = `<p>Chế độ thành phố: tài khoản giáo viên đăng ký bằng email trên máy chủ Firebase và <b>phải được quản trị tổng phê duyệt</b>. Vào mục <b>🏫 Quản trị thành phố → Tài khoản</b> để duyệt.</p><div class="row"><button class="btn main" id="tkCity">🏫 Mở quản trị thành phố</button></div>`; $('#tkCity').onclick = () => { closeModal('admin'); openCityAdmin('acc'); }; return; }
  const all = tkAll(), me = GVU, qt = laQTChinh();
  const rows = all.map((a, i) => `<tr><td>${i + 1}</td><td>${esc(a.email)}</td><td>${esc(a.ten)}</td><td>${esc(a.truong)}</td><td>${a.role === 'admin' ? '⭐ Quản trị chính' : 'Giáo viên'}</td><td>${a.khoa ? '⛔ Đã khoá' : a.approved ? '✔ Đã duyệt' : '⏳ Chờ duyệt'}</td>
    <td>${qt && a.role !== 'admin' ? `${a.approved ? '' : `<button class="btn sm main" data-ok="${i}">Duyệt</button>`}<button class="btn sm ghost" data-lock="${i}">${a.khoa ? 'Mở khoá' : 'Khoá'}</button><button class="btn sm ghost" data-del="${i}">Xoá</button>` : ''}</td></tr>`).join('');
  sec.innerHTML = `<p><b>Hai lớp mật khẩu:</b> ① mật khẩu <b>vòng ngoài</b> (dùng chung) – chỉ xem và tải xuống; ② <b>tài khoản cao cấp</b> đăng ký bằng email, mật khẩu riêng, <b>quản trị chính phê duyệt</b> – được thay đổi mọi thông số (thời gian, số câu, song ngữ), tạo đề, thêm / xoá danh sách, chấm bài, chấm bằng máy quét, Rung chuông vàng. Mọi mật khẩu chỉ lưu dạng <b>mã băm PBKDF2-SHA256</b> có muối.</p>
    ${me ? '' : '<p class="note">Đăng nhập tài khoản cao cấp để quản lí tài khoản.</p>'}
    <div class="adm-wrap"><table class="adm-table"><tr><th>#</th><th>Email</th><th>Họ tên</th><th>Trường</th><th>Vai trò</th><th>Trạng thái</th><th></th></tr>${rows || '<tr><td colspan="7">Chưa có tài khoản nào.</td></tr>'}</table></div>
    <div class="row">${me ? '' : '<button class="btn main" id="tkIn">🛡 Đăng nhập / đăng ký tài khoản cao cấp</button>'}${me ? '<button class="btn" id="tkPw">🔑 Đổi mật khẩu của tôi</button>' : ''}</div><div class="fb" id="tkFb"></div>
    <p class="note">⚠️ Ở chế độ <b>một máy</b>, tài khoản chỉ có trên thiết bị này. Muốn nhiều giáo viên, nhiều trường dùng chung và tách dữ liệu thật sự giữa các trường, hãy dùng <b>Firebase – chế độ thành phố</b> (thẻ ☁️ Lưu trữ &amp; máy chủ).</p>`;
  if ($('#tkIn')) $('#tkIn').onclick = async () => { if (await superOK('')) renderAdmin('tk'); };
  $$('#adm-tk [data-ok]').forEach(b => b.onclick = () => { const a = tkAll(); a[+b.dataset.ok].approved = true; a[+b.dataset.ok].duyetBoi = gvEmail(); tkSave(a); toast('✔ Đã duyệt'); veTK(); });
  $$('#adm-tk [data-lock]').forEach(b => b.onclick = () => { const a = tkAll(); a[+b.dataset.lock].khoa = !a[+b.dataset.lock].khoa; tkSave(a); veTK(); });
  $$('#adm-tk [data-del]').forEach(b => b.onclick = async () => { const a = tkAll(), x = a[+b.dataset.del]; if (!await confirmBox('Xoá tài khoản?', esc(x.email), 'Xoá')) return; a.splice(+b.dataset.del, 1); tkSave(a); veTK(); });
  if ($('#tkPw')) $('#tkPw').onclick = async () => {
    const p1 = await askPassword('🔑 Mật khẩu cao cấp mới', 'Ít nhất 8 kí tự, có chữ, số và kí tự đặc biệt.'); if (!p1) return;
    if (!(p1.length >= 8 && /[a-zA-Z]/.test(p1) && /\d/.test(p1) && /[^a-zA-Z0-9]/.test(p1))) return feedback($('#tkFb'), 'bad', 'Mật khẩu chưa đủ mạnh.');
    const a = tkAll(), k = a.findIndex(x => x.email === GVU.email); const rec = { a: 'pbkdf2', s: randHex(16), i: PW_IT }; rec.h = await pwDerive(p1, rec); a[k].rec = rec; tkSave(a); GVU = a[k]; feedback($('#tkFb'), 'good', '✔ Đã đổi mật khẩu.');
  };
}
/* nút Đăng xuất cũ ở thẻ Bảo mật: đăng xuất cả hai lớp */
document.addEventListener('click', e => { if (e.target && e.target.id === 'pOut') { GVU = null; ADMIN_LV = 0; quenNho(); } }, true);
