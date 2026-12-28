/* =====================================================================
   TÀI KHOẢN DEMO CHO BAN GIÁM KHẢO – mở đủ quyền Học sinh, Giáo viên, Quản trị
   Bản demo chạy trên DỮ LIỆU MẪU nằm ngay trong trình duyệt đang mở:
     – mọi lệnh gọi Firebase được trả lời bởi kho giả lập ở dưới, KHÔNG ghi gì lên máy chủ thật
       (chỉ đọc con số lượt truy cập);
     – dữ liệu lưu của trang được tách riêng (tiền tố DEMO:), không lẫn với tài khoản thật trên máy.
   File này nạp NGAY SAU js/cau-hinh.js. Mật khẩu chỉ lưu dạng mã băm; đổi mật khẩu = thay DEMO_TK.
   ===================================================================== */
const DEMO_TK = { u: 'giamkhao', s: 'e08c63c5cf094b1b383656d7e59f99d7', i: 310000, h: '0d4caf966174da270e3197a1d31f9bcbb686162691abb50366a5e4ba7ac94f2b' };
const DEMO_CO = 'HTAI_demo_bat';
window.DEMO = (() => { try { return sessionStorage.getItem(DEMO_CO) === '1'; } catch (_) { return false; } })();

if (window.DEMO) (() => {
  /* ---- tách bộ nhớ ---- */
  const SP = Storage.prototype, g = SP.getItem, s = SP.setItem, r = SP.removeItem, P = 'DEMO:';
  const ten = k => k === DEMO_CO ? k : P + k;
  SP.getItem = function (k) { return g.call(this, ten(k)); }; SP.setItem = function (k, v) { return s.call(this, ten(k), v); }; SP.removeItem = function (k) { return r.call(this, ten(k)); };
  window.DEMO_XOA = () => [localStorage, sessionStorage].forEach(o => { const K = []; for (let i = 0; i < o.length; i++) K.push(o.key(i)); K.filter(k => k.startsWith(P)).forEach(k => r.call(o, k)); });
  const FB_THAT = Object.assign({}, APP_CFG.fb); // chỉ dùng để ĐỌC số lượt truy cập thật
  APP_CFG.fb = { apiKey: 'demo', projectId: 'demo', super: 'giamkhao@demo.vn' }; APP_CFG.backend = 'firebase';
  /* ---- kho dữ liệu giả lập (cùng cách trả lời với Firestore) ---- */
  let DB = {}, dem = 0, hen = null; try { DB = JSON.parse(localStorage.getItem('db') || '{}'); } catch (_) {}
  const luu = () => { clearTimeout(hen); hen = setTimeout(() => { try { localStorage.setItem('db', JSON.stringify(DB)); } catch (_) {} }, 400); };
  const enc = v => v === null || v === undefined ? { nullValue: null } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : { stringValue: String(v) };
  const put = (p, f) => { DB[p] = { name: 'projects/demo/databases/(default)/documents/' + p, fields: f, updateTime: Date.now() + '.' + (++dem) }; luu(); return DB[p]; };
  window.DEMO_GHI = (p, o) => put(p, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)])));
  window.DEMO_CO_DL = () => Object.keys(DB).length > 0;
  const sosanh = (a, op, b) => { const v = x => x === undefined ? undefined : Object.values(x)[0], x = v(a), y = v(b); if (op === 'IN') return (b.arrayValue.values || []).some(z => v(z) === x); if (op === 'GREATER_THAN_OR_EQUAL') return x >= y; if (op === 'LESS_THAN_OR_EQUAL') return x <= y; return x === y; };
  const nguoi = em => ({ localId: 'demo', email: em || 'giamkhao@demo.vn', idToken: 'demo', refreshToken: 'demo', expiresIn: '360000' });
  function traLoi(method, url, body) {
    const u = new URL(url), q = u.searchParams, loi = (c, st) => [c, { error: { code: c, status: st, message: st } }];
    if (/identitytoolkit|securetoken/.test(u.host)) return [200, Object.assign(nguoi(), { users: [{ emailVerified: true }], id_token: 'demo', refresh_token: 'demo', expires_in: '360000', user_id: 'demo' })];
    const m = decodeURIComponent(u.pathname).match(/\/documents(?:\/([^:]*))?(?::(\w+))?$/); if (!m) return loi(404, 'NOT_FOUND');
    const path = m[1] || '', verb = m[2], trong = c => Object.keys(DB).filter(p => p.startsWith(c + '/')).map(p => DB[p]);
    if (verb === 'runQuery') { const sq = JSON.parse(body).structuredQuery, w = sq.where, F = !w ? [] : w.fieldFilter ? [w.fieldFilter] : w.compositeFilter.filters.map(x => x.fieldFilter);
      const D = trong(sq.from[0].collectionId).filter(d => F.every(f => sosanh(d.fields[f.field.fieldPath], f.op, f.value))); return [200, D.length ? D.map(document => ({ document })) : [{}]]; }
    if (verb === 'commit') { (JSON.parse(body).writes || []).forEach(w => { const n = x => x.split('/documents/')[1]; if (w.delete) delete DB[n(w.delete)]; else if (w.update) put(n(w.update.name), w.update.fields || {});
      else if (w.transform) { const p = n(w.transform.document), f = Object.assign({}, (DB[p] || {}).fields); w.transform.fieldTransforms.forEach(t => { f[t.fieldPath] = { integerValue: String(+((f[t.fieldPath] || {}).integerValue || 0) + +(t.increment || {}).integerValue) }; }); put(p, f); } }); luu(); return [200, {}]; }
    if (method === 'GET') { if (!path.includes('/')) return [200, { documents: trong(path) }]; const d = DB[path]; if (!d) return loi(404, 'NOT_FOUND'); const k = q.getAll('mask.fieldPaths'); return [200, k.length ? Object.assign({}, d, { fields: Object.fromEntries(Object.entries(d.fields).filter(([a]) => k.includes(a))) }) : d]; }
    if (method === 'POST') return [200, put(path + '/' + (q.get('documentId') || Math.random().toString(36).slice(2)), JSON.parse(body).fields)];
    if (method === 'DELETE') { delete DB[path]; luu(); return [200, {}]; }
    if (method === 'PATCH') { const cu = DB[path], pre = q.get('currentDocument.updateTime'); if (pre && (!cu || cu.updateTime !== pre)) return loi(400, 'FAILED_PRECONDITION');
      const f = JSON.parse(body).fields || {}, k = q.getAll('updateMask.fieldPaths'); if (!k.length) return [200, put(path, f)]; const n = Object.assign({}, cu && cu.fields); k.forEach(a => { if (a in f) n[a] = f[a]; else delete n[a]; }); return [200, put(path, n)]; }
    return loi(400, 'INVALID_ARGUMENT');
  }
  const that = window.fetch.bind(window);
  /* Ngoại lệ duy nhất có gọi máy chủ thật: ĐỌC số lượt truy cập, để giám khảo thấy số thật. Không ghi, không làm tăng bộ đếm. */
  let luotTok = '';
  async function luotThat() {
    const js = (c, j) => new Response(JSON.stringify(j), { status: c, headers: { 'Content-Type': 'application/json' } });
    try {
      if (!luotTok) luotTok = g.call(sessionStorage, 'HTAI_demo_tok') || '';
      const doc = () => that(`https://firestore.googleapis.com/v1/projects/${FB_THAT.projectId}/databases/(default)/documents/stats/ai_visits`, { headers: { Authorization: 'Bearer ' + luotTok } });
      let r = luotTok ? await doc() : null;
      if (!r || r.status === 401 || r.status === 403) {
        const a = await that('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + FB_THAT.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' });
        luotTok = (await a.json()).idToken || ''; s.call(sessionStorage, 'HTAI_demo_tok', luotTok); r = await doc();
      }
      return r.ok ? js(200, await r.json()) : js(503, { error: { message: 'UNAVAILABLE' } });
    } catch (_) { return js(503, { error: { message: 'UNAVAILABLE' } }); }
  }
  window.fetch = async (url, opt = {}) => { const h = String(url && url.url || url);
    if (!/^https:\/\/[\w.-]*googleapis\.com\//.test(h)) return that(url, opt);
    if (/\/documents\/stats\/ai_visits(\?|$)/.test(h)) return luotThat();
    if (/:commit$/.test(h) && /stats\/ai_visits/.test(opt.body || '')) return new Response('{}', { status: 200 }); // vào demo không tính là một lượt
    await new Promise(z => setTimeout(z, 60 + Math.random() * 90)); let kq; try { kq = traLoi((opt.method || 'GET').toUpperCase(), h, opt.body); } catch (e) { kq = [500, { error: { message: 'Demo: ' + e.message } }]; }
    return new Response(JSON.stringify(kq[1]), { status: kq[0], headers: { 'Content-Type': 'application/json' } }); };
})();

