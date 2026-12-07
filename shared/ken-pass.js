/* KEN PASS – yêu cầu đạt ≥ 70% cho mọi bài + lưu tiến trình các lần làm để HS chụp gửi GV
   Dùng: KEN_PASS.mount({ app: 'thpt', key: 'id-bai', title: 'Tên bài', pct: 69, st: student, el: phanTuChen })
*/
(function () {
  var NEED = 70;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function k(app, st) { return 'kenpass_' + app + '_' + String((st && (st.sid || st.id || st.name)) || 'guest').toLowerCase(); }
  function load(app, st) { try { return JSON.parse(localStorage.getItem(k(app, st))) || {}; } catch (e) { return {}; } }
  function save(app, st, d) { try { localStorage.setItem(k(app, st), JSON.stringify(d)); } catch (e) {} }
  function now() { var d = new Date(); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear() + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  if (!document.getElementById('kpass-css')) {
    var c = document.createElement('style'); c.id = 'kpass-css';
    c.textContent = '.kpass{margin:14px auto 4px;max-width:640px;border-radius:16px;padding:14px 16px;text-align:left;font-size:15px;line-height:1.5;border:2.5px solid}.kpass.ok{background:linear-gradient(135deg,#ecfdf5,#fefce8);border-color:#16a34a}.kpass.no{background:#fff7ed;border-color:#f97316}' +
      '.kpass .kh{font-size:19px;font-weight:900;margin-bottom:4px}.kpass.ok .kh{color:#15803d}.kpass.no .kh{color:#c2410c}.kpass .kw{font-size:13px;color:#475569}.kpass .kl{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}' +
      '.kpass .kl span{border-radius:999px;padding:3px 10px;font-weight:800;font-size:14px;background:#fee2e2;color:#b91c1c}.kpass .kl span.p{background:#dcfce7;color:#15803d}.kpass .kl span.l{outline:2px solid currentColor}' +
      '.kpass table{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}.kpass td,.kpass th{border:1px solid #e2e8f0;padding:4px 6px;text-align:left}.kpass th{background:#f8fafc}.kpass .cam{display:inline-block;margin-top:8px;font-weight:800;color:#1e3a8a;background:#dbeafe;border-radius:10px;padding:6px 10px}';
    document.head.appendChild(c);
  }
  function record(o) {
    var d = load(o.app, o.st), key = String(o.key || o.title), H = d[key] = d[key] || [];
    var pct = Math.max(0, Math.min(100, Math.round(+o.pct || 0)));
    H.push({ p: pct, t: now() }); if (H.length > 30) H.splice(0, H.length - 30);
    save(o.app, o.st, d); return H;
  }
  function html(o, H) {
    var st = o.st || {}, last = H[H.length - 1], ok = last.p >= NEED, firstPass = -1;
    H.forEach(function (x, i) { if (firstPass < 0 && x.p >= NEED) firstPass = i; });
    var chips = H.map(function (x, i) { return '<span class="' + (x.p >= NEED ? 'p' : '') + (i === H.length - 1 ? ' l' : '') + '">L' + (i + 1) + ': ' + x.p + '%</span>'; }).join('');
    var who = esc(st.name || '') + (st.stt ? ' · STT ' + esc(st.stt) : '') + (st.cls ? ' · Lớp ' + esc(st.cls) : '') + (st.school ? ' · ' + esc(st.school) : '');
    return '<div class="kpass ' + (ok ? 'ok' : 'no') + '"><div class="kh">' + (ok ? '🎉 CHÚC MỪNG BẠN ĐÃ ĐẠT ĐIỂM BÁO CÁO! (≥ ' + NEED + '%)' : '⛔ CHƯA ĐẠT – cần ≥ ' + NEED + '% mới được tính đạt bài này. Làm lại nhé!') + '</div>' +
      '<div><b>' + esc(o.title || '') + '</b></div><div class="kw">👤 ' + who + ' · 🕒 ' + last.t + '</div>' +
      '<div class="kl">' + chips + '</div>' +
      (H.length > 1 ? '<div class="kw">📈 Tiến trình: ' + H.map(function (x, i) { return 'L' + (i + 1) + ' ' + x.p + '%'; }).join(' → ') + (ok ? ' ✅' : '') + '</div>' : '') +
      (ok ? '<div class="cam">📸 Chụp màn hình khung này gửi giáo viên làm báo cáo' + (firstPass < H.length - 1 ? '' : ' (đạt ở lần ' + (firstPass + 1) + ')') + '</div>' : '<div class="kw">Mỗi lần làm lại đều được lưu ở đây – đạt ' + NEED + '% sẽ hiện khung báo cáo để chụp gửi giáo viên.</div>') + '</div>';
  }
  function line(o, H) { var ok = H[H.length - 1].p >= NEED; return (ok ? '🎉 ĐẠT (≥' + NEED + '%)' : '⛔ CHƯA ĐẠT (cần ≥' + NEED + '%)') + ' · Tiến trình: ' + H.map(function (x, i) { return 'L' + (i + 1) + ' ' + x.p + '%'; }).join(' → '); }
  window.KEN_PASS = {
    NEED: NEED,
    /* ghi 1 lần làm + chèn khung kết quả. o.el = phần tử để chèn SAU (mặc định: điểm số đầu tiên trong trang) */
    mount: function (o) {
      try {
        var H = record(o), box = document.createElement('div'); box.innerHTML = html(o, H);
        var el = o.el || document.querySelector(o.after || '.score, .big, .result .score');
        if (el && el.parentNode) el.parentNode.insertBefore(box.firstChild, el.nextSibling); else { var a = document.getElementById('app') || document.body; a.insertBefore(box.firstChild, a.firstChild); }
        if (window.KT && KT.ev && H[H.length - 1].p >= NEED && (H.length === 1 || H[H.length - 2].p < NEED)) KT.ev('pass', (o.title || '') + ' – ĐẠT ≥' + NEED + '%', H[H.length - 1].p, { tries: H.length, history: H.map(function (x) { return x.p; }).join(' → ') });
        return line(o, H);
      } catch (e) { return ''; }
    },
    /* chỉ xem (không ghi thêm lần làm) */
    view: function (o) { var d = load(o.app, o.st), H = d[String(o.key || o.title)]; if (!H || !H.length) return ''; return html(o, H); },
    passed: function (app, st, key) { var H = load(app, st)[String(key)] || []; return H.some(function (x) { return x.p >= NEED; }); }
  };
})();
