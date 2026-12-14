/* جدول رجب: الواجهة.
   الدخول بحسابات منصة الأستاذ محمد رجب (js/cloud.js)، والتقدّم يُحفظ على الجهاز وعلى السحابة معًا. */
(function () {
  'use strict';

  var E = window.RagabEngine;
  var app = document.getElementById('app');
  var USER = null;          // { code, role: student|parent|admin|guest, name, kids }
  var KEY = 'ragabtable.v1';
  var S = E.newState();
  var cur = null;           // الشاشة الحالية: { tap, act, key, again, destroy }
  var loginErr = '';
  var cloudErr = false;

  /* ---------- التخزين والمزامنة ---------- */
  function readLocal(k) {
    try {
      var o = JSON.parse(localStorage.getItem(k) || 'null');
      if (o && o.v === 1) {
        var base = E.newState();
        Object.keys(o).forEach(function (x) { base[x] = o[x]; });
        return base;
      }
    } catch (e) { /* تخزين غير متاح */ }
    return null;
  }
  function writeLocal() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* نكمل */ }
  }
  var pushT = 0;
  function save() {
    S.updatedAt = Date.now();
    writeLocal();
    if (USER && USER.role !== 'guest' && window.RT && RT.ok) {
      clearTimeout(pushT);
      pushT = setTimeout(push, 2500);
    }
  }
  function push() {
    clearTimeout(pushT); pushT = 0;
    if (!USER || USER.role === 'guest' || !window.RT || !RT.ok) return;
    var day = E.today(), c = E.counts(S, day);
    RT.save(USER.code, {
      v: 1, code: USER.code, name: USER.name || S.name || '', role: USER.role,
      colored: c.colored, gold: c.gold, stars: S.stars, streak: E.streakNow(S, day),
      lastDay: S.streak.last, mastered: S.mastered || 0, bossBest: S.bossBest || 0,
      best: S.best.sprint || 0, updatedAt: Date.now(), state: S
    }).then(function () {
      if (cloudErr) { cloudErr = false; var n = document.getElementById('cloudnote'); if (n) n.remove(); }
    }).catch(function (e) {
      console.warn('cloud save', e);
      cloudErr = true;
    });
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && pushT) push();
  });

  /* ---------- أرقام ونصوص ---------- */
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function fmt(n) {
    var s = String(n);
    return S.digits === 'ar' ? s.replace(/\d/g, function (d) { return AR[d]; }) : s;
  }
  function eqDir() { return S.digits === 'ar' ? 'rtl' : 'ltr'; }
  function t(s) {
    return s.replace(/\[\[(.+?)\]\]/g, function (_, x) {
      return '<span class="m" dir="' + eqDir() + '">' + x + '</span>';
    }).replace(/\d/g, function (d) { return S.digits === 'ar' ? AR[d] : d; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function cnt(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return fmt(n) + ' ' + few;
    return fmt(n) + ' ' + many;
  }
  function tiles(n) { return cnt(n, 'بلاطة واحدة', 'بلاطتان', 'بلاطات', 'بلاطة'); }
  function days(n) { return cnt(n, 'يوم واحد', 'يومان', 'أيام', 'يومًا'); }
  function eqHTMLs(a, b, p) { return '<span class="m" dir="' + eqDir() + '">' + fmt(a) + ' × ' + fmt(b) + (p == null ? '' : ' = ' + fmt(p)) + '</span>'; }
  function firstName(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
  function ago(day) {
    if (!day) return 'لم يبدأ';
    var d = E.today() - day;
    if (d <= 0) return 'اليوم';
    if (d === 1) return 'أمس';
    return 'منذ ' + days(d);
  }

  function hint(a, b) {
    if (a > b) { var x = a; a = b; b = x; }
    var p = a * b, n;
    if (b === 10) return t('الضرب في 10 سهل: ضع صفرًا على يمين ' + a + ' فيصير ' + p + '.');
    if (a === 2) return t('الضرب في 2 هو الضعف: [[' + b + ' + ' + b + ' = ' + p + ']].');
    if (a === 5 || b === 5) {
      n = a === 5 ? b : a;
      return t('الضرب في 5 نصف الضرب في 10: نصف ' + (n * 10) + ' هو ' + p + '.');
    }
    if (b === 9) {
      return t('حيلة التسعة: العشرات ' + (a - 1) + ' (أقل من ' + a + ' بواحد) والآحاد ' + (10 - a) +
        '، لأن [[' + (a - 1) + ' + ' + (10 - a) + ' = 9]].');
    }
    if (a === 7 && b === 8) return t('رتّب الأرقام [[5 6 7 8]] فتجدها: [[56 = 7 × 8]].');
    if (a === 6 && b === 6) return t('ردّدها بصوتك: ستة في ستة بستة وثلاثين.');
    if (a === 6 && b === 8) return t('ردّدها بصوتك: ستة في ثمانية بثمانية وأربعين.');
    if (a === 7 && b === 7) return t('[[5 × 7 = 35]] و [[2 × 7 = 14]]، ومجموعهما 49.');
    if (a === 8 && b === 8) return t('هي ضعف [[4 × 8]]: ضعف 32 هو 64.');
    if (a === 4 || b === 4) {
      n = a === 4 ? b : a;
      return t('الضرب في 4 ضعف الضعف: ' + n + ' ثم ' + (2 * n) + ' ثم ' + (4 * n) + '.');
    }
    if (a === 3) return t('خذ الضعف ثم أضف العدد: [[' + (2 * b) + ' + ' + b + ' = ' + p + ']].');
    return t('[[5 × ' + b + ' = ' + (5 * b) + ']] ثم أضف ' + b + ' فيصير ' + p + '.');
  }

  var TRICKS = {
    2: 'جدول 2 هو الضعف: اجمع العدد مع نفسه.',
    3: 'جدول 3: خذ ضعف العدد ثم أضف العدد مرة أخرى.',
    4: 'جدول 4: ضعف الضعف.',
    5: 'جدول 5: نصف العدد بعد ضربه في 10، وآحاد الناتج دائمًا 0 أو 5.',
    6: 'جدول 6: اضرب في 5 ثم أضف العدد مرة. ومع الأعداد الزوجية يكون الآحاد هو العدد نفسه: [[6 × 4 = 24]]، [[6 × 8 = 48]].',
    7: 'جدول 7 يبدو صعبًا، لكن بعد حفظ بقية الجداول لا يبقى منه جديدًا إلا [[7 × 7 = 49]] و [[7 × 8 = 56]].',
    8: 'جدول 8: ضعف، ثم ضعف، ثم ضعف. وبعد كل ما حفظته لا يبقى منه جديدًا إلا [[8 × 8 = 64]].',
    9: 'جدول 9: العشرات أقل من العدد بواحد، ومجموع رقمي الناتج 9.',
    10: 'جدول 10: ضع صفرًا على يمين العدد.'
  };

  /* ---------- صوت ---------- */
  var ac = null;
  function beep(freq, at, dur, type, vol) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol || 0.16, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(at); o.stop(at + dur + 0.03);
  }
  function sfx(name, step) {
    if (!S.sound) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = ac || new AC();
      if (ac.state === 'suspended') ac.resume();
      var n = ac.currentTime;
      if (name === 'ok') { beep(660, n, 0.09); beep(880, n + 0.08, 0.14); }
      else if (name === 'bad') { beep(196, n, 0.26, 'triangle', 0.2); }
      else if (name === 'tap') { beep(520, n, 0.04, 'sine', 0.05); }
      else if (name === 'step') { beep(392 * Math.pow(2, (step || 0) / 12 * 2), n, 0.12, 'triangle', 0.12); }
      else if (name === 'glaze') { beep(523, n, 0.1); beep(659, n + 0.09, 0.1); beep(784, n + 0.18, 0.1); beep(1047, n + 0.27, 0.3); }
      else if (name === 'hoot') {
        for (var h = 0; h < 2; h++) {
          var t0 = n + h * 0.46, d = h ? 0.5 : 0.32, o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter();
          o.type = 'sine'; o.frequency.setValueAtTime(470, t0); o.frequency.linearRampToValueAtTime(405, t0 + d * 0.35); o.frequency.linearRampToValueAtTime(370, t0 + d);
          lfo.frequency.value = 6.5; lg.gain.value = 7; lfo.connect(lg); lg.connect(o.frequency);
          f.type = 'lowpass'; f.frequency.value = 1300;
          g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.16, t0 + 0.06); g.gain.setValueAtTime(0.16, t0 + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
          o.connect(f); f.connect(g); g.connect(ac.destination);
          o.start(t0); lfo.start(t0); o.stop(t0 + d + 0.05); lfo.stop(t0 + d + 0.05);
        }
      }
      else if (name === 'win') { [523, 659, 784, 1047, 1319].forEach(function (f, i) { beep(f, n + i * 0.11, 0.22); }); }
    } catch (e) { /* بدون صوت */ }
  }
  var ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  var TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  function words(n) {
    if (n === 100) return 'مئة';
    if (n <= 10) return ONES[n];
    if (n === 11) return 'أحد عشر';
    if (n === 12) return 'اثنا عشر';
    if (n < 20) return ONES[n - 10] + ' عشر';
    var o = n % 10;
    return o ? ONES[o] + ' و' + TENS[(n - o) / 10] : TENS[n / 10];
  }
  function sayFact(a, b) {
    if (!S.sound || !('speechSynthesis' in window)) return;
    try {
      var v = speechSynthesis.getVoices().filter(function (x) { return /^ar/i.test(x.lang); })[0];
      if (!v) return;
      var u = new SpeechSynthesisUtterance(words(a) + ' في ' + words(b) + ' يساوي ' + words(a * b));
      u.voice = v; u.lang = v.lang; u.rate = 0.9;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* بدون نطق */ }
  }

  /* ---------- البومة (نفس بومة مواقع المعلم محمد رجب، ملف kid/owl.json) ---------- */
  var OWL = { lib: null, json: null, all: [] };
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function owlLib() {
    if (!OWL.lib) OWL.lib = new Promise(function (ok) {
      if (window.lottie) return ok(window.lottie);
      var sc = document.createElement('script');
      sc.src = 'kid/lottie_light.min.js';
      sc.onload = function () { ok(window.lottie || null); };
      sc.onerror = function () { ok(null); };
      document.head.appendChild(sc);
    });
    return OWL.lib;
  }
  function owlData() {
    if (!OWL.json) OWL.json = fetch('kid/owl.json').then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; });
    return OWL.json;
  }
  function mountOwls() {
    OWL.all = OWL.all.filter(function (a) {
      if (a.__el.isConnected) return true;
      try { a.destroy(); } catch (e) { /* لا شيء */ }
      return false;
    });
    var els = document.querySelectorAll('.owl:not(.ld)');
    if (!els.length) return;
    Promise.all([owlLib(), owlData()]).then(function (r) {
      if (!r[0] || !r[1]) return;
      els.forEach(function (el) {
        if (!el.isConnected || el.classList.contains('ld')) return;
        el.classList.add('ld');
        var a = r[0].loadAnimation({ container: el, renderer: 'svg', loop: true, autoplay: !REDUCED, animationData: JSON.parse(r[1]) });
        if (REDUCED) a.addEventListener('DOMLoaded', function () { a.goToAndStop(Math.floor(a.totalFrames * 0.6), true); });
        else a.goToAndPlay(Math.random() * 40, true);
        a.__el = el; OWL.all.push(a);
        el.classList.add('ok');
      });
    });
  }
  var owlT = 0;
  new MutationObserver(function () { clearTimeout(owlT); owlT = setTimeout(mountOwls, 30); })
    .observe(document.body, { childList: true, subtree: true });
  function coach(html, cls) {
    return '<div class="coach' + (cls ? ' ' + cls : '') + '"><span class="owl" aria-hidden="true"></span><p class="bubble">' + html + '</p></div>';
  }

  /* ---------- أجزاء مشتركة ---------- */
  function go(fn) {
    if (cur && cur.destroy) cur.destroy();
    cur = null;
    closeSheet();
    window.scrollTo(0, 0);
    cur = fn() || null;
  }

  function topbar() {
    var who = USER && USER.role !== 'guest'
      ? '<button class="avatar" data-act="account" aria-label="الحساب">' + esc((firstName(USER.name) || USER.code).charAt(0)) + '</button>'
      : USER ? '<button class="chip" data-act="logout">الدخول</button>' : '';
    return '<header class="top">' +
      '<button class="brand" data-act="home"><span class="khatam" aria-hidden="true"></span>جدول رجب</button>' +
      '<div class="tools">' +
      '<button class="chip" data-act="digits" aria-label="تبديل شكل الأرقام">' + (S.digits === 'ar' ? '123' : '١٢٣') + '</button>' +
      '<button class="chip' + (S.sound ? ' on' : ' off') + '" data-act="sound" aria-pressed="' + S.sound + '">الصوت</button>' +
      who + '</div></header>';
  }

  function tileBand(a, b) { return (Math.abs(a - 6) + Math.abs(b - 6)) % 4; }
  var LV_NAME = ['لم تبدأها بعد', 'تتعلمها الآن', 'تتعلمها الآن', 'ملوّنة: حفظتها', 'ملوّنة وفي طريقها للذهب', 'ذهبية: ثبتت في ذاكرتك'];

  function tileHTML(st, a, b, day, still) {
    var f = st.facts[E.key(a, b)], lv = f ? f.lv : 0;
    var due = lv >= 3 && f.due <= day;
    var cls = 'tile c' + tileBand(a, b) + ' lv' + lv + (due ? ' due' : '');
    var label = fmt(a) + ' × ' + fmt(b) + '، ' + LV_NAME[lv] + (due ? '، تحتاج مراجعة' : '');
    var txt = lv > 0 ? fmt(a * b) : '';
    if (still) return '<span class="' + cls + '">' + txt + '</span>';
    return '<button class="' + cls + '" data-act="tile" data-a="' + a + '" data-b="' + b + '" aria-label="' + label + '">' + txt + '</button>';
  }

  function boardHTML(still, st) {
    st = st || S;
    var day = E.today(), a, b;
    var h = '<div class="board" dir="' + eqDir() + '"><span class="hd">×</span>';
    for (b = 2; b <= 10; b++) h += '<span class="hd">' + fmt(b) + '</span>';
    for (a = 2; a <= 10; a++) {
      h += '<span class="hd">' + fmt(a) + '</span>';
      for (b = 2; b <= 10; b++) h += tileHTML(st, a, b, day, still);
    }
    return h + '</div>';
  }

  function dotsHTML(a, b) {
    var h = '<div class="dots" style="--cols:' + b + '" aria-hidden="true">';
    for (var i = 0; i < a * b; i++) h += '<i></i>';
    return h + '</div><p class="dots-cap">' + t(cnt(a, 'صف واحد', 'صفّان', 'صفوف', 'صفًّا') + '، في كل صف ' + b) + '</p>';
  }

  /* ---------- النافذة السفلية ---------- */
  var sheetEl = null;
  function openSheet(html) {
    closeSheet();
    sheetEl = document.createElement('div');
    sheetEl.className = 'veil';
    sheetEl.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>';
    sheetEl.addEventListener('click', function (e) { if (e.target === sheetEl) closeSheet(); });
    document.body.appendChild(sheetEl);
    var first = sheetEl.querySelector('input,button');
    if (first) first.focus();
  }
  function closeSheet() {
    if (sheetEl) { sheetEl.remove(); sheetEl = null; }
  }

  /* ---------- الدخول ---------- */
  var ERRS = {
    empty: 'أدخل الكود وكلمة المرور.',
    bad: 'الكود أو كلمة المرور غير صحيحة.',
    many: 'محاولات كثيرة، انتظر قليلًا ثم أعد المحاولة.',
    net: 'تعذر الاتصال. تحقق من الإنترنت ثم أعد المحاولة.',
    notLinked: 'هذا الحساب غير مرتبط بأي طالب في المنصة.',
    perm: 'لا تملك صلاحية الوصول إلى بيانات هذا الحساب.',
    slow: 'الاتصال بطيء، ما زلنا نحاول.',
    load: 'تعذر تحميل صفحة الدخول. تأكد من اتصال الإنترنت.'
  };

  function boot() {
    app.innerHTML = '<main class="boot"><span class="khatam big spin" aria-hidden="true"></span><p>جاري التحميل</p></main>';
  }

  function loginDemo() {
    var h = '<div class="demo" aria-hidden="true">';
    for (var i = 0; i < 25; i++) {
      var a = 2 + (i % 5), b = 2 + Math.floor(i / 5);
      h += '<span class="tile c' + tileBand(a, b) + ' lv' + (i % 7 === 3 ? 5 : i % 3 ? 3 : 0) + '" style="--d:' + (i * 35) + 'ms">' + (i % 3 ? fmt(a * b) : '') + '</span>';
    }
    return h + '</div>';
  }

  function login() {
    app.innerHTML =
      '<main class="login">' +
      '<section class="login-hero">' +
      '<h1><span class="khatam big" aria-hidden="true"></span>جدول رجب</h1>' +
      coach(t('أهلًا! أنا بومة جدول رجب. جدول الضرب كله <b>45 بلاطة</b> بس، وهنلوّنها سوا لحد ما تتقنه.'), 'big') +
      loginDemo() +
      '</section>' +
      '<form class="login-card" id="lf" novalidate>' +
      '<h2>تسجيل الدخول</h2>' +
      '<p class="note">ادخل بنفس الكود وكلمة المرور الخاصين بمنصة الأستاذ محمد رجب.</p>' +
      '<label class="field">كود المستخدم<input id="lc" inputmode="numeric" autocomplete="username" dir="ltr"></label>' +
      '<label class="field">كلمة المرور<span class="pw"><input id="lp" type="password" autocomplete="current-password" dir="ltr">' +
      '<button type="button" class="link" id="eye">إظهار</button></span></label>' +
      '<p class="err" id="lerr" role="alert"' + (loginErr ? '' : ' hidden') + '>' + (ERRS[loginErr] || '') + '</p>' +
      '<button class="btn big" id="lb">الدخول</button>' +
      '<p class="muted">يدخل الطالب بكوده، وولي الأمر بكود ولي الأمر.</p>' +
      '<button type="button" class="link" data-act="guest">جرّب بدون حساب (يُحفظ على هذا الجهاز فقط)</button>' +
      '</form>' +
      '<footer class="foot"><p>إعداد المعلم محمد رجب</p></footer>' +
      '</main>';
    var lc = app.querySelector('#lc'), lp = app.querySelector('#lp'), lb = app.querySelector('#lb'), le = app.querySelector('#lerr');
    function show(k) { loginErr = k; le.textContent = ERRS[k]; le.hidden = false; }
    app.querySelector('#eye').onclick = function (e) {
      var v = lp.type === 'password';
      lp.type = v ? 'text' : 'password';
      e.target.textContent = v ? 'إخفاء' : 'إظهار';
    };
    app.querySelector('#lf').onsubmit = function (e) {
      e.preventDefault();
      var c = lc.value.trim(), p = lp.value.trim();
      if (!c || !p) return show('empty');
      if (!window.RT || !RT.ok) return show('net');
      lb.disabled = true; lb.textContent = 'جاري الدخول';
      loginErr = ''; le.hidden = true;
      RT.signIn(c, p).catch(function (err) {
        show(err.code === 'auth/too-many-requests' ? 'many' : err.code === 'auth/network-request-failed' ? 'net' : 'bad');
        lb.disabled = false; lb.textContent = 'الدخول';
      });
    };
    lc.focus();
  }

  function startAs(u) {
    USER = u;
    KEY = u.role === 'guest' ? 'ragabtable.v1' : 'ragabtable.v1.' + u.code;
    var prev = S;
    S = readLocal(KEY) || E.newState();
    if (!readLocal(KEY)) { S.digits = prev.digits; S.sound = prev.sound; }
    if (u.role === 'student' && u.name) S.name = u.name;
    if (u.role === 'guest' || !window.RT || !RT.ok) return go(home);
    if (u.role === 'parent') return go(parent);
    if (u.role === 'admin') return go(teacher);
    boot();
    var done = false;
    var fallback = setTimeout(function () { if (!done) { done = true; cloudErr = true; go(home); } }, 7000);
    RT.load(u.code).then(function (doc) {
      if (done) return;
      done = true; clearTimeout(fallback);
      if (doc && doc.state) {
        var digits = S.digits, sound = S.sound;
        S = E.merge(S, doc.state);
        S.digits = digits; S.sound = sound;
        if (u.name) S.name = u.name;
      }
      writeLocal();
      go(home);
    }).catch(function (e) {
      console.warn('cloud load', e);
      if (done) return;
      done = true; clearTimeout(fallback); cloudErr = true; go(home);
    });
  }

  /* ---------- الرئيسية ---------- */
  function home() {
    var day = E.today(), c = E.counts(S, day), streak = E.streakNow(S, day);
    var doneToday = S.streak.last === day;
    var all = c.colored === 45;
    var rk = E.rank(S.stars);
    var name = USER && USER.role !== 'guest' ? firstName(USER.name || S.name) : '';

    var lead;
    if (c.seen === 0) lead = (name ? 'أهلًا ' + esc(name) + '. ' : '') + 'جدول الضرب كله 45 بلاطة فقط، لأن [[3 × 7]] هي نفسها [[7 × 3]]. لوّنها كلها وتكون قد حفظته.';
    else if (S.mastered && c.gold === 45) lead = 'لوحتك كلها ذهبية وأنت متقن لجدول الضرب. حافظ عليها بتحدٍّ كل يوم.';
    else if (S.mastered) lead = 'اجتزت التحدي الأكبر. بقي أن تصير لوحتك كلها ذهبية: ' + fmt(c.gold) + ' من 45.';
    else if (all) lead = 'لوّنت اللوحة كلها. التحدي الأكبر مفتوح لك الآن.';
    else lead = (name ? esc(name) + '، ' : '') + 'لوّنت ' + fmt(c.colored) + ' من 45 بلاطة' + (c.gold ? '، منها ' + fmt(c.gold) + ' ذهبية.' : '.');

    var lead2 = '';
    if (c.seen && !S.mastered) {
      var nowSt = E.stations(S).filter(function (x) { return x.open && !x.done; })[0];
      if (nowSt) lead2 = 'محطتك الآن: <b>جدول ' + nowSt.t + '</b>.';
    }
    var note;
    if (c.due) note = cnt(c.due, 'بلاطة واحدة تحتاج', 'بلاطتان تحتاجان', 'بلاطات تحتاج', 'بلاطة تحتاج') + ' مراجعة اليوم حتى لا يبهت لونها.';
    else if (doneToday) note = 'أنهيت مهمة اليوم. العب مغامرة أو عد غدًا.';
    else note = 'عشرون سؤالًا يختارها الموقع لك: مراجعة، ثم ما تتعلمه، ثم الجديد.';

    app.innerHTML = topbar() +
      (USER && USER.role === 'admin' ? '<div class="banner">أنت تتصفح كطالب. <button class="link" data-act="teacher">العودة إلى لوحة المعلم</button></div>' : '') +
      (USER && USER.role === 'guest' ? '<div class="banner">تقدّمك محفوظ على هذا الجهاز فقط. <button class="link" data-act="logout">سجّل الدخول</button> ليتابعك المعلم.</div>' : '') +
      (cloudErr ? '<div class="banner warn" id="cloudnote">تعذر الحفظ على السحابة الآن، وتقدّمك محفوظ على هذا الجهاز وسيُرسل لاحقًا.</div>' : '') +
      '<main class="home">' +
      '<section class="hero">' +
      coach(t(lead + (lead2 ? ' ' + lead2 : ''))) +
      boardHTML(false) +
      '<ul class="legend">' +
      '<li><span class="tile c0 lv0"></span>جديدة</li>' +
      '<li><span class="tile c0 lv2"></span>تتعلمها</li>' +
      '<li><span class="tile c0 lv3"></span>حفظتها</li>' +
      '<li><span class="tile c0 lv5"></span>ثبتت</li>' +
      '<li><span class="tile c0 lv3 due"></span>تحتاج مراجعة</li>' +
      '</ul>' +
      '</section>' +
      '<section class="panel">' +
      masteryHTML() +
      (c.seen === 0 ? '<div class="place-banner">' + coach(t('تعرف بعض الجداول من قبل؟ خلّيني أختبرك <b>دقيقتين</b> وأبدأ معك من حيث وقفت.')) +
        '<button class="btn sun" data-act="place">اختبرني يا بومة</button></div>' : '') +
      '<div class="rank">' +
      '<div class="rank-top"><b>' + rk.name + '</b><span class="stars">' + fmt(S.stars) + ' نجمة</span></div>' +
      '<div class="bar"><i style="width:' + rk.pct + '%"></i></div>' +
      '<p class="muted">' + (rk.next ? t('بقي ' + rk.need + ' نجمة لتصير «' + rk.next.name + '»') : 'وصلت إلى أعلى رتبة') +
      (streak > 1 ? '<span class="streak"><span class="flame" aria-hidden="true"></span>' + t(days(streak) + ' بلا انقطاع') + '</span>' : '') + '</p>' +
      '</div>' +
      '<button class="btn big" data-act="smart">' + (c.seen ? 'ابدأ مهمة اليوم' : 'ابدأ أول مهمة') + '</button>' +
      '<p class="note">' + t(note) + '</p>' +
      journeyHTML() +
      gamesHTML() +
      '<h3 class="sec">تحديات</h3>' +
      '<nav class="modes" aria-label="تحديات">' +
      bossRow(c) +
      modeRow('lab', 'c1', 'مختبر الأنماط', 'اكتشف أسرار كل جدول على لوحة المئة، ثم اصطد مضاعفاته بنفسك') +
      modeRow('sprint', 'c2', 'سباق الدقيقة', 'أكبر عدد من الإجابات في 60 ثانية' + (S.best.sprint ? '. رقمك القياسي ' + S.best.sprint : '')) +
      modeRow('missing', 'c3', 'العدد المخفي', '[[6 × ' + (S.digits === 'ar' ? '؟' : '?') + ' = 42]] تمهيد للقسمة') +
      modeRow('duel', 'c1', 'تحدي اثنين', 'أنت وصديقك وجهًا لوجه على جهاز واحد') +
      (c.seen && c.colored < 45 ? modeRow('place', 'c3', 'اختبار تحديد المستوى', 'إن كنت تعرف جداول أكثر مما تلوّن، أثبت ذلك للبومة') : '') +
      '</nav>' +
      '<div class="row">' +
      '<button class="btn ghost" data-act="share">أرسل نتيجتي</button>' +
      '<button class="btn ghost" data-act="cert">شهادتي</button>' +
      '</div>' +
      '</section>' +
      '</main>' +
      '<footer class="foot"><p>إعداد المعلم محمد رجب.' + (USER && USER.role !== 'guest' ? ' تقدّمك محفوظ في حسابك ويتابعه معلمك.' : '') + '</p>' +
      '<button class="link" data-act="reset-ask">مسح تقدّمي والبدء من جديد</button></footer>';
  }

  function masteryHTML() {
    var p = E.mastery(S), C = 2 * Math.PI * 40, c = E.counts(S, E.today());
    var steps = [c.colored >= 15, c.colored >= 30, c.colored === 45, c.gold === 45, !!S.mastered];
    var msg = S.mastered && c.gold === 45 ? 'متقن تمامًا. أنت أسطورة الضرب.'
      : S.mastered ? 'اجتزت التحدي الأكبر. بقي الذهب.'
      : c.colored === 45 ? 'التحدي الأكبر في انتظارك.'
      : 'الإتقان = كل البلاطات ذهبية + التحدي الأكبر.';
    return '<div class="mastery"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#20c690"/><stop offset="1" stop-color="#7c5cff"/></linearGradient></defs>' +
      '<circle class="bk" cx="50" cy="50" r="40"/><circle class="pr" cx="50" cy="50" r="40" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - p / 100)).toFixed(1) + '"/></svg>' +
      '<b>' + fmt(p) + '٪</b></div>' +
      '<div class="mastery-txt"><b>نسبة إتقانك</b><small>' + t(msg) + '</small>' +
      '<span class="steps" aria-hidden="true">' + steps.map(function (x) { return '<i class="' + (x ? 'on' : '') + '"></i>'; }).join('') + '</span></div></div>';
  }

  function modeRow(act, color, title, desc, extra) {
    return '<button class="mode' + (extra || '') + '" data-act="' + act + '"><span class="tile ' + color + (/lv\d/.test(color) ? '' : ' lv3') + '" aria-hidden="true"></span>' +
      '<span class="mode-txt"><b>' + title + '</b><small>' + t(desc) + '</small></span><span class="chev" aria-hidden="true"></span></button>';
  }
  function bossRow(c) {
    if (S.mastered) return modeRow('boss', 'c0 lv5', 'التحدي الأكبر', 'اجتزته. أفضل نتيجة لك ' + S.bossBest + ' من 45. أعده متى شئت لتبقى متقنًا');
    if (c.colored === 45) return modeRow('boss', 'c0 lv5', 'التحدي الأكبر', '45 سؤالًا، لكل سؤال 5 ثوانٍ. اجتزه لتأخذ شهادة الإتقان', ' glow');
    return modeRow('boss', 'c3 lv0', 'التحدي الأكبر', 'يُفتح بعد تلوين البلاطات كلها: ' + c.colored + ' من 45', ' locked');
  }

  /* ---------- رحلة الجداول ---------- */
  function journeyHTML() {
    var st = E.stations(S), h = '<h3 class="sec">رحلة الجداول</h3><ol class="journey">';
    var curI = -1;
    st.forEach(function (x) { if (curI < 0 && x.open && !x.done) curI = x.i; });
    st.forEach(function (x) {
      var cls = x.done ? (x.gold === x.size ? 'gold' : 'done') : x.open ? (x.i === curI ? 'now' : 'open') : 'locked';
      h += '<li><button class="stn ' + cls + (x.stamp ? ' stamped' : '') + '" data-act="station" data-i="' + x.i + '" aria-label="جدول ' + x.t + '">' +
        '<span class="tile c' + (x.i % 4) + ' ' + (x.done ? (x.gold === x.size ? 'lv5' : 'lv3') : x.open ? 'lv2' : 'lv0') + '">' + fmt(x.t) + '</span>' +
        '<small>' + (x.open ? t(x.colored + '/' + x.size) : 'مغلقة') + '</small></button></li>';
    });
    var c = E.counts(S, E.today());
    h += '<li><button class="stn boss ' + (S.mastered ? 'gold' : c.colored === 45 ? 'now' : 'locked') + '" data-act="boss" aria-label="التحدي الأكبر">' +
      '<span class="khatam" aria-hidden="true"></span><small>التحدي</small></button></li>';
    return h + '</ol>';
  }

  function station(i) {
    var x = E.stations(S)[i], day = E.today();
    if (!x.open) {
      var prev = E.STATIONS[i - 1];
      openSheet('<h2>' + t('محطة جدول ' + x.t) + '</h2>' +
        '<p class="note">' + t('تُفتح بعد أن تلوّن كل بلاطات محطة جدول ' + prev.t + '.') + '</p>' +
        '<button class="btn" data-act="station" data-i="' + (i - 1) + '">' + t('اذهب إلى جدول ' + prev.t) + '</button>');
      return false;
    }
    var known = x.all.length - x.size;
    var rows = '';
    for (var m = 2; m <= 10; m++) {
      var k = E.key(x.t, m), own = x.keys.indexOf(k) >= 0;
      rows += '<li class="' + (own ? '' : 'old') + '"><span class="eq-row" dir="' + eqDir() + '">' + fmt(x.t) + ' × ' + fmt(m) + ' = <b>' + fmt(x.t * m) + '</b></span>' +
        tileHTML(S, x.t, m, day, true) + '</li>';
    }
    var intro = known
      ? 'تعرف من قبل ' + cnt(known, 'حقيقة واحدة', 'حقيقتين', 'حقائق', 'حقيقة') + ' من هذا الجدول. الجديد فيه ' + cnt(x.size, 'حقيقة واحدة فقط', 'حقيقتان فقط', 'حقائق', 'حقيقة') + '.'
      : 'أول محطة: 9 حقائق جديدة.';
    var started = x.keys.some(function (k) { return S.facts[k] && S.facts[k].lv; });
    app.innerHTML = topbar() +
      '<main class="study">' +
      '<h2>' + t('محطة جدول ' + x.t) + '</h2>' +
      '<p class="note">' + t(intro) + '</p>' +
      '<div class="bar big"><i style="width:' + Math.round(x.colored / x.size * 100) + '%"></i></div>' +
      '<p class="muted">' + t('لوّنت ' + x.colored + ' من ' + x.size) + (x.stamp ? '، ومعك ختم الجدول' : '') + '</p>' +
      '<p class="hint">' + t(TRICKS[x.t]) + '</p>' +
      '<div class="col">' +
      '<button class="btn big" data-act="stn-learn" data-i="' + i + '">' + (x.done ? 'راجع المحطة' : started ? 'أكمل المحطة' : 'ابدأ المحطة') + '</button>' +
      '<button class="btn ghost" data-act="stn-game" data-i="' + i + '">العب مغامرة بهذا الجدول</button>' +
      '<button class="btn ghost" data-act="table-go" data-n="' + x.t + '">' + t(x.stamp ? 'أعد اختبار ختم جدول ' + x.t : 'اختبار ختم جدول ' + x.t) + '</button>' +
      '</div>' +
      '<ul class="rows">' + rows + '</ul>' +
      '<button class="btn ghost" data-act="home">العودة إلى لوحتي</button>' +
      '</main>';
    return true;
  }

  function tileSheet(a, b) {
    var f = S.facts[E.key(a, b)], lv = f ? f.lv : 0, day = E.today();
    var due = lv >= 3 && f.due <= day;
    var stat = '';
    if (f && f.n) {
      stat = '<p class="muted">' + t('أجبتها صحيحة ' + cnt(f.ok, 'مرة واحدة', 'مرتين', 'مرات', 'مرة') +
        (f.bad ? ' وأخطأت فيها ' + cnt(f.bad, 'مرة واحدة', 'مرتين', 'مرات', 'مرة') : '') +
        (f.ms ? '. متوسط وقتك ' + (Math.round(f.ms / 100) / 10) + ' ثانية' : '') + '.') + '</p>';
    }
    openSheet(
      '<p class="eq-full" dir="' + eqDir() + '">' + fmt(a) + ' × ' + fmt(b) + ' = ' + fmt(a * b) + '</p>' +
      dotsHTML(a, b) +
      '<p class="hint">' + hint(a, b) + '</p>' +
      '<p class="state"><span class="tile c' + tileBand(a, b) + ' lv' + lv + (due ? ' due' : '') + '"></span>' +
      LV_NAME[lv] + (due ? '، وتحتاج مراجعة اليوم' : '') + '</p>' + stat +
      '<button class="btn" data-act="close">تمام</button>');
    sayFact(a, b);
  }

  /* ---------- التعليم التفاعلي: يبني الطالب الحقيقة صفًّا صفًّا ---------- */
  function buildHTML(a, b) {
    var rows = Math.min(a, b), cols = Math.max(a, b), h = '';
    for (var r = 0; r < rows; r++) {
      h += '<div class="brow" data-r="' + r + '"><span class="bdots" style="--cols:' + cols + '">';
      for (var c = 0; c < cols; c++) h += '<i></i>';
      h += '</span><b class="bsum">' + fmt((r + 1) * cols) + '</b></div>';
    }
    return { rows: rows, cols: cols, html: '<div class="build" data-act="grow" dir="' + eqDir() + '">' + h + '</div>' };
  }

  /* ---------- شاشة التمرين (كل الأوضاع التي فيها لوحة أرقام) ---------- */
  function drill(opts) {
    var ses = new E.Session(S, opts);
    var sprint = opts.mode === 'sprint', boss = opts.mode === 'boss', place = opts.mode === 'place', timed = boss || place, fast = sprint || timed, missRun = 0;
    var q = null, buf = '', locked = true, fixing = false, dead = false, t0 = 0;
    var clock = null, endAt = 0, timers = [], qTimer = 0, grow = null;

    var pad = '';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach(function (d) {
      pad += '<button class="key" data-tap="d" data-d="' + d + '">' + fmt(d) + '</button>';
    });
    pad += '<button class="key alt" data-tap="back" aria-label="مسح">⌫</button>' +
      '<button class="key" data-tap="d" data-d="0">' + fmt(0) + '</button>' +
      '<button class="key alt idk" data-tap="idk">' + (boss ? 'تخطَّ' : place ? 'لا أعرفها' : 'لا أعرف') + '</button>';

    app.innerHTML =
      '<div class="drill' + (boss ? ' bossmode' : '') + '">' +
      '<header class="dtop">' +
      '<button class="x" data-act="quit" aria-label="خروج">✕</button>' +
      '<div class="prog" aria-hidden="true"><i id="prog"></i></div>' +
      '<span class="tally" id="tally"></span>' +
      '<span class="owl" aria-hidden="true"></span>' +
      '</header>' +
      '<div class="combo" id="combo" aria-hidden="true"></div>' +
      '<div class="stage" id="stage"></div>' +
      '<div class="pad" dir="ltr">' + pad + '</div>' +
      '</div>';

    var root = app.querySelector('.drill'), stage = app.querySelector('#stage'), prog = app.querySelector('#prog'),
      tally = app.querySelector('#tally'), combo = app.querySelector('#combo'), run = 0;

    function later(fn, ms) { timers.push(setTimeout(function () { if (!dead) fn(); }, ms)); }

    function eqHTML() {
      var vals = [q.a, q.b, q.a * q.b], parts = vals.map(function (v, i) {
        return i === q.hide ? '<span class="slot" id="slot"></span>' : '<span>' + fmt(v) + '</span>';
      });
      return '<p class="eq" dir="' + eqDir() + '">' + parts[0] + '<i>×</i>' + parts[1] + '<i>=</i>' + parts[2] + '</p>';
    }

    function paintTop() {
      if (sprint) { tally.textContent = fmt(ses.correct); return; }
      prog.style.width = Math.min(100, Math.round(ses.total / ses.len * 100)) + '%';
      if (boss) { tally.textContent = fmt(ses.correct) + '/' + fmt(ses.len); return; }
      if (place) { tally.textContent = ''; return; }
      var owed = ses.debts.filter(function (d) { return !d.soft; }).length;
      tally.textContent = owed ? 'عليك ' + fmt(owed) : '';
      tally.title = owed ? 'حقائق أخطأت فيها وسترجع لك حتى تتقنها' : '';
    }
    function paintCombo() {
      if (run >= 3) {
        combo.textContent = fmt(run) + ' متتالية';
        combo.className = 'combo on' + (run >= 10 ? ' fire' : '');
      } else combo.className = 'combo';
    }

    function paintSlot() {
      var slot = app.querySelector('#slot');
      if (!slot) return;
      slot.textContent = buf ? fmt(buf) : (S.digits === 'ar' ? '؟' : '?');
      slot.classList.toggle('empty', !buf);
    }

    function ask() {
      clearTimeout(qTimer);
      q = ses.next();
      if (!q) return finish();
      buf = ''; fixing = false; locked = true;
      paintTop();
      if (q.teach) return teach();
      show();
    }

    function teach() {
      root.classList.add('teachmode');
      var bd = buildHTML(q.a, q.b);
      grow = { n: 0, rows: bd.rows, cols: bd.cols };
      stage.className = 'stage teaching';
      stage.innerHTML =
        '<div class="card">' +
        coach(t('بلاطة جديدة! <b>ابنِها معي</b> صفًّا صفًّا.')) +
        '<p class="eq-full" id="teq" dir="' + eqDir() + '">' + fmt(q.a) + ' × ' + fmt(q.b) + ' = <span class="slot empty">' + (S.digits === 'ar' ? '؟' : '?') + '</span></p>' +
        bd.html +
        '<p class="note" id="tnote">' + t('اضغط لتضيف صفًّا فيه ' + bd.cols) + '</p>' +
        '<button class="btn" data-act="grow" id="tgo">' + t('أضف ' + bd.cols) + '</button>' +
        '</div>';
      var b = stage.querySelector('#tgo');
      if (b) b.focus();
    }

    function growStep() {
      if (!grow || dead) return;
      if (grow.n >= grow.rows) { show(); return; }
      var row = stage.querySelector('.brow[data-r="' + grow.n + '"]');
      if (row) row.classList.add('on');
      grow.n++;
      sfx('step', grow.n);
      var note = stage.querySelector('#tnote'), btn = stage.querySelector('#tgo');
      if (grow.n < grow.rows) {
        note.innerHTML = t(cnt(grow.n, 'صف واحد', 'صفّان', 'صفوف', 'صفًّا') + ' = ' + grow.n * grow.cols);
        return;
      }
      var p = q.a * q.b;
      stage.querySelector('#teq').innerHTML = fmt(q.a) + ' × ' + fmt(q.b) + ' = <span class="slot ok">' + fmt(p) + '</span>';
      note.innerHTML = hint(q.a, q.b);
      note.className = 'hint';
      btn.textContent = 'فهمت، اسألني';
      sfx('glaze');
      sayFact(q.a, q.b);
    }

    function show() {
      root.classList.remove('teachmode');
      grow = null;
      stage.className = 'stage';
      var dur = timed ? opts.limit : E.FAST_MS;
      stage.innerHTML =
        (place && ses.total === 0 ? coach('أجب بسرعة. التي لا تعرفها اضغط «لا أعرفها» ولا تقلق.') : '') +
        (sprint ? '' : '<div class="fuse' + (boss ? ' hot' : '') + '" aria-hidden="true"><i style="animation-duration:' + dur + 'ms"></i></div>') +
        eqHTML() +
        '<p class="msg" id="msg" aria-live="polite">' + (q.debt ? 'هذه رجعت لك. ركّز.' : '') + '</p>';
      paintSlot();
      locked = false;
      t0 = performance.now();
      if (sprint && !clock) startClock();
      if (timed) qTimer = setTimeout(function () { if (!dead && !locked) submit(null, true); }, opts.limit);
    }

    function startClock() {
      endAt = performance.now() + opts.seconds * 1000;
      clock = setInterval(function () {
        var left = endAt - performance.now();
        prog.style.width = Math.max(0, left / (opts.seconds * 10)) + '%';
        if (left <= 0) finish();
      }, 100);
    }

    function press(kind, d) {
      if (locked || dead) return;
      if (kind === 'idk') { if (!fixing) submit(null); return; }
      if (kind === 'back') buf = buf.slice(0, -1);
      else { if (buf.length >= 3) return; buf += d; sfx('tap'); }
      paintSlot();
      if (buf.length >= String(q.answer).length) {
        if (fixing) checkFix(); else submit(+buf);
      }
    }

    function submit(v, timedOut) {
      locked = true;
      clearTimeout(qTimer);
      var r = ses.answer(q, v, performance.now() - t0);
      save();
      stage.classList.add('answered');
      missRun = r.correct ? 0 : missRun + 1;
      root.classList.remove('hop', 'tilt'); void root.offsetWidth;
      root.classList.add(r.correct ? 'hop' : 'tilt');
      if (r.correct) { run++; right(r); } else { run = 0; wrong(timedOut); }
      paintCombo();
    }

    function right(r) {
      var slot = app.querySelector('#slot'), msg = app.querySelector('#msg');
      slot.classList.add('ok');
      var p = E.parse(q.k), big = r.g.colored || r.g.gold;
      if (r.g.gold) msg.innerHTML = t('بلاطة [[' + p[0] + ' × ' + p[1] + ']] صارت ذهبية');
      else if (r.g.colored) msg.innerHTML = t('لوّنت بلاطة [[' + p[0] + ' × ' + p[1] + ']]');
      else if (boss) msg.textContent = '';
      else if (place) msg.textContent = r.fast ? 'تعرفها!' : 'صحيحة، وستتدرب على سرعتها';
      else msg.textContent = r.fast ? (run >= 5 ? 'لا أحد يوقفك' : 'سريع وصحيح') : 'صحيح، والمرة القادمة أسرع';
      if (big) stage.classList.add('glazed');
      sfx(big ? 'glaze' : 'ok');
      paintTop();
      later(ask, big ? 1150 : (fast ? 320 : 520));
    }

    function wrong(timedOut) {
      sfx('bad');
      stage.classList.add('missed');
      var full = fmt(q.a) + ' × ' + fmt(q.b) + ' = ' + fmt(q.a * q.b);
      if (fast) {
        var slot = app.querySelector('#slot');
        slot.textContent = fmt(q.answer); slot.classList.remove('empty'); slot.classList.add('bad');
        if (timedOut) app.querySelector('#msg').textContent = 'انتهى الوقت';
        paintTop();
        // في تحديد المستوى: خمسة أخطاء متتالية تعني أن الباقي جديد عليه، فلا داعي للإطالة
        return later(place && missRun >= 5 ? finish : ask, place ? 700 : 1100);
      }
      // التصحيح بالنقل: يرى الحقيقة كاملة ثم يكتبها بيده قبل أن يكمل
      stage.innerHTML =
        '<p class="eq-full shown" dir="' + eqDir() + '">' + full + '</p>' +
        '<p class="hint">' + hint(q.a, q.b) + '</p>' +
        eqHTML() +
        '<p class="msg" id="msg" aria-live="polite">اكتبها بيدك لتكمل</p>';
      sayFact(q.a, q.b);
      buf = ''; fixing = true;
      paintSlot();
      paintTop();
      later(function () { locked = false; }, 700);
    }

    function checkFix() {
      var slot = app.querySelector('#slot');
      if (+buf === q.answer) {
        locked = true;
        slot.classList.add('ok');
        sfx('ok');
        later(ask, 450);
      } else {
        slot.classList.remove('shake');
        void slot.offsetWidth;
        slot.classList.add('shake');
        buf = '';
        later(paintSlot, 300);
      }
    }

    function finish() {
      if (dead) return;
      dead = true;
      var sum = ses.summary(), extra = {};
      if (sum.total >= 10 || (opts.mode === 'smart' && sum.total)) E.markDay(S, E.today());
      if (sprint) {
        extra.record = ses.correct > S.best.sprint;
        if (extra.record) S.best.sprint = ses.correct;
      }
      if (opts.mode === 'table' && sum.flawless) {
        extra.stamp = !S.stamps[opts.table];
        S.stamps[opts.table] = 1;
      }
      if (place) extra.colored = sum.colored.length;
      if (boss) {
        extra.pass = sum.correct >= opts.pass;
        extra.first = extra.pass && !S.mastered;
        S.bossBest = Math.max(S.bossBest || 0, sum.correct);
        if (extra.pass && !S.mastered) S.mastered = Date.now();
        extra.missed = Object.keys(ses.miss);
      }
      save();
      push();
      go(function () { return result(opts, sum, extra); });
    }

    ask();

    return {
      tap: function (el) {
        var k = el.dataset.tap;
        if (k === 'd') press('d', el.dataset.d);
        else if (k === 'back' || k === 'idk') press(k);
      },
      act: function (a) {
        if (a === 'grow' && grow) { growStep(); return true; }
        if (a === 'quit') {
          if (ses.total >= 3 && !boss) { finish(); return true; }
          go(home); return true;
        }
        return false;
      },
      key: function (e) {
        if (grow && (e.key === 'Enter' || e.key === ' ')) { growStep(); return true; }
        var d = e.key, i = AR.indexOf(d);
        if (i >= 0) d = String(i);
        if (/^[0-9]$/.test(d)) { press('d', d); return true; }
        if (e.key === 'Backspace') { press('back'); return true; }
        return false;
      },
      destroy: function () {
        dead = true;
        timers.forEach(clearTimeout);
        clearTimeout(qTimer);
        if (clock) clearInterval(clock);
      }
    };
  }

  /* ---------- النتيجة ---------- */
  function miniTiles(keys) {
    var day = E.today();
    return '<div class="minis">' + keys.map(function (k) {
      var p = E.parse(k);
      return '<span class="mini">' + tileHTML(S, p[0], p[1], day, true) + '<small dir="' + eqDir() + '">' + fmt(p[0]) + ' × ' + fmt(p[1]) + '</small></span>';
    }).join('') + '</div>';
  }

  function result(opts, sum, extra) {
    var head, body = '', mode = opts.mode, win = false;
    var c = E.counts(S, E.today());

    if (mode === 'place') {
      var stp = E.stations(S), nxt = stp.filter(function (x) { return !x.done; })[0];
      win = extra.colored > 0;
      head = extra.colored ? 'عرفتُ مستواك!' : 'سنبدأ من البداية معًا';
      body += '<p class="note">' + t(extra.colored
        ? 'تعرف ' + tiles(extra.colored) + ' بسرعة، فلوّنتها لك. سأراجعها معك غدًا لأتأكد أنها ثابتة.'
        : 'لا مشكلة أبدًا. جدول الضرب كله 45 بلاطة، وسنبنيها واحدة واحدة.') + '</p>';
      if (sum.colored.length) body += miniTiles(sum.colored);
      if (nxt) body += '<p class="note strong">' + t('محطتك: جدول ' + nxt.t) + '</p>';
      opts.next = nxt;
    } else if (mode === 'boss') {
      win = extra.pass;
      head = extra.pass ? (extra.first ? 'أنت متقن لجدول الضرب' : 'ما زلت متقنًا') : 'اقتربت';
      body += '<p class="big-score">' + t(sum.correct + ' / 45') + '</p>';
      body += '<p class="note">' + t(extra.pass
        ? (extra.first ? 'اجتزت التحدي الأكبر. شهادة الإتقان صارت لك.' : 'اجتزت التحدي مرة أخرى.')
        : 'تحتاج ' + opts.pass + ' إجابة صحيحة في الوقت. تدرّب على ما فاتك ثم أعد التحدي.') + '</p>';
      if (extra.missed.length) body += '<h3 class="sec">ما فاتك</h3>' + miniTiles(extra.missed);
    } else if (mode === 'sprint') {
      head = 'أجبت ' + cnt(sum.correct, 'إجابة واحدة صحيحة', 'إجابتين صحيحتين', 'إجابات صحيحة', 'إجابة صحيحة') + ' في دقيقة';
      if (!sum.correct) head = 'انتهت الدقيقة';
      win = extra.record;
      body += '<p class="note">' + t(extra.record ? 'رقم قياسي جديد لك.' : 'رقمك القياسي ' + S.best.sprint + '. حاول أن تكسره.') + '</p>';
    } else if (mode === 'table') {
      win = sum.flawless;
      head = sum.flawless ? 'جدول ' + opts.table + ' بلا أي خطأ' : 'أنهيت جدول ' + opts.table;
      body += '<p class="note">' + t(sum.flawless
        ? (extra.stamp ? 'حصلت على ختم جدول ' + opts.table + '.' : 'ختم جدول ' + opts.table + ' عندك من قبل، وما زلت تتقنه.')
        : 'أعده بلا أي خطأ لتحصل على ختمه.') + '</p>';
    } else {
      win = sum.colored.length > 0 || sum.gold.length > 0;
      head = sum.colored.length ? 'لوّنت ' + tiles(sum.colored.length) + ' جديدة'
        : sum.gold.length ? 'صارت ' + tiles(sum.gold.length) + ' ذهبية'
        : 'تمرين كامل. أحسنت';
    }

    if (sum.colored.length && mode !== 'boss' && mode !== 'place') body += miniTiles(sum.colored);
    if (mode !== 'sprint' && mode !== 'boss' && sum.gold.length && sum.colored.length) {
      body += '<p class="note">' + t('وصارت ' + tiles(sum.gold.length) + ' ذهبية.') + '</p>';
    }
    if (sum.total && mode !== 'boss' && mode !== 'place') {
      body += '<p class="line">' + t(sum.correct + ' صحيحة من ' + sum.total + '، منها ' + sum.fast + ' سريعة.') + '</p>';
    }
    if (sum.hardest && mode !== 'boss' && mode !== 'place') {
      var p = E.parse(sum.hardest);
      body += '<div class="hard"><h3>أكثر واحدة تعبتك</h3>' +
        '<p class="eq-full" dir="' + eqDir() + '">' + fmt(p[0]) + ' × ' + fmt(p[1]) + ' = ' + fmt(p[0] * p[1]) + '</p>' +
        '<p class="hint">' + hint(p[0], p[1]) + '</p></div>';
    }
    var st = E.stations(S), opened = null;
    if (opts.station != null) {
      var nx = st[opts.station + 1];
      if (st[opts.station].done && nx && nx.colored === 0) opened = nx;
    }
    if (opened) body += '<p class="note strong">' + t('فُتحت محطة جدول ' + opened.t + '. الجديد فيها ' + cnt(opened.size, 'حقيقة واحدة', 'حقيقتان', 'حقائق', 'حقيقة') + ' فقط.') + '</p>';
    if (mode !== 'sprint' && mode !== 'boss' && c.colored === 45 && sum.colored.length) {
      body += '<p class="note strong">اكتملت اللوحة. التحدي الأكبر مفتوح لك الآن.</p>';
    }

    var again = { smart: 'مهمة أخرى', sprint: 'سباق آخر', missing: 'مرة أخرى', table: 'أعد الاختبار', boss: 'أعد التحدي', place: 'أعد الاختبار' }[mode];
    var btns = '';
    if (mode === 'place' && opts.next) btns += '<button class="btn big" data-act="station" data-i="' + opts.next.i + '">' + t('ابدأ محطة جدول ' + opts.next.t) + '</button>';
    if (mode === 'boss' && extra.pass) btns += '<button class="btn big" data-act="cert">شهادة الإتقان</button>';
    if (mode === 'boss' && !extra.pass && extra.missed.length) btns += '<button class="btn big" data-act="practice-missed">تدرّب على ما فاتك</button>';
    if (opened) btns += '<button class="btn big" data-act="station" data-i="' + opened.i + '">' + t('اذهب إلى جدول ' + opened.t) + '</button>';
    btns += '<button class="btn' + (btns ? ' ghost' : ' big') + '" data-act="home">العودة إلى لوحتي</button>' +
      '<button class="btn ghost" data-act="again">' + again + '</button>';
    app.innerHTML = topbar() +
      '<main class="result' + (win ? ' win' : '') + '">' +
      (win ? '<canvas class="confetti" id="conf" aria-hidden="true"></canvas>' : '') +
      '<div class="coach big"><span class="owl" aria-hidden="true"></span><h2 class="bubble">' + t(head) + '</h2></div>' + body +
      '<div class="col">' + btns + '</div></main>';
    sfx(win ? 'win' : 'ok');
    if (win) setTimeout(function () { sfx('hoot'); }, 700);
    if (win) confetti(app.querySelector('#conf'));
    return {
      again: function () { start(opts); },
      missed: extra.missed
    };
  }

  function confetti(cv) {
    if (!cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = window.innerWidth * dpr; cv.height = window.innerHeight * dpr;
    var x = cv.getContext('2d'), cols = ['#2350d8', '#0b8a7d', '#d4365c', '#f5b61f', '#1b2b52'], P = [];
    for (var i = 0; i < 120; i++) P.push({ x: Math.random() * cv.width, y: -Math.random() * cv.height * 0.5, vx: (Math.random() - 0.5) * 3 * dpr, vy: (2 + Math.random() * 3) * dpr, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.3, s: (6 + Math.random() * 6) * dpr, c: cols[i % cols.length] });
    var t0 = performance.now();
    (function step(now) {
      if (!document.body.contains(cv)) return;
      x.clearRect(0, 0, cv.width, cv.height);
      P.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.04 * dpr; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
        x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); x.restore();
      });
      if (now - t0 < 3800) requestAnimationFrame(step); else x.clearRect(0, 0, cv.width, cv.height);
    })(t0);
  }

  function start(opts) {
    go(function () { return drill(opts); });
  }

  /* ---------- ألعاب المغامرة (من موهبة تيست) ---------- */
  function gameCards(act) {
    return RagabGames.list().map(function (g) {
      return '<button class="game" data-act="' + act + '" data-g="' + g.id + '" style="--c1:' + g.c1 + ';--c2:' + g.c2 + '">' +
        '<span class="art">' + g.art + '</span><b>' + g.name + '</b><small>' + g.tag + '</small></button>';
    }).join('');
  }
  function gamesHTML() {
    if (!window.RagabGames) return '';
    return '<h3 class="sec">ألعاب المغامرة</h3><p class="muted sub">كل إجابة صحيحة وسريعة في اللعبة تقرّب بلاطاتك من اللون.</p>' +
      '<div class="games">' + gameCards('game') + '</div>';
  }

  function playPool() {
    var keys = [];
    E.stations(S).forEach(function (x) { if (x.open) keys = keys.concat(x.keys); });
    return keys.length ? keys : E.STATIONS[0].keys.slice();
  }

  function gameQ(k) {
    var p = E.parse(k), a = p[0], b = p[1], f = S.facts[k], lv = f ? f.lv : 0;
    if (Math.random() < 0.5) { a = p[1]; b = p[0]; }
    var hide = lv >= 3 && Math.random() < 0.3 ? (Math.random() < 0.5 ? 0 : 1) : 2;
    var vals = [a, b, a * b], ans = vals[hide], opts;
    if (hide === 2) {
      opts = E.options(a, b);
      var extra = [a * b + a, a * b - b, a * b + 1, a * b - 1, (a + 1) * (b + 1)].filter(function (v) { return v > 0 && opts.indexOf(v) < 0; });
      opts.push(extra[0]);
    } else {
      var pool = [ans + 1, ans - 1, ans + 2, ans - 2, ans + 3].filter(function (v) { return v >= 1 && v <= 12; });
      opts = [ans].concat(E.shuffle(pool).slice(0, 3));
    }
    opts = E.shuffle(opts);
    var parts = vals.map(function (v, i) { return i === hide ? '؟' : String(v); });
    return {
      k: k,
      q: '<span class="mq' + (S.digits === 'en' ? ' ltr' : '') + '">' + parts[0] + ' × ' + parts[1] + ' = ' + parts[2] + '</span>',
      o: opts.map(String), a: opts.indexOf(ans), f: '', c: 4,
      s: [hint(a, b)]
    };
  }

  function openGame(gid, keys, title) {
    if (!window.RagabGames) return;
    keys = keys || playPool();
    var colored = [], day = E.today();
    RagabGames.digits = S.digits;
    RagabGames.open({
      game: gid,
      who: USER ? USER.code : 'x',
      title: title || 'جدول الضرب',
      make: function (n) {
        var pick = E.weakest(S, keys, Math.ceil(n / 2));
        while (pick.length < n) pick.push(keys[Math.floor(Math.random() * keys.length)]);
        pick = E.shuffle(pick);
        for (var i = 1; i < pick.length; i++) {
          if (pick[i] === pick[i - 1] && keys.length > 1) { var j = (i + 1) % pick.length, tmp = pick[i]; pick[i] = pick[j]; pick[j] = tmp; }
        }
        return pick.map(gameQ);
      },
      onAnswer: function (q, ok, secs) {
        // الحركة في اللعبة تأخذ وقتًا، فتُحسب الإجابة سريعة إن جاءت في نحو ٩ ثوانٍ
        var g = E.grade(S, q.k, ok, secs * 450, day);
        if (g.colored && colored.indexOf(q.k) < 0) colored.push(q.k);
        save();
      },
      endNote: function () {
        return colored.length ? 'لوّنت في هذه الجولة ' + tiles(colored.length) : 'كل إجابة صحيحة وسريعة تقرّب بلاطاتك من اللون';
      },
      onEnd: function (r) {
        S.games = (S.games || 0) + 1;
        if (r.total >= 6) E.markDay(S, E.today());
        save(); push();
      },
      onClose: function () { go(home); }
    });
  }

  var PICK = { keys: null, title: '' };
  function gamePicker(keys, title) {
    PICK = { keys: keys, title: title };
    openSheet('<h2>' + t('مغامرة في ' + title) + '</h2><p class="note">اختر لعبتك</p><div class="games in-sheet">' + gameCards('g-pick') + '</div>');
  }

  /* ---------- تحدي اثنين ---------- */
  function duel(pool) {
    var GOAL = 7, score = [0, 0], q = null, round = 0, lock = [true, true], dead = false, last = null, timers = [];
    var NAMES = ['الأزرق', 'الأحمر'];

    function side(p) {
      return '<section class="side p' + p + '">' +
        '<div class="pips" id="pips' + p + '"></div>' +
        '<p class="eq small" id="deq' + p + '" dir="' + eqDir() + '"></p>' +
        '<div class="opts" id="opts' + p + '"></div>' +
        '</section>';
    }
    app.innerHTML = '<div class="duel">' + side(0) +
      '<div class="mid"><button class="chip" data-act="home">خروج</button>' +
      '<span>' + t('أول من يلوّن 7 بلاطات يفوز') + '</span></div>' + side(1) + '</div>';

    function later(fn, ms) { timers.push(setTimeout(function () { if (!dead) fn(); }, ms)); }

    function pips() {
      [0, 1].forEach(function (p) {
        var h = '';
        for (var i = 0; i < GOAL; i++) h += '<span class="tile c' + (p ? 2 : 0) + ' lv' + (i < score[p] ? 3 : 0) + '"></span>';
        app.querySelector('#pips' + p).innerHTML = h;
      });
    }

    function ask() {
      var k;
      do { k = pool[Math.floor(Math.random() * pool.length)]; } while (k === last && pool.length > 1);
      last = k; round++;
      var pr = E.parse(k), a = pr[0], b = pr[1];
      if (Math.random() < 0.5) { a = pr[1]; b = pr[0]; }
      q = { p: a * b, opts: E.options(a, b) };
      [0, 1].forEach(function (p) {
        app.querySelector('#deq' + p).innerHTML = '<span>' + fmt(a) + '</span><i>×</i><span>' + fmt(b) + '</span>';
        app.querySelector('#opts' + p).innerHTML = q.opts.map(function (v) {
          return '<button class="key" data-tap="opt" data-p="' + p + '" data-v="' + v + '">' + fmt(v) + '</button>';
        }).join('');
        app.querySelector('.side.p' + p).classList.remove('frozen', 'won');
      });
      lock = [false, false];
    }

    function tap(el) {
      if (el.dataset.tap !== 'opt' || dead) return;
      var p = +el.dataset.p, v = +el.dataset.v, mine = round;
      if (lock[p]) return;
      var box = app.querySelector('.side.p' + p);
      if (v === q.p) {
        lock = [true, true];
        score[p]++;
        el.classList.add('ok');
        box.classList.add('won');
        pips();
        if (score[p] >= GOAL) {
          sfx('win');
          later(function () {
            openSheet('<h2>فاز اللاعب ' + NAMES[p] + '</h2>' +
              '<p class="note">' + t(score[0] + ' مقابل ' + score[1]) + '</p>' +
              '<button class="btn" data-act="duel-again">جولة أخرى</button>' +
              '<button class="btn ghost" data-act="home">العودة إلى لوحتي</button>');
          }, 500);
        } else {
          sfx('ok');
          later(ask, 750);
        }
      } else {
        lock[p] = true;
        el.classList.add('bad');
        box.classList.add('frozen');
        sfx('bad');
        later(function () {
          if (round !== mine) return;
          lock[p] = false;
          box.classList.remove('frozen');
        }, 1500);
      }
    }

    pips();
    ask();
    return {
      tap: tap,
      again: function () { go(function () { return duel(pool); }); },
      destroy: function () { dead = true; timers.forEach(clearTimeout); }
    };
  }

  var EASY = [2, 3, 4, 5, 10];
  function easyKeys() {
    return E.FACTS.filter(function (k) {
      var p = E.parse(k);
      return EASY.indexOf(p[0]) >= 0 && EASY.indexOf(p[1]) >= 0;
    });
  }
  function learnedKeys() {
    return E.FACTS.filter(function (k) { return S.facts[k] && S.facts[k].lv >= 1; });
  }

  /* ---------- الشهادة والمشاركة ---------- */
  function cert() {
    var c = E.counts(S, E.today()), d = new Date(S.mastered || Date.now());
    var full = !!S.mastered, guest = !USER || USER.role === 'guest';
    var text = full
      ? (c.gold === 45 ? 'أتقن جدول الضرب كاملًا، واجتاز التحدي الأكبر، وصارت لوحته كلها ذهبية.' : 'أتقن جدول الضرب كاملًا واجتاز التحدي الأكبر بـ ' + S.bossBest + ' من 45.')
      : 'لوّن ' + c.colored + ' من 45 بلاطة في طريقه إلى إتقان جدول الضرب.';
    app.innerHTML = topbar() +
      '<main class="cert-wrap">' +
      (guest ? '<label class="field no-print">اكتب اسمك ليظهر في الشهادة' +
        '<input id="name" type="text" maxlength="40" autocomplete="off" value="' + esc(S.name) + '" placeholder="الاسم"></label>' : '') +
      '<article class="cert' + (full ? ' full' : '') + '">' +
      '<span class="khatam big" aria-hidden="true"></span>' +
      '<h2>' + (full ? 'شهادة إتقان جدول الضرب' : 'شهادة تقدّم في جدول الضرب') + '</h2>' +
      '<p>تشهد «جدول رجب» أن</p>' +
      '<p class="who" id="who">' + (esc(S.name) || '........') + '</p>' +
      '<p>' + t(text) + '</p>' +
      boardHTML(true) +
      '<p class="date">' + fmt(d.getDate()) + '/' + fmt(d.getMonth() + 1) + '/' + fmt(d.getFullYear()) + '</p>' +
      '<p class="sign">المعلم محمد رجب</p>' +
      '</article>' +
      '<div class="col no-print">' +
      '<button class="btn big" data-act="print">اطبع الشهادة أو احفظها</button>' +
      '<button class="btn ghost" data-act="share">أرسل نتيجتي</button>' +
      '<button class="btn ghost" data-act="home">العودة إلى لوحتي</button>' +
      '</div></main>';
    var input = app.querySelector('#name');
    if (input) input.addEventListener('input', function () {
      S.name = input.value.trim();
      app.querySelector('#who').textContent = S.name || '........';
      save();
    });
  }

  function share() {
    var day = E.today(), c = E.counts(S, day), streak = E.streakNow(S, day);
    var url = location.href.split('#')[0].split('?')[0];
    var text = (S.name ? S.name + ': ' : '') +
      (S.mastered ? 'أتقنت جدول الضرب واجتزت التحدي الأكبر في «جدول رجب»! ' : '') +
      'لوّنت ' + c.colored + ' من 45 بلاطة' +
      (c.gold ? '، منها ' + c.gold + ' ذهبية' : '') +
      (streak > 1 ? '، وأتمرن منذ ' + streak + ' أيام متتالية' : '') +
      '. رتبتي: ' + E.rank(S.stars).name + '.';
    if (navigator.share) {
      navigator.share({ title: 'جدول رجب', text: text, url: url }).catch(function () { /* أُلغيت */ });
    } else {
      window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener');
    }
  }

  /* ---------- لوحة المعلم وولي الأمر ---------- */
  function summaryOf(doc) {
    var st = doc && doc.state ? E.merge(E.newState(), doc.state) : E.newState();
    var c = E.counts(st, E.today());
    var weak = E.FACTS.filter(function (k) { return st.facts[k] && st.facts[k].bad; })
      .sort(function (a, b) { return st.facts[b].bad - st.facts[a].bad; }).slice(0, 6);
    return { st: st, c: c, weak: weak, last: st.streak.last, streak: E.streakNow(st, E.today()) };
  }
  function kpi(v, l) { return '<div class="kpi"><b>' + t(v) + '</b><small>' + l + '</small></div>'; }

  function studentDetail(name, code, doc, back) {
    var s = summaryOf(doc);
    var weak = s.weak.length ? '<div class="minis">' + s.weak.map(function (k) {
      var p = E.parse(k), f = s.st.facts[k];
      return '<span class="mini">' + tileHTML(s.st, p[0], p[1], E.today(), true) + '<small>' + eqHTMLs(p[0], p[1]) + '</small><small class="bad">' + t('أخطأ ' + f.bad) + '</small></span>';
    }).join('') + '</div>' : '<p class="muted">لا أخطاء مسجلة بعد.</p>';
    app.innerHTML = topbar() +
      '<main class="detail">' +
      '<h2>' + esc(name || code) + '</h2>' +
      '<p class="muted">' + t('الكود ' + code + '، آخر تمرين: ' + ago(s.last)) + '</p>' +
      '<div class="kpis">' +
      kpi(s.c.colored + '/45', 'ملوّنة') + kpi(String(s.c.gold), 'ذهبية') +
      kpi(String(s.streak), 'أيام متتالية') + kpi(s.st.mastered ? 'متقن' : (s.st.bossBest ? s.st.bossBest + '/45' : 'لم يدخله'), 'التحدي الأكبر') +
      '</div>' +
      boardHTML(true, s.st) +
      '<h3 class="sec">أكثر ما يخطئ فيه</h3>' + weak +
      '<button class="btn ghost" data-act="' + back + '">رجوع</button>' +
      '</main>';
  }

  var TEACH = { rows: null, q: '', err: '' };
  function teacher() {
    if (!TEACH.rows) {
      app.innerHTML = topbar() + '<main class="dash"><h2>لوحة المعلم</h2><p class="note">جاري تحميل الطلاب</p></main>';
      Promise.all([RT.all(), RT.students().catch(function () { return []; })]).then(function (r) {
        var names = {};
        r[1].forEach(function (s) { names[s.code] = s.name; });
        TEACH.rows = r[0].filter(function (d) { return d.role !== 'admin'; }).map(function (d) {
          return { code: d.code, name: d.name || names[d.code] || '', doc: d, s: summaryOf(d) };
        }).sort(function (a, b) { return (b.s.last || 0) - (a.s.last || 0) || b.s.c.colored - a.s.c.colored; });
        TEACH.err = '';
        if (cur && cur.teacher) go(teacher);
      }).catch(function (e) {
        console.warn(e);
        TEACH.rows = [];
        TEACH.err = e && e.code === 'permission-denied'
          ? 'لا توجد صلاحية لقراءة تقدّم الطلاب. أضف قاعدة القراءة للمجموعة tableProgress في Firestore.'
          : 'تعذر تحميل البيانات. تحقق من الإنترنت.';
        if (cur && cur.teacher) go(teacher);
      });
      return { teacher: true };
    }
    var rows = TEACH.rows, q = TEACH.q.trim();
    var list = q ? rows.filter(function (r) { return (r.name + ' ' + r.code).indexOf(q) >= 0; }) : rows;
    var active = rows.filter(function (r) { return r.s.last && E.today() - r.s.last <= 7; }).length;
    var mastered = rows.filter(function (r) { return r.s.st.mastered; }).length;
    app.innerHTML = topbar() +
      '<main class="dash">' +
      '<h2>لوحة المعلم</h2>' +
      (TEACH.err ? '<p class="err">' + TEACH.err + '</p>' : '') +
      '<div class="kpis">' + kpi(String(rows.length), 'طالب بدأ') + kpi(String(active), 'نشط هذا الأسبوع') + kpi(String(mastered), 'أتقن الجدول') + '</div>' +
      '<label class="field">ابحث بالاسم أو الكود<input id="tq" value="' + esc(TEACH.q) + '" autocomplete="off"></label>' +
      '<ul class="people">' + (list.length ? list.map(function (r) {
        return '<li><button data-act="t-stu" data-i="' + rows.indexOf(r) + '">' +
          '<span class="pn"><b>' + esc(r.name || r.code) + '</b><small>' + t(r.code + '، ' + ago(r.s.last)) + '</small></span>' +
          '<span class="pbar"><span class="bar"><i style="width:' + Math.round(r.s.c.colored / 45 * 100) + '%"></i></span><small>' + t(r.s.c.colored + '/45') + (r.s.c.gold ? t('، ذهبية ' + r.s.c.gold) : '') + '</small></span>' +
          (r.s.st.mastered ? '<span class="badge">متقن</span>' : '') + '</button></li>';
      }).join('') : '<li class="muted">' + (rows.length ? 'لا نتائج.' : 'لم يبدأ أي طالب بعد.') + '</li>') + '</ul>' +
      '<div class="row"><button class="btn ghost" data-act="t-refresh">تحديث</button><button class="btn ghost" data-act="home">جرّب الموقع كطالب</button></div>' +
      '</main>';
    var tq = app.querySelector('#tq');
    tq.addEventListener('input', function () {
      TEACH.q = tq.value;
      var pos = tq.selectionStart;
      go(teacher);
      var n = app.querySelector('#tq'); n.focus(); n.setSelectionRange(pos, pos);
    });
    return { teacher: true };
  }

  var PAR = { docs: null };
  function parent() {
    if (!PAR.docs) {
      app.innerHTML = topbar() + '<main class="dash"><h2>أبنائي</h2><p class="note">جاري التحميل</p></main>';
      Promise.all(USER.kids.map(function (k) { return RT.load(k.code).catch(function (e) { return { _err: e }; }); })).then(function (docs) {
        PAR.docs = docs;
        if (cur && cur.parent) go(parent);
      });
      return { parent: true };
    }
    app.innerHTML = topbar() +
      '<main class="dash"><h2>أبنائي</h2>' +
      '<p class="note">تابع تقدّم أبنائك في حفظ جدول الضرب. يدخل كل ابن بكوده هو ليتمرّن.</p>' +
      '<ul class="people">' + USER.kids.map(function (k, i) {
        var d = PAR.docs[i], s = d && !d._err ? summaryOf(d) : null;
        return '<li><button data-act="p-kid" data-i="' + i + '"' + (s ? '' : ' disabled') + '>' +
          '<span class="pn"><b>' + esc(k.name || k.code) + '</b><small>' + (s ? t(ago(s.last)) : d && d._err ? 'تعذر التحميل' : 'لم يبدأ بعد') + '</small></span>' +
          '<span class="pbar"><span class="bar"><i style="width:' + (s ? Math.round(s.c.colored / 45 * 100) : 0) + '%"></i></span><small>' + t((s ? s.c.colored : 0) + '/45') + '</small></span>' +
          (s && s.st.mastered ? '<span class="badge">متقن</span>' : '') + '</button></li>';
      }).join('') + '</ul></main>';
    return { parent: true };
  }

  /* ---------- مختبر الأنماط: لوحة المئة ---------- */
  var PATTERN = {
    2: 'مضاعفات 2 هي الأعداد الزوجية: آحادها دائمًا 0 أو 2 أو 4 أو 6 أو 8.',
    3: 'اجمع رقمي أي مضاعف للـ3 تجد الناتج 3 أو 6 أو 9: مثلًا 27 ← [[2 + 7 = 9]].',
    4: 'مضاعفات 4 كلها زوجية، وهي «كل ثاني» عدد من مضاعفات 2.',
    5: 'آحاد مضاعفات 5 دائمًا 0 أو 5، فتظهر في عمودين فقط.',
    6: 'مضاعفات 6 زوجية ومن مضاعفات 3 في الوقت نفسه.',
    7: 'آحاد مضاعفات 7 لا تتكرر أبدًا حتى 70: 7، 4، 1، 8، 5، 2، 9، 6، 3، 0.',
    8: 'كل مضاعف للـ8 هو ضعف مضاعف للـ4: [[4 × 6 = 24]] إذن [[8 × 6 = 48]].',
    9: 'العشرات تزيد واحدًا والآحاد تنقص واحدًا، فتنزل قطريًّا، ومجموع الرقمين دائمًا 9.',
    10: 'مضاعفات 10 كلها تنتهي بصفر، وتقف في عمود واحد.'
  };
  function lab() {
    var n = 0, mode = 'see', found = {}, timers = [], dead = false;
    function later(fn, ms) { timers.push(setTimeout(function () { if (!dead) fn(); }, ms)); }
    var pick = '';
    for (var k = 2; k <= 10; k++) pick += '<button data-act="lab-n" data-n="' + k + '" aria-pressed="false">' + fmt(k) + '</button>';
    var grid = '';
    for (var v = 1; v <= 100; v++) grid += '<button data-act="lab-cell" data-v="' + v + '" aria-label="' + v + '">' + fmt(v) + '</button>';
    app.innerHTML = topbar() +
      '<main class="lab"><h2>مختبر الأنماط</h2>' +
      '<div id="lcoach">' + coach('اختر جدولًا، وسأريك سرّه على لوحة المئة.') + '</div>' +
      '<div class="picker">' + pick + '</div>' +
      '<div class="skip" id="skip" dir="' + eqDir() + '"></div>' +
      '<div class="hgrid" dir="' + eqDir() + '">' + grid + '</div>' +
      '<div class="row"><button class="btn ghost" data-act="lab-hunt" disabled>دورك: اصطد المضاعفات</button>' +
      '<button class="btn ghost" data-act="home">لوحتي</button></div></main>';
    var cells = app.querySelectorAll('.hgrid button'), skip = app.querySelector('#skip'), lc = app.querySelector('#lcoach'), hunt = app.querySelector('[data-act="lab-hunt"]');
    function say(h) { lc.innerHTML = coach(h); }
    function clear() { timers.forEach(clearTimeout); timers = []; cells.forEach(function (c) { c.className = ''; }); skip.innerHTML = ''; }
    function show(m) {
      n = m; mode = 'see'; found = {}; clear();
      app.querySelectorAll('.picker button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.n === m); });
      say(t('شاهد مضاعفات ' + m + ' وهي تضيء...'));
      for (var i = 1; i * m <= 100; i++) (function (i) {
        later(function () {
          var c = cells[i * m - 1];
          c.className = 'hit' + (i > 10 ? ' alt' : '');
          if (i <= 10) skip.insertAdjacentHTML('beforeend', '<span>' + fmt(i * m) + '</span>');
          sfx('step', Math.min(i, 12));
        }, i * 170);
      })(i);
      later(function () { say(t(PATTERN[m])); hunt.disabled = false; }, (Math.floor(100 / m) + 1) * 170);
    }
    function huntStart() {
      mode = 'hunt'; found = {}; clear(); hunt.disabled = true;
      say(t('دورك! اضغط كل مضاعفات ' + n + ' من ' + n + ' إلى ' + (10 * n) + '. عددها 10.'));
    }
    function tap(v) {
      if (mode !== 'hunt') return;
      var c = cells[v - 1];
      if (v % n === 0 && v <= 10 * n) {
        if (found[v]) return;
        found[v] = 1; c.className = 'found'; sfx('ok');
        var got = Object.keys(found).length;
        if (got === 10) {
          mode = 'done'; S.stars += 5; save();
          say(t('اصطدتها كلها! +5 نجوم. جرّب جدولًا آخر.')); sfx('win'); later(function () { sfx('hoot'); }, 600);
          hunt.disabled = false;
        } else say(t('أحسنت! بقي ' + (10 - got) + '.'));
      } else {
        c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope'); sfx('bad');
        say(t(v + ' ليس من مضاعفات ' + n + '. ' + (v % n ? 'لو قسمته على ' + n + ' يبقى باقٍ.' : 'هو أكبر من [[10 × ' + n + ']].')));
      }
    }
    return {
      act: function (a, el) {
        if (a === 'lab-n') { show(+el.dataset.n); return true; }
        if (a === 'lab-hunt') { if (n) huntStart(); return true; }
        if (a === 'lab-cell') { tap(+el.dataset.v); return true; }
        return false;
      },
      destroy: function () { dead = true; timers.forEach(clearTimeout); }
    };
  }

  /* ---------- الأحداث ---------- */
  var ACT = {
    home: function () { go(home); },
    teacher: function () { go(teacher); },
    close: closeSheet,
    digits: function () { S.digits = S.digits === 'ar' ? 'en' : 'ar'; writeLocal(); rerender(); },
    sound: function () { S.sound = !S.sound; writeLocal(); sfx('ok'); rerender(); },
    tile: function (el) { tileSheet(+el.dataset.a, +el.dataset.b); },
    smart: function () { start({ mode: 'smart', len: 20 }); },
    station: function (el) {
      var i = +el.dataset.i;
      if (!E.stations(S)[i].open) { station(i); return; }
      go(function () { station(i); return { stn: i, again: function () { ACT.station({ dataset: { i: i } }); } }; });
    },
    'stn-learn': function (el) {
      var i = +el.dataset.i, x = E.stations(S)[i];
      start({ mode: 'smart', len: x.done ? 12 : 16, keys: x.done ? x.all : x.keys, maxNew: 9, station: i });
    },
    'stn-game': function (el) {
      var x = E.stations(S)[+el.dataset.i];
      gamePicker(x.all, 'جدول ' + x.t);
    },
    game: function (el) { openGame(el.dataset.g); },
    'g-pick': function (el) { var p = PICK; closeSheet(); openGame(el.dataset.g, p.keys, p.title); },
    'table-go': function (el) { var n = +el.dataset.n; start({ mode: 'table', table: n, keys: E.tableKeys(n) }); },
    missing: function () {
      var keys = learnedKeys();
      start({ mode: 'missing', len: 15, keys: keys.length >= 6 ? keys : E.FACTS });
    },
    boss: function () {
      var c = E.counts(S, E.today());
      if (c.colored < 45 && !S.mastered) {
        openSheet('<h2>التحدي الأكبر</h2><p class="note">' + t('يُفتح بعد تلوين البلاطات كلها. لوّنت ' + c.colored + ' من 45، والطريق أمامك في رحلة الجداول.') + '</p>' +
          '<button class="btn" data-act="close">حسنًا</button>');
        return;
      }
      openSheet(coach('أنا واثقة فيك! خذ نفسًا عميقًا.', 'big') + '<h2>التحدي الأكبر</h2>' +
        '<p class="note">' + t('45 سؤالًا من الجدول كله، لكل سؤال 5 ثوانٍ فقط. تحتاج 42 إجابة صحيحة في الوقت لتأخذ شهادة الإتقان.') + '</p>' +
        '<button class="btn big" data-act="boss-go">أنا مستعد</button><button class="btn ghost" data-act="close">ليس الآن</button>');
    },
    place: function () {
      openSheet(coach(t('سأسألك حتى 45 سؤالًا من الأسهل للأصعب، لكل سؤال 6 ثوانٍ. ما تعرفه بسرعة ألوّنه لك فورًا.'), 'big') +
        '<button class="btn big" data-act="place-go">ابدأ</button><button class="btn ghost" data-act="close">ليس الآن</button>');
      sfx('hoot');
    },
    'place-go': function () { start({ mode: 'place', keys: E.placeKeys(), limit: 6000 }); },
    lab: function () { go(lab); },
    'boss-go': function () { start({ mode: 'boss', keys: E.FACTS, limit: 5000, pass: 42 }); },
    'practice-missed': function () {
      var m = cur && cur.missed ? cur.missed : [];
      start({ mode: 'smart', len: Math.max(10, m.length * 2), keys: m.length ? m : E.FACTS });
    },
    sprint: function () {
      var keys = learnedKeys();
      if (keys.length < 8 || keys.length === 45) return ACT['sprint-all']();
      openSheet('<h2>سباق الدقيقة</h2><p class="note">في ماذا تريد أن تسابق؟</p>' +
        '<button class="btn" data-act="sprint-mine">' + t('ما تعلمته حتى الآن (' + keys.length + ' بلاطة)') + '</button>' +
        '<button class="btn ghost" data-act="sprint-all">كل الجدول</button>');
    },
    'sprint-mine': function () { start({ mode: 'sprint', seconds: 60, keys: learnedKeys() }); },
    'sprint-all': function () { start({ mode: 'sprint', seconds: 60, keys: E.FACTS }); },
    duel: function () {
      openSheet('<h2>تحدي اثنين</h2><p class="note">ضعا الجهاز بينكما، ولكل لاعب نصف الشاشة.</p>' +
        '<button class="btn" data-act="duel-easy">' + t('الجداول السهلة: 2 و 3 و 4 و 5 و 10') + '</button>' +
        '<button class="btn ghost" data-act="duel-all">كل الجدول</button>');
    },
    'duel-easy': function () { var k = easyKeys(); go(function () { return duel(k); }); },
    'duel-all': function () { go(function () { return duel(E.FACTS); }); },
    'duel-again': function () { if (cur && cur.again) cur.again(); },
    again: function () { if (cur && cur.again) cur.again(); },
    cert: function () { go(cert); },
    print: function () { window.print(); },
    share: share,
    account: function () {
      openSheet('<h2>' + esc(USER.name || USER.code) + '</h2>' +
        '<p class="muted">' + t('الكود ' + USER.code) + '</p>' +
        (USER.role === 'admin' ? '<button class="btn" data-act="teacher">لوحة المعلم</button>' : '') +
        '<button class="btn ghost" data-act="logout">تسجيل الخروج</button>');
    },
    logout: function () {
      if (pushT) push();
      closeSheet();
      TEACH.rows = null; PAR.docs = null;
      var was = USER;
      USER = null; KEY = 'ragabtable.v1'; loginErr = ''; cloudErr = false;
      var d = S.digits, so = S.sound;
      S = E.newState(); S.digits = d; S.sound = so;
      if (was && was.role !== 'guest' && window.RT && RT.ok) RT.signOut(); else go(login);
    },
    guest: function () { startAs({ code: 'guest', role: 'guest', name: '', kids: [] }); },
    't-stu': function (el) { var r = TEACH.rows[+el.dataset.i]; go(function () { studentDetail(r.name, r.code, r.doc, 'teacher'); }); },
    't-refresh': function () { TEACH.rows = null; go(teacher); },
    'p-kid': function (el) { var i = +el.dataset.i, k = USER.kids[i]; go(function () { studentDetail(k.name, k.code, PAR.docs[i], 'p-back'); }); },
    'p-back': function () { go(parent); },
    'reset-ask': function () {
      openSheet('<h2>مسح التقدّم؟</h2><p class="note">ستعود كل البلاطات غير ملوّنة، ولا يمكن التراجع.</p>' +
        '<button class="btn danger" data-act="reset">نعم، امسح وابدأ من جديد</button>' +
        '<button class="btn ghost" data-act="close">لا، أبقِ تقدّمي</button>');
    },
    reset: function () {
      var keep = { digits: S.digits, sound: S.sound, name: S.name };
      S = E.newState();
      S.digits = keep.digits; S.sound = keep.sound; S.name = keep.name;
      save(); push(); go(home);
    }
  };

  function rerender() {
    var m = app.querySelector('main');
    if (!m) return go(home);
    if (m.classList.contains('dash')) return go(USER && USER.role === 'parent' ? parent : teacher);
    if (m.classList.contains('cert-wrap')) return go(cert);
    if (m.classList.contains('lab')) return go(lab);
    if (m.classList.contains('study') && cur && cur.stn != null) { var i = cur.stn; return ACT.station({ dataset: { i: i } }); }
    go(home);
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('#gm')) return;
    var tapEl = e.target.closest('[data-tap]');
    if (tapEl) {
      if (e.detail === 0 && cur && cur.tap) cur.tap(tapEl);
      return;
    }
    var el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    var a = el.dataset.act;
    if (cur && cur.act && cur.act(a, el)) return;
    if (ACT[a]) ACT[a](el);
  });

  document.addEventListener('pointerdown', function (e) {
    if (e.target.closest('#gm')) return;
    var el = e.target.closest('[data-tap]');
    if (!el || !cur || !cur.tap) return;
    e.preventDefault();
    cur.tap(el);
  });

  document.addEventListener('keydown', function (e) {
    if (document.getElementById('gm')) return;
    if (e.key === 'Escape' && sheetEl) { closeSheet(); return; }
    if (e.target && e.target.tagName === 'INPUT') return;
    if (cur && cur.key && cur.key(e)) e.preventDefault();
  });

  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); } catch (e) { /* لا شيء */ } }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* يعمل بدون تخزين مؤقت */ });
  }

  /* ---------- الإقلاع ---------- */
  var prefs = readLocal('ragabtable.v1');
  if (prefs) { S.digits = prefs.digits; S.sound = prefs.sound; }
  boot();
  (function waitCloud(n) {
    if (window.RT) {
      RT.onUser(function (u, err) {
        if (u) { loginErr = ''; startAs(u); return; }
        if (err) loginErr = err;
        if (USER && USER.role === 'guest') return;
        if (err === 'slow' && document.getElementById('lf')) return;
        USER = null;
        go(login);
      });
      return;
    }
    if (n > 60) { loginErr = 'load'; go(login); return; }
    setTimeout(function () { waitCloud(n + 1); }, 50);
  })(0);
})();