/* ---------- dữ liệu mẫu (tên học sinh, giáo viên đều do phần mềm ghép ngẫu nhiên) ---------- */
function demoDuLieu() {
  let sd = 20262027; const R = () => (sd = (sd * 48271) % 2147483647) / 2147483647, chon = a => a[Math.floor(R() * a.length)];
  const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Võ', 'Đặng', 'Bùi', 'Hồ', 'Ngô'], DEM = ['Minh', 'Gia', 'Bảo', 'Ngọc', 'Thanh', 'Quốc', 'Khánh', 'Hải', 'Thu', 'Đức'], TEN = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Huy', 'Khoa', 'Lan', 'Long', 'Mai', 'Nam', 'Nhi', 'Phúc', 'Quân', 'Thảo', 'Trang', 'Tú', 'Uyên', 'Việt', 'Yến'];
  const T1 = 'Trường THCS Demo số 1', nay = Date.now(), ng = d => new Date(nay - d * 864e5).toISOString();
  DEMO_GHI('schools/demo1', { name: T1, order: 1 }); DEMO_GHI('schools/demo2', { name: 'Trường THCS Demo số 2', order: 2 });
  DEMO_GHI('users/demo', { email: 'giamkhao@demo.vn', name: 'Ban giám khảo', school: '*', role: 'super', approved: true, mustChange: false, createdAt: ng(1) });
  [['Giáo viên Demo A', 'demo1', true, 'school_admin'], ['Giáo viên Demo B', 'demo1', true, 'teacher'], ['Giáo viên Demo C (chờ duyệt)', 'demo1', false, 'teacher'], ['Giáo viên Demo D (chờ duyệt)', 'demo2', false, 'teacher']].forEach(([n, sc, ok, role], i) => {
    DEMO_GHI('users/gv' + i, { email: `gv${i + 1}@demo.vn`, name: n, school: sc, dirId: 'dir' + i, role, approved: ok, mustChange: false, createdAt: ng(6 - i), lastLogin: ok ? ng(1) : null }); DEMO_GHI('dir/dir' + i, { school: sc, name: n, subject: 'Tin học' }); });
  const DS = {}; ['demo1', 'demo2'].forEach(sc => { DS[sc] = []; [6, 7, 8, 9].forEach(k => (sc === 'demo1' ? [1, 2] : [1]).forEach(l => { for (let i = 1; i <= 35; i++) DS[sc].push({ name: `${chon(HO)} ${chon(DEM)} ${chon(TEN)}`, sbd: `${k}${l}${String(i).padStart(2, '0')}`, lop: `${k}/${l}` }); })); DEMO_GHI('roster/' + sc, { json: JSON.stringify(DS[sc]) }); });
  /* đề của giáo viên: một đề mỗi khối */
  [6, 7, 8, 9].forEach(k => { const L = p => TOPICS.filter(t => t.id.startsWith(`L${k}B`)).flatMap(t => BANKS[t.id][p].filter(q => q.tay)), lay = (p, n) => { const a = L(p).slice(), o = []; while (o.length < n && a.length) o.push(a.splice(Math.floor(R() * a.length), 1)[0]); return o; };
    const bank = { title: `Kiểm tra giữa kì – Trí tuệ nhân tạo lớp ${k}`, mc: lay('mc', 12), tf: lay('tf', 4), sa: lay('sa', 4) };
    DEMO_GHI('exambank/de' + k, { school: 'demo1', json: JSON.stringify(bank) }); DEMO_GHI('exams/de' + k, { app: 'ai', title: bank.title, school: 'demo1', grade: String(k), classes: '', subject: 'Trí tuệ nhân tạo', date: ng(3).slice(0, 10), teacher: 'Giáo viên Demo B', ownerUid: 'gv1', minutes: 30, show: false, open: true, nq: 20 }); });
  /* bài làm mẫu: chấm bằng đúng hàm chấm của phần mềm */
  DS.demo1.filter((_, i) => i % 3 === 0).forEach((h, z) => { const k = +h.lop[0], topic = z % 4 ? `L${k}B${1 + z % 12}` : 'CH' + k, muc = .45 + R() * .5, items = buildPaper(topic, null), ex = { mode: 'test', topic, items, ans: {}, ord: {} };
    items.forEach((x, i) => { const it = item(x), dung = R() < muc; if (x.p === 'mc') { ex.ord[i] = shuffledIdx(4); ex.ans[i] = dung ? it.a : (it.a + 1 + Math.floor(R() * 3)) % 4; } else if (x.p === 'tf') ex.ans[i] = it.s.map(y => R() < muc + .1 ? y[1] : !y[1]); else ex.ans[i] = dung ? it.a : String((parseInt(it.a, 10) || 0) + 1); });
    const gr = grade(ex), nop = nay - (z % 9) * 864e5 - z * 6e5, dur = 420 + Math.floor(R() * 1200), id = 'RDEMO' + z;
    const rec = { id, mode: 'test', topic, topicName: topicName(topic, 'vi'), lang: 'vi', name: h.name, sbd: h.sbd, lop: h.lop, truong: T1, free: false, khongTinh: false, score: gr.score, score10: gr.score10, p1: gr.p1, p2: gr.p2, p3: gr.p3, dur, startAt: new Date(nop - dur * 1000).toISOString(), submitAt: new Date(nop).toISOString(), warns: z % 11 ? 0 : 1, auto: '', schoolId: 'demo1', examSchool: 'APP', examOwner: '', examId: '', enPts: 0, paper: items.map(x => [x.t, x.p, x.i, x.en ? 1 : 0]), ord: ex.ord, ans: ex.ans, key: 'demo' + z, app: 'ai' };
    DEMO_GHI('results/' + id, { app: 'ai', json: JSON.stringify(rec), topic, mode: 'test', score: rec.score, school: 'demo1', examSchool: 'APP', examOwner: '' }); DEMO_GHI('board/' + id, { topic, mode: 'test', key: rec.key, score: rec.score, dur, lop: h.lop, truong: T1 }); });
}

