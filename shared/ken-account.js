/* KEN – Tài khoản học viên bằng email + STT (dùng chung cho mọi web luyện tập của KEN)
   - Học viên nhập email + chọn STT (1–100) ở màn hình thông tin.
   - Tiến trình học (lưu trong trình duyệt) được tự động sao lưu lên Google Sheet "KEN Learning Tracker" theo email.
   - Sang máy khác / trình duyệt khác: nhập email → "Khôi phục" là vào học tiếp, không phải nhập lại thông tin.
   Cấu hình trước khi nạp file này:
   window.KEN_ACCT = { app: 'dest', student: 'kd_student', keys: ['kd_'], skip: ['kd_demo_'] }  */
(function () {
  var C = window.KEN_ACCT || {}, URL = window.KEN_TRACK_URL || '';
  if (!C.app || !C.student || !URL) return;
  var keys = C.keys || [], skip = (C.skip || []).concat(['ken_sync_']);
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function getSt() { try { return JSON.parse(localStorage.getItem(C.student) || 'null'); } catch (e) { return null; } }
  function setSt(s) { try { localStorage.setItem(C.student, JSON.stringify(s)); } catch (e) {} if (window.student && s) { window.student.email = s.email; window.student.stt = s.stt; } }
  function mine(k) { return keys.some(function (p) { return k.indexOf(p) === 0; }) && !skip.some(function (p) { return k.indexOf(p) === 0; }); }
  function collect() { var o = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && mine(k)) o[k] = localStorage.getItem(k); } return o; }
  function post(body, keep) {
    return fetch(URL, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, keepalive: !!keep, redirect: 'follow' })
      .then(function (r) { return r.json(); });
  }
  function teacher(s) { return !s || s.sid === '__teacher__' || /[?&]preview=1/.test(location.search); }
  function toast(t) {
    var d = document.createElement('div'); d.className = 'kacc-toast'; d.textContent = t; document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 3200);
  }
  var css = document.createElement('style');
  css.textContent = '.kacc-box{border:1.5px dashed #0f766e;border-radius:12px;padding:10px 12px;margin:0 0 14px;background:rgba(15,118,110,.06);font-size:14px}' +
    '.kacc-box b{color:#0f766e}.kacc-row{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}.kacc-row input{flex:1 1 180px;min-width:0;padding:9px 10px;border:1px solid #cbd5e1;border-radius:9px;font-size:15px}' +
    '.kacc-row button,.kacc-btn{padding:9px 14px;border:0;border-radius:9px;background:#0f766e;color:#fff;font-weight:700;cursor:pointer;font-size:14px}' +
    '.kacc-msg{font-size:13px;margin-top:6px;min-height:1em}.kacc-msg.err{color:#b91c1c}.kacc-msg.ok{color:#15803d}' +
    '.kacc-f{display:grid;grid-template-columns:1fr 110px;gap:10px;margin:6px 0 4px}.kacc-f label{display:block;font-size:14px;font-weight:600}.kacc-f input,.kacc-f select{width:100%;box-sizing:border-box;margin-top:4px;padding:9px 10px;border:1px solid #cbd5e1;border-radius:9px;font-size:15px;background:#fff}' +
    '.kacc-note{font-size:12px;opacity:.75;margin:2px 0 10px}' +
    '.kacc-chip{position:fixed;left:10px;bottom:10px;z-index:9000;background:#0f766e;color:#fff;border-radius:20px;padding:5px 10px;font-size:11px;opacity:.9;box-shadow:0 2px 8px rgba(0,0,0,.2);cursor:pointer;max-width:70vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.kacc-toast{position:fixed;left:50%;bottom:56px;transform:translateX(-50%);background:#111827;color:#fff;padding:9px 14px;border-radius:10px;font-size:14px;z-index:9999;max-width:90vw}' +
    '.kacc-modal{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9998;display:flex;align-items:center;justify-content:center;padding:14px}.kacc-card{background:#fff;color:#111;border-radius:14px;max-width:420px;width:100%;padding:18px}' +
    '.kacc-card h3{margin:0 0 6px;font-size:18px}';
  document.head.appendChild(css);

  function sttSelect(v) { var h = '<select name="kstt"><option value="">– Chọn –</option>'; for (var i = 1; i <= 100; i++) h += '<option' + (+v === i ? ' selected' : '') + '>' + i + '</option>'; return h + '</select>'; }

  /* ---------- Khôi phục theo email ---------- */
  function restore(email, msg, btn) {
    email = String(email || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) { msg.className = 'kacc-msg err'; msg.textContent = 'Email chưa đúng.'; return; }
    msg.className = 'kacc-msg'; msg.textContent = '⏳ Đang tìm tài khoản…'; if (btn) btn.disabled = true;
    post({ action: 'acct_load', app: C.app, email: email }).then(function (r) {
      if (btn) btn.disabled = false;
      if (!r || !r.ok) throw new Error(r && r.error || 'Lỗi máy chủ');
      if (!r.found) { msg.className = 'kacc-msg err'; msg.textContent = 'Chưa có tiến trình lưu với email này ở web này. Hãy điền thông tin bên dưới để bắt đầu (nhớ ghi email).'; var f = $('input[name=kemail]'); if (f) f.value = email; return; }
      var data = r.data || {};
      for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (k && mine(k)) localStorage.removeItem(k); }
      Object.keys(data).forEach(function (k) { if (mine(k)) try { localStorage.setItem(k, data[k]); } catch (e) {} });
      var s = getSt() || r.profile || null; if (s) { s.email = email; if (!s.stt && r.profile) s.stt = r.profile.stt; try { localStorage.setItem(C.student, JSON.stringify(s)); } catch (e) {} }
      msg.className = 'kacc-msg ok'; msg.textContent = '✅ Đã khôi phục tiến trình của ' + ((s && s.name) || email) + '. Đang vào học…';
      setTimeout(function () { location.reload(); }, 700);
    }).catch(function (e) { if (btn) btn.disabled = false; msg.className = 'kacc-msg err'; msg.textContent = 'Không kết nối được (' + e.message + '). Thử lại sau.'; });
  }

  /* ---------- Gắn vào form thông tin học viên ---------- */
  var pending = null;
  function enhance(form) {
    if (form.dataset.kacc) return; form.dataset.kacc = '1';
    var s = getSt() || {}, btn = form.querySelector('button[type=submit],button:not([type]),input[type=submit]');
    var box = document.createElement('div'); box.className = 'kacc-box';
    box.innerHTML = '<b>📧 Đã từng học? Đăng nhập bằng email</b><div class="kacc-note" style="margin:2px 0 0">Nhập email đã dùng để lấy lại thông tin và tiến trình học, không phải điền lại.</div>' +
      '<div class="kacc-row"><input type="email" class="kacc-em" placeholder="email@gmail.com" autocomplete="email" inputmode="email"><button type="button" class="kacc-go">Khôi phục</button></div><div class="kacc-msg"></div>';
    var head = form.querySelector('h2,h3'); if (head && head.nextSibling) form.insertBefore(box, head.nextSibling); else form.insertBefore(box, form.firstChild);
    box.querySelector('.kacc-go').onclick = function () { restore(box.querySelector('.kacc-em').value, box.querySelector('.kacc-msg'), this); };
    box.querySelector('.kacc-em').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); box.querySelector('.kacc-go').click(); } };
    var f = document.createElement('div');
    f.innerHTML = '<div class="kacc-f"><label>Email <small>(để lưu tiến trình)</small><input type="email" name="kemail" autocomplete="email" inputmode="email" placeholder="email@gmail.com" value="' + esc(s.email || '') + '"></label>' +
      '<label>STT <small>(điểm danh)</small>' + sttSelect(s.stt) + '</label></div><div class="kacc-note">STT = số thứ tự của em trong danh sách lớp. Có email thì sang máy khác chỉ cần nhập email là học tiếp.</div><div class="kacc-msg err kacc-ferr"></div>';
    var anchor = btn ? (btn.closest('.row,.actions') && btn.closest('.row,.actions').parentNode === form ? btn.closest('.row,.actions') : btn) : null;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(f, anchor); else form.appendChild(f);
  }
  document.addEventListener('submit', function (e) {
    var form = e.target; if (!form || !form.dataset || !form.dataset.kacc) return;
    var em = form.querySelector('input[name=kemail]'), st = form.querySelector('select[name=kstt]'), err = form.querySelector('.kacc-ferr');
    var email = (em.value || '').trim().toLowerCase(), stt = st.value;
    if (!stt) { e.preventDefault(); e.stopImmediatePropagation(); err.textContent = 'Em chưa chọn STT.'; st.focus(); return; }
    if (email && !EMAIL_RE.test(email)) { e.preventDefault(); e.stopImmediatePropagation(); err.textContent = 'Email chưa đúng (VD: ten@gmail.com) – hoặc để trống.'; em.focus(); return; }
    err.textContent = ''; pending = { email: email, stt: +stt };
    setTimeout(applyPending, 30); setTimeout(applyPending, 400);
  }, true);
  function applyPending() {
    if (!pending) return; var s = getSt(); if (!s) return;
    s.email = pending.email; s.stt = pending.stt; setSt(s); pending = null; chip(); backup(true);
  }

  /* ---------- Hỏi bổ sung cho học viên cũ ---------- */
  var asked = false;
  function askMissing() {
    var s = getSt(); if (asked || teacher(s) || !s || (s.stt && s.email !== undefined) || $('.kacc-modal') || document.querySelector('form[data-kacc]')) return;
    asked = true;
    var m = document.createElement('div'); m.className = 'kacc-modal';
    m.innerHTML = '<div class="kacc-card"><h3>📋 Bổ sung STT & email</h3><div class="kacc-note">Chọn STT điểm danh của em. Ghi email để tiến trình học được lưu lên mạng – đổi máy chỉ cần nhập email là học tiếp.</div>' +
      '<form><div class="kacc-f"><label>Email<input type="email" name="kemail" inputmode="email" placeholder="email@gmail.com" value="' + esc(s.email || '') + '"></label><label>STT' + sttSelect(s.stt) + '</label></div>' +
      '<div class="kacc-msg err kacc-ferr"></div><div class="kacc-row" style="justify-content:flex-end"><button type="button" class="kacc-btn" style="background:#64748b" data-x>Để sau</button><button class="kacc-btn">Lưu</button></div></form></div>';
    document.body.appendChild(m);
    m.querySelector('[data-x]').onclick = function () { m.remove(); };
    m.querySelector('form').onsubmit = function (e) {
      e.preventDefault(); var em = this.kemail.value.trim().toLowerCase(), st = this.kstt.value, er = m.querySelector('.kacc-ferr');
      if (!st) { er.textContent = 'Em chưa chọn STT.'; return; }
      if (em && !EMAIL_RE.test(em)) { er.textContent = 'Email chưa đúng.'; return; }
      var s2 = getSt(); if (!s2) return m.remove(); s2.stt = +st; s2.email = em; setSt(s2); m.remove(); chip(); backup(true);
      if (window.KT && KT.sync) try { KT.sync(300); } catch (x) {}
    };
  }

  /* ---------- Sao lưu tự động ---------- */
  var lastHash = '', busy = false, lastOk = 0;
  function hash(str) { var h = 0; for (var i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) | 0; } return h + ':' + str.length; }
  function backup(force, keep) {
    var s = getSt(); if (teacher(s) || !s || !s.email || busy) return;
    var data = collect(), str = JSON.stringify(data), h = hash(str);
    if (!force && h === lastHash) return;
    if (str.length > 400000) return;
    busy = true;
    post({ action: 'acct_save', app: C.app, email: s.email, profile: { name: s.name, sid: s.sid, cls: s.cls, school: s.school || '', teacher: s.teacher || '', stt: s.stt || '' }, data: data }, keep)
      .then(function (r) { busy = false; if (r && r.ok) { lastHash = h; lastOk = Date.now(); chip(); } })
      .catch(function () { busy = false; });
  }
  setInterval(function () { backup(false); }, 60000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') backup(false, true); });

  /* ---------- Nút trạng thái ---------- */
  function chip() {
    var s = getSt(), c = $('.kacc-chip');
    if (teacher(s) || !s || document.querySelector('form[data-kacc]')) { if (c) c.remove(); return; }
    if (!c) { c = document.createElement('div'); c.className = 'kacc-chip'; document.body.appendChild(c); c.onclick = function () { var x = getSt(); if (x && x.email) { backup(true); toast('☁️ Đang lưu tiến trình cho ' + x.email); } else { asked = false; askMissing(); } }; }
    c.textContent = s.email ? '☁️ ' + (s.stt ? 'STT ' + s.stt + ' · ' : '') + (lastOk ? 'đã lưu ' + new Date(lastOk).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : s.email) : '☁️ Chưa có email – bấm để lưu tiến trình';
  }

  function scan() {
    document.querySelectorAll('form').forEach(function (f) { if (f.querySelector('input[name=sid]') && f.querySelector('input[name=cls]') && f.querySelector('input[name=name]') && !f.closest('.kacc-modal')) enhance(f); });
    chip();
    var s = getSt(); if (s && !document.querySelector('form[data-kacc]')) setTimeout(askMissing, 1500);
  }
  new MutationObserver(function () { clearTimeout(scan.t); scan.t = setTimeout(scan, 120); }).observe(document.body, { childList: true, subtree: true });
  scan(); setTimeout(function () { backup(false); }, 5000);
  window.KEN_ACCT_API = { backup: backup, restore: restore };
})();
