/* 📷 QUÉT MÃ QR NGAY TRONG PHẦN MỀM (điện thoại giáo viên): camera mở trong Chrome, không phải đi qua Zalo,
   nên ảnh phiếu nằm đúng chỗ, xuất và gửi PDF được. Máy nào không có bộ đọc sẵn thì dùng lib/jsQR.js (giấy phép Apache 2.0). */
const CANH_BAO_ZALO = `<div style="border:3px solid #d00000;background:#fff0f0;color:#b00000;border-radius:12px;padding:12px;display:flex;gap:14px;align-items:center;margin:12px 0;text-align:left;font-size:16px;line-height:1.45"><svg viewBox="0 0 64 64" width="72" height="72" style="flex:none" role="img" aria-label="Cấm"><circle cx="32" cy="32" r="30" fill="#e00000"/><path d="M19 19L45 45M45 19L19 45" stroke="#ffe100" stroke-width="9" stroke-linecap="round"/></svg><div><b>KHÔNG quét mã này bằng Zalo.</b><br>Quét bằng Zalo thì phần mềm chạy bên trong Zalo, <b>không gửi được file PDF và file Excel ra ngoài</b>.<div style="color:#1b5e20;margin-top:6px"><b>✔ Cách đúng:</b> mở phần mềm trên điện thoại bằng <b>Chrome</b> (iPhone: Safari) hoặc biểu tượng ngoài màn hình, bấm <b>📷 Quét mã QR</b>. Dùng máy ảnh của điện thoại cũng được, nếu nó mở bằng Chrome.</div></div></div>`;
const nutQR = id => `<button class="btn warm gvTo" id="${id}" style="width:100%;font-size:20px;padding:14px">📷 Quét mã QR trên máy tính</button>`;
function docQRLib() { return window.jsQR ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/jsQR.js'; s.onload = ok; s.onerror = () => no(new Error('không tải được bộ đọc mã QR')); document.body.appendChild(s); }); }
/* nội dung mã QR → mở đúng chỗ; trả về false nếu không phải mã của phần mềm này */
function moMaQR(t) {
  let u; try { u = new URL(t); } catch (_) { return false; } const goc = p => p.replace(/(index|gv|cham)\.html$/, '').replace(/\/?$/, '/').toLowerCase();
  if (!/^https?:$/.test(u.protocol) || goc(u.pathname) !== goc(location.pathname)) return false;
  const bai = u.searchParams.get('bai'); if (bai) { location.href = location.pathname.replace(/[^/]*$/, '') + 'gv.html?app=gv&bai=' + encodeURIComponent(bai); return true; }
  if (!/^#\w+=/.test(u.hash)) return false; history.replaceState(null, '', location.pathname + location.search + u.hash); deepLink(); return true;
}
/* ctx (nếu có): { loai: 'da' | 'ds', nhan(noi dung) } – quét cho đúng một ô; không có thì tự nhận loại mã */
async function quetQR(ctx, truoc) {
  const tua = ctx ? 'Quét mã QR ' + MA_TEN[ctx.loai] : 'Quét mã QR', gom = maGom();
  if (document.getElementById('qrCam')) return; const el = document.createElement('div'); el.id = 'qrCam'; el.style.cssText = 'position:fixed;inset:0;z-index:2100;background:#111;color:#fff;display:flex;flex-direction:column';
  el.innerHTML = '<div style="display:flex;gap:10px;align-items:center;padding:10px 12px;background:#5a0f63"><b style="flex:1">📷 ' + tua + '</b><label class="btn sm">🖼 Chọn ảnh mã<input type="file" id="qcF" accept="image/*" multiple hidden></label><button class="btn sm" id="qcX">✕ Đóng</button></div><div style="position:relative;flex:1;min-height:0"><video id="qcV" playsinline muted autoplay style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video><div style="position:absolute;left:50%;top:50%;width:min(76vw,52vh);aspect-ratio:1;transform:translate(-50%,-50%);border:4px solid #ffd54a;border-radius:18px;box-shadow:0 0 0 2000px rgba(0,0,0,.35)"></div></div><div id="qcM" style="padding:14px;background:#263238;font-size:17px;line-height:1.45;text-align:center">Đang mở camera…</div>';
  document.body.appendChild(el); document.body.style.overflow = 'hidden'; const v = document.getElementById('qcV'), M = document.getElementById('qcM'); let st = null, dung = false;
  const dong = () => { if (dung) return; dung = true; if (st) st.getTracks().forEach(t => t.stop()); el.remove(); if (!document.querySelector('.ov.show')) document.body.style.overflow = ''; navDrop('qrCam'); }; navPush('qrCam', dong); document.getElementById('qcX').onclick = dong;
  /* xử lí một mã đã đọc; trả về true nếu xong */
  const xuLi = t => { const p = maTach(t);
    if (p) { if (ctx && p.loai !== ctx.loai) { M.innerHTML = `⚠️ Đây là mã <b>${MA_TEN[p.loai]}</b>, không phải ${MA_TEN[ctx.loai]}.`; return false; } const r = gom.them(p); if (!r.xong) { M.innerHTML = `✔ Đã nhận <b>${r.co}/${r.n}</b> mã. Còn thiếu mã số ${r.thieu.slice(0, 8).join(', ')}. Giữ nguyên máy, chờ mã tiếp theo.`; return false; } dong(); setTimeout(async () => { if (!ctx) return maNhanChung(p.loai, r.xong); try { await ctx.nhan(await maLoi(p.loai, r.xong)); } catch (e) { toast('✘ ' + e.message); } }, 60); return true; }
    const chu = (!ctx || ctx.loai === 'da') && maChuDapAn(t); if (chu) { dong(); setTimeout(async () => { try { ctx ? await ctx.nhan({ de: chu }) : await maNhanChung('', { de: chu }); } catch (e) { toast('✘ ' + e.message); } }, 60); return true; }
    if (ctx) { M.innerHTML = `⚠️ Đây không phải mã QR ${MA_TEN[ctx.loai]} của phần mềm này.`; return false; }
    let u = null; try { u = new URL(t); } catch (_) {} if (u && /^#\w+=|[?&]bai=/.test(u.hash || u.search)) { dong(); setTimeout(() => { if (!moMaQR(t)) toast('Mã này của phần mềm khác, không phải ' + document.title); }, 60); return true; }
    M.innerHTML = '⚠️ Đây không phải mã của bài chấm. Hãy đưa đúng mã QR hiện trên máy tính.'; return false; };
  document.getElementById('qcF').onchange = async e => { const F = [...e.target.files]; e.target.value = ''; let doc1 = 0; try { await docQRLib(); } catch (er) { M.textContent = '✘ ' + er.message; return; }
    for (const f of F) { const im = new Image(); im.src = URL.createObjectURL(f); try { await im.decode(); } catch (_) { continue; } finally { URL.revokeObjectURL(im.src); } let r = null; for (const w of [900, 1400, 600]) { const s = Math.min(1, w / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); r = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (r) break; } if (r) { doc1++; if (dung || xuLi(r.data)) return; } }
    if (!doc1) M.innerHTML = '⚠️ Không thấy mã QR trong ảnh. Hãy chọn ảnh rõ, đủ bốn góc mã.'; };
  if (truoc) xuLi(truoc);
  try { st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); if (dung) return st.getTracks().forEach(t => t.stop()); v.srcObject = st; await v.play(); }
  catch (e) { M.innerHTML = e.name === 'NotAllowedError' ? '⛔ Chưa cho phép dùng camera. Bấm biểu tượng bên trái thanh địa chỉ → <b>Quyền</b> → bật <b>Máy ảnh</b>, rồi mở lại.' : 'Máy này không có camera hoặc chưa mở được camera. Hãy bấm <b>🖼 Chọn ảnh mã</b> ở trên.'; return; }
  if (!truoc) M.textContent = 'Đưa mã QR vào khung vàng. Máy tự nhận, không cần bấm chụp.';
  let bo = null; try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) bo = new BarcodeDetector({ formats: ['qr_code'] }); } catch (_) {}
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); let la = '';
  const doc = async () => { if (bo) try { const r = await bo.detect(v); return r.length ? r[0].rawValue : ''; } catch (_) { bo = null; }
    await docQRLib(); const w = v.videoWidth, h = v.videoHeight, k = Math.min(w, h), s = Math.min(1, 900 / k); c.width = c.height = Math.round(k * s); g.drawImage(v, (w - k) / 2, (h - k) / 2, k, k, 0, 0, c.width, c.height); const r = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' }); return r ? r.data : ''; };
  const vong = async () => { if (dung) return; try { const t = v.videoWidth ? await doc() : ''; if (dung) return;
      if (t && t !== la) { la = t; if (navigator.vibrate) navigator.vibrate(80); if (xuLi(t)) return; } }
    catch (e) { M.textContent = '✘ ' + e.message; } setTimeout(vong, 160); }; vong();
}