/* ---------- bật demo sau khi nạp xong phần mềm (gọi trước khoiDong) ---------- */
window.DEMO_SAU = () => {
  if (!window.DEMO) return;
  if (!DEMO_CO_DL()) demoDuLieu();
  CITY.save({ localId: 'demo', email: 'giamkhao@demo.vn', idToken: 'demo', refreshToken: 'demo', expiresIn: 360000 }); sessionStorage.setItem('HTAI_city_ok', 'demo');
  CITY.PROF = { name: 'Ban giám khảo', school: '*', role: 'super', approved: true }; ADMIN_OK = true; ADMIN_LV = 2; KX_HAN = Infinity;
  cityReauth = async w => confirmBox('🛡 Xác nhận thay đổi (demo)', w + '<br><small>Chỉ thay đổi dữ liệu mẫu trên máy này.</small>', 'Đồng ý');
  /* máy quét: điện thoại khác không vào được kho mẫu của máy này → giả lập 4 điện thoại */
  NM.hopQR = S => { modal('demoMay', `🤖 Giả lập ${S.may} điện thoại quét`, `<p>Bản demo dùng dữ liệu mẫu trên máy này nên điện thoại khác không vào được. Bấm nút dưới đây để xem <b>${S.may} điện thoại ảo</b> cùng quét: số đã quét tăng dần, bảng 🟩 đã quét / 🟥 chưa quét đổi màu ngay.</p><p>Muốn quét thẻ giấy bằng camera của chính máy này: bấm <b>📷 Quét thẻ</b>.</p>`, `<button class="btn ghost" onclick="closeModal('demoMay')">Đóng</button><button class="btn main" id="dmGo">🤖 Cho điện thoại ảo quét</button>`, true);
    $('#dmGo').onclick = () => { closeModal('demoMay'); BANG_HS = true; capNhatDK(S); demoQuet(S); toast('🤖 Điện thoại ảo sẽ quét ở mỗi câu khi mở nhận thẻ'); }; };
  const thanh = document.createElement('div'); thanh.id = 'demoBar'; thanh.innerHTML = '🧑‍⚖️ <b>TÀI KHOẢN DEMO – Ban giám khảo</b> · đủ mọi quyền · dữ liệu mẫu, không ảnh hưởng dữ liệu thật <button id="dmLai">↺ Làm mới dữ liệu</button><button id="dmRa">Thoát demo</button>'; document.body.prepend(thanh);
  $('#dmLai').onclick = () => { DEMO_XOA(); location.replace(location.pathname); };
  $('#dmRa').onclick = () => { DEMO_XOA(); sessionStorage.removeItem(DEMO_CO); location.replace(location.pathname); };
};
let DEMO_T = null;
function demoQuet(S) {
  clearInterval(DEMO_T); const mine = [0, 1, 2, 3].map(() => ({})), diem = {};
  DEMO_T = setInterval(async () => {
    if (NM._S !== S || !document.getElementById('ttDK')) return clearInterval(DEMO_T);
    if (S.kind === 'rcv' && S.phase !== 'mo') return; const k = S.k, L = dsBang(S).map(o => o.r.id), n = S.may || 1;
    const st = S.steps ? S.steps[k] : null, q = S.qs[st ? st.qi : k], P = st && q.p === 'tf' ? 'AB' : 'ABCD', dung = st ? st.key : rcvKey(S, k);
    for (let m = 0; m < n; m++) { const c = mine[m][k] = mine[m][k] || {}, vung = L.filter((_, i) => Math.floor(i * n / L.length) === m), con = vung.filter(i => !c[i] && diem[k + ':' + i] !== 0);
      con.slice(0, Math.max(3, Math.ceil(vung.length / 7))).forEach(i => { if (Math.random() < .03) { diem[k + ':' + i] = 0; return; } c[i] = dung && Math.random() < .85 ? dung : P[Math.floor(Math.random() * P.length)]; });
      const kk = {}; [k - 1, k].forEach(x => { if (mine[m][x]) kk[x] = mine[m][x]; });
      await CITY.patch(NM.doc(S), { ['d' + (m + 1)]: JSON.stringify({ dev: 'ao' + m + S.id, ten: 'Điện thoại ảo ' + (m + 1), t: Date.now(), k: kk }) }, 'demo').catch(() => {}); }
  }, 900);
}

