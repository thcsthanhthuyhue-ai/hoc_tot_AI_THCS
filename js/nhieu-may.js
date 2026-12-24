/* =====================================================================
   NHIỀU ĐIỆN THOẠI QUÉT CÙNG LÚC (2 – 4 máy) – Rung chuông vàng & Kiểm tra bằng thẻ
   Máy tính (máy chiếu) là MÁY CHỦ của phiên; điện thoại giáo viên là MÁY QUÉT.
   Mỗi phiên = 1 tài liệu Firestore trong bộ sưu tập "live":
     st        trạng thái do máy chủ ghi: lượt đang quét, mở/khoá, thẻ đã bị loại
     ds        danh sách thí sinh [[số thẻ, họ tên, lớp], …] – KHÔNG gửi đáp án xuống điện thoại
     d1 … d4   phần quét của từng điện thoại; d0: phần máy chủ tự quét
   Mỗi điện thoại CHỈ ghi vào ô của mình nên các máy ghi cùng lúc không đè mất dữ liệu của nhau.
   Máy chủ đọc mỗi giây, gộp lại và cập nhật ngay trên màn chiếu.
   ===================================================================== */
const NM = {
  MAX: 4, _t: null, _S: null, _ds: {}, _st: '', _ban: {}, _dang: false,
  doc: S => 'live/AI_' + S.id,
  la: d => !!d && d.app === 'ai' && /^ai-/.test(d.kieu || ''),
  link(S) { const b = pubBase(); return b ? b.split('#')[0].split('?')[0] + '#may=' + encodeURIComponent('AI_' + S.id) : ''; },
  /* ---------- trường của phiên ---------- */
  async truongMacDinh() {
    if (!CITY.on() || !CITY.U) return '';
    if (!CITY.isSuper()) { if (!CITY.PROF) await CITY.profile().catch(() => null); return CITY.school() || ''; }
    const L = await CITY.schools().catch(() => []); const nho = store.get('HTAI_THCS_truongPhien', '');
    return (L.find(x => x._id === nho) || L.find(x => /thanh thuy/.test(norm(x.name))) || L[0] || {})._id || '';
  },
  async napDanhSach() { if (!CITY.on() || !CITY.U) return; const s = await NM.truongMacDinh(); NM.truong = s; if (s) CARD_R = await CITY.roster(s).catch(() => []); },
  /* khung khai báo số điện thoại trong hộp tạo phiên */
  html(pre) {
    const on = CITY.on() && CITY.U;
    return `<fieldset class="fs"><legend>📱 Số điện thoại quét cùng lúc</legend>
      ${on ? `<div class="row">${[1, 2, 3, 4].map(n => `<label class="chk may"><input type="radio" name="${pre}May" value="${n}" ${n === 2 ? 'checked' : ''}> ${n} điện thoại</label>`).join('')}</div>
        ${CITY.isSuper() ? `<label>🏫 Phiên thuộc trường <select class="sel" id="${pre}Sch"><option value="${esc(NM.truong || '')}">${esc(CITY.schoolName(NM.truong || ''))}</option></select></label>` : ''}
        <p class="note">Mỗi điện thoại phụ trách một khu vực chỗ ngồi. Sau khi bấm Bắt đầu, bấm <b>📱 Mã QR điện thoại</b> để các máy cùng vào. Gợi ý: lớp 50 em – 1 đến 2 máy; hội trường 150 em – 3 máy; 300 em – 4 máy.</p>`
      : '<p class="note">⚠️ Đang ở chế độ <b>một máy</b>: chỉ quét được bằng chính thiết bị này. Đăng nhập tài khoản giáo viên (Firebase) để dùng 2 – 4 điện thoại.</p>'}</fieldset>`;
  },
  ganHtml(pre) { const s = $('#' + pre + 'Sch'); if (!s) return; CITY.schools().then(L => { if (!$('#' + pre + 'Sch')) return; s.innerHTML = L.map(x => `<option value="${esc(x._id)}" ${x._id === NM.truong ? 'selected' : ''}>${esc(x.name)}</option>`).join(''); }).catch(() => {}); },
  soMay: pre => +((document.querySelector(`input[name="${pre}May"]:checked`) || {}).value || 1),
  /* ---------- MÁY CHỦ ---------- */
  async tao(S, pre) {
    S.may = NM.soMay(pre); S.cloud = false;
    if (!CITY.on() || !CITY.U) return;
    const sch = ($('#' + pre + 'Sch') || {}).value || NM.truong; if (!sch) return toast('⚠️ Chưa xác định được trường nên phiên chỉ quét trên máy này');
    S.school = sch; if (CITY.isSuper()) store.set('HTAI_THCS_truongPhien', sch);
    try {
      const ds = [...dsThiSinh(S.ts).values()].map(r => [r.id, r.name, r.lop || '']);
      await CITY.set(NM.doc(S), { app: 'ai', kieu: 'ai-' + S.kind, school: sch, owner: CITY.U.uid, title: '[AI] ' + S.title, key: 'A', lop: 'ALL', topic: '', qs: 'null', cau: 'null', hs: 'null', cur: 0, ans: '[]', created: S.created, upd: Date.now(), may: S.may, st: JSON.stringify(NM.trangThai(S)), ds: JSON.stringify(ds) }, await CITY.token());
      S.cloud = true; NM.don(sch);
    } catch (e) { toast('⚠️ Chưa tạo được phiên trên máy chủ (' + CITY.loiDe(e) + ') – vẫn quét được bằng máy này', 6000); }
  },
  /* dọn các phiên quét tạm đã quá 14 ngày (kết quả đã lưu riêng, không ảnh hưởng) */
  async don(sch) { try { const tk = await CITY.token(), L = await CITY.query('live', [['school', '==', sch]], tk); for (const d of L) if (NM.la(d) && d.owner === CITY.U.uid && Date.now() - (d.upd || 0) > 14 * 864e5) await CITY.del('live/' + d._id, tk); } catch (_) {} },
  /* danh sách thí sinh đổi (thêm em) → gửi lại */
  async guiDS(S) { if (!S.cloud) return; try { await CITY.patch(NM.doc(S), { ds: JSON.stringify([...dsThiSinh(S.ts).values()].map(r => [r.id, r.name, r.lop || ''])) }, await CITY.token()); } catch (_) {} },
  trangThai(S) {
    const rcv = S.kind === 'rcv';
    if (rcv) return { k: S.k, N: S.qs.length, mo: S.phase === 'mo', p: S.phase, nhan: `Câu số ${S.k + 1}`, phu: '', out: Object.keys(S.ts2).filter(id => S.ts2[id].out).map(Number), may: S.may };
    const st = S.steps[S.k], p = S.qs[st.qi].p;
    return { k: S.k, N: S.steps.length, mo: !S.xongPhien, p: S.xongPhien ? 'xong' : 'mo', nhan: `Câu số ${st.qi + 1}`, phu: p === 'tf' ? `ý ${'abcd'[st.j]}) – A = Đúng, B = Sai` : p === 'sa' ? `kí tự ${(st.ci || 0) + 1} · lượt ${st.j + 1}/2: chọn ${st.j ? 'CỘT' : 'HÀNG'}` : '', out: [], may: S.may };
  },
  /* gửi trạng thái mỗi khi đổi câu, mở, khoá */
  day(S) {
    if (!S.cloud) return; const js = JSON.stringify(NM.trangThai(S)); if (js === NM._st && NM._S === S) return; NM._st = js;
    NM.hang = (NM.hang || Promise.resolve()).then(async () => { for (let i = 0; i < 4; i++) { if (NM._st !== js) return; try { await CITY.patch(NM.doc(S), { st: js, upd: Date.now() }, await CITY.token()); NM.loi = ''; return; } catch (e) { NM.loi = CITY.loiDe(e); NM.veMay(S); await new Promise(r => setTimeout(r, 700 * (i + 1))); } } NM._st = ''; });
  },
  /* lượt k của máy có được nhận không */
  nhanDuoc(S, k) { if (S.kind !== 'rcv') return k >= 0 && k < S.steps.length; return k === S.k && (S.phase === 'mo' || (S.phase === 'khoa' && Date.now() - (S.tKhoa || 0) < 4000)); },
  gop(S, d) {
    let doi = false; const ds = dsThiSinh(S.ts);
    for (let i = 1; i <= NM.MAX; i++) {
      const raw = d['d' + i]; if (!raw) continue; let o; try { o = JSON.parse(raw); } catch (_) { continue; }
      const T = NM._ban[i] = NM._ban[i] || {}; if (T.raw !== raw) { T.raw = raw; T.luc = Date.now(); } T.ten = o.ten || 'Điện thoại ' + i; T.roi = !!o.x;
      const truoc = NM._ds[o.dev] = NM._ds[o.dev] || {};
      Object.keys(o.k || {}).forEach(ks => { const k = +ks; if (!NM.nhanDuoc(S, k)) return; const cu = truoc[k] = truoc[k] || {}, a = o.k[ks];
        Object.keys(a).forEach(id => { if (cu[id] === a[id]) return; cu[id] = a[id]; if (!ds.has(+id) || !/^[ABCD]$/.test(a[id])) return; if (S.kind === 'rcv' && (!S.ts2[id] || S.ts2[id].out)) return; if (S.ans[k][id] !== a[id]) { S.ans[k][id] = a[id]; ganDay(+id); doi = true; } }); });
      T.n = Object.keys((o.k || {})[S.k] || {}).length;
    }
    return doi;
  },
  async motLan(S) {
    const mask = [1, 2, 3, 4].map(i => 'mask.fieldPaths=d' + i).join('&');
    const d = CITY.doc(await CITY.req(`${CITY.base()}/${NM.doc(S)}?${mask}`, {}, await CITY.token())) || {};
    NM.loi = ''; return NM.gop(S, d);
  },
  nghe(S) { // gọi khi mở bảng điều khiển
    NM.dung(); if (!S.cloud) return; NM._S = S; NM._ban = {}; NM._ds = {}; NM._st = ''; NM.day(S);
    const vong = async () => {
      if (NM._S !== S) return; const t0 = Date.now();
      try { if (await NM.motLan(S)) { store.set(S.kind === 'rcv' ? LS_RCV : LS_THE, S); capNhatDK(S); quetVe(); NM.ghi0(S); } } catch (e) { NM.loi = CITY.loiDe(e); }
      if (NM._S !== S) return; NM.veMay(S);
      const ban = Object.values(NM._ban).some(x => !x.roi && Date.now() - x.luc < 30000);
      NM._t = setTimeout(vong, Math.max(150, (ban ? 1000 : 2500) - (Date.now() - t0)));
    };
    vong();
  },
  dung() { clearTimeout(NM._t); NM._t = null; NM._S = null; },
  /* máy chủ tự quét: ghi vào ô d0 để điện thoại khác biết em nào đã quét */
  ghi0(S) { if (!S.cloud) return; clearTimeout(NM._t0); NM._t0 = setTimeout(async () => { try { await CITY.patch(NM.doc(S), { d0: JSON.stringify({ k: { [S.k]: S.ans[S.k] } }) }, await CITY.token()); } catch (_) {} }, 800); },
  /* lấy nốt các lượt quét còn trên đường truyền trước khi chấm */
  async cuoi(S) { if (!S.cloud) return true; const cho = 1500 - (Date.now() - (S.tKhoa || 0)); if (cho > 0) await new Promise(r => setTimeout(r, cho)); for (let i = 0; i < 3; i++) { try { await NM.motLan(S); return true; } catch (e) { NM.loi = CITY.loiDe(e); await new Promise(r => setTimeout(r, 600)); } } return false; },
  veMay(S) {
    const e = document.getElementById('dkMay'); if (!e) return;
    if (!S.cloud) { e.innerHTML = '<small>📵 Chỉ quét bằng máy này</small>'; return; }
    const now = Date.now(); let h = '';
    for (let i = 1; i <= Math.max(S.may || 1, ...Object.keys(NM._ban).map(Number), 1); i++) { const T = NM._ban[i], song = T && !T.roi && now - T.luc < 25000;
      h += `<div class="may ${song ? 'on' : ''}" title="${T ? esc(T.ten) : 'Chưa vào'}"><span>📱${i}</span><b>${T ? T.n : '–'}</b><small>${song ? 'đang nối' : T ? (T.roi ? 'đã rời' : 'mất nối') : 'chưa vào'}</small></div>`; }
    e.innerHTML = h + (NM.loi ? `<p class="rv-no">⚠️ ${esc(NM.loi)}</p>` : '');
  },
  hopQR(S) {
    const link = NM.link(S); if (!link) return toast('Chưa có địa chỉ web của phần mềm (js/cau-hinh.js → pubUrl)');
    showQR(link, `Mã QR cho ${S.may} điện thoại quét`, `Tất cả điện thoại quét <b>cùng một mã này</b> → đăng nhập tài khoản giáo viên (lần đầu) → máy tự nhận số 1, 2, 3, 4. Hoặc mở phần mềm trên điện thoại → <b>👩‍🏫 Giáo viên → 📱 Điện thoại quét thẻ</b> → chọn bài <b>${esc(S.title)}</b>.`);
    const b = $('#qrBox .pb') || $('#qrBox'); const d = document.createElement('p'); d.innerHTML = `📱 Số điện thoại được vào: <select class="sel" id="qrMay">${[1, 2, 3, 4].map(n => `<option ${n === S.may ? 'selected' : ''}>${n}</option>`).join('')}</select>`; b.appendChild(d);
    $('#qrMay').onchange = e => { S.may = +e.target.value; store.set(S.kind === 'rcv' ? LS_RCV : LS_THE, S); NM.day(S); NM.veMay(S); };
  },

  /* ---------- ĐIỆN THOẠI QUÉT ---------- */
  dev() { let d = localStorage.getItem('HTAI_THCS_dev'); if (!d) { d = 'M' + Math.random().toString(36).slice(2, 10); try { localStorage.setItem('HTAI_THCS_dev', d); } catch (_) {} } return d; },
  async danhSachPhien() {
    const sid = CITY.isSuper() ? null : CITY.school(); if (!sid && !CITY.isSuper()) return [];
    const L = sid ? await CITY.query('live', [['school', '==', sid]], await CITY.token()) : await CITY.list('live', await CITY.token());
    return L.filter(NM.la).filter(d => Date.now() - (d.upd || 0) < 3 * 864e5).sort((a, b) => (b.upd || 0) - (a.upd || 0));
  },
  async moDanhSach() {
    if (!CITY.on()) return toast('Cần kết nối Firebase để dùng nhiều điện thoại');
    if (!await cityLogin()) return;
    modal('nmDS', '📱 Điện thoại quét thẻ', '<p class="note">⏳ Đang tìm các bài đang mở…</p>', '<button class="btn" id="nmR">↻ Tải lại</button>', true);
    const ve = async () => { const b = $('#nmDS .pb'); try { const L = await NM.danhSachPhien();
      b.innerHTML = L.length ? '<p>Chọn đúng <b>tên bài</b> đang chiếu trên máy tính:</p>' + L.map(d => `<button class="btn nmbai" data-id="${esc(d._id)}">${/rcv/.test(d.kieu) ? '🔔' : '📋'} <b>${esc(String(d.title).replace(/^\[AI\] /, ''))}</b><small>${fmtStamp(d.created)}${CITY.isSuper() ? ' · ' + esc(CITY.schoolName(d.school)) : ''}</small></button>`).join('') : '<p class="note">Chưa có bài nào đang mở. Hãy bấm ▶ Bắt đầu trên máy tính trước.</p>';
      $$('#nmDS [data-id]').forEach(x => x.onclick = () => { closeModal('nmDS'); NM.vao(x.dataset.id); }); } catch (e) { b.innerHTML = `<p class="rv-no">✘ ${esc(CITY.loiDe(e))}</p>`; } };
    $('#nmR').onclick = ve; ve();
  },
  /* nhận một ô d1…d4 (ghi có điều kiện để hai máy vào cùng lúc không trùng ô) */
  async nhanO(id, mine) {
    const url = `${CITY.base()}/live/${id}`, dev = NM.dev();
    for (let lan = 0; lan < 8; lan++) {
      const raw = await CITY.req(url, {}, await CITY.token()), d = CITY.doc(raw); if (!NM.la(d)) throw new Error('Đây không phải bài quét thẻ của Học tốt AI THCS');
      const may = clamp((JSON.parse(d.st || '{}').may) || d.may || 1, 1, NM.MAX), O = []; for (let i = 1; i <= NM.MAX; i++) { try { O[i] = d['d' + i] ? JSON.parse(d['d' + i]) : null; } catch (_) { O[i] = null; } }
      let o = 0; for (let i = 1; i <= NM.MAX && !o; i++) if (O[i] && O[i].dev === dev) o = i;
      for (let i = 1; i <= may && !o; i++) if (!O[i] || O[i].x || Date.now() - (O[i].t || 0) > 120000) o = i;
      if (!o) throw new Error(`Bài này khai báo ${may} điện thoại và đã đủ máy. Trên máy tính: 📱 Mã QR điện thoại → tăng số điện thoại.`);
      if (O[o] && O[o].dev === dev && O[o].k) Object.keys(O[o].k).forEach(k => mine[k] = Object.assign({}, O[o].k[k], mine[k])); // vào lại: giữ phần đã quét
      try { await CITY.req(`${url}?updateMask.fieldPaths=d${o}&currentDocument.updateTime=${encodeURIComponent(raw.updateTime)}`, { method: 'PATCH', body: JSON.stringify({ fields: CITY.fields({ ['d' + o]: JSON.stringify(NM.goi(mine, o, 0)) }) }) }, await CITY.token()); return { o, d }; }
      catch (e) { if (e.code === 400 || e.code === 409 || /FAILED_PRECONDITION|ABORTED/.test(e.status || '')) { await new Promise(r => setTimeout(r, 120 + Math.random() * 400)); continue; } throw e; }
    }
    throw new Error('Máy chủ đang bận, hãy thử lại');
  },
  goi(mine, o, k, x) { const kk = {}; [k - 1, k].forEach(i => { if (mine[i] && Object.keys(mine[i]).length) kk[i] = mine[i]; }); return { dev: NM.dev(), ten: 'Điện thoại ' + o, t: Date.now(), ...(x ? { x: 1 } : {}), k: kk }; },
  async vao(id) {
    if (!CITY.on()) return toast('Phần mềm chưa kết nối Firebase'); if (!await cityLogin()) return;
    const mine = {}; let o, d; try { ({ o, d } = await NM.nhanO(id, mine)); } catch (e) { return modal('nmLoi', '📱 Chưa vào được bài', `<p class="rv-no">✘ ${esc(CITY.loiDe(e))}</p>`, `<button class="btn main" onclick="closeModal('nmLoi')">Đóng</button>`, true); }
    let st = JSON.parse(d.st || '{}'), ds = new Map(), dsRaw = ''; const docDS = r => { if (r && r !== dsRaw) { dsRaw = r; ds = new Map(JSON.parse(r).map(a => [a[0], { id: a[0], name: a[1], lop: a[2] }])); } }; docDS(d.ds);
    const khac = {}; let out = new Set(st.out || []), dong = false, ban = false, canGui = false, lucGui = Date.now(), loi = '', chuaQuet = false, soN = ds.size;
    const docKhac = x => { for (let i = 0; i <= NM.MAX; i++) if (i !== o && x['d' + i]) { try { const q = JSON.parse(x['d' + i]); khac[i] = q.k || {}; } catch (_) {} } };
    docKhac(d);
    const da = k => { const r = {}; Object.values(khac).forEach(q => Object.assign(r, q[k] || {})); return Object.assign(r, mine[k] || {}); };
    const gui = async x => { if (ban) { canGui = true; return; } ban = true; canGui = false; lucGui = Date.now();
      try { await CITY.patch('live/' + id, { ['d' + o]: JSON.stringify(NM.goi(mine, o, st.k, x)) }, await CITY.token()); loi = ''; } catch (e) { loi = CITY.loiDe(e); canGui = true; }
      ban = false; if (canGui && !dong) setTimeout(() => gui(), loi ? 1500 : 500); };
    let tGui = null; const henGui = () => { clearTimeout(tGui); const cho = Math.max(120, 900 - (Date.now() - lucGui)); tGui = setTimeout(() => gui(), cho); };
    const ten = r => esc(r.name.split(' ').slice(-2).join(' '));
    const tong = () => [...ds.keys()].filter(i => !out.has(i));
    await moMayQuet({ title: `📱${o} · ${String(d.title).replace(/^\[AI\] /, '')}`,
      sub: () => `${st.nhan || ''} (${st.k + 1}/${st.N})` + (loi ? ' · ⚠️ chưa gửi được' : ' · ☁️'),
      check: i => { if (!ds.has(i)) return { ok: false, an: true }; const nm = ds.get(i).name.split(' ').slice(-2).join(' '); if (out.has(i)) return { ok: false, nm, why: 'Đã bị loại' }; if (!st.mo) return { ok: false, nm, why: 'Đã khoá' }; return { ok: true, nm }; },
      read: (i, a) => { const m = mine[st.k] = mine[st.k] || {}; if (m[i] === a || (m[i] === undefined && da(st.k)[i] === a)) return false; m[i] = a; henGui(); return true; },
      big: () => { const T = tong(), D = da(st.k), g = T.filter(i => D[i]).length; return (st.mo ? `<b>${g}</b>/${T.length}<br><small>${st.nhan}${st.phu ? ' · ' + st.phu : ''}</small>` : `<b>🔒</b><br><small>Chờ máy tính mở câu</small>`) + (QUET && QUET.cho && st.mo ? '<br><small>Khi các em giơ thẻ, bấm 📷 Quét</small>' : ''); },
      list: () => { const D = da(st.k), T = [...ds.values()].filter(r => !out.has(r.id)); const L = T.filter(r => !chuaQuet || !D[r.id]);
        return `<div class="sc-dem"><span class="x">✔ Đã quét <b>${T.filter(r => D[r.id]).length}</b></span><span class="d">✘ Chưa quét <b>${T.filter(r => !D[r.id]).length}</b></span></div>` + (L.map(r => `<div class="sc-s xd ${D[r.id] ? 'got' : 'chua'}"><span class="n">${r.id}</span><span class="nm">${ten(r)}</span><b>${D[r.id] ? '✔' : ''}</b></div>`).join('') || '<p class="note" style="padding:8px">🎉 Đã quét đủ tất cả.</p>'); },
      foot: () => [{ t: chuaQuet ? '👥 Hiện tất cả' : '🔴 Chỉ em chưa quét', f: (x, ve) => { chuaQuet = !chuaQuet; ve(); } },
        QUET && QUET.cho ? { t: st.mo ? `📷 Quét ${st.nhan.toLowerCase()}` : '⏳ Chờ mở câu', cls: 'warm', f: (x, ve) => { if (!st.mo) return toast('Máy tính chưa mở nhận thẻ'); QUET.cho = false; QUET.hist = {}; ve(); } } : { t: '⏸ Tạm dừng', f: (x, ve) => { QUET.cho = true; ve(); } }],
      onClose: () => { dong = true; clearTimeout(tV); clearTimeout(tGui); NM._mo = null; ban = false; gui(true); } });
    if (dong) return; NM._mo = { mine, da: () => da(st.k), st: () => st, o }; if (QUET) { QUET.cho = true; QUET.ve(); }
    let tV = null, lan = 0; const vong = async () => { if (dong) return; const t0 = Date.now();
      try { const M = ['st', 'd0', 'd1', 'd2', 'd3', 'd4'].concat(lan++ % 8 ? [] : ['ds']).map(f => 'mask.fieldPaths=' + f).join('&'), x = CITY.doc(await CITY.req(`${CITY.base()}/live/${id}?${M}`, {}, await CITY.token())); if (dong) return;
        if (x) { const s2 = JSON.parse(x.st || '{}'); docDS(x.ds); docKhac(x); const doi = s2.k !== st.k || (s2.mo && !st.mo); st = s2; out = new Set(st.out || []);
          try { const m = JSON.parse(x['d' + o] || 'null'); if (!m || m.dev !== NM.dev()) { const r = await NM.nhanO(id, mine); o = r.o; toast('📱 Máy này đổi sang số ' + o); } } catch (e) { toast('⚠️ ' + e.message); }
          if (doi && QUET) { QUET.cho = true; QUET.hist = {}; if (st.mo) ping(); } if (QUET) QUET.ve(); if (loi && !ban) gui(); loi = ''; } }
      catch (e) { if (e.code === 404) { toast('Bài này đã kết thúc trên máy tính', 5000); if (QUET) QUET.dong(); return; } loi = CITY.loiDe(e); if (QUET) QUET.ve(); }
      if (Date.now() - lucGui > 8000) gui(); if (!dong) tV = setTimeout(vong, Math.max(200, (st.mo ? 1200 : 2000) - (Date.now() - t0))); };
    vong();
  }
};
/* mở phiên quét từ mã QR: …#may=AI_xxx */
const _deepLinkNM = deepLink;
deepLink = async function () { if (location.hash === '#giamkhao') { history.replaceState(null, '', location.pathname); return moDemo(); } const m = location.hash.match(/^#may=([\w%-]+)/); if (m) { history.replaceState(null, '', location.pathname + location.search); return NM.vao(decodeURIComponent(m[1])); } return _deepLinkNM(); };

/* =====================================================================
   BẢNG 🟩 ĐÃ QUÉT / 🟥 CHƯA QUÉT trên màn chiếu
   ===================================================================== */
let BANG_HS = false, BANG_LOC = false;
function dsBang(S) { const rcv = S.kind === 'rcv', a = S.ans[S.k] || {}; return [...dsThiSinh(S.ts).values()].filter(r => !rcv || (S.ts2[r.id] && (!S.ts2[r.id].out || S.ts2[r.id].out === S.k + 1))).map(r => ({ r, x: !!a[r.id] })); }
function bangHS(S) {
  const L = dsBang(S), x = L.filter(o => o.x).length, H = BANG_LOC ? L.filter(o => !o.x) : L;
  return `<div class="bhs-top"><span class="x">🟩 Đã quét <b>${x}</b></span><span class="d">🟥 Chưa quét <b>${L.length - x}</b></span><button class="btn sm" id="bhsLoc">${BANG_LOC ? '👥 Hiện tất cả' : '🟥 Chỉ hiện em chưa quét'}</button><button class="btn sm ghost" id="bhsX">✕ Đóng bảng</button></div>
    <div class="bhs ${L.length > 120 ? 'nho' : ''}">${H.map(({ r, x }) => `<div class="o ${x ? 'xanh' : 'do'}" title="${esc(r.name)}${r.lop ? ' – ' + esc(r.lop) : ''}"><b>${r.id}</b><span>${esc(/^Thẻ số/.test(r.name) ? '' : r.name.split(' ').slice(-2).join(' '))}</span></div>`).join('') || '<p class="note">🎉 Đã quét đủ tất cả.</p>'}</div>`;
}
function capNhatDK(S) { // cập nhật số liệu mà không vẽ lại cả màn chiếu (đồng hồ, câu hỏi không bị giật)
  const n = document.getElementById('dkNhan'); if (n) n.textContent = Object.keys(S.ans[S.k] || {}).length;
  const c = document.getElementById('dkChua'); if (c) c.textContent = dsBang(S).filter(o => !o.x).length;
  const b = document.getElementById('dkBangHS'); if (!b) return; b.hidden = !BANG_HS; if (!BANG_HS) { b.innerHTML = ''; return; }
  const cu = b.querySelector('.bhs'), y = cu ? cu.scrollTop : 0; b.innerHTML = bangHS(S); const m = b.querySelector('.bhs'); if (m) m.scrollTop = y;
  $('#bhsLoc').onclick = () => { BANG_LOC = !BANG_LOC; capNhatDK(S); }; $('#bhsX').onclick = () => { BANG_HS = false; capNhatDK(S); };
}
/* lỗi dễ hiểu cho giáo viên */
CITY.loiDe = e => { const s = (e && (e.status || '')) || '', m = String((e && e.message) || e || '');
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Mất mạng – phần mềm đang tự thử lại';
  if (/PERMISSION_DENIED/.test(s + m)) return 'Tài khoản không có quyền với phiên này (khác trường hoặc chưa được duyệt)';
  if (/RESOURCE_EXHAUSTED/.test(s + m)) return CITY.ERR.RESOURCE_EXHAUSTED || 'Máy chủ đã hết lượt miễn phí trong ngày';
  if (/NOT_FOUND/.test(s + m)) return 'Không tìm thấy bài (có thể đã kết thúc)'; return m; };
