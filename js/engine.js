/* جدول رجب: منطق الحفظ (بدون واجهة حتى يمكن اختباره وحده)
 *
 * الفكرة: جدول الضرب من ٢ إلى ١٠ هو ٤٥ حقيقة فقط، لأن ٣×٧ هي نفسها ٧×٣.
 * كل حقيقة لها مستوى من ٠ إلى ٥:
 *   ٠ جديدة، ١-٢ يتعلمها، ٣ ملوّنة (حفظها)، ٤ تثبيت، ٥ ذهبية (ثبتت على أيام متباعدة).
 * الصعود يحتاج إجابة صحيحة وسريعة. الخطأ ينزل مستويين ويصير «دَينًا»
 * يرجع للطالب داخل نفس التمرين حتى يجيبه صحيحًا مرتين.
 */
(function (root) {
  'use strict';

  var ORDER = [2, 10, 5, 3, 4, 9, 6, 7, 8]; // ترتيب تقديم الجداول من الأسهل
  var FAST_MS = 4000;                      // الإجابة السريعة = حفظ حقيقي لا عدّ على الأصابع
  var GAP = { 3: 1, 4: 3, 5: 10 };         // بعد كم يوم ترجع الحقيقة للمراجعة

  function key(a, b) { return a <= b ? a + 'x' + b : b + 'x' + a; }
  function parse(k) { var p = k.split('x'); return [+p[0], +p[1]]; }

  var FACTS = (function () {
    var seen = {}, out = [];
    ORDER.forEach(function (t) {
      for (var n = 2; n <= 10; n++) {
        var k = key(t, n);
        if (!seen[k]) { seen[k] = 1; out.push(k); }
      }
    });
    return out;
  })();

  /* محطات الرحلة: كل جدول يضيف حقائقه الجديدة فقط، فتقصر المحطات كلما تقدّم الطالب
     (جدول ٢ فيه ٩ جديدة، وجدول ٨ فيه حقيقة واحدة جديدة هي ٨ × ٨) */
  var STATIONS = (function () {
    var seen = {};
    return ORDER.map(function (t) {
      var own = [];
      for (var n = 2; n <= 10; n++) {
        var k = key(t, n);
        if (!seen[k]) { seen[k] = 1; own.push(k); }
      }
      return { t: t, keys: own };
    });
  })();

  var RANKS = [
    { at: 0, name: 'مبتدئ' }, { at: 60, name: 'مستكشف الأرقام' }, { at: 180, name: 'فارس الضرب' },
    { at: 400, name: 'بطل الجدول' }, { at: 750, name: 'عبقري الضرب' }, { at: 1200, name: 'أسطورة الضرب' }
  ];
  function rank(stars) {
    var i = 0;
    while (i + 1 < RANKS.length && stars >= RANKS[i + 1].at) i++;
    var next = RANKS[i + 1] || null;
    return { i: i, name: RANKS[i].name, next: next, need: next ? next.at - stars : 0,
      pct: next ? Math.round((stars - RANKS[i].at) / (next.at - RANKS[i].at) * 100) : 100 };
  }

  function placeKeys(rand) {
    var out = [];
    STATIONS.forEach(function (st) { out = out.concat(shuffle(st.keys.slice(), rand)); });
    return out;
  }

  function stations(state) {
    var prevDone = true;
    return STATIONS.map(function (st, i) {
      var colored = 0, gold = 0, seen = 0;
      st.keys.forEach(function (k) {
        var f = state.facts[k], lv = f ? f.lv : 0;
        if (lv) seen++;
        if (lv >= 3) colored++;
        if (lv === 5) gold++;
      });
      var done = colored === st.keys.length;
      var open = prevDone || seen > 0;
      var out = { i: i, t: st.t, keys: st.keys, all: tableKeys(st.t), colored: colored, gold: gold,
        size: st.keys.length, done: done, open: open, stamp: !!state.stamps[st.t] };
      prevDone = done;
      return out;
    });
  }

  /* أضعف الحقائق أولًا: الأقل مستوى، ثم الأكثر خطأ */
  function weakest(state, keys, n) {
    return keys.slice().sort(function (a, b) {
      var fa = state.facts[a] || { lv: 0, bad: 0 }, fb = state.facts[b] || { lv: 0, bad: 0 };
      return fa.lv - fb.lv || fb.bad - fa.bad;
    }).slice(0, n);
  }

  /* دمج نسختين من التقدّم (الجهاز والسحابة): لكل حقيقة نأخذ النسخة التي أجاب فيها أكثر */
  function merge(a, b) {
    if (!a) return b; if (!b) return a;
    var out = newState(), k;
    Object.keys(out).forEach(function (x) { out[x] = a[x] !== undefined ? a[x] : out[x]; });
    out.facts = {};
    var keys = {};
    for (k in a.facts) keys[k] = 1;
    for (k in b.facts) keys[k] = 1;
    for (k in keys) {
      var fa = a.facts[k], fb = b.facts[k];
      out.facts[k] = !fa ? fb : !fb ? fa : (fb.n > fa.n ? fb : fa);
    }
    out.stars = Math.max(a.stars || 0, b.stars || 0);
    out.streak = (b.streak && b.streak.last > (a.streak ? a.streak.last : 0)) ? b.streak : a.streak;
    out.best = { sprint: Math.max((a.best || {}).sprint || 0, (b.best || {}).sprint || 0) };
    out.stamps = {};
    for (k in (a.stamps || {})) out.stamps[k] = 1;
    for (k in (b.stamps || {})) out.stamps[k] = 1;
    out.mastered = a.mastered || b.mastered || 0;
    out.bossBest = Math.max(a.bossBest || 0, b.bossBest || 0);
    out.games = Math.max(a.games || 0, b.games || 0);
    out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
    return out;
  }

  function today(now) {
    var d = new Date(now || Date.now());
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  }

  function newState() {
    return {
      v: 1, facts: {}, stars: 0,
      streak: { n: 0, last: 0 },
      best: { sprint: 0 }, stamps: {},
      name: '', digits: 'ar', sound: true,
      mastered: 0, bossBest: 0, games: 0, updatedAt: 0
    };
  }

  function get(state, k) {
    return state.facts[k] || (state.facts[k] = { lv: 0, due: 0, n: 0, ok: 0, bad: 0, ms: 0 });
  }

  function grade(state, k, correct, ms, day) {
    var f = get(state, k), before = f.lv, fast = !!correct && ms <= FAST_MS;
    f.n++;
    if (correct) {
      f.ok++;
      f.ms = f.ms ? Math.round(f.ms * 0.6 + ms * 0.4) : Math.round(ms);
      if (f.lv === 0) f.lv = fast ? 2 : 1;
      else if (fast) {
        if (f.lv < 3) f.lv++;
        else if (f.lv < 5 && day >= f.due) f.lv++; // التثبيت لا يتم إلا في يوم لاحق
      }
      if (f.lv >= 3 && (f.lv !== before || day >= f.due)) f.due = day + GAP[f.lv];
      state.stars += fast ? 2 : 1;
    } else {
      f.bad++;
      f.lv = Math.max(1, f.lv - 2);
      if (f.lv >= 3) f.due = day;
    }
    return {
      before: before, after: f.lv, fast: fast,
      colored: before < 3 && f.lv >= 3,
      gold: before < 5 && f.lv === 5,
      lost: before >= 3 && f.lv < 3
    };
  }

  /* تحديد المستوى: من يجيب بسرعة وصواب تتلوّن بلاطته فورًا (وتُراجَع غدًا للتأكد)،
     ومن يجيب ببطء تُعلَّم «يتعلمها»، والخطأ لا يُحسب عليه لأنه لم يتعلّم بعد */
  function placeGrade(state, k, correct, ms, day) {
    var f = get(state, k), before = f.lv;
    f.n++;
    if (correct) {
      f.ok++;
      f.ms = Math.round(ms);
      if (ms <= FAST_MS) { f.lv = Math.max(f.lv, 3); if (before < 3) f.due = day + 1; }
      else f.lv = Math.max(f.lv, 1);
      state.stars += 1;
    }
    return { before: before, after: f.lv, fast: correct && ms <= FAST_MS, colored: before < 3 && f.lv >= 3, gold: false, lost: false };
  }

  /* نسبة الإتقان: مستوى كل بلاطة من ٥، والتحدي الأكبر يكمل آخر ١٠٪ */
  function mastery(state) {
    var sum = 0;
    FACTS.forEach(function (k) { var f = state.facts[k]; sum += f ? Math.min(f.lv, 5) : 0; });
    return Math.round(sum / (45 * 5) * 90) + (state.mastered ? 10 : 0);
  }

  function counts(state, day) {
    var c = { seen: 0, learning: 0, colored: 0, gold: 0, due: 0 };
    FACTS.forEach(function (k) {
      var f = state.facts[k];
      if (!f || !f.lv) return;
      c.seen++;
      if (f.lv < 3) c.learning++;
      else {
        c.colored++;
        if (f.lv === 5) c.gold++;
        if (f.due <= day) c.due++;
      }
    });
    return c;
  }

  function markDay(state, day) {
    var s = state.streak;
    if (s.last === day) return;
    s.n = s.last === day - 1 ? s.n + 1 : 1;
    s.last = day;
  }
  function streakNow(state, day) {
    return state.streak.last >= day - 1 ? state.streak.n : 0;
  }

  function shuffle(arr, rand) {
    rand = rand || Math.random;
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)), t = arr[i];
      arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function tableKeys(t) {
    var out = [];
    for (var n = 2; n <= 10; n++) out.push(key(t, n));
    return out;
  }

  /* ثلاثة اختيارات لتحدي اثنين: الناتج الصحيح وجاران له من الجدول */
  function options(a, b, rand) {
    var p = a * b, seen = {}, near = [], far = [];
    seen[p] = 1;
    function add(list, v) { if (v > 0 && v <= 100 && !seen[v]) { seen[v] = 1; list.push(v); } }
    [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b].forEach(function (v) { add(near, v); });
    [p + 10, p - 10, p + 2, p - 2].forEach(function (v) { add(far, v); });
    var c = shuffle(near, rand).concat(shuffle(far, rand));
    return shuffle([p, c[0], c[1]], rand);
  }

  /* ---------- التمرين ---------- */
  function Session(state, opts) {
    opts = opts || {};
    this.s = state;
    this.mode = opts.mode || 'smart';      // smart | table | missing | sprint | boss
    this.day = opts.day || today();
    this.rand = opts.rand || Math.random;
    this.keys = opts.keys ? opts.keys.slice() : FACTS.slice();
    this.fixed = this.mode === 'table' || this.mode === 'boss' || this.mode === 'place'; // كل حقيقة مرة واحدة
    if (this.mode === 'table' || this.mode === 'boss') shuffle(this.keys, this.rand);
    this.len = this.fixed ? this.keys.length : (opts.len || 20);
    this.maxNew = opts.maxNew || 8;
    this.asked = 0; this.step = 0; this.last = null;
    this.debts = []; this.newCount = 0;
    this.total = 0; this.correct = 0; this.fast = 0;
    this.colored = []; this.gold = []; this.miss = {};
  }

  Session.prototype._q = function (k, flags) {
    var p = parse(k), f = get(this.s, k), r = this.rand;
    var a = p[0], b = p[1];
    if (r() < 0.5) { a = p[1]; b = p[0]; }
    var missing = this.mode === 'missing' || (this.mode === 'boss' && r() < 0.25) ||
      (this.mode === 'smart' && f.lv >= 3 && !flags.debt && r() < 0.3);
    var hide = missing ? (r() < 0.5 ? 0 : 1) : 2;
    var teach = this.mode === 'smart' && f.lv === 0 && f.n === 0;
    if (this.mode === 'place') hide = 2;
    if (teach) this.newCount++;
    this.last = k;
    return {
      k: k, a: a, b: b, hide: hide,
      answer: [a, b, a * b][hide],
      teach: teach, debt: !!flags.debt, spacer: !!flags.spacer
    };
  };

  Session.prototype._other = function (list) {
    var last = this.last, c = list.filter(function (k) { return k !== last; });
    return c.length ? c[Math.floor(this.rand() * c.length)] : null;
  };

  Session.prototype._pickSmart = function () {
    var st = this.s, day = this.day, due = [], learning = [], fresh = [], strong = [];
    this.keys.forEach(function (k) {
      var f = st.facts[k], lv = f ? f.lv : 0;
      if (lv === 0) fresh.push(k);
      else if (lv < 3) learning.push(k);
      else if (f.due <= day) due.push(k);
      else strong.push(k);
    });
    // لا نفتح بلاطة جديدة والطالب ما زال يتعلم أربعًا
    var canNew = fresh.length && learning.length < 4 && this.newCount < this.maxNew;
    var pools = [];
    if (due.length) pools.push([due, 4]);
    if (learning.length) pools.push([learning, 4]);
    if (canNew) pools.push([[fresh[0]], learning.length < 2 ? 5 : 2]);
    if (strong.length) pools.push([strong, 1]);

    var self = this, usable = [], sum = 0;
    pools.forEach(function (p) {
      var k = self._other(p[0]);
      if (k) { usable.push([k, p[1]]); sum += p[1]; }
    });
    if (!usable.length) return this._other(this.keys) || this._other(FACTS);
    var roll = this.rand() * sum;
    for (var i = 0; i < usable.length; i++) {
      roll -= usable[i][1];
      if (roll < 0) return usable[i][0];
    }
    return usable[usable.length - 1][0];
  };

  Session.prototype._pickWeak = function () {
    // من القائمة، مع ميل للأضعف
    var a = this._other(this.keys) || this.keys[0];
    var b = this._other(this.keys) || a;
    return get(this.s, a).lv <= get(this.s, b).lv ? a : b;
  };

  Session.prototype.next = function () {
    this.step++;
    var i, d;
    if (this.mode === 'sprint') { this.asked++; return this._q(this._pickWeak(), {}); }

    for (i = 0; i < this.debts.length; i++) {
      d = this.debts[i];
      if (d.at <= this.step && d.k !== this.last) return this._q(d.k, { debt: true });
    }
    if (this.asked >= this.len) {
      // لا نطيل على الطالب: ما بقي من ديون مستواه منخفض وسيرجع أول التمرين القادم
      if (!this.debts.length || this.total >= this.len * 2) return null;
      for (i = 0; i < this.debts.length; i++) {
        if (this.debts[i].k !== this.last) return this._q(this.debts[i].k, { debt: true });
      }
      return this._q(this._other(this.keys) || this._other(FACTS), { spacer: true }); // فاصل قبل إعادة نفس السؤال
    }
    var k = this.mode === 'smart' ? this._pickSmart()
      : this.fixed ? this.keys[this.asked]
      : this._pickWeak();
    this.asked++;
    return this._q(k, {});
  };

  Session.prototype.answer = function (q, value, ms) {
    var ok = value === q.answer;
    var g = this.mode === 'place' ? placeGrade(this.s, q.k, ok, ms, this.day) : grade(this.s, q.k, ok, ms, this.day);
    this.total++;
    if (ok) { this.correct++; if (g.fast) this.fast++; }
    if (g.colored && this.colored.indexOf(q.k) < 0) this.colored.push(q.k);
    if (g.gold) this.gold.push(q.k);
    if (g.lost) {
      var at = this.colored.indexOf(q.k);
      if (at >= 0) this.colored.splice(at, 1);
    }
    if (!ok) this.miss[q.k] = (this.miss[q.k] || 0) + 1;

    if (this.mode !== 'sprint' && this.mode !== 'boss' && this.mode !== 'place') {
      var idx = -1;
      for (var i = 0; i < this.debts.length; i++) if (this.debts[i].k === q.k) idx = i;
      if (!ok) {
        if (idx < 0) this.debts.push({ k: q.k, at: this.step + 2, need: 2, soft: false });
        else { this.debts[idx].need = 2; this.debts[idx].at = this.step + 2; this.debts[idx].soft = false; }
      } else if (idx >= 0) {
        var d = this.debts[idx];
        d.need--;
        if (d.need <= 0) this.debts.splice(idx, 1);
        else d.at = this.step + 3;
      } else if (q.teach) {
        this.debts.push({ k: q.k, at: this.step + 3, need: 1, soft: true }); // تثبيت سريع للجديدة
      }
    }
    return { correct: ok, fast: g.fast, g: g };
  };

  Session.prototype.summary = function () {
    var hardest = null, max = 0, m = this.miss;
    Object.keys(m).forEach(function (k) { if (m[k] > max) { max = m[k]; hardest = k; } });
    return {
      total: this.total, correct: this.correct, fast: this.fast,
      colored: this.colored.slice(), gold: this.gold.slice(),
      hardest: hardest, flawless: this.total > 0 && !Object.keys(m).length
    };
  };

  var api = {
    FACTS: FACTS, ORDER: ORDER, FAST_MS: FAST_MS, STATIONS: STATIONS, RANKS: RANKS,
    rank: rank, stations: stations, weakest: weakest, merge: merge, mastery: mastery, placeGrade: placeGrade, placeKeys: placeKeys,
    key: key, parse: parse, today: today, newState: newState, get: get,
    grade: grade, counts: counts, markDay: markDay, streakNow: streakNow,
    shuffle: shuffle, tableKeys: tableKeys, options: options, Session: Session
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RagabEngine = api;
})(this);