/* ---------- đăng nhập demo ---------- */
function moDemo() {
  if (window.DEMO) return toast('Đang ở tài khoản demo – mọi mục đều đã mở');
  modal('dmLogin', '🧑‍⚖️ Ban giám khảo – tài khoản demo', `<p>Tài khoản demo mở <b>đủ quyền Học sinh, Giáo viên, Quản trị</b> trên dữ liệu mẫu.</p><form onsubmit="return false" class="form-grid"><label>Tài khoản<input id="dmU" autocomplete="off" autocapitalize="none" value="giamkhao"></label><label>Mật khẩu<input id="dmP" type="password" autocomplete="off"></label></form><div class="fb" id="dmFb"></div>`, `<button class="btn ghost" onclick="closeModal('dmLogin')">Đóng</button><button class="btn main" id="dmVao">Vào xem</button>`, true);
  const go = async () => { const u = $('#dmU').value.trim().toLowerCase(), p = $('#dmP').value.trim().toUpperCase(); if (!p) return feedback($('#dmFb'), 'bad', 'Nhập mật khẩu.'); $('#dmVao').disabled = true; let ok = false;
    try { ok = u === DEMO_TK.u && coSubtle() && sameStr(await pbkdf2Hex(p, DEMO_TK.s, DEMO_TK.i), DEMO_TK.h); } catch (_) {}
    if (!ok) { $('#dmVao').disabled = false; return feedback($('#dmFb'), 'bad', '✘ Sai tài khoản hoặc mật khẩu demo.'); }
    sessionStorage.setItem(DEMO_CO, '1'); location.replace(location.pathname); };
  $('#dmVao').onclick = go; $('#dmP').onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => $('#dmP') && $('#dmP').focus(), 60);
}
