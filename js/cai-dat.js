/* CÀI CẢ PHẦN MỀM LÊN MÀN HÌNH ĐIỆN THOẠI: ô mời cài ở đầu trang chủ (chỉ hiện trên điện thoại, máy tính bảng, khi chưa cài).
   Dùng file phan-mem.webmanifest; hai app riêng "Chấm thẻ" (?app=gv) và "Chấm phiếu" (?app=cham) giữ nguyên. */
(function () {
  if (APP_GV) return;
  const KHOA = 'caiDat_deSau:' + location.pathname.replace(/index\.html$/, ''), UA = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const trongApp = /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram/i.test(UA); // trình duyệt nằm trong Zalo, Facebook: không cài được
  const diDong = ios || /Android/i.test(UA);
  const deSau = () => { try { return Date.now() - (+localStorage.getItem(KHOA) || 0) < 7 * 864e5; } catch (_) { return false; } };
  let daCai = false;
  const T = (v, e, f) => typeof L === 'function' && typeof tr === 'function' ? tr(L(v, e, f)) : v;
  function huongDan() {
    if (trongApp) return T('Trang đang mở bên trong Zalo hoặc Facebook nên chưa cài được. Bấm nút <b>⋮</b> hoặc <b>…</b> ở góc màn hình → <b>Mở bằng trình duyệt</b>, rồi cài.', 'This page is open inside Zalo or Facebook. Tap <b>⋮</b> or <b>…</b> → <b>Open in browser</b>, then install.', 'Cette page est ouverte dans Zalo ou Facebook. Touchez <b>⋮</b> ou <b>…</b> → <b>Ouvrir dans le navigateur</b>, puis installez.');
    if (ios) return T('Mở bằng <b>Safari</b> → bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên) → <b>Thêm vào MH chính</b>.', 'Open in <b>Safari</b> → <b>Share</b> → <b>Add to Home Screen</b>.', 'Ouvrez dans <b>Safari</b> → <b>Partager</b> → <b>Sur l’écran d’accueil</b>.');
    if (BIP) return T('Có biểu tượng riêng, mở toàn màn hình như một ứng dụng.', 'Own icon, opens full screen like an app.', 'Icône dédiée, plein écran comme une application.');
    return T('Bấm menu <b>⋮</b> của Chrome → <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.', 'Chrome menu <b>⋮</b> → <b>Install app</b> or <b>Add to Home screen</b>.', 'Menu <b>⋮</b> de Chrome → <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>.');
  }
  function ve() {
    const cu = document.getElementById('oCaiDat'); if (cu) cu.remove();
    const h = document.getElementById('home');
    if (!h || !diDong || daCai || isStandalone() || deSau()) return;
    if (typeof HV !== 'undefined' && HV.v !== 'home') return; // bản Học tốt AI: chỉ hiện ở trang đầu
    const o = document.createElement('div'); o.id = 'oCaiDat'; o.className = 'card instbox'; o.style.margin = '0 0 14px';
    o.innerHTML = `<b>📲 ${T('Đưa phần mềm ra màn hình điện thoại', 'Put this app on your home screen', 'Installer sur l’écran d’accueil')}</b><p>${huongDan()}</p><div class="row" style="display:flex;gap:8px;flex-wrap:wrap">${BIP && !trongApp ? `<button class="btn main" id="btnCaiDat">📲 ${T('Cài ngay', 'Install', 'Installer')}</button>` : ''}<button class="btn" id="btnDeSau">${T('Để sau', 'Later', 'Plus tard')}</button></div>`;
    h.prepend(o);
    const c = document.getElementById('btnCaiDat');
    if (c) c.onclick = async () => { const b = BIP; if (!b) return; BIP = null; b.prompt(); await b.userChoice.catch(() => {}); ve(); };
    document.getElementById('btnDeSau').onclick = () => { try { localStorage.setItem(KHOA, Date.now()); } catch (_) {} o.remove(); };
  }
  const goc = window.renderHome;
  window.renderHome = function () { const r = goc.apply(this, arguments); ve(); return r; };
  window.addEventListener('beforeinstallprompt', () => ve()); // thanh-pho.js đã giữ sự kiện trong BIP
  window.addEventListener('appinstalled', () => { daCai = true; ve(); });
})();
