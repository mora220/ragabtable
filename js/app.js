/* جدول رجب: الواجهة. لا خادم ولا تسجيل، والتقدّم محفوظ في متصفح الطالب فقط. */
(function () {
  'use strict';

  var E = window.RagabEngine;
  var STORE = 'ragabtable.v1';
  var app = document.getElementById('app');
  var S = load();
  var cur = null; // الشاشة الحالية: { key(e), destroy() }

  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (o && o.v === 1) {
        var base = E.newState();
        Object.keys(o).forEach(function (k) { base[k] = o[k]; });
        return base;
      }
    } catch (e) { /* تخزين غير متاح: نكمل بدون حفظ */ }
    return E.newState();
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* نكمل */ }
  }

  /* ---------- أرقام ونصوص ---------- */
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function fmt(n) {
    var s = String(n);
    return S.digits === 'ar' ? s.replace(/\d/g, function (d) { return AR[d]; }) : s;
  }
  // اتجاه المعادلة يتبع شكل الأرقام: ٦ × ٧ = ٤٢ من اليمين، و 6 × 7 = 42 من اليسار
  function eqDir() { return S.digits === 'ar' ? 'rtl' : 'ltr'; }
  // نص فيه أرقام، وما بين [[ ]] معادلة تُعزل باتجاهها
  function t(s) {
    return s.replace(/\[\[(.+?)\]\]/g, function (_, x) {
      return '<span class="m" dir="' + eqDir() + '">' + x + '</span>';
    }).replace(/\d/g, function (d) { return S.digits === 'ar' ? AR[d] : d; });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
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
  function factText(k) { var p = E.parse(k); return '[[' + p[0] + ' × ' + p[1] + ' = ' + (p[0] * p[1]) + ']]'; }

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
    8: 'جدول 8: ضعف، ثم ضعف، ثم ضعف.',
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
  function sfx(name) {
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
      else if (name === 'glaze') { beep(523, n, 0.1); beep(659, n + 0.09, 0.1); beep(784, n + 0.18, 0.1); beep(1047, n + 0.27, 0.3); }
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
  // سماع الحقيقة يثبّتها. يعمل فقط إن كان في الجهاز صوت عربي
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

  /* ---------- أجزاء مشتركة ---------- */
  function go(fn) {
    if (cur && cur.destroy) cur.destroy();
    cur = null;
    closeSheet();
    window.scrollTo(0, 0);
    cur = fn() || null;
  }

  function topbar() {
    return '<header class="top">' +
      '<button class="brand" data-act="home"><span class="khatam" aria-hidden="true"></span>جدول رجب</button>' +
      '<div class="tools">' +
      '<button class="chip" data-act="digits" aria-label="تبديل شكل الأرقام">' + (S.digits === 'ar' ? '123' : '١٢٣') + '</button>' +
      '<button class="chip' + (S.sound ? ' on' : ' off') + '" data-act="sound" aria-pressed="' + S.sound + '">الصوت</button>' +
      '</div></header>';
  }

  function tileBand(a, b) { return (Math.abs(a - 6) + Math.abs(b - 6)) % 4; }
  var LV_NAME = ['لم تبدأها بعد', 'تتعلمها الآن', 'تتعلمها الآن', 'ملوّنة: حفظتها', 'ملوّنة وفي طريقها للذهب', 'ذهبية: ثبتت في ذاكرتك'];

  function tileHTML(a, b, day, still) {
    var f = S.facts[E.key(a, b)], lv = f ? f.lv : 0;
    var due = lv >= 3 && f.due <= day;
    var cls = 'tile c' + tileBand(a, b) + ' lv' + lv + (due ? ' due' : '');
    var label = fmt(a) + ' × ' + fmt(b) + '، ' + LV_NAME[lv] + (due ? '، تحتاج مراجعة' : '');
    var txt = lv > 0 ? fmt(a * b) : '';
    if (still) return '<span class="' + cls + '">' + txt + '</span>';
    return '<button class="' + cls + '" data-act="tile" data-a="' + a + '" data-b="' + b + '" aria-label="' + label + '">' + txt + '</button>';
  }

  function boardHTML(still) {
    var day = E.today(), a, b;
    var h = '<div class="board" dir="' + eqDir() + '"><span class="hd">×</span>';
    for (b = 2; b <= 10; b++) h += '<span class="hd">' + fmt(b) + '</span>';
    for (a = 2; a <= 10; a++) {
      h += '<span class="hd">' + fmt(a) + '</span>';
      for (b = 2; b <= 10; b++) h += tileHTML(a, b, day, still);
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

  /* ---------- الرئيسية ---------- */
  function home() {
    var day = E.today(), c = E.counts(S, day), streak = E.streakNow(S, day);
    var doneToday = S.streak.last === day;
    var all = c.colored === 45;

    var lead;
    if (c.seen === 0) lead = 'جدول الضرب كله 45 بلاطة فقط، لأن [[3 × 7]] هي نفسها [[7 × 3]]. لوّنها كلها وتكون قد حفظته.';
    else if (all && c.gold === 45) lead = 'لوحتك كلها ذهبية. جدول الضرب صار ملكك.';
    else if (all) lead = 'لوّنت اللوحة كلها. بقي أن تثبّتها حتى تصير ذهبية: ' + fmt(c.gold) + ' من 45 حتى الآن.';
    else lead = 'لوّنت ' + fmt(c.colored) + ' من 45 بلاطة' + (c.gold ? '، منها ' + fmt(c.gold) + ' ذهبية.' : '.');

    var note;
    if (c.due) note = cnt(c.due, 'بلاطة واحدة تحتاج', 'بلاطتان تحتاجان', 'بلاطات تحتاج', 'بلاطة تحتاج') + ' مراجعة اليوم حتى لا يبهت لونها.';
    else if (doneToday) note = 'أنهيت تمرين اليوم. يمكنك أن تلعب أكثر أو تعود غدًا.';
    else if (c.seen === 0) note = 'خمس دقائق في اليوم تكفي.';
    else note = 'خمس دقائق تكفي. كل يوم تتمرن فيه يقرّبك من الذهب.';

    var best = S.best.sprint;
    app.innerHTML = topbar() +
      '<main class="home">' +
      '<section class="hero">' +
      '<p class="lead">' + t(lead) + '</p>' +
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
      (streak > 1 ? '<p class="streak"><span class="flame" aria-hidden="true"></span>' + t('تتمرن منذ ' + days(streak) + ' بلا انقطاع') + '</p>' : '') +
      '<button class="btn big" data-act="smart">' + (c.seen ? 'ابدأ تمرين اليوم' : 'ابدأ أول تمرين') + '</button>' +
      '<p class="note">' + t(note) + '</p>' +
      '<nav class="modes" aria-label="ألعاب أخرى">' +
      modeRow('tables', 'c1', 'تعلّم جدولًا', 'اختر جدولًا، اعرف حيلته، ثم اختبر نفسك فيه') +
      modeRow('sprint', 'c2', 'سباق الدقيقة', 'أكبر عدد من الإجابات في 60 ثانية' + (best ? '. رقمك القياسي ' + best : '')) +
      modeRow('missing', 'c3', 'العدد المخفي', '[[6 × ' + (S.digits === 'ar' ? '؟' : '?') + ' = 42]] تمهيد للقسمة') +
      modeRow('duel', 'c0', 'تحدي اثنين', 'أنت وصديقك وجهًا لوجه على جهاز واحد') +
      '</nav>' +
      '<div class="row">' +
      '<button class="btn ghost" data-act="share">أرسل نتيجتي</button>' +
      '<button class="btn ghost" data-act="cert">شهادتي</button>' +
      '</div>' +
      '</section>' +
      '</main>' +
      '<footer class="foot"><p>إعداد المعلم محمد رجب. مجاني وبدون تسجيل، وتقدّمك محفوظ على جهازك فقط.</p>' +
      '<button class="link" data-act="reset-ask">مسح تقدّمي والبدء من جديد</button></footer>';
  }
  function modeRow(act, color, title, desc) {
    return '<button class="mode" data-act="' + act + '"><span class="tile ' + color + ' lv3" aria-hidden="true"></span>' +
      '<span class="mode-txt"><b>' + title + '</b><small>' + t(desc) + '</small></span><span class="chev" aria-hidden="true"></span></button>';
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

  /* ---------- شاشة التمرين (لكل الأوضاع التي فيها لوحة أرقام) ---------- */
  function drill(opts) {
    var ses = new E.Session(S, opts);
    var sprint = opts.mode === 'sprint';
    var q = null, buf = '', locked = true, fixing = false, dead = false, t0 = 0;
    var clock = null, endAt = 0, timers = [];

    var pad = '';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach(function (d) {
      pad += '<button class="key" data-tap="d" data-d="' + d + '">' + fmt(d) + '</button>';
    });
    pad += '<button class="key alt" data-tap="back" aria-label="مسح">⌫</button>' +
      '<button class="key" data-tap="d" data-d="0">' + fmt(0) + '</button>' +
      '<button class="key alt idk" data-tap="idk">لا أعرف</button>';

    app.innerHTML =
      '<div class="drill">' +
      '<header class="dtop">' +
      '<button class="x" data-act="home" aria-label="خروج إلى اللوحة">✕</button>' +
      '<div class="prog" aria-hidden="true"><i id="prog"></i></div>' +
      '<span class="tally" id="tally"></span>' +
      '</header>' +
      '<div class="stage" id="stage"></div>' +
      '<div class="pad" dir="ltr">' + pad + '</div>' +
      '</div>';

    var root = app.querySelector('.drill'), stage = app.querySelector('#stage'), prog = app.querySelector('#prog'), tally = app.querySelector('#tally');

    function later(fn, ms) {
      timers.push(setTimeout(function () { if (!dead) fn(); }, ms));
    }

    function eqHTML() {
      var vals = [q.a, q.b, q.a * q.b], parts = vals.map(function (v, i) {
        return i === q.hide ? '<span class="slot" id="slot"></span>' : '<span>' + fmt(v) + '</span>';
      });
      return '<p class="eq" dir="' + eqDir() + '">' + parts[0] + '<i>×</i>' + parts[1] + '<i>=</i>' + parts[2] + '</p>';
    }

    function paintTop() {
      if (sprint) {
        tally.textContent = fmt(ses.correct);
      } else {
        prog.style.width = Math.min(100, Math.round((ses.asked - 1) / ses.len * 100)) + '%';
        var owed = ses.debts.filter(function (d) { return !d.soft; }).length;
        tally.textContent = owed ? 'عليك ' + fmt(owed) : '';
        tally.title = owed ? 'حقائق أخطأت فيها وسترجع لك حتى تتقنها' : '';
      }
    }

    function paintSlot() {
      var slot = app.querySelector('#slot');
      if (!slot) return;
      slot.textContent = buf ? fmt(buf) : (S.digits === 'ar' ? '؟' : '?');
      slot.classList.toggle('empty', !buf);
    }

    function ask() {
      q = ses.next();
      if (!q) return finish();
      buf = ''; fixing = false; locked = true;
      paintTop();
      if (q.teach) return teach();
      show();
    }

    function teach() {
      root.classList.add('teachmode');
      stage.className = 'stage teaching';
      stage.innerHTML =
        '<div class="card">' +
        '<h2>بلاطة جديدة</h2>' +
        '<p class="eq-full" dir="' + eqDir() + '">' + fmt(q.a) + ' × ' + fmt(q.b) + ' = ' + fmt(q.a * q.b) + '</p>' +
        dotsHTML(q.a, q.b) +
        '<p class="hint">' + hint(q.a, q.b) + '</p>' +
        '<button class="btn" data-act="teach-ok">فهمت، اسألني</button>' +
        '</div>';
      sayFact(q.a, q.b);
      var b = stage.querySelector('button');
      if (b) b.focus();
    }

    function show() {
      root.classList.remove('teachmode');
      stage.className = 'stage';
      stage.innerHTML =
        (sprint ? '' : '<div class="fuse" aria-hidden="true"><i style="animation-duration:' + E.FAST_MS + 'ms"></i></div>') +
        eqHTML() +
        '<p class="msg" id="msg" aria-live="polite">' + (q.debt ? 'هذه رجعت لك. ركّز.' : '') + '</p>';
      paintSlot();
      locked = false;
      t0 = performance.now();
      if (sprint && !clock) startClock();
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

    function submit(v) {
      locked = true;
      var r = ses.answer(q, v, performance.now() - t0);
      save();
      stage.classList.add('answered');
      if (r.correct) right(r); else wrong();
    }

    function right(r) {
      var slot = app.querySelector('#slot'), msg = app.querySelector('#msg');
      slot.classList.add('ok');
      var p = E.parse(q.k), big = r.g.colored || r.g.gold;
      if (r.g.gold) msg.innerHTML = t('بلاطة [[' + p[0] + ' × ' + p[1] + ']] صارت ذهبية');
      else if (r.g.colored) msg.innerHTML = t('لوّنت بلاطة [[' + p[0] + ' × ' + p[1] + ']]');
      else msg.textContent = r.fast ? 'سريع وصحيح' : 'صحيح، والمرة القادمة أسرع';
      if (big) stage.classList.add('glazed');
      sfx(big ? 'glaze' : 'ok');
      paintTop();
      later(ask, big ? 1150 : (sprint ? 320 : 520));
    }

    function wrong() {
      sfx('bad');
      stage.classList.add('missed');
      var full = fmt(q.a) + ' × ' + fmt(q.b) + ' = ' + fmt(q.a * q.b);
      if (sprint) {
        var slot = app.querySelector('#slot');
        slot.textContent = fmt(q.answer); slot.classList.remove('empty'); slot.classList.add('bad');
        return later(ask, 1100);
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
      save();
      go(function () { return result(opts, sum, extra); });
    }

    function onTap(el) {
      var k = el.dataset.tap;
      if (k === 'd') press('d', el.dataset.d);
      else if (k === 'back' || k === 'idk') press(k);
    }

    ask();

    return {
      tap: onTap,
      act: function (a) {
        if (a === 'teach-ok' && q && q.teach && locked) { show(); return true; }
        return false;
      },
      key: function (e) {
        var d = e.key;
        var i = AR.indexOf(d);
        if (i >= 0) d = String(i);
        if (/^[0-9]$/.test(d)) { press('d', d); return true; }
        if (e.key === 'Backspace') { press('back'); return true; }
        return false;
      },
      destroy: function () {
        dead = true;
        timers.forEach(clearTimeout);
        if (clock) clearInterval(clock);
      }
    };
  }

  /* ---------- النتيجة ---------- */
  function miniTiles(keys) {
    var day = E.today();
    return '<div class="minis">' + keys.map(function (k) {
      var p = E.parse(k);
      return '<span class="mini">' + tileHTML(p[0], p[1], day, true) + '<small dir="' + eqDir() + '">' + fmt(p[0]) + ' × ' + fmt(p[1]) + '</small></span>';
    }).join('') + '</div>';
  }

  function result(opts, sum, extra) {
    var head, body = '', mode = opts.mode;
    var c = E.counts(S, E.today());

    if (mode === 'sprint') {
      head = 'أجبت ' + cnt(sum.correct, 'إجابة واحدة صحيحة', 'إجابتين صحيحتين', 'إجابات صحيحة', 'إجابة صحيحة') + ' في دقيقة';
      if (!sum.correct) head = 'انتهت الدقيقة';
      body += '<p class="note">' + t(extra.record ? 'رقم قياسي جديد لك.' : 'رقمك القياسي ' + S.best.sprint + '. حاول أن تكسره.') + '</p>';
    } else if (mode === 'table') {
      head = sum.flawless ? 'جدول ' + opts.table + ' بلا أي خطأ' : 'أنهيت جدول ' + opts.table;
      body += '<p class="note">' + t(sum.flawless
        ? (extra.stamp ? 'حصلت على ختم جدول ' + opts.table + '.' : 'ختم جدول ' + opts.table + ' عندك من قبل، وما زلت تتقنه.')
        : 'أعده بلا أي خطأ لتحصل على ختمه.') + '</p>';
    } else {
      head = sum.colored.length ? 'لوّنت ' + tiles(sum.colored.length) + ' جديدة'
        : sum.gold.length ? 'صارت ' + tiles(sum.gold.length) + ' ذهبية'
        : 'تمرين كامل. أحسنت';
    }

    if (sum.colored.length) body += miniTiles(sum.colored);
    if (mode !== 'sprint' && sum.gold.length && sum.colored.length) {
      body += '<p class="note">' + t('وصارت ' + tiles(sum.gold.length) + ' ذهبية.') + '</p>';
    }
    if (sum.total) {
      body += '<p class="line">' + t(sum.correct + ' صحيحة من ' + sum.total + '، منها ' + sum.fast + ' سريعة.') + '</p>';
    }
    if (sum.hardest) {
      var p = E.parse(sum.hardest);
      body += '<div class="hard"><h3>أكثر واحدة تعبتك اليوم</h3>' +
        '<p class="eq-full" dir="' + eqDir() + '">' + fmt(p[0]) + ' × ' + fmt(p[1]) + ' = ' + fmt(p[0] * p[1]) + '</p>' +
        '<p class="hint">' + hint(p[0], p[1]) + '</p></div>';
    }
    if (mode !== 'sprint' && c.colored === 45 && sum.colored.length) {
      body += '<p class="note strong">اكتملت اللوحة. شهادتك جاهزة.</p>';
    }

    var again = { smart: 'تمرين آخر', sprint: 'سباق آخر', missing: 'مرة أخرى', table: 'أعد الجدول' }[mode];
    app.innerHTML = topbar() +
      '<main class="result">' +
      '<h2>' + t(head) + '</h2>' + body +
      '<div class="col">' +
      '<button class="btn big" data-act="home">العودة إلى لوحتي</button>' +
      '<button class="btn ghost" data-act="again">' + again + '</button>' +
      '</div></main>';
    sfx(sum.colored.length || sum.gold.length || extra.record || extra.stamp ? 'win' : 'ok');
    return { again: function () { start(opts); } };
  }

  function start(opts) {
    go(function () { return drill(opts); });
  }

  /* ---------- تعلّم جدولًا ---------- */
  function tables() {
    var h = topbar() + '<main class="tables"><h2>اختر جدولًا</h2>' +
      '<p class="note">' + t('ابدأ بالأسهل: 2 ثم 10 ثم 5.') + '</p><div class="tgrid">';
    E.ORDER.forEach(function (n) {
      var done = E.tableKeys(n).filter(function (k) { return S.facts[k] && S.facts[k].lv >= 3; }).length;
      h += '<button class="tbtn' + (S.stamps[n] ? ' stamped' : '') + '" data-act="study" data-n="' + n + '">' +
        '<b>' + fmt(n) + '</b><small>' + t(done + ' من 9') + '</small>' +
        (S.stamps[n] ? '<span class="stamp">مختوم</span>' : '') + '</button>';
    });
    app.innerHTML = h + '</div><button class="btn ghost" data-act="home">العودة إلى لوحتي</button></main>';
  }

  function study(n) {
    var day = E.today(), rows = '';
    for (var m = 2; m <= 10; m++) {
      rows += '<li><span class="eq-row" dir="' + eqDir() + '">' + fmt(n) + ' × ' + fmt(m) + ' = <b>' + fmt(n * m) + '</b></span>' +
        tileHTML(n, m, day, true) + '</li>';
    }
    app.innerHTML = topbar() +
      '<main class="study">' +
      '<h2>' + t('جدول ' + n) + '</h2>' +
      '<p class="hint">' + t(TRICKS[n]) + '</p>' +
      '<ul class="rows">' + rows + '</ul>' +
      '<div class="col">' +
      '<button class="btn big" data-act="table-go" data-n="' + n + '">' + t('اختبرني في جدول ' + n) + '</button>' +
      '<button class="btn ghost" data-act="tables">جدول آخر</button>' +
      '</div></main>';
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
        // الخطأ يجمّد صاحبه لحظة، حتى لا ينفع الضغط العشوائي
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
    var c = E.counts(S, E.today()), d = new Date();
    var full = c.colored === 45;
    var text = full
      ? (c.gold === 45 ? 'أتقن جدول الضرب كاملًا وثبّته حتى صارت لوحته كلها ذهبية.' : 'حفظ جدول الضرب كاملًا ولوّن 45 بلاطة من 45.')
      : 'لوّن ' + c.colored + ' من 45 بلاطة في طريقه إلى حفظ جدول الضرب.';
    app.innerHTML = topbar() +
      '<main class="cert-wrap">' +
      '<label class="field no-print">اكتب اسمك ليظهر في الشهادة' +
      '<input id="name" type="text" maxlength="40" autocomplete="off" value="' + esc(S.name) + '" placeholder="الاسم"></label>' +
      '<article class="cert">' +
      '<span class="khatam big" aria-hidden="true"></span>' +
      '<h2>' + (full ? 'شهادة إتقان جدول الضرب' : 'شهادة تقدّم في جدول الضرب') + '</h2>' +
      '<p>تشهد لوحة «جدول رجب» أن</p>' +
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
    input.addEventListener('input', function () {
      S.name = input.value.trim();
      app.querySelector('#who').textContent = S.name || '........';
      save();
    });
  }

  function share() {
    var day = E.today(), c = E.counts(S, day), streak = E.streakNow(S, day);
    var url = location.href.split('#')[0].split('?')[0];
    var text = (S.name ? S.name + ': ' : '') +
      'لوّنت ' + c.colored + ' من 45 بلاطة في «جدول رجب» لحفظ جدول الضرب' +
      (c.gold ? '، منها ' + c.gold + ' ذهبية' : '') +
      (streak > 1 ? '، وأتمرن منذ ' + streak + ' أيام متتالية' : '') +
      (S.best.sprint ? '. رقمي في سباق الدقيقة ' + S.best.sprint : '') + '.';
    if (navigator.share) {
      navigator.share({ title: 'جدول رجب', text: text, url: url }).catch(function () { /* أُلغيت */ });
    } else {
      window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener');
    }
  }

  /* ---------- الأحداث ---------- */
  var ACT = {
    home: function () { go(home); },
    close: closeSheet,
    digits: function () { S.digits = S.digits === 'ar' ? 'en' : 'ar'; save(); go(home); },
    sound: function () { S.sound = !S.sound; save(); sfx('ok'); go(home); },
    tile: function (el) { tileSheet(+el.dataset.a, +el.dataset.b); },
    smart: function () { start({ mode: 'smart', len: 20 }); },
    tables: function () { go(tables); },
    study: function (el) { var n = +el.dataset.n; go(function () { study(n); }); },
    'table-go': function (el) { var n = +el.dataset.n; start({ mode: 'table', table: n, keys: E.tableKeys(n) }); },
    missing: function () {
      var keys = learnedKeys();
      start({ mode: 'missing', len: 15, keys: keys.length >= 6 ? keys : E.FACTS });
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
    'reset-ask': function () {
      openSheet('<h2>مسح التقدّم؟</h2><p class="note">ستعود كل البلاطات غير ملوّنة، ولا يمكن التراجع.</p>' +
        '<button class="btn danger" data-act="reset">نعم، امسح وابدأ من جديد</button>' +
        '<button class="btn ghost" data-act="close">لا، أبقِ تقدّمي</button>');
    },
    reset: function () {
      var keep = { digits: S.digits, sound: S.sound, name: S.name };
      S = E.newState();
      S.digits = keep.digits; S.sound = keep.sound; S.name = keep.name;
      save(); go(home);
    }
  };

  document.addEventListener('click', function (e) {
    var tapEl = e.target.closest('[data-tap]');
    if (tapEl) { // اللمس يُعالج في pointerdown، وهنا لوحة المفاتيح فقط
      if (e.detail === 0 && cur && cur.tap) cur.tap(tapEl);
      return;
    }
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var a = el.dataset.act;
    if (cur && cur.act && cur.act(a, el)) return;
    if (ACT[a]) ACT[a](el);
  });

  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('[data-tap]');
    if (!el || !cur || !cur.tap) return;
    e.preventDefault();
    cur.tap(el);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheetEl) { closeSheet(); return; }
    if (e.target && e.target.tagName === 'INPUT') return;
    if (cur && cur.key && cur.key(e)) e.preventDefault();
  });

  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); } catch (e) { /* لا شيء */ } }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* يعمل بدون تخزين مؤقت */ });
  }

  go(home);
})();
