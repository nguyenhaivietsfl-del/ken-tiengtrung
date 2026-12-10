/* KEN – cấu hình dùng chung cho các web luyện tập (Oxford 3000, Tiếng Pháp, KEN SCHOOL) và Khu vực giáo viên.
   Dán link Web App của Apps Script "KEN Learning Tracker" vào giữa hai dấu nháy bên dưới. */
/* Gợi ý tên giáo viên khi học viên đăng nhập (vẫn có thể gõ tên khác) */
window.KEN_TEACHERS = ['Thầy Việt'];
window.KEN_TRACK_URL = 'https://script.google.com/macros/s/AKfycbwSvwZlCAAX-jzfQi1T3S18JYqoJpKCWSIbtofR8sdUM1_dNZVttEu3EOKJo_Xx5BGQtw/exec';

/* ===== Danh sách trường – lớp gợi ý khi đăng nhập (dùng chung mọi web KEN) ===== */
window.KEN_SCHOOL_LIST = ['Trường Ngoại ngữ – ĐH Thái Nguyên', 'KEN CLASSES', 'THPT Võ Nguyên Giáp', 'THPT Tức Tranh – xã Vô Tranh'];
window.KEN_CLASSES = (function () {
  var vng = [], ken = [], sfl = [], ttr = [], s = ['I', 'I1', 'D', 'D1', 'D2', 'T', 'H', 'P', 'K', 'K01', 'K02', 'D01', 'D02'];
  [10, 11, 12].forEach(function (g) { s.forEach(function (x) { vng.push(g + x); }); });
  [10, 11, 12].forEach(function (g) { for (var a = 1; a <= 8; a++) ttr.push(g + 'A' + a); });
  for (var i = 13; i <= 30; i++) ken.push('KEN A' + i);
  for (var j = 1; j <= 3; j++) sfl.push(['SPA ' + j, 'Sư phạm Anh']);
  'ABCDEFGHIJKLMNO'.split('').forEach(function (c, i) { sfl.push(['NNA ' + c, '(NNA' + (i + 1) + ') – Ngôn ngữ Anh']); });
  return { vng: vng, ken: ken, sfl: sfl, ttr: ttr };
})();
window.KEN_SCHOOL_KIND = function (s) { s = String(s || '').toLowerCase(); return /t[uứ]c tranh|v[oô] tranh/.test(s) ? 'ttr' : /gi[aá]p|vng/.test(s) ? 'vng' : /ken/.test(s) ? 'ken' : /ngo[aạ]i ng[uữ]|sfl|đhtn|dhtn|th[aá]i nguy[eê]n/.test(s) ? 'sfl' : ''; };
(function () {
  function fill(dl, arr) { dl.innerHTML = arr.map(function (x) { var v = typeof x === 'string' ? x : x[0], l = typeof x === 'string' ? '' : x[1]; return '<option value="' + v + '"' + (l ? ' label="' + v + (l[0] === '(' ? ' ' : ' – ') + l + '"' : '') + '>'; }).join(''); }
  function enhance(form) {
    if (!form || form.__kcls) return; var sc = form.querySelector('input[name=school],select[name=school]'), cl = form.querySelector('input[name=cls]'); if (!sc || !cl) return; var isSel = sc.tagName === 'SELECT';
    form.__kcls = 1;
    var dls = document.createElement('datalist'); dls.id = 'kenSchList' + Math.random().toString(36).slice(2, 7);
    var old = sc.list ? Array.prototype.map.call(sc.list.options, function (o) { return o.value; }) : [];
    var all = window.KEN_SCHOOL_LIST.slice(); old.forEach(function (o) { if (all.indexOf(o) < 0 && !window.KEN_SCHOOL_KIND(o)) all.push(o); }); fill(dls, all);
    var dlc = document.createElement('datalist'); dlc.id = dls.id + 'c'; form.appendChild(dls); form.appendChild(dlc);
    if (!isSel) sc.setAttribute('list', dls.id); cl.setAttribute('list', dlc.id); cl.setAttribute('autocomplete', 'off');
    var pk = document.createElement('select'); pk.className = cl.className; pk.style.cssText = 'margin-top:6px;display:none;font-weight:600;color:#2b3a8c;background:#eef2ff';
    cl.parentNode.insertBefore(pk, cl.nextSibling);
    pk.addEventListener('change', function () { if (pk.value) { cl.value = pk.value; try { cl.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} } });
    var lastK = null;
    function upd() { var k = window.KEN_SCHOOL_KIND(sc.value); fill(dlc, k ? window.KEN_CLASSES[k] : []);
      if (k !== lastK) { lastK = k; var L = k ? window.KEN_CLASSES[k] : []; pk.innerHTML = '<option value="">▼ Bấm để chọn lớp (' + L.length + ' lớp)</option>' + L.map(function (x) { var v = typeof x === 'string' ? x : x[0], l = typeof x === 'string' ? '' : x[1]; return '<option value="' + v + '">' + v + (l ? (l[0] === '(' ? ' ' : ' – ') + l : '') + '</option>'; }).join(''); pk.style.display = L.length ? '' : 'none'; }
      pk.value = ''; Array.prototype.forEach.call(pk.options, function (o) { if (o.value && o.value === cl.value) pk.value = o.value; }); cl.placeholder = k === 'vng' ? 'VD: 10D1, 11K01, 12I' : k === 'ttr' ? 'VD: 10A1, 11A5, 12A8' : k === 'ken' ? 'VD: KEN A20' : k === 'sfl' ? 'VD: SPA 2 · NNA K (= NNA11)' : cl.placeholder; }
    /* HS gõ số lớp (NN11, NNA 11, NNA11) → đổi sang chữ: NNA K (A=1, B=2 … K=11, L=12) */
    cl.addEventListener('change', function () { if (window.KEN_SCHOOL_KIND(sc.value) !== 'sfl') return; var m = String(cl.value).trim().match(/^NNA?\s*-?\s*(\d{1,2})$/i); if (m && +m[1] >= 1 && +m[1] <= 15) { cl.value = 'NNA ' + 'ABCDEFGHIJKLMNO'[+m[1] - 1]; upd(); try { cl.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} } });
    sc.addEventListener('input', upd); sc.addEventListener('change', upd); upd();
  }
  function scan() { var fs = document.querySelectorAll('form'); for (var i = 0; i < fs.length; i++) enhance(fs[i]); }
  if (window.MutationObserver) new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan);
})();
