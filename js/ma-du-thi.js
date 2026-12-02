/* =====================================================================
   MÃ LÀM BÀI THEO LỚP – chống thi hộ trong bài KIỂM TRA online
   - Giáo viên tạo cho MỖI LỚP một mã 6 kí tự (🔐 Quản trị → Danh sách HS → 🔑 Mã làm bài),
     tải Excel / in phiếu, thông báo mã cho lớp ngay trước giờ kiểm tra.
   - Phần mềm chỉ lưu "dấu vân tay" (băm SHA-256) của mã vào từng học sinh của lớp (trường mh),
     không lưu mã gốc.
   - Lớp đã có mã: học sinh nhập đúng mã → bài được TÍNH ĐIỂM.
     Không nhập mã → vẫn làm được nhưng là bài TỰ DO, KHÔNG TÍNH ĐIỂM (đánh dấu khongTinh trong kết quả).
     Nhập sai mã → báo sai để em nhập lại (hoặc xoá mã để làm tự do).
   - Lớp chưa được tạo mã: làm bài và tính điểm như bình thường.
   ===================================================================== */
const MDT = {
  CHU: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', // bỏ I, O, 0, 1 để học sinh khỏi nhầm
  sinh() { const a = new Uint32Array(6); crypto.getRandomValues(a); return Array.from(a, x => MDT.CHU[x % MDT.CHU.length]).join(''); },
  chuan: m => String(m || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').replace(/I/g, '1'),
  async bam(ma, lop) {
    const t = new TextEncoder().encode('KHTN6-LOP|' + norm(lop || '') + '|' + MDT.chuan(ma));
    if (crypto.subtle) { const h = await crypto.subtle.digest('SHA-256', t); return Array.from(new Uint8Array(h)).slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join(''); }
    let h = 2166136261; for (const b of t) { h ^= b; h = Math.imul(h, 16777619) >>> 0; } return 'f' + h.toString(16); // dự phòng khi trình duyệt không hỗ trợ
  },
  /* dấu vân tay mã của lớp: lấy từ học sinh đã chọn, hoặc từ bất kì học sinh cùng lớp trong danh sách */
  mhLop(rec, roster, lop) {
    if (rec && rec.mh) return { mh: rec.mh, lop: rec.lop };
    const L = norm(lop || (rec && rec.lop) || ''); if (!L) return null;
    const r = (roster || []).find(x => x.mh && norm(x.lop) === L); return r ? { mh: r.mh, lop: r.lop } : null;
  },
  /* Gọi trước khi vào bài Kiểm tra. Trả về { loi } (không cho vào) hoặc { chinhThuc: true/false } */
  async kiem(rec, ma, roster, lop) {
    const c = MDT.mhLop(rec, roster, lop);
    if (!c) return { chinhThuc: true };                      // lớp chưa có mã → làm bình thường
    ma = MDT.chuan(ma);
    if (ma) return (await MDT.bam(ma, c.lop)) === c.mh ? { chinhThuc: true }
      : { loi: `🔑 Mã làm bài không đúng với lớp <b>${esc(c.lop)}</b>. Em xem lại mã giáo viên thông báo (không phân biệt chữ hoa, chữ thường), hoặc xoá trống ô mã để làm bài tự do (không tính điểm).` };
    const ok = await confirmBox('🔑 Làm bài không có mã?', `<p>Lớp <b>${esc(c.lop)}</b> có mã làm bài do giáo viên thông báo. Nếu không nhập mã, em <b>vẫn làm bài được</b> nhưng là <b>bài làm tự do, KHÔNG được tính điểm</b>.</p>`, 'Làm tự do');
    return ok ? { chinhThuc: false } : { loi: '🔑 Em hãy nhập mã làm bài của lớp rồi bấm bắt đầu.' };
  },
  oNhap: () => `<div class="form-grid one mdt"><label>🔑 Mã làm bài của lớp <small>(giáo viên thông báo; không có mã: làm tự do, không tính điểm)</small><input id="sMa" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" placeholder="Ví dụ: K7P2QX"></label></div>`,
  NHAN: 'Tự do – không tính điểm',
  /* Giao diện tạo mã cho giáo viên. list = danh sách học sinh; luu(listMoi) = hàm lưu danh sách */
  moQuanLy(list, luu, tenTruong = '') {
    const lops = [...new Set(list.map(r => r.lop).filter(Boolean))];
    const coMa = lops.filter(l => list.some(r => r.lop === l && r.mh));
    modal('mdtBox', '🔑 Mã làm bài theo lớp – chống thi hộ', `<p>Chọn lớp → bấm <b>Tạo mã</b>: <b>mỗi lớp một mã</b> 6 kí tự. Thông báo mã cho cả lớp ngay trước giờ kiểm tra. <b>Phần mềm chỉ lưu dạng mã hoá</b>, vì vậy hãy <b>tải Excel hoặc in phiếu ngay</b> sau khi tạo (đóng cửa sổ là không xem lại được mã; khi cần thì tạo mã mới).</p>
      <p class="note">Đã có mã: <b>${coMa.length}</b>/${lops.length} lớp${coMa.length ? ' (' + coMa.map(esc).join(', ') + ')' : ''}. Ở lớp có mã, em nào nhập đúng mã thì bài <b>Kiểm tra</b> được tính điểm; không có mã vẫn làm được nhưng là <b>bài tự do, không tính điểm</b>. Luyện tập không cần mã.</p>
      <div class="lopbox" id="mdtL">${lopChecklist(list)}</div><p class="note" id="mdtN"></p>
      <div class="row"><button class="btn main" id="mdtTao">🔑 Tạo mã cho các lớp đã chọn</button><button class="btn ghost" id="mdtXoa">🗑 Xoá mã của các lớp đã chọn</button></div>
      <div class="fb" id="mdtFb"></div><div id="mdtKQ"></div>`, `<button class="btn ghost" onclick="closeModal('mdtBox')">Đóng</button>`, true);
    const box = $('#mdtL'), cnt = () => { const L = lopDaChon(box); $('#mdtN').textContent = L.length ? `Đã chọn ${L.length} lớp · ${list.filter(r => L.includes(r.lop)).length} học sinh` : 'Chưa chọn lớp nào.'; };
    lopChecklistBind(box, cnt); cnt();
    $('#mdtTao').onclick = async () => {
      const L = lopDaChon(box); if (!L.length) return feedback($('#mdtFb'), 'bad', 'Hãy chọn ít nhất một lớp.');
      if (L.some(l => coMa.includes(l)) && !await confirmBox('Tạo mã mới?', 'Một số lớp đã chọn đã có mã. Tạo mã mới thì <b>mã cũ không dùng được nữa</b>.', 'Tạo mã mới')) return;
      const kq = [];
      for (const l of L.sort((a, b) => String(a).localeCompare(String(b), 'vi', { numeric: true }))) {
        const ma = MDT.sinh(), mh = await MDT.bam(ma, l); let n = 0;
        list.forEach(r => { if (r.lop === l) { r.mh = mh; n++; } });
        kq.push({ lop: l, ma, n });
      }
      try { await luu(list); } catch (e) { return feedback($('#mdtFb'), 'bad', '✘ Chưa lưu được: ' + esc(e.message)); }
      L.forEach(l => { if (!coMa.includes(l)) coMa.push(l); });
      feedback($('#mdtFb'), 'good', `✔ Đã tạo mã cho ${kq.length} lớp. <b>Hãy tải Excel hoặc in phiếu ngay.</b>`);
      $('#mdtKQ').innerHTML = `<div class="row"><button class="btn main" id="mdtX">⬇ Tải Excel mã các lớp</button><button class="btn" id="mdtIn">🖨 In phiếu mã (mỗi lớp 1 phiếu)</button></div>
        <div class="adm-wrap"><table class="adm-table" style="min-width:0"><thead><tr><th>STT</th><th>Lớp</th><th>Sĩ số</th><th>Mã làm bài</th></tr></thead><tbody>${kq.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.lop)}</td><td>${x.n}</td><td class="mono"><b>${x.ma}</b></td></tr>`).join('')}</tbody></table></div>`;
      $('#mdtX').onclick = () => download(buildXlsx({ name: 'MaLamBai', title: 'MÃ LÀM BÀI KIỂM TRA THEO LỚP' + (tenTruong ? ' – ' + tenTruong.toUpperCase() : ''), sub: ['Tạo lúc ' + new Date().toLocaleString('vi-VN')], head: ['STT', 'Lớp', 'Sĩ số', 'Mã làm bài'], widths: [6, 10, 8, 16], rows: kq.map((x, i) => [i + 1, x.lop, x.n, x.ma]) }), 'MaLamBai_' + new Date().toISOString().slice(0, 10) + '.xlsx');
      $('#mdtIn').onclick = () => { const w = window.open('', '_blank'); if (!w) return toast('Trình duyệt chặn cửa sổ in – hãy cho phép cửa sổ bật lên');
        w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu mã làm bài</title><style>body{font-family:Arial,sans-serif;margin:10mm}.g{display:grid;grid-template-columns:1fr 1fr;gap:6mm}.p{border:2px dashed #555;padding:6mm;break-inside:avoid;font-size:16px;text-align:center}.m{font:700 40px "Courier New",monospace;letter-spacing:6px;margin:4mm 0}</style></head><body><div class="g">${kq.map(x => `<div class="p"><b>MÃ LÀM BÀI KIỂM TRA – LỚP ${esc(x.lop)}</b><div class="m">${x.ma}</div><small>Không nhập mã: vẫn làm được nhưng là bài tự do, không tính điểm.</small></div>`).join('')}</div><script>print()<\/script></body></html>`); w.document.close(); };
    };
    $('#mdtXoa').onclick = async () => {
      const L = lopDaChon(box); if (!L.length) return feedback($('#mdtFb'), 'bad', 'Hãy chọn lớp cần xoá mã.');
      if (!await confirmBox('Xoá mã làm bài?', `Học sinh ${L.length} lớp đã chọn sẽ làm Kiểm tra không cần mã và vẫn được tính điểm.`, 'Xoá mã')) return;
      list.forEach(r => { if (L.includes(r.lop)) delete r.mh; });
      try { await luu(list); L.forEach(l => { const i = coMa.indexOf(l); if (i >= 0) coMa.splice(i, 1); }); feedback($('#mdtFb'), 'good', '✔ Đã xoá mã của các lớp đã chọn.'); } catch (e) { feedback($('#mdtFb'), 'bad', '✘ ' + esc(e.message)); }
    };
  }
};
