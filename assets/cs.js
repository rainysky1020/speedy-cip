// 딱! 한 달 완성 (신촌 · 중국어) 웹판 보조 기능. 교재 내용은 없다. csq.js 뒤에 읽는다.
//   1) 병음 가리기 · 해석 가리기 [data-act=py] [data-act=ko] — 한자만 보고 읽어 보기
//   2) 간자체 쓰기: 쓰기 연습 그림(.sheet) 위에 펜으로 따라 쓰기 (단추로 켜고 끔: 켜 있는 동안은 그 그림 위에서 화면이 스크롤되지 않음)
//   3) 선생님 도구(body.cs-teacher): 모범 답안 모두 보기 · 전체 다시 풀기
//   4) 학습 기록(이 브라우저): 써 넣은 답 저장·복원, ‘정답 확인’ 기록 → 과 목록에 표시
// 회원판(app.js)은 쪽을 넣을 때마다 window.csApply(view)를 부른다. 정적판은 읽을 때 한 번.
(function () {
  var P = 'ccs.';
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(P + k)); localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) { return null; } }

  // ---------------------------------------------------------------- 1) 병음·해석 가리기
  function hideApply() {
    var py = !!store('nopy'), ko = !!store('noko');
    document.body.classList.toggle('cs-no-py', py);
    document.body.classList.toggle('cs-no-ko', ko);
    document.querySelectorAll('[data-act=py]').forEach(function (b) { b.setAttribute('aria-pressed', String(py)); b.textContent = py ? '병음 보기' : '병음 가리기'; });
    document.querySelectorAll('[data-act=ko]').forEach(function (b) { b.setAttribute('aria-pressed', String(ko)); b.textContent = ko ? '해석 보기' : '해석 가리기'; });
  }

  // ---------------------------------------------------------------- 2) 간자체 따라 쓰기
  function sheets(root) {
    root.querySelectorAll('.sheet').forEach(function (box) {
      if (box.querySelector('canvas')) return;
      var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), on = false, last = null;
      cv.hidden = true;
      box.appendChild(cv);
      var bar = document.createElement('div');
      bar.className = 'sheet-bar';
      bar.innerHTML = '<button type="button" data-w="pen">✎ 따라 쓰기</button><button type="button" data-w="clear">지우기</button>';
      box.after(bar);
      function fit() {
        var r = box.getBoundingClientRect(), k = window.devicePixelRatio || 1;
        if (!r.width) return;
        var keep = cv.width ? ctx.getImageData(0, 0, cv.width, cv.height) : null;
        cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k);
        ctx.setTransform(k, 0, 0, k, 0, 0);
        ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#c0392b'; ctx.lineWidth = Math.max(2.2, r.width / 230);
        if (keep) ctx.putImageData(keep, 0, 0);
      }
      function pt(ev) { var r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
      cv.addEventListener('pointerdown', function (ev) { cv.setPointerCapture(ev.pointerId); last = pt(ev); ev.preventDefault(); });
      cv.addEventListener('pointermove', function (ev) {
        if (!last) return;
        var p = pt(ev); ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); last = p;
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (e) { cv.addEventListener(e, function () { last = null; }); });
      bar.addEventListener('click', function (ev) {
        var b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.w === 'pen') { on = !on; cv.hidden = !on; b.classList.toggle('on', on); b.textContent = on ? '✎ 쓰는 중 (끄기)' : '✎ 따라 쓰기'; if (on) fit(); }
        else { ctx.clearRect(0, 0, cv.width, cv.height); }
      });
      window.addEventListener('resize', function () { if (on) fit(); });
    });
  }

  // ---------------------------------------------------------------- 4) 학습 기록
  function pageKey(root) { var m = root.querySelector('main.book[data-key]'); return m ? m.dataset.key : null; }
  function inputs(sec) { return [].slice.call(sec.querySelectorAll('input.csq-in')); }
  function picks(sec) { return [].slice.call(sec.querySelectorAll('ol.csq-pick > li, .ox[data-ans] button, .pick[data-ans] button')); }
  function save(root) {
    var key = pageKey(root); if (!key) return;
    var data = {};
    root.querySelectorAll('section.pg').forEach(function (sec, i) {
      var ins = inputs(sec).map(function (x) { return x.value; }), on = picks(sec).map(function (x) { return x.classList.contains('on') ? 1 : 0; });
      if (ins.some(Boolean) || on.some(Boolean)) data[i] = { i: ins, p: on };
    });
    store('ans.' + key, data);
  }
  function restore(root) {
    var key = pageKey(root); if (!key) return;
    var data = store('ans.' + key) || {};
    root.querySelectorAll('section.pg').forEach(function (sec, i) {
      var d = data[i]; if (!d) return;
      inputs(sec).forEach(function (x, k) { if (d.i[k]) x.value = d.i[k]; });
      picks(sec).forEach(function (x, k) { if (d.p[k]) x.classList.add('on'); });
    });
  }
  function done(sec) {
    var m = sec.closest('main.book'), key = m && m.dataset.key; if (!key) return;
    var all = store('done') || {}, ch = all[key] || {};
    ch[sec.dataset.src || '?'] = 1; all[key] = ch; store('done', all);
  }
  function progress(root) {
    var all = store('done') || {}, seen = store('seen') || {};
    root.querySelectorAll('a.lesson[data-key]').forEach(function (a) {
      var k = a.dataset.key, tag = a.querySelector('.prog'); if (!tag) return;
      var n = all[k] ? Object.keys(all[k]).length : 0;
      if (n) { tag.textContent = '작문 ' + n + '쪽 확인'; tag.className = 'prog done'; }
      else if (seen[k]) { tag.textContent = '학습함'; tag.className = 'prog seen'; }
    });
  }

  // ---------------------------------------------------------------- 3) 선생님 도구
  function revealAll(root) {
    root.querySelectorAll('section.pg').forEach(function (sec) {
      if (!sec.querySelector('[data-ans]')) return;
      sec.querySelectorAll('[data-ans]').forEach(function (el) {
        var a = (el.dataset.ans || '').split('|')[0];
        if (el.matches('ol.choices')) {
          var want = el.dataset.ans.split(',');
          [].forEach.call(el.children, function (li, k) { li.classList.toggle('on', want.indexOf(String(k + 1)) >= 0); });
        } else if (el.matches('.ox, .pick')) {
          el.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === a); });
        } else { var i = el.querySelector(':scope > input.csq-in'); if (i) i.value = a; }
      });
      var c = sec.querySelector('.csq-check'); if (c) c.click();
    });
  }
  function teacherBar(root) {
    var main = root.querySelector('main.book.cs-ch');
    if (!main || !document.body.classList.contains('cs-teacher') || root.querySelector('.cs-tbar')) return;
    var bar = document.createElement('div');
    bar.className = 'cs-tbar';
    bar.innerHTML = '<span class="lb">선생님</span><button type="button" data-tact="reveal">모범 답안 모두 보기</button>'
      + '<button type="button" data-tact="reset">전체 다시 풀기</button>';
    main.parentNode.insertBefore(bar, main);
  }

  window.csApply = function (root) {
    root = root || document;
    hideApply(); restore(root); sheets(root); teacherBar(root); progress(root);
    var key = pageKey(root);
    if (key) { var seen = store('seen') || {}; seen[key] = Date.now(); store('seen', seen); }
  };

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act=py],[data-act=ko]');
    if (b) { var k = b.dataset.act === 'py' ? 'nopy' : 'noko'; store(k, !store(k)); return hideApply(); }
    var t = ev.target.closest('[data-tact]');
    if (t) {
      var root = t.closest('#view') || document;
      if (t.dataset.tact === 'reveal') revealAll(root);
      if (t.dataset.tact === 'reset') root.querySelectorAll('.csq-reset').forEach(function (r) { r.click(); });
      return;
    }
    var q = ev.target.closest('.csq-check, .csq-reset, ol.csq-pick > li, .ox button, .pick button');
    if (q) setTimeout(function () {
      var root = q.closest('#view') || document;
      if (q.matches('.csq-check')) done(q.closest('section.pg'));
      save(root);
    });
  });
  var timer;
  document.addEventListener('input', function (ev) {
    if (!ev.target.matches('input.csq-in')) return;
    clearTimeout(timer);
    var root = ev.target.closest('#view') || document;
    timer = setTimeout(function () { save(root); }, 400);
  });

  if (!document.getElementById('view')) {
    if (/[?&]teacher\b/.test(location.search)) document.body.classList.add('cs-teacher');
    window.csApply(document);
  } else hideApply();
})();
