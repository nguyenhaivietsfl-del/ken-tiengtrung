/* KEN – Giám sát khi đang học/làm bài: cảnh báo khi thoát tab, chuyển ứng dụng, mở cửa sổ khác,
   chia đôi / thu nhỏ màn hình, sao chép nội dung, hoặc đóng/tải lại trang.
   Cấu hình trước khi nạp:
   window.KEN_GUARD = { active: function(){ return true khi đang học/làm bài }, record: function(kind){ ghi vi phạm, trả về số lần hôm nay } } */
(function () {
  var C = window.KEN_GUARD || {};
  if (!C.active) return;
  var isTouch = /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  var away = false, lastWarn = 0, splitOn = false;
  function active() { try { return !!C.active(); } catch (e) { return false; } }
  function typing() { var a = document.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
  var css = document.createElement('style');
  css.textContent = '.kg-modal{position:fixed;inset:0;background:rgba(40,0,0,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px}' +
    '.kg-card{background:#fff;color:#111;border:3px solid #d64545;border-radius:16px;max-width:440px;width:100%;padding:18px;font-family:inherit;box-shadow:0 10px 40px rgba(0,0,0,.35)}' +
    '.kg-card h2{color:#d64545;margin:0 0 8px;font-size:20px}.kg-card p{margin:6px 0;font-size:15px;line-height:1.5}' +
    '.kg-card button{margin-top:12px;width:100%;padding:12px;border:0;border-radius:12px;background:#d64545;color:#fff;font-weight:800;font-size:15px;cursor:pointer}' +
    '.kg-badge{position:fixed;right:10px;bottom:10px;z-index:9000;background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;border-radius:20px;padding:4px 10px;font-size:11.5px;font-weight:700;display:none}';
  document.head.appendChild(css);
  var badge = document.createElement('div'); badge.className = 'kg-badge'; badge.textContent = '🔒 Đang giám sát: không rời trang';
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(badge); });
  setInterval(function () { badge.style.display = active() ? 'block' : 'none'; }, 1000);
  function warn(kind) {
    var now = Date.now(); if (now - lastWarn < 1500) return; lastWarn = now;
    var n = 0; try { n = C.record ? C.record(kind) : 0; } catch (e) {}
    var old = document.querySelector('.kg-modal'); if (old) old.remove();
    var m = document.createElement('div'); m.className = 'kg-modal';
    m.innerHTML = '<div class="kg-card"><h2>⚠️ Cảnh báo vi phạm</h2><p>Em vừa <b>' + kind + '</b> trong lúc đang học / làm bài.</p>' +
      '<p>Khi đang học và làm bài, <b>không được thoát tab, mở tab hoặc cửa sổ khác, chuyển ứng dụng, chia đôi hay thu nhỏ màn hình</b>.</p>' +
      (n ? '<p>Số lần vi phạm hôm nay: <b style="color:#d64545">' + n + '</b>. Thông tin này được ghi vào báo cáo gửi giáo viên.</p>' : '<p>Thông tin này được ghi vào báo cáo gửi giáo viên.</p>') +
      '<button>Em đã hiểu, làm bài tiếp</button></div>';
    m.querySelector('button').onclick = function () { m.remove(); checkSplit(true); };
    document.body.appendChild(m);
  }
  /* 1. Thoát tab / chuyển tab / chuyển ứng dụng / khoá màn hình */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (active()) away = true; }
    else if (away) { away = false; warn('rời khỏi trang (chuyển tab, mở tab mới hoặc chuyển sang ứng dụng khác)'); }
  });
  /* 2. Chuyển sang cửa sổ khác (máy tính) */
  window.addEventListener('blur', function () {
    if (isTouch) return;
    setTimeout(function () { if (!document.hidden && !document.hasFocus() && !typing() && active() && !document.querySelector('iframe:focus')) warn('chuyển sang cửa sổ khác'); }, 500);
  });
  /* 3. Chia đôi màn hình / thu nhỏ cửa sổ */
  function isSplit() {
    var sw = screen.availWidth || screen.width, sh = screen.availHeight || screen.height, w = window.innerWidth, h = window.innerHeight;
    if (!sw || !sh) return false;
    if (isTouch) {
      if (typing()) return false;
      var portrait = sh >= sw;
      var sW = Math.min(sw, sh), sH = Math.max(sw, sh), wW = portrait ? w : h, wH = portrait ? h : w;
      return portrait ? (h < sH * 0.58 || w < sW * 0.8) : (w < Math.max(sw, sh) * 0.6);
    }
    return w < sw * 0.62 || h < sh * 0.5;
  }
  function checkSplit(force) {
    if (!active()) { splitOn = false; return; }
    var s = isSplit();
    if (s && (!splitOn || force)) { splitOn = true; if (!force) warn('chia đôi màn hình hoặc thu nhỏ cửa sổ trình duyệt'); }
    else if (!s) splitOn = false;
  }
  var rt = null;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { checkSplit(false); }, 700); });
  setInterval(function () { if (active() && !document.querySelector('.kg-modal')) checkSplit(false); else if (!active()) splitOn = false; }, 3000);
  /* 4. Sao chép nội dung / chuột phải khi đang làm bài */
  document.addEventListener('copy', function (e) { if (active() && !typing()) { e.preventDefault(); warn('sao chép nội dung bài'); } });
  document.addEventListener('contextmenu', function (e) { if (active() && !typing()) e.preventDefault(); });
  /* 5. Đóng / tải lại trang khi đang làm bài */
  window.addEventListener('beforeunload', function (e) { if (active()) { e.preventDefault(); e.returnValue = 'Em đang làm bài – rời trang sẽ mất kết quả.'; return e.returnValue; } });
})();
