/* ألعاب المغامرة الخمس: منقولة من موقع «محاكاة مقياس موهبة» للمعلم محمد رجب،
   ومهيّأة هنا لأسئلة جدول الضرب. السؤال: { q, o: [خيارات], a: رقم الصحيح, s: [شرح] }.
   الاستخدام: RagabGames.open({ title, make(n), onAnswer(q, ok, secs), onEnd(r), onClose(), game? }) */
(function () {
"use strict";
const LANGUI = "ar";
const DIG = { 0: "٠", 1: "١", 2: "٢", 3: "٣", 4: "٤", 5: "٥", 6: "٦", 7: "٧", 8: "٨", 9: "٩" };
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const useAr = () => !window.RagabGames || window.RagabGames.digits !== "en";
const LETS = () => ["أ", "ب", "ج", "د"];
const pc = n => useAr() ? `${arN(n)}٪` : `${n}%`;
const arN = n => useAr() ? String(n).replace(/[0-9]/g, d => DIG[d]) : String(n);
const fmtClock = s => { const m = Math.floor(s / 60), x = s % 60; return `${m}:${String(x).padStart(2, "0")}`; };
const trHTML = () => "";
function arabize(root) {
  if (!useAr() || !root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null); const nodes = []; let n;
  while ((n = w.nextNode())) nodes.push(n);
  for (const tn of nodes) { const p = tn.parentElement; if (!p || p.closest(".keepdig,script,style,textarea")) continue; const v = tn.nodeValue; if (/[0-9]/.test(v)) tn.nodeValue = v.replace(/[0-9]/g, d => DIG[d]); }
}
const GM_TX = {
  ar: {
    play: "🎮 حوّلها للعبة", pick: "اختر مغامرتك", sub: "هنا لا تضغط على الإجابة… أنت تراوغ إليها، تجري نحوها، تطلق الليزر عليها، تقصفها بالمدفع أو تصل إليها في المتاهة!",
    len: "عدد الأسئلة:", qn: (i, n) => `سؤال ${i} / ${n}`, next: "التالي", finish: "النتيجة", sol: "الشرح",
    again: "🔁 العب مرة أخرى", other: "🎲 مغامرة أخرى", back: "رجوع للخريطة", sure: "تخرج من اللعبة؟ لن تُحفظ هذه الجولة.", yes: "نعم، اخرج", no: "أكمل اللعب",
    praise: ["ممتاز!", "رائع!", "أحسنت!", "عبقري!", "مذهل!", "يا سلام!"], rightIs: l => `الإجابة الصحيحة (${l})`, wrongSub: "اقرأ الشرح ثم تابع",
    acc: "الدقة", best: "أفضل متتالية", time: "الوقت", pts: "النقاط", rec: "🏅 رقم قياسي جديد!", recOld: s => `أفضل نتيجة لك: ${s}`, saved: "حُفظت الجولة في نتائجك ✓", saveFail: "تعذّر حفظ الجولة",
    streak: n => `${n} متتالية 🔥`, noQs: "لا توجد أسئلة كافية.",
    games: {
      dribble: { n: "مراوغة الأبطال", d: "راوغ المدافعين بالكرة واجمع النجوم، ثم سدّد في مرمى الإجابة الصحيحة… لا تدعهم يخطفون الكرة!", tag: "كرة قدم", task: "⚽ راوغ وادخل مرمى الإجابة الصحيحة", tip: "اضغط أو اسحب ليجري اللاعب • أو الأسهم" },
      runner: { n: "عدّاء الغابة", d: "اجرِ في الغابة، اقفز فوق الجذوع وتفادَ الصخور واجمع العملات، ثم ادخل باب الإجابة الصحيحة!", tag: "جري", task: "🏃 اجرِ إلى باب الإجابة الصحيحة", tip: "اسحب يمينًا ويسارًا لتغيير المسار • اسحب لأعلى للقفز" },
      shooter: { n: "غزو الفضاء", d: "أطباق فضائية تهبط وكل طبق يحمل إجابة. حرّك مركبتك وأطلق الليزر على طبق الإجابة الصحيحة، وفجّر النيازك!", tag: "فضاء", task: "🛸 أطلق الليزر على طبق الإجابة الصحيحة", tip: "اسحب لتحريك المركبة • زر الإطلاق أو اضغط على الطبق" },
      castle: { n: "حارس القلعة", d: "وحوش تزحف نحو قلعتك وكل وحش يحمل إجابة. صوّب المدفع على الوحش الصحيح قبل أن يصل إلى الأسوار!", tag: "دفاع", task: "🏰 أطلق المدفع على وحش الإجابة الصحيحة", tip: "اضغط على الوحش لتطلق المدفع" },
      maze: { n: "متاهة الكنز", d: "تجوّل في المتاهة، اجمع العملات واهرب من الشبح، ثم ادخل غرفة الكنز التي فيها الإجابة الصحيحة!", tag: "استكشاف", task: "🗺️ ادخل غرفة الإجابة الصحيحة", tip: "اسحب للجري • اضغط على أي مكان للذهاب إليه • أو استخدم الأسهم" }
    },
    dribble: { goal: "جوووول! ⚽", miss: "مرمى خطأ! 🙈", steal: "خطف المدافع الكرة! -10", star: "+10 ⭐", total: n => `سجّلت ${n} أهداف` },
    runner: { open: "الباب الصحيح! 🎉", locked: "باب مغلق! 🔒", trip: "تعثّرت! -10", coin: "+5", jump: "⬆ قفز", dash: "⚡ انطلق", total: n => `فتحت ${n} أبواب` },
    shooter: { fire: "🔥 إطلاق", hit: "إصابة! 💥", wrong: "طبق خطأ! ⚡", meteor: "+5", crash: "نيزك! -10", total: n => `أسقطت ${n} أطباق صحيحة` },
    castle: { hit: "إصابة مباشرة! 🎯", wrong: "وحش خاطئ! الوحش الحقيقي هاجم الأسوار", wall: "الوحوش عند الأسوار! اختر بسرعة", hp: "القلعة", win: "حميت القلعة! 🏰", hold: "صمدت القلعة 🛡️", lose: "سقطت الأسوار… حاول مجددًا" },
    maze: { treasure: "كنز! 💰", locked: "باب مغلق! 🔒", ghost: "👻 بووو! -10", coin: "+10", total: n => `وجدت ${n} كنوز` },
    end: { great: "أداء أبطال!", good: "أداء رائع!", ok: "بداية جيدة!", try: "حاول مرة أخرى!" }
  },
  en: {
    play: "🎮 Play it as a game", pick: "Choose your adventure", sub: "You don't click the answer here… you dribble to it, run to it, laser it, blast it or reach it in a maze!",
    len: "Questions:", qn: (i, n) => `Q ${i} / ${n}`, next: "Next", finish: "Results", sol: "Solution",
    again: "🔁 Play again", other: "🎲 Another adventure", back: "Back to the idea", sure: "Leave the game? This round won't be saved.", yes: "Yes, leave", no: "Keep playing",
    praise: ["Excellent!", "Great!", "Well done!", "Genius!", "Amazing!", "Superb!"], rightIs: l => `Correct answer (${l})`, wrongSub: "Read the solution, then go on",
    acc: "Accuracy", best: "Best streak", time: "Time", pts: "Points", rec: "🏅 New personal best!", recOld: s => `Your best: ${s}`, saved: "Round saved to your results ✓", saveFail: "Could not save this round",
    streak: n => `${n} in a row 🔥`, noQs: "Not enough questions for this idea.",
    games: {
      dribble: { n: "Dribble Stars", d: "Dribble past the defenders, collect stars, then score in the goal with the right answer — don't let them steal the ball!", tag: "Football", task: "⚽ Dribble into the correct answer's goal", tip: "Tap or drag to run • or use the arrows" },
      runner: { n: "Jungle Runner", d: "Run through the jungle, jump the logs, dodge the rocks, grab coins, then run through the door with the right answer!", tag: "Run", task: "🏃 Run to the correct answer's door", tip: "Swipe left/right to change lane • swipe up to jump" },
      shooter: { n: "Space Invaders", d: "Saucers are landing, each carrying an answer. Move your ship and laser the right saucer — and blast the meteors!", tag: "Space", task: "🛸 Laser the saucer with the correct answer", tip: "Drag to move the ship • Fire button or tap a saucer" },
      castle: { n: "Castle Guard", d: "Monsters march on your castle, each carrying an answer. Fire the cannon at the right monster before it reaches the walls!", tag: "Defence", task: "🏰 Fire at the monster with the correct answer", tip: "Tap a monster to fire the cannon" },
      maze: { n: "Treasure Maze", d: "Explore the maze, collect coins, escape the ghost, then enter the treasure room with the right answer!", tag: "Explore", task: "🗺️ Enter the room with the correct answer", tip: "Swipe to run • tap anywhere to walk there • or use the arrows" }
    },
    dribble: { goal: "GOAL! ⚽", miss: "Wrong goal! 🙈", steal: "Ball stolen! -10", star: "+10 ⭐", total: n => `You scored ${n} goals` },
    runner: { open: "Right door! 🎉", locked: "Locked door! 🔒", trip: "Tripped! -10", coin: "+5", jump: "⬆ Jump", dash: "⚡ Dash", total: n => `You opened ${n} doors` },
    shooter: { fire: "🔥 Fire", hit: "Hit! 💥", wrong: "Wrong saucer! ⚡", meteor: "+5", crash: "Meteor! -10", total: n => `You downed ${n} correct saucers` },
    castle: { hit: "Direct hit! 🎯", wrong: "Wrong monster! The real one hit the walls", wall: "Monsters at the walls! Choose fast", hp: "Castle", win: "You defended the castle! 🏰", hold: "The castle held 🛡️", lose: "The walls fell… try again" },
    maze: { treasure: "Treasure! 💰", locked: "Locked door! 🔒", ghost: "👻 Boo! -10", coin: "+10", total: n => `You found ${n} treasures` },
    end: { great: "Champion play!", good: "Great play!", ok: "Good start!", try: "Try again!" }
  }
};
const gt = (k, ...a) => { const v = k.split(".").reduce((o, x) => o && o[x], GM_TX[LANGUI === "en" ? "en" : "ar"]); return typeof v === "function" ? v(...a) : v; };
const GM = { el: null, st: null, raf: 0, mute: !!store.get("gm-mute", false), n: store.get("gm-len", 10), timers: [] };
const gmWait = ms => new Promise(r => GM.timers.push(setTimeout(r, ms)));
const gm$ = s => GM.el && GM.el.querySelector(s);

/* ---- sound ---- */
const GSND = { ok: [[660, .1], [990, .2]], no: [[196, .28, "square", .06]], tap: [[520, .05, "triangle", .07]], boost: [[300, .07, "sawtooth", .05], [500, .07, "sawtooth", .05], [800, .07, "sawtooth", .05], [1200, .18, "sawtooth", .05]], win: [[523, .14], [659, .14], [784, .14], [1047, .4]], lose: [[392, .2], [330, .2], [262, .45]], hit: [[110, .2, "square", .09]], coin: [[988, .07], [1319, .22]], whoosh: [[900, .12, "triangle", .05], [500, .12, "triangle", .05]], kick: [[170, .09, "square", .1], [90, .12, "sine", .12]], pop: [[1000, .04, "square", .08], [320, .09, "square", .06]], splash: [[520, .08, "triangle", .07], [260, .22, "triangle", .07]], cheer: [[1400, .9, "noise", .09]], ooh: [[700, .5, "noise", .06]], cannon: [[180, .25, "noise", .22], [70, .2, "sine", .2]], boom: [[120, .45, "noise", .2]], ghost: [[440, .18, "sine", .08], [330, .18, "sine", .08], [220, .3, "sine", .08]], whistle: [[2300, .12, "sine", .1], [2000, .3, "sine", .1]], laser: [[1400, .07, "square", .045], [700, .09, "square", .035]], jump: [[420, .08, "triangle", .1], [760, .12, "triangle", .1]] };
function gmSnd(k) {
  if (GM.mute) return;
  try {
    const C = GM.ac || (GM.ac = new (window.AudioContext || window.webkitAudioContext)()); if (C.state === "suspended") C.resume();
    let t0 = C.currentTime + .01;
    for (const [f, d, ty = "sine", v = .14] of GSND[k] || []) {
      if (ty === "noise") { const n = Math.max(1, (C.sampleRate * d) | 0), b = C.createBuffer(1, n, C.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1; const src = C.createBufferSource(); src.buffer = b; const fl = C.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = f; fl.Q.value = .7; const g = C.createGain(); g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + d); src.connect(fl); fl.connect(g); g.connect(C.destination); src.start(t0); src.stop(t0 + d + .02); t0 += d * .85; continue; }
      const o = C.createOscillator(), g = C.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + d); o.connect(g); g.connect(C.destination); o.start(t0); o.stop(t0 + d + .02); t0 += d * .85; }
  } catch (e) { }
}

/* ---- art ---- */
const gmRocket = (c1, c2) => `<svg viewBox="0 0 64 32" aria-hidden="true"><g class="fl"><path d="M15 10 Q-2 16 15 22 Q7 16 15 10Z" fill="#ffb02e"/><path d="M15 12.5 Q5 16 15 19.5Z" fill="#fff4b8"/></g><path d="M18 9 L9 2 H21 L29 9Z M18 23 L9 30 H21 L29 23Z" fill="${c2}"/><path d="M14 9 H44 Q58 11 63 16 Q58 21 44 23 H14 Q11 16 14 9Z" fill="${c1}"/><path d="M14 9 H44 Q58 11 63 16 H14 Q12 12 14 9Z" fill="rgba(255,255,255,.22)"/><circle cx="45" cy="16" r="4.6" fill="#bfe9ff" stroke="#fff" stroke-width="1.6"/></svg>`;
const gmMonster = c => `<svg viewBox="0 0 60 66" aria-hidden="true"><g class="mo-legs"><rect class="lg1" x="17" y="48" width="9" height="15" rx="4.5" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><rect class="lg2" x="34" y="48" width="9" height="15" rx="4.5" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/></g><g class="mo-body"><path d="M16 15 L11 2 L24 11Z M44 15 L49 2 L36 11Z" fill="#fef3c7" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><path d="M8 38 Q6 10 30 9 Q54 10 52 38 Q52 54 30 54 Q8 54 8 38Z" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="2"/><ellipse cx="30" cy="44" rx="13" ry="6" fill="rgba(255,255,255,.18)"/><circle cx="22" cy="27" r="7.5" fill="#fff"/><circle cx="38" cy="27" r="7.5" fill="#fff"/><circle class="mo-eye" cx="22" cy="28" r="3.6" fill="#111"/><circle class="mo-eye" cx="38" cy="28" r="3.6" fill="#111"/><path d="M20 39 Q30 47 40 39" stroke="#111" stroke-width="2.6" fill="#7f1d1d" stroke-linecap="round"/><path d="M24 40 l2.2 3.4 l2.2 -3 M32 40.5 l2.2 3 l2.2 -3.4" fill="#fff"/></g></svg>`;
const gmCastle = `<svg viewBox="0 0 70 200" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="gmBrick" width="20" height="12" patternUnits="userSpaceOnUse"><rect width="20" height="12" fill="#a8a29e"/><path d="M0 0H20M0 6H20M10 0V6M0 6V12M20 6V12" stroke="#78716c" stroke-width="1.2"/></pattern></defs><rect x="0" y="16" width="70" height="184" fill="url(#gmBrick)"/><path d="M0 16 V0 H12 V8 H24 V0 H36 V8 H48 V0 H60 V8 H70 V16Z" fill="#a8a29e" stroke="#78716c" stroke-width="1.5"/><rect x="62" y="16" width="8" height="184" fill="#57534e" opacity=".35"/></svg>`;
const gmCannon = `<span class="cs-barrel"><i></i></span><svg class="cs-base" viewBox="0 0 40 30" aria-hidden="true"><circle cx="20" cy="18" r="11" fill="#7c2d12" stroke="#431407" stroke-width="2"/><circle cx="20" cy="18" r="3" fill="#fbbf24"/><path d="M9 18 H31 M20 7 V29" stroke="#431407" stroke-width="2"/></svg>`;
const gmExplorer = `<svg viewBox="0 0 40 46" aria-hidden="true"><ellipse cx="20" cy="43" rx="11" ry="3" fill="rgba(0,0,0,.25)"/><rect x="11" y="24" width="18" height="15" rx="6" fill="#16a34a"/><rect x="13" y="37" width="5" height="7" rx="2.5" fill="#78350f"/><rect x="22" y="37" width="5" height="7" rx="2.5" fill="#78350f"/><circle cx="20" cy="17" r="9" fill="#fcd9b6"/><path d="M6 13 Q20 10 34 13 Q32 15 20 15 Q8 15 6 13Z" fill="#92400e"/><path d="M12 13 Q12 2 20 2 Q28 2 28 13Z" fill="#b45309"/><rect x="12" y="10" width="16" height="3" fill="#451a03"/><circle cx="16.5" cy="18" r="1.6" fill="#1e293b"/><circle cx="23.5" cy="18" r="1.6" fill="#1e293b"/><path d="M16.5 22 Q20 24.5 23.5 22" stroke="#1e293b" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M29 27 l5 -6" stroke="#fcd9b6" stroke-width="4" stroke-linecap="round"/><circle cx="35" cy="19" r="3.4" fill="#facc15" stroke="#b45309" stroke-width="1.2"/></svg>`;
const gmGhost = `<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M5 40 V20 Q5 4 20 4 Q35 4 35 20 V40 L30 35 L25 40 L20 35 L15 40 L10 35Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><ellipse cx="14.5" cy="19" rx="3.6" ry="5" fill="#1e293b"/><ellipse cx="25.5" cy="19" rx="3.6" ry="5" fill="#1e293b"/><ellipse cx="20" cy="29" rx="4" ry="3" fill="#1e293b"/></svg>`;
const gmCoin = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#facc15" stroke="#b45309" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#fde68a" stroke-width="2"/><path d="M8 8 l3 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;
const gmRock = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 14 L16 5 L28 6 L36 16 L33 30 L20 36 L8 30 L4 21Z" fill="#78716c" stroke="#44403c" stroke-width="2"/><circle cx="15" cy="16" r="3.5" fill="#57534e"/><circle cx="25" cy="25" r="4.5" fill="#57534e"/><circle cx="27" cy="13" r="2" fill="#57534e"/></svg>`;
const gmIn = s => s.replace(/<\/?svg[^>]*>/g, "");
const gmKid = (sh, pa) => `<svg viewBox="0 0 40 52" aria-hidden="true"><ellipse cx="20" cy="49" rx="11" ry="3" fill="rgba(0,0,0,.25)"/><g class="kd-legs"><rect class="lg1" x="13" y="33" width="6" height="15" rx="3" fill="#fcd9b6"/><rect class="lg2" x="21" y="33" width="6" height="15" rx="3" fill="#fcd9b6"/><rect x="12" y="44" width="8" height="5" rx="2" fill="#111827"/><rect x="20" y="44" width="8" height="5" rx="2" fill="#111827"/></g><rect x="11" y="29" width="18" height="8" rx="3" fill="${pa}"/><g class="kd-arms"><path d="M11 20 l-6 9 M29 20 l6 9" stroke="${sh}" stroke-width="5" stroke-linecap="round"/></g><rect x="10" y="17" width="20" height="15" rx="6" fill="${sh}"/><circle cx="20" cy="10.5" r="8" fill="#fcd9b6"/><path d="M12 9 Q20 -1 28 9 Q24 5.5 20 5.5 Q16 5.5 12 9Z" fill="#3f2a14"/><circle cx="17" cy="11.5" r="1.4" fill="#1e293b"/><circle cx="23" cy="11.5" r="1.4" fill="#1e293b"/><path d="M17 14.5 Q20 16.5 23 14.5" stroke="#1e293b" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>`;
const gmUfo = c => `<svg viewBox="0 0 80 40" aria-hidden="true"><ellipse cx="40" cy="15" rx="15" ry="12" fill="#bae6fd" stroke="#0ea5e9" stroke-width="2" opacity=".92"/><ellipse cx="36" cy="11" rx="4" ry="3" fill="#fff" opacity=".7"/><ellipse cx="40" cy="24" rx="37" ry="10" fill="${c}" stroke="rgba(0,0,0,.3)" stroke-width="2"/><g class="uf-l" fill="#fde047"><circle cx="18" cy="25" r="2.8"/><circle cx="31" cy="27.5" r="2.8"/><circle cx="49" cy="27.5" r="2.8"/><circle cx="62" cy="25" r="2.8"/></g><path d="M27 33 L21 40 M53 33 L59 40" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`;
const gmLog = `<svg viewBox="0 0 60 26" aria-hidden="true"><rect x="4" y="5" width="52" height="16" rx="8" fill="#92400e" stroke="#451a03" stroke-width="2"/><ellipse cx="52" cy="13" rx="5" ry="8" fill="#d6a46b" stroke="#451a03" stroke-width="2"/><ellipse cx="52" cy="13" rx="2" ry="3.5" fill="none" stroke="#92400e" stroke-width="1.5"/><path d="M12 10 H34 M16 16 H40" stroke="#78350f" stroke-width="2" stroke-linecap="round"/></svg>`;
const GM_GAMES = [
  { id: "dribble", c1: "#16a34a", c2: "#14532d", art: `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice"><rect width="300" height="128" fill="#16a34a"/><g fill="#15803d"><rect x="0" y="0" width="50" height="128"/><rect x="100" y="0" width="50" height="128"/><rect x="200" y="0" width="50" height="128"/></g><g fill="rgba(255,255,255,.18)" stroke="#fff" stroke-width="4"><rect x="16" y="4" width="78" height="34" rx="3"/><rect x="111" y="4" width="78" height="34" rx="3"/><rect x="206" y="4" width="78" height="34" rx="3"/></g><g font-size="18" font-weight="900" fill="#fff" text-anchor="middle"><text x="55" y="28">أ</text><text x="150" y="28">ب</text><text x="245" y="28">ج</text></g><circle cx="150" cy="80" r="26" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="3"/><g transform="translate(70 54) scale(.95)">${gmIn(gmKid("#dc2626", "#111827"))}</g><g transform="translate(196 62) scale(1.1)">${gmIn(gmKid("#2563eb", "#1e3a8a"))}</g><text x="232" y="122" font-size="20" text-anchor="middle">⚽</text><path d="M226 104 Q220 70 245 42" stroke="#fde047" stroke-width="3" stroke-dasharray="6 5" fill="none"/></svg>` },
  { id: "runner", c1: "#ca8a04", c2: "#3f6212", art: `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice"><rect width="300" height="128" fill="#14532d"/><path d="M60 0 L0 128 H300 L240 0Z" fill="#a16207"/><path d="M120 0 L100 128 M180 0 L200 128" stroke="#fde68a" stroke-width="3" stroke-dasharray="10 8"/><g stroke-width="4"><rect x="66" y="4" width="52" height="30" rx="5" fill="#fff" stroke="#ef4444"/><rect x="124" y="4" width="52" height="30" rx="5" fill="#fff" stroke="#f59e0b"/><rect x="182" y="4" width="52" height="30" rx="5" fill="#fff" stroke="#22c55e"/></g><g font-size="17" font-weight="900" text-anchor="middle"><text x="92" y="25" fill="#ef4444">أ</text><text x="150" y="25" fill="#f59e0b">ب</text><text x="208" y="25" fill="#22c55e">ج</text></g><g transform="translate(118 52) scale(.7)">${gmIn(gmLog)}</g><g transform="translate(184 64) scale(.6)">${gmIn(gmCoin)}</g><g transform="translate(184 86) scale(.6)">${gmIn(gmCoin)}</g><g transform="translate(130 76) scale(1.05)">${gmIn(gmKid("#f59e0b", "#7c2d12"))}</g><text x="20" y="60" font-size="34">🌴</text><text x="252" y="80" font-size="34">🌴</text></svg>` },
  { id: "shooter", c1: "#4f46e5", c2: "#1e1b4b", art: `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice"><rect width="300" height="128" fill="#141844"/><g fill="#fff" opacity=".8"><circle cx="30" cy="20" r="1.4"/><circle cx="120" cy="64" r="1"/><circle cx="270" cy="90" r="1"/><circle cx="60" cy="110" r="1.2"/><circle cx="250" cy="40" r="1"/></g><g transform="translate(30 8) scale(.9)">${gmIn(gmUfo("#ef4444"))}</g><g transform="translate(114 16) scale(.9)">${gmIn(gmUfo("#22c55e"))}</g><g transform="translate(198 6) scale(.9)">${gmIn(gmUfo("#8b5cf6"))}</g><g font-size="15" font-weight="900" fill="#fff" text-anchor="middle"><text x="66" y="56">أ</text><text x="150" y="64">ب</text><text x="234" y="54">ج</text></g><rect x="148" y="72" width="4" height="24" rx="2" fill="#f472b6"/><g transform="translate(166 98) rotate(-90) scale(1.1)">${gmIn(gmRocket("#fde047", "#f59e0b"))}</g><g transform="translate(232 76) scale(.5)">${gmIn(gmRock)}</g></svg>` },
  { id: "castle", c1: "#b45309", c2: "#431407", art: `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice"><rect width="300" height="128" fill="#7dd3fc"/><rect y="96" width="300" height="32" fill="#65a30d"/><g transform="translate(236 0) scale(.9 .64)">${gmIn(gmCastle)}</g><circle cx="226" cy="70" r="8" fill="#7c2d12"/><rect x="190" y="66" width="34" height="8" rx="3" fill="#292524"/><circle cx="160" cy="58" r="5" fill="#111"/><g transform="translate(30 52) scale(.8)">${gmIn(gmMonster("#a855f7"))}</g><g transform="translate(90 40) scale(.9)">${gmIn(gmMonster("#22c55e"))}</g><text x="120" y="54" font-size="22" text-anchor="middle">💥</text></svg>` },
  { id: "maze", c1: "#7c3aed", c2: "#2e1065", art: `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice"><rect width="300" height="128" fill="#1e1b4b"/><g stroke="#a78bfa" stroke-width="5" stroke-linecap="round" fill="none"><path d="M20 12 H280 V116 H20Z M60 12 V60 H110 M150 40 V116 M110 84 H200 M200 12 V60 H250 M240 84 V116 M60 84 V116"/></g><rect x="24" y="16" width="32" height="24" rx="4" fill="#ef4444" opacity=".7"/><rect x="244" y="16" width="32" height="24" rx="4" fill="#22c55e" opacity=".7"/><rect x="24" y="88" width="32" height="24" rx="4" fill="#f59e0b" opacity=".7"/><rect x="244" y="88" width="32" height="24" rx="4" fill="#8b5cf6" opacity=".7"/><g transform="translate(124 50) scale(.75)">${gmIn(gmExplorer)}</g><g transform="translate(206 66) scale(.6)">${gmIn(gmGhost)}</g><g transform="translate(84 92) scale(.6)">${gmIn(gmCoin)}</g><text x="260" y="34" font-size="16" text-anchor="middle">💰</text></svg>` }
];
/* ---- shell ---- */
function openGame(opts) {
  gmClose(true); GM.opt = opts;
  const d = document.createElement("div"); d.id = "gm"; d.dir = "rtl"; d.lang = "ar";
  document.body.appendChild(d); GM.el = d; document.documentElement.classList.add("gm-open");
  d.tabIndex = -1;
  if (opts.game) gmStart(opts.game); else gmPicker();
  if (!d.contains(document.activeElement)) d.focus({ preventScroll: true });
}
function gmClose(silent) {
  GM.timers.forEach(clearTimeout); GM.timers = []; cancelAnimationFrame(GM.raf); GM.raf = 0; if (GM.conf) { cancelAnimationFrame(GM.conf); GM.conf = 0; }
  if (GM.el) { GM.el.remove(); GM.el = null; } GM.st = null; document.documentElement.classList.remove("gm-open");
  if (!silent && GM.opt && GM.opt.onClose) GM.opt.onClose();
}
function gmTop(mid) {
  return `<header class="gm-top"><button type="button" class="gm-ib" data-gx aria-label="✕">✕</button>${mid}<button type="button" class="gm-ib" data-gsnd aria-label="sound">${GM.mute ? "🔇" : "🔊"}</button></header>`;
}
function gmBindTop() {
  gm$("[data-gx]").onclick = () => { const s = GM.st; if (s && !s.over && s.ans.length) gmAsk(); else gmClose(); };
  gm$("[data-gsnd]").onclick = e => { GM.mute = !GM.mute; store.set("gm-mute", GM.mute); e.currentTarget.textContent = GM.mute ? "🔇" : "🔊"; if (!GM.mute) gmSnd("tap"); };
}
function gmAsk() {
  const m = document.createElement("div"); m.className = "gm-modal";
  m.innerHTML = `<div><b>${gt("sure")}</b><div class="gm-btns"><button type="button" class="pri" data-y>${gt("yes")}</button><button type="button" data-n>${gt("no")}</button></div></div>`;
  GM.el.appendChild(m); m.querySelector("[data-n]").focus();
  m.querySelector("[data-y]").onclick = () => gmClose(); m.querySelector("[data-n]").onclick = () => m.remove();
}
function gmPicker() {
  const I = { t: GM.opt.title }; GM.st = null; cancelAnimationFrame(GM.raf);
  GM.el.innerHTML = gmTop(`<div class="gm-ttl"><small>${esc(I.t)}</small><b>${gt("pick")}</b></div>`) +
    `<div class="gm-pick"><h2>${gt("pick")}</h2><p class="sub">${gt("sub")}</p><div class="gm-cards">${GM_GAMES.map(g => `<button type="button" class="gm-card" data-g="${g.id}" style="--c1:${g.c1};--c2:${g.c2}"><span class="art">${g.art}</span><span class="tag">${gt("games." + g.id + ".tag")}</span><span class="txt"><b>${gt("games." + g.id + ".n")}</b><span>${gt("games." + g.id + ".d")}</span></span></button>`).join("")}</div>
    <div class="gm-len"><span>${gt("len")}</span>${[6, 10, 15].map(n => `<button type="button" data-len="${n}" aria-pressed="${GM.n === n}">${n}</button>`).join("")}</div></div>`;
  gmBindTop(); arabize(GM.el);
  GM.el.querySelectorAll("[data-len]").forEach(b => b.onclick = () => { GM.n = +b.dataset.len; store.set("gm-len", GM.n); GM.el.querySelectorAll("[data-len]").forEach(x => x.setAttribute("aria-pressed", x === b)); gmSnd("tap"); });
  GM.el.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { gmSnd("tap"); gmStart(b.dataset.g); });
  const f = gm$(".gm-card"); if (f) f.focus({ preventScroll: true });
}
/* ---- engine ---- */
const gmRTL = () => LANGUI !== "en";
const gmT = (x, y, sc = 1, r = 0) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${sc}) rotate(${r}deg)`;
function gmPos(el, ar) { const r = el.getBoundingClientRect(), R = ar.getBoundingClientRect(); return { x: r.left - R.left + r.width / 2, y: r.top - R.top + r.height / 2, w: r.width, h: r.height }; }
function gmActor(ar, cls, html, x, y) { const a = document.createElement("div"); a.className = "gx-actor " + cls; a.innerHTML = html; ar.appendChild(a); a._s = 1; a._r = 0; gmPut(a, x, y); return a; }
function gmPut(a, x, y, sc = a._s, r = a._r) { a._x = x; a._y = y; a._s = sc; a._r = r; a.style.transform = gmT(x, y, sc, r); }
function gmFly(a, x, y, ms, { arc = 0, scale = a._s, rot = a._r, ease = "ease-out" } = {}) {
  const x0 = a._x, y0 = a._y, s0 = a._s, r0 = a._r;
  const kf = [{ transform: gmT(x0, y0, s0, r0) }, { transform: gmT((x0 + x) / 2, (y0 + y) / 2 - arc, (s0 + scale) / 2 * (arc ? 1.18 : 1), (r0 + rot) / 2) }, { transform: gmT(x, y, scale, rot) }];
  gmPut(a, x, y, scale, rot);
  let an; try { an = a.animate(kf, { duration: ms, easing: ease }); } catch (e) { }
  return new Promise(res => { let done = false; const f = () => { if (!done) { done = true; res(); } }; if (an) an.onfinish = f; GM.timers.push(setTimeout(f, ms + 60)); });
}
function gmFloat(ar, x, y, txt, color) { const f = document.createElement("div"); f.className = "gm-float"; f.textContent = txt; f.style.left = x + "px"; f.style.top = y + "px"; if (color) f.style.color = color; ar.appendChild(f); arabize(f); GM.timers.push(setTimeout(() => f.remove(), 1300)); }
function gmBanner(ar, txt) { const b = document.createElement("div"); b.className = "gm-banner"; b.textContent = txt; ar.appendChild(b); arabize(b); GM.timers.push(setTimeout(() => b.remove(), 1400)); }
function gmShake(el) { el.classList.remove("gm-shake"); void el.offsetWidth; el.classList.add("gm-shake"); }
const gmStreakMul = s => Math.min(1 + .25 * Math.max(0, s.streak - 1), 2);
const gmOptEl = (ar, k) => ar.querySelector(`.gx-opt[data-opt="${k}"]`);
function gmOpt(q, i, cls) { const fig = /<(svg|img|table)/i.test(q.o[i]); return `<button type="button" class="gx-opt ${cls}${fig ? " fig" : ""}" data-opt="${i}"><span class="bub">${LETS()[i]}</span><span class="val">${q.o[i]}</span></button>`; }
const gmGrid = q => `opts-grid n${q.o.length}${q.c === 2 ? " long" : ""}`;
function gmFit(ar) {
  ar.querySelectorAll(".gx-opt").forEach(el => {
    el.style.setProperty("--oh", Math.max(30, el.clientHeight - 14) + "px");
    let fs = parseFloat(getComputedStyle(el).fontSize), n = 0;
    while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && fs > 10 && n++ < 10) { fs -= 1; el.style.fontSize = fs + "px"; el.style.lineHeight = "1.3"; }
  });
}
function gmStart(gid) {
  let qs = [];
  try { qs = GM.opt.make(GM.n); } catch (e) { console.warn(e); qs = []; }
  if (!qs.length) { alert(gt("noQs")); return; }
  const G = GMG[gid];
  GM.st = { gid, G, qs, i: 0, ans: [], score: 0, streak: 0, best: 0, gain: 0, t0: Date.now(), qT: Date.now(), over: false, busy: false, ready: false, d: {} };
  GM.el.innerHTML = gmTop(`<div class="gm-hud"><span class="gm-chip" id="gmQn"></span><span class="gm-chip">⭐ <b id="gmSc">0</b></span><span class="gm-chip" id="gmStk">🔥 <b>0</b></span></div>`) +
    `<div class="gm-world g-${gid}" id="gmWorld"><div class="gm-bg">${G.bg ? G.bg() : ""}</div><div class="gm-mission" id="gmMis"></div><div class="gm-arena" id="gmArena"></div><div class="gm-sheet" id="gmSheet" hidden></div></div>`;
  gmBindTop(); gmRound();
}
function gmHud(bump) {
  const s = GM.st; if (!s || !gm$("#gmQn")) return;
  gm$("#gmQn").textContent = gt("qn", Math.min(s.i + 1, s.qs.length), s.qs.length);
  const sc = gm$("#gmSc"); sc.textContent = s.score; if (bump) { sc.classList.remove("pop"); void sc.offsetWidth; sc.classList.add("pop"); }
  const k = gm$("#gmStk"); k.innerHTML = `🔥 <b>${s.streak}</b>`; k.classList.toggle("hot", s.streak >= 3);
  arabize(gm$(".gm-hud"));
}
function gmRound() {
  const s = GM.st, q = s.qs[s.i], mis = gm$("#gmMis"), ar = gm$("#gmArena"), sh = gm$("#gmSheet");
  cancelAnimationFrame(GM.raf); s.busy = false; s.ready = false; sh.hidden = true; sh.innerHTML = "";
  mis.innerHTML = `<span class="gm-task">${gt("games." + s.gid + ".task")}</span>${s.gid === "maze" ? `<span class="gm-how">${gt("games.maze.tip")}</span>` : ""}<div class="qtext">${q.q}</div>${q.f ? `<div class="qfig">${q.f}</div>` : ""}<div id="gmTr">${trHTML(q, null)}</div>`;
  mis.scrollTop = 0; ar.innerHTML = ""; ar.onclick = ar.onpointermove = ar.onpointerdown = ar.onpointerup = ar.onpointercancel = null;
  s.G.round(ar, s, q); arabize(mis); arabize(ar); gmFit(ar); gmHud(); s.qT = Date.now();
}
async function gmChoose(k) {
  const s = GM.st; if (!s || s.busy || s.ans[s.i] != null) return;
  const q = s.qs[s.i]; if (!(k >= 0 && k < q.o.length)) return;
  s.busy = true; s.ans[s.i] = k; const ok = k === q.a, secs = (Date.now() - s.qT) / 1000, ar = gm$("#gmArena");
  ar.querySelectorAll(".gx-opt").forEach(b => b.disabled = true); const tip = ar.querySelector(".gm-tip"); if (tip) tip.remove();
  try { if (GM.opt.onAnswer) GM.opt.onAnswer(q, ok, secs); } catch (e) { console.warn(e); }
  if (ok) { s.streak++; s.best = Math.max(s.best, s.streak); s.gain = Math.round(100 * gmStreakMul(s) + Math.max(0, 50 - secs * 1.5)); s.score += s.gain; } else { s.streak = 0; s.gain = 0; }
  try { await s.G.resolve(ar, s, k, ok, q); } catch (e) { console.warn(e); }
  if (GM.st !== s) return;
  ar.querySelectorAll(".gx-opt").forEach(b => { const i = +b.dataset.opt; b.classList.add(i === q.a ? "ok" : i === k ? "no" : "dim"); });
  gmHud(true);
  const sh = gm$("#gmSheet"), last = s.i + 1 >= s.qs.length, tr = gm$("#gmTr"); if (tr) { tr.innerHTML = trHTML(q, q.a); arabize(tr); }
  sh.innerHTML = `${q.s && q.s.length ? `<details class="gm-sol explain ${ok ? "ok" : "no"}" ${ok ? "" : "open"}><summary>${gt("sol")}</summary>${q.s.map(x => `<p>${x}</p>`).join("")}</details>` : ""}
  <div class="gm-row">${ok ? `<span class="msg ok">${pick(gt("praise"))} +${s.gain}<small>${s.streak >= 3 ? gt("streak", s.streak) : ""}</small></span>` : `<span class="msg no">${gt("rightIs", LETS()[q.a])}<small>${gt("wrongSub")}</small></span>`}
  <button type="button" class="gm-next" id="gmNext">${last ? gt("finish") : gt("next")} ${LANGUI === "en" ? "→" : "←"}</button></div>`;
  sh.hidden = false; arabize(sh); gm$("#gmNext").onclick = gmNext; gm$("#gmNext").focus({ preventScroll: true });
  s.busy = false; s.ready = true;
}
function gmNext() {
  const s = GM.st; if (!s || !s.ready) return; gmSnd("tap");
  if (s.i + 1 >= s.qs.length) return gmEnd();
  s.i++; gmRound();
}
function gmKey(e) {
  const s = GM.st; if (!s || s.over) return;
  if (s.ans[s.i] == null && !s.busy) {
    if (s.G.key && s.G.key(e, s)) { e.preventDefault(); return; }
    if (/^[1-5]$/.test(e.key)) { e.preventDefault(); gmChoose(+e.key - 1); }
  }
}

/* ---- the five adventures ---- */
const GM_COLS = ["#ef4444", "#f59e0b", "#22c55e", "#8b5cf6", "#ec4899"];
/* reading time for real-time games: longer questions and figures get more time */
function gmReadT(q) {
  const tx = s => String(s || "").replace(/<[^>]+>/g, "");
  const len = tx(q.q).length + q.o.map(tx).join("").length, fig = !!q.f || /<(svg|img|table)/i.test(q.o.join(""));
  return Math.min(90, Math.max(30, 24 + len * .25 + (fig ? 20 : 0)));
}
function gmLoop(fn) {
  cancelAnimationFrame(GM.raf); let last = performance.now();
  const step = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (fn(dt, now) === false) { GM.raf = 0; return; } GM.raf = requestAnimationFrame(step); };
  GM.raf = requestAnimationFrame(step);
}
const gmStop = () => { cancelAnimationFrame(GM.raf); GM.raf = 0; };
function gmBurst(ar, x, y, cols, n = 14, r0 = 40) {
  for (let i = 0; i < n; i++) {
    const b = document.createElement("i"); b.className = "gx-bit"; b.style.background = cols[i % cols.length]; b.style.left = x + "px"; b.style.top = y + "px"; ar.appendChild(b);
    const a = i / n * 6.283 + Math.random() * .4, r = r0 + Math.random() * r0;
    try { b.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 20}px) scale(.3)`, opacity: 0 }], { duration: 650, easing: "ease-out", fill: "forwards" }); } catch (e) { }
    GM.timers.push(setTimeout(() => b.remove(), 700));
  }
}
const CONF = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#fde047", "#fff"];
const gmPt = (e, ar) => { const R = ar.getBoundingClientRect(); return { x: e.clientX - R.left, y: e.clientY - R.top }; };

const GMG = {
  /* ⚽ dribble past the defenders and score in the answer's goal */
  dribble: {
    bg: () => `<div class="db-stripes"></div>`,
    round(ar, s, q) {
      const d = s.d; d.n = d.n || 0; const n = q.o.length;
      ar.innerHTML = `<div class="db-mark"></div><div class="db-goals" style="--n:${n}">${q.o.map((o, i) => `<div class="db-goal" data-goal="${i}" style="--bc:${GM_COLS[i]}">${gmOpt(q, i, "db-card")}</div>`).join("")}</div><div class="gm-tip">${gt("games.dribble.tip")}</div>`;
      const W = ar.clientWidth, H = ar.clientHeight, gr = gmPos(ar.querySelector(".db-goals"), ar);
      d.line = gr.y + gr.h / 2;
      d.goals = [...ar.querySelectorAll(".db-goal")].map(g => { const p = gmPos(g, ar); return { k: +g.dataset.goal, x0: p.x - p.w / 2, x1: p.x + p.w / 2, x: p.x, y: p.y }; });
      d.home = { x: W / 2, y: H - 34 }; d.p = { ...d.home }; d.t = null; d.face = 1; d.inv = 1; d.kx = d.ky = 0;
      d.kid = gmActor(ar, "db-kid kd", gmKid("#2563eb", "#1e3a8a"), d.p.x, d.p.y);
      d.ball = gmActor(ar, "db-ball", "⚽", d.p.x + 12, d.p.y + 16);
      const span = H - 110 - (d.line + 46), rows = span > 300 ? 3 : 2; d.def = [];
      for (let r = 0; r < rows; r++) {
        const y = d.line + 46 + span * (rows > 1 ? r / (rows - 1) : .5), x = 40 + Math.random() * (W - 80), v = (Math.min(W, 900) / 900 * 40 + 34 + Math.random() * 36 + s.i * 3) * (Math.random() < .5 ? -1 : 1);
        d.def.push({ x, y, v, el: gmActor(ar, "db-def kd", gmKid("#dc2626", "#111827"), x, y) });
      }
      d.stars = [];
      for (let k = 0; k < 2; k++) { const x = 30 + Math.random() * (W - 60), y = d.line + 34 + Math.random() * Math.max(20, H - d.line - 110); d.stars.push({ x, y, el: gmActor(ar, "db-star", "⭐", x, y) }); }
      const clampP = p => ({ x: Math.max(16, Math.min(W - 16, p.x)), y: Math.max(d.line - 14, Math.min(H - 22, p.y)) });
      let held = false;
      ar.onpointerdown = e => {
        if (s.busy || s.ans[s.i] != null || e.target.closest(".gm-sheet")) return;
        const g = e.target.closest(".db-goal"); if (g) { const G = d.goals.find(x => x.k === +g.dataset.goal); d.t = { x: G.x, y: d.line - 14 }; return; }
        held = true; d.t = clampP(gmPt(e, ar)); try { ar.setPointerCapture(e.pointerId); } catch (_) { }
      };
      ar.onpointermove = e => { if (held) d.t = clampP(gmPt(e, ar)); };
      ar.onpointerup = ar.onpointercancel = () => { held = false; };
      const steal = () => {
        d.inv = 1.4; s.score = Math.max(0, s.score - 10); gmSnd("whistle"); gmShake(d.kid); gmFloat(ar, d.p.x, d.p.y - 30, gt("dribble.steal"), "#fecaca"); gmHud(true);
        d.p = { ...d.home }; d.t = null; held = false;
      };
      gmLoop(dt => {
        if (d.kx || d.ky) { d.t = clampP({ x: d.p.x + d.kx * 40, y: d.p.y + d.ky * 40 }); d.kt -= dt; if (d.kt <= 0) d.kx = d.ky = 0; }
        let moving = false;
        if (d.t) {
          const dx = d.t.x - d.p.x, dy = d.t.y - d.p.y, L = Math.hypot(dx, dy), sp = 200 * dt;
          if (L <= sp) { d.p.x = d.t.x; d.p.y = d.t.y; if (!held && !d.kx && !d.ky) d.t = null; } else { d.p.x += dx / L * sp; d.p.y += dy / L * sp; moving = true; }
          if (Math.abs(dx) > 3) d.face = dx < 0 ? -1 : 1;
        }
        gmPut(d.kid, d.p.x, d.p.y); d.kid.firstElementChild.style.transform = `scaleX(${d.face})`; d.kid.classList.toggle("go", moving); d.kid.classList.toggle("blink", d.inv > 0);
        gmPut(d.ball, d.p.x + d.face * 12, d.p.y + 16, 1, (d.ball._r || 0) + (moving ? 540 * dt * d.face : 0));
        d.inv -= dt;
        d.def.forEach(f => {
          f.x += f.v * dt; if (Math.abs(f.y - d.p.y) < 70) f.x += Math.sign(d.p.x - f.x) * 26 * dt;
          if (f.x < 22 || f.x > W - 22) { f.v *= -1; f.x = Math.max(22, Math.min(W - 22, f.x)); }
          gmPut(f.el, f.x, f.y); f.el.firstElementChild.style.transform = `scaleX(${f.v < 0 ? -1 : 1})`;
          if (d.inv <= 0 && Math.hypot(f.x - d.p.x, f.y - d.p.y) < 30) steal();
        });
        for (let i = d.stars.length - 1; i >= 0; i--) { const t = d.stars[i]; if (Math.hypot(t.x - d.p.x, t.y - d.p.y) < 26) { t.el.remove(); d.stars.splice(i, 1); s.score += 10; gmSnd("coin"); gmFloat(ar, t.x, t.y - 16, gt("dribble.star"), "#fde047"); gmHud(true); } }
        if (d.p.y <= d.line - 2) { const G = d.goals.find(g => d.p.x >= g.x0 && d.p.x <= g.x1); if (G) { gmChoose(G.k); return false; } }
      });
    },
    key(e, s) {
      const d = s.d, m = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (m) { d.kx = m[0]; d.ky = m[1]; d.kt = .16; return true; }
      if (/^[1-5]$/.test(e.key)) { const G = d.goals.find(g => g.k === +e.key - 1); if (G) { d.t = { x: G.x, y: d.line - 14 }; return true; } }
      return false;
    },
    async resolve(ar, s, k, ok) {
      const d = s.d; gmStop(); const G = d.goals.find(g => g.k === k), card = gmOptEl(ar, k);
      gmSnd("kick"); await gmFly(d.ball, G.x, G.y, 380, { arc: 24, scale: .8, rot: 720 });
      if (ok) {
        d.n++; card.classList.add("goal"); gmSnd("win"); gmSnd("cheer"); gmBanner(ar, gt("dribble.goal")); gmFloat(ar, G.x, G.y, `+${s.gain}`, "#fde047"); gmBurst(ar, G.x, G.y, CONF, 22, 48);
        await gmFly(d.kid, d.kid._x, d.kid._y - 10, 300, { arc: 26 });
      } else {
        gmSnd("hit"); gmShake(card); gmBanner(ar, gt("dribble.miss"));
        await gmFly(d.ball, G.x + (Math.random() < .5 ? -90 : 90), ar.clientHeight + 40, 600, { rot: 1000, ease: "ease-in" });
      }
      await gmWait(500);
    },
    final(s) { const n = s.d.n || 0, r = n / s.qs.length; return { win: r >= .7, medal: r >= .9 ? "🏆" : r >= .6 ? "⚽" : "🥅", title: gt("dribble.total", n) }; }
  },

  /* 🏃 run down the jungle track, jump logs, dodge rocks, enter the answer's door */
  runner: {
    bg: () => `<div class="rn-trees"></div>`,
    round(ar, s, q) {
      const d = s.d; d.n = d.n || 0; const n = q.o.length;
      ar.innerHTML = `<div class="rn-doors" style="--n:${n}">${q.o.map((o, i) => `<div class="rn-door" data-door="${i}" style="--bc:${GM_COLS[i]}">${gmOpt(q, i, "rn-card")}</div>`).join("")}</div>
      <div class="rn-track" style="--n:${n}">${q.o.map((o, i) => `<div class="rn-lane" data-lane="${i}"></div>`).join("")}</div><div class="rn-prog"><i></i></div>
      <div class="rn-btns"><button type="button" class="rn-btn" data-rn="jump">${gt("runner.jump")}</button><button type="button" class="rn-btn hot" data-rn="dash">${gt("runner.dash")}</button></div><div class="gm-tip">${gt("games.runner.tip")}</div>`;
      const W = ar.clientWidth, H = ar.clientHeight, track = ar.querySelector(".rn-track"), tp = gmPos(track, ar);
      const lanes = [...ar.querySelectorAll(".rn-lane")].map(l => gmPos(l, ar).x), order = lanes.map((x, i) => i).sort((a, b) => lanes[a] - lanes[b]);
      const lw = gmPos(ar.querySelector(".rn-lane"), ar).w; d.lanes = lanes; d.order = order; d.top = tp.y - tp.h / 2; d.ky0 = H - (W < 600 ? 104 : 74); d.lane = order[Math.floor(n / 2)];
      d.x = lanes[d.lane]; d.p = 0; d.jump = 0; d.dash = false; d.inv = 0; d.obs = []; d.spawn = 1.4; d.off = 0;
      d.kid = gmActor(ar, "rn-kid kd go", gmKid("#f59e0b", "#7c2d12"), d.x, d.ky0); const ks = Math.max(44, Math.min(70, lw * .55)); d.kid.style.width = ks + "px"; d.kid.style.height = ks * 1.3 + "px";
      const osz = { log: [Math.min(lw * .7, 110), Math.min(lw * .7, 110) * .43], rock: [Math.min(lw * .45, 64), Math.min(lw * .45, 64)], coin: [26, 26] };
      const mk = (kind, ln, y) => { const el = gmActor(ar, "rn-ob " + kind, kind === "log" ? gmLog : kind === "rock" ? gmRock : gmCoin, lanes[ln], y); el.style.width = osz[kind][0] + "px"; el.style.height = osz[kind][1] + "px"; return el; };
      const T = gmReadT(q), prog = ar.querySelector(".rn-prog i"), doors = ar.querySelector(".rn-doors");
      d.move = dir => { const at = order.indexOf(d.lane), nx = order[Math.max(0, Math.min(n - 1, at + dir))]; if (nx !== d.lane) { d.lane = nx; gmSnd("tap"); } };
      d.hop = () => { if (d.jump <= 0) { d.jump = .62; gmSnd("jump"); } };
      d.go = () => { if (!d.dash) { d.dash = true; gmSnd("boost"); } };
      ar.querySelector('[data-rn="jump"]').onclick = e => { e.stopPropagation(); d.hop(); };
      ar.querySelector('[data-rn="dash"]').onclick = e => { e.stopPropagation(); d.go(); };
      let down = null;
      ar.onpointerdown = e => { if (s.busy || s.ans[s.i] != null || e.target.closest(".gm-sheet,.rn-btn")) return; down = gmPt(e, ar); down.door = e.target.closest(".rn-door"); };
      ar.onpointerup = e => {
        if (!down || s.busy || s.ans[s.i] != null) { down = null; return; }
        const p = gmPt(e, ar), dx = p.x - down.x, dy = p.y - down.y, door = down.door; down = null;
        if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) return d.move(dx > 0 ? 1 : -1);
        if (dy < -28) return d.hop();
        if (door) { d.lane = +door.dataset.door; d.go(); return; }
        let b = 0, bd = 1e9; lanes.forEach((x, i) => { const dd = Math.abs(x - p.x); if (dd < bd) { bd = dd; b = i; } }); if (b !== d.lane) { d.lane = b; gmSnd("tap"); }
      };
      gmLoop(dt => {
        const v = d.dash ? 380 : 170;
        d.p = Math.min(1, d.p + dt * (d.dash ? 1.15 : 1 / T)); prog.style.width = d.p * 100 + "%"; doors.style.transform = `scale(${1 + d.p * .05})`;
        d.off = (d.off + v * dt) % 80; track.style.setProperty("--off", d.off + "px");
        d.x += (lanes[d.lane] - d.x) * Math.min(1, dt * 14);
        if (d.jump > 0) d.jump -= dt; const jh = d.jump > 0 ? Math.sin((1 - d.jump / .62) * Math.PI) : 0;
        gmPut(d.kid, d.x, d.ky0 - jh * 34, 1 + jh * .3); d.kid.classList.toggle("blink", d.inv > 0); d.inv -= dt;
        d.spawn -= dt;
        if (d.spawn <= 0 && d.p < .82 && !d.dash) {
          d.spawn = 1.1 + Math.random() * 1.1; const ln = (Math.random() * n) | 0, r = Math.random();
          if (r < .62) { const kind = r < .36 ? "log" : "rock"; d.obs.push({ ln, y: d.top + 10, kind, el: mk(kind, ln, d.top + 10) }); }
          else for (let c = 0; c < 3; c++) d.obs.push({ ln, y: d.top + 10 - c * 34, kind: "coin", el: mk("coin", ln, d.top + 10 - c * 34) });
        }
        for (let i = d.obs.length - 1; i >= 0; i--) {
          const o = d.obs[i]; o.y += v * dt; gmPut(o.el, lanes[o.ln], o.y, .7 + .5 * Math.max(0, (o.y - d.top) / (H - d.top)));
          o.el.style.opacity = o.y < d.top ? 0 : 1;
          if (o.ln === d.lane && Math.abs(o.y - d.ky0) < 28) {
            if (o.kind === "coin") { s.score += 5; gmSnd("coin"); gmFloat(ar, d.x, d.ky0 - 40, gt("runner.coin"), "#fde047"); gmHud(true); o.el.remove(); d.obs.splice(i, 1); continue; }
            if ((o.kind === "rock" || jh < .35) && d.inv <= 0) { d.inv = 1.1; s.score = Math.max(0, s.score - 10); d.p = Math.max(0, d.p - .03); gmSnd("hit"); gmShake(d.kid); gmFloat(ar, d.x, d.ky0 - 40, gt("runner.trip"), "#fecaca"); gmHud(true); }
          }
          if (o.y > H + 30) { o.el.remove(); d.obs.splice(i, 1); }
        }
        if (d.p >= 1) { gmChoose(d.lane); return false; }
      });
    },
    key(e, s) {
      const d = s.d;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { d.move(e.key === "ArrowRight" ? 1 : -1); return true; }
      if (e.key === "ArrowUp" || e.key === " ") { d.hop(); return true; }
      if (e.key === "Enter") { d.go(); return true; }
      if (/^[1-5]$/.test(e.key) && +e.key <= d.lanes.length) { d.lane = +e.key - 1; return true; }
      return false;
    },
    async resolve(ar, s, k, ok) {
      const d = s.d; gmStop(); d.obs.forEach(o => o.el.remove()); d.obs = [];
      const door = ar.querySelectorAll(".rn-door")[k], p = gmPos(door, ar);
      gmSnd("whoosh"); await gmFly(d.kid, p.x, p.y + p.h / 2 - 6, 420, { scale: .8 });
      if (ok) { d.n++; door.classList.add("open"); gmSnd("win"); gmBanner(ar, gt("runner.open")); gmFloat(ar, p.x, p.y, `+${s.gain}`, "#fde047"); gmBurst(ar, p.x, p.y, CONF, 20, 46); }
      else { gmSnd("no"); gmShake(door); gmBanner(ar, gt("runner.locked")); await gmFly(d.kid, p.x, d.ky0, 520, { arc: 30, scale: 1 }); }
      await gmWait(500);
    },
    final(s) { const n = s.d.n || 0, r = n / s.qs.length; return { win: r >= .7, medal: r >= .9 ? "🏅" : r >= .6 ? "🏃" : "🌴", title: gt("runner.total", n) }; }
  },

  /* 🛸 move the ship, laser the saucer that carries the answer, blast meteors */
  shooter: {
    round(ar, s, q) {
      const d = s.d; d.n = d.n || 0; const n = q.o.length;
      ar.innerHTML = `<div class="sh-ufos" style="--n:${n}">${q.o.map((o, i) => `<div class="sh-ufo" data-ufo="${i}" style="--bc:${GM_COLS[i]}"><span class="sh-saucer">${gmUfo(GM_COLS[i])}</span>${gmOpt(q, i, "sh-card")}</div>`).join("")}</div>
      <button type="button" class="sh-fire">${gt("shooter.fire")}</button><div class="gm-tip">${gt("games.shooter.tip")}</div>`;
      const W = ar.clientWidth, H = ar.clientHeight, row = ar.querySelector(".sh-ufos"), ufos = [...ar.querySelectorAll(".sh-ufo")];
      d.x = W / 2; d.y = H - 40; d.tx = null; d.cool = 0; d.las = []; d.met = []; d.spawn = 2.2; d.dy = 0; d.auto = -1; d.t = 0; d.inv = 0;
      d.ship = gmActor(ar, "sh-ship", gmRocket("#fde047", "#f59e0b"), d.x, d.y); gmPut(d.ship, d.x, d.y, 1, -90);
      const rb = gmPos(row, ar), maxDy = Math.max(0, (H - 120) - (rb.y + rb.h / 2)), T = gmReadT(q);
      d.fire = () => { if (s.busy || s.ans[s.i] != null || d.cool > 0) return; d.cool = .3; gmSnd("laser"); const l = { x: d.x, y: d.y - 34, el: gmActor(ar, "sh-laser", "", d.x, d.y - 34) }; d.las.push(l); };
      ar.querySelector(".sh-fire").onclick = e => { e.stopPropagation(); d.fire(); };
      let drag = false, down = null;
      ar.onpointerdown = e => {
        if (s.busy || s.ans[s.i] != null || e.target.closest(".gm-sheet,.sh-fire")) return;
        const u = e.target.closest(".sh-ufo"); if (u) { const p = gmPos(u, ar); d.tx = p.x; d.auto = +u.dataset.ufo; return; }
        drag = true; down = gmPt(e, ar); d.tx = down.x; d.auto = -1; try { ar.setPointerCapture(e.pointerId); } catch (_) { }
      };
      ar.onpointermove = e => { if (drag) d.tx = gmPt(e, ar).x; };
      ar.onpointerup = ar.onpointercancel = e => { if (drag && down && e.type === "pointerup") { const p = gmPt(e, ar); if (Math.hypot(p.x - down.x, p.y - down.y) < 10) d.fire(); } drag = false; down = null; };
      gmLoop(dt => {
        d.t += dt; d.cool -= dt; d.inv -= dt;
        d.dy = Math.min(maxDy, d.dy + maxDy * dt / T); row.style.transform = `translateY(${d.dy}px)`;
        ufos.forEach((u, i) => u.style.translate = `${Math.sin(d.t * 1.3 + i * 1.7) * 6}px ${Math.sin(d.t * 2 + i) * 3}px`);
        if (d.kv) { d.tx = Math.max(24, Math.min(W - 24, d.x + d.kv * 50)); d.kt -= dt; if (d.kt <= 0) d.kv = 0; }
        if (d.tx != null) { const dx = d.tx - d.x, sp = 420 * dt; d.x = Math.abs(dx) <= sp ? d.tx : d.x + Math.sign(dx) * sp; }
        d.x = Math.max(24, Math.min(W - 24, d.x)); gmPut(d.ship, d.x, d.y, 1, -90 + (d.tx != null ? Math.max(-12, Math.min(12, (d.tx - d.x) * .2)) : 0));
        if (d.auto >= 0 && Math.abs(d.tx - d.x) < 4) { d.cool = 0; d.fire(); d.auto = -1; }
        d.spawn -= dt;
        if (d.spawn <= 0) { d.spawn = 2.4 + Math.random() * 1.8; const x = 30 + Math.random() * (W - 60), y0 = rb.y + rb.h / 2 + d.dy + 10; d.met.push({ x, y: y0, vy: 70 + Math.random() * 50, r: 0, el: gmActor(ar, "sh-met", gmRock, x, y0) }); }
        for (let i = d.met.length - 1; i >= 0; i--) {
          const m = d.met[i]; m.y += m.vy * dt; m.r += 120 * dt; gmPut(m.el, m.x, m.y, 1, m.r);
          if (d.inv <= 0 && Math.hypot(m.x - d.x, m.y - d.y) < 28) { d.inv = 1; s.score = Math.max(0, s.score - 10); gmSnd("hit"); gmShake(d.ship); gmFloat(ar, d.x, d.y - 40, gt("shooter.crash"), "#fecaca"); gmHud(true); m.el.remove(); d.met.splice(i, 1); continue; }
          if (m.y > H + 30) { m.el.remove(); d.met.splice(i, 1); }
        }
        for (let i = d.las.length - 1; i >= 0; i--) {
          const l = d.las[i]; l.y -= 640 * dt; gmPut(l.el, l.x, l.y);
          const mi = d.met.findIndex(m => Math.abs(m.x - l.x) < 20 && Math.abs(m.y - l.y) < 22);
          if (mi >= 0) { const m = d.met.splice(mi, 1)[0]; gmBurst(ar, m.x, m.y, ["#a8a29e", "#f97316", "#fde047"], 10, 22); m.el.remove(); l.el.remove(); d.las.splice(i, 1); s.score += 5; gmSnd("pop"); gmFloat(ar, m.x, m.y - 10, gt("shooter.meteor"), "#fde047"); gmHud(true); continue; }
          for (const u of ufos) { const p = gmPos(u, ar); if (Math.abs(l.x - p.x) <= p.w / 2 && l.y <= p.y + p.h / 2 && l.y >= p.y - p.h / 2) { d.las.forEach(z => z.el.remove()); d.las = []; d.hitY = l.y; gmChoose(+u.dataset.ufo); return false; } }
          if (l.y < -20) { l.el.remove(); d.las.splice(i, 1); }
        }
      });
    },
    key(e, s) {
      const d = s.d;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { d.kv = e.key === "ArrowRight" ? 1 : -1; d.kt = .16; d.auto = -1; return true; }
      if (e.key === " " || e.key === "ArrowUp" || e.key === "Enter") { d.fire(); return true; }
      return false;
    },
    async resolve(ar, s, k, ok, q) {
      const d = s.d; gmStop(); d.met.forEach(m => m.el.remove()); d.met = [];
      const u = ar.querySelectorAll(".sh-ufo")[k], p = gmPos(u.querySelector(".sh-saucer"), ar);
      gmBurst(ar, d.x, d.hitY || p.y, ["#f472b6", "#fff"], 8, 16);
      if (ok) {
        d.n++; gmSnd("boom"); u.classList.add("down"); gmBurst(ar, p.x, p.y, ["#f97316", "#facc15", "#ef4444", "#fff"], 22, 50); gmBanner(ar, gt("shooter.hit")); gmFloat(ar, p.x, p.y, `+${s.gain}`, "#fde047");
        ar.querySelectorAll(".sh-ufo").forEach((x, i) => { if (i !== k) x.classList.add("away"); }); gmSnd("win");
      } else {
        gmSnd("hit"); gmShake(u);
        const z = document.createElement("div"); z.className = "sh-zap"; const L = Math.hypot(d.x - p.x, d.y - p.y); z.style.left = p.x + "px"; z.style.top = p.y + "px"; z.style.width = L + "px"; z.style.transform = `rotate(${Math.atan2(d.y - p.y, d.x - p.x) * 180 / Math.PI}deg)`; ar.appendChild(z);
        GM.timers.push(setTimeout(() => z.remove(), 500)); await gmWait(250); gmShake(d.ship); gmBanner(ar, gt("shooter.wrong"));
        const c = ar.querySelectorAll(".sh-ufo")[q.a]; if (c) c.classList.add("glow");
      }
      await gmWait(700);
    },
    final(s) { const n = s.d.n || 0, r = n / s.qs.length; return { win: r >= .7, medal: r >= .9 ? "🌟" : r >= .6 ? "🛸" : "☄️", title: gt("shooter.total", n) }; }
  },

  /* 🏰 monsters march on the castle carrying the answers — blast the right one */
  castle: {
    bg: () => `<div class="cs-cloud" style="top:8%;animation-delay:-6s"></div><div class="cs-cloud" style="top:30%;animation-delay:-22s;transform:scale(.7)"></div>`,
    round(ar, s, q) {
      const d = s.d; if (d.hp == null) d.hp = 100; d.n = d.n || 0; d.banged = false;
      ar.innerHTML = `<div class="cs-wall">${gmCastle}</div><div class="cs-hp"><span>🏰</span><b><i style="width:${d.hp}%"></i></b></div>
      <div class="cs-field">${q.o.map((o, i) => `<div class="cs-lane"><div class="cs-mob" data-mob="${i}">${gmOpt(q, i, "cs-card")}<span class="cs-mon">${gmMonster(GM_COLS[i])}</span></div></div>`).join("")}</div><div class="gm-tip">${gt("games.castle.tip")}</div>`;
      ar.querySelectorAll(".cs-mob").forEach(m => m.onclick = () => gmChoose(+m.dataset.mob));
      const wall = gmPos(ar.querySelector(".cs-wall"), ar);
      d.cx = gmRTL() ? wall.x - wall.w / 2 + 8 : wall.x + wall.w / 2 - 8; d.cy = ar.clientHeight / 2;
      d.cannon = gmActor(ar, "cs-cannon", gmCannon, d.cx, d.cy);
      const field = ar.querySelector(".cs-field"), FW = field.clientWidth, T = gmReadT(q);
      d.mobs = [...ar.querySelectorAll(".cs-mob")].map((m, i) => ({ el: m, x: FW - m.offsetWidth, v: (FW - m.offsetWidth) / (T * (.92 + .16 * Math.random())) }));
      d.mobs.forEach(m => m.el.style.insetInlineStart = m.x + "px");
      gmLoop(dt => {
        let atWall = 0;
        d.mobs.forEach(m => { if (m.x > 0) { m.x = Math.max(0, m.x - m.v * dt); m.el.style.insetInlineStart = m.x + "px"; } else { atWall++; m.el.classList.add("bang"); } });
        if (atWall && !d.banged) { d.banged = true; d.hp = Math.max(0, d.hp - 5); this.hpPaint(ar, d); gmSnd("hit"); gmShake(ar.querySelector(".cs-wall")); gmBanner(ar, gt("castle.wall")); }
      });
    },
    hpPaint(ar, d) { const i = ar.querySelector(".cs-hp i"); if (i) { i.style.width = d.hp + "%"; i.parentElement.className = d.hp < 35 ? "low" : d.hp < 65 ? "mid" : ""; } },
    aim(d, x, y) { const a = Math.atan2(y - d.cy, x - d.cx) * 180 / Math.PI; d.cannon.querySelector(".cs-barrel").style.transform = `rotate(${a}deg)`; },
    async resolve(ar, s, k, ok, q) {
      const d = s.d; gmStop();
      const tgt = d.mobs[k], mon = tgt.el.querySelector(".cs-mon"), p = gmPos(mon, ar);
      this.aim(d, p.x, p.y); await gmWait(180);
      gmSnd("cannon"); const ball = gmActor(ar, "cs-ball", "", d.cx, d.cy);
      await gmFly(ball, p.x, p.y, 420, { arc: 50 }); ball.remove();
      gmBurst(ar, p.x, p.y, ["#f97316", "#facc15", "#ef4444", "#78716c"], 18, 36);
      if (ok) {
        d.n++; gmSnd("boom"); tgt.el.classList.add("poof"); gmBanner(ar, gt("castle.hit")); gmFloat(ar, p.x, p.y - 20, `+${s.gain}`, "#fde047");
        await gmWait(300);
        d.mobs.forEach((m, i) => { if (i !== k) { m.el.classList.add("flee"); m.el.style.insetInlineStart = (ar.querySelector(".cs-field").clientWidth + 40) + "px"; } });
        gmSnd("win");
      } else {
        gmSnd("boom"); tgt.el.classList.add("dizzy"); gmFloat(ar, p.x, p.y - 30, "😵", "#fff"); await gmWait(350);
        const real = d.mobs[q.a]; real.el.classList.add("charge"); real.el.style.insetInlineStart = "0px";
        await gmWait(520); gmSnd("hit"); gmShake(ar.querySelector(".cs-wall")); d.hp = Math.max(0, d.hp - 20); this.hpPaint(ar, d); gmBanner(ar, gt("castle.wrong"));
      }
      await gmWait(650);
    },
    final(s) { const d = s.d, r = (d.n || 0) / s.qs.length; return d.hp > 0 && r >= .7 ? { win: true, medal: "🏰", title: gt("castle.win") } : d.hp > 0 ? { win: false, medal: "🛡️", title: gt("castle.hold") } : { win: false, medal: "🧌", title: gt("castle.lose") }; }
  },

  /* 🗺️ walk through the maze into the room with the answer */
  maze: {
    build(C, R, rooms, start) {
      const N = C * R, open = Array.from({ length: N }, () => new Set()), roomOf = new Array(N).fill(-1);
      rooms.forEach((r, k) => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) roomOf[y * C + x] = k; });
      const nb = i => { const x = i % C, y = (i / C) | 0, o = []; if (x > 0) o.push(i - 1); if (x < C - 1) o.push(i + 1); if (y > 0) o.push(i - C); if (y < R - 1) o.push(i + C); return o; };
      const link = (a, b) => { open[a].add(b); open[b].add(a); };
      const seen = new Uint8Array(N), st = [start]; seen[start] = 1;
      while (st.length) {
        const c = st[st.length - 1], fr = nb(c).filter(n => !seen[n] && roomOf[n] < 0);
        if (!fr.length) { st.pop(); continue; }
        const n = fr[(Math.random() * fr.length) | 0]; link(c, n); seen[n] = 1; st.push(n);
      }
      rooms.forEach((r, k) => {
        const cells = []; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) cells.push(y * C + x);
        cells.forEach(c => nb(c).forEach(n => { if (roomOf[n] === k) link(c, n); }));
        const doors = cells.flatMap(c => nb(c).filter(n => roomOf[n] < 0).map(n => [c, n]));
        const dr = doors[(Math.random() * doors.length) | 0]; if (dr) link(dr[0], dr[1]);
      });
      for (let i = 0; i < N; i++) if (roomOf[i] < 0) nb(i).forEach(n => { if (roomOf[n] < 0 && n > i && !open[i].has(n) && Math.random() < .12) link(i, n); });
      return { open, roomOf, nb };
    },
    round(ar, s, q) {
      const d = s.d; d.n = d.n || 0;
      const W = ar.clientWidth, H = ar.clientHeight, P = 6, n = q.o.length;
      const C = W >= 640 ? 13 : 9, cw = (W - 2 * P) / C; let R = Math.round((H - 2 * P) / cw); R = Math.max(7, Math.min(11, R % 2 ? R : R + 1)); const ch = (H - 2 * P) / R;
      const rw = C >= 13 ? 4 : 3, rh = R >= 10 ? 3 : 2, rtl = gmRTL();
      const sx = side => (rtl ? !side : side) ? C - rw : 0;
      const spots = [{ x: sx(0), y: 0 }, { x: sx(1), y: 0 }, { x: sx(0), y: R - rh }, { x: sx(1), y: R - rh }, { x: ((C - rw) / 2) | 0, y: 0 }];
      const rooms = spots.slice(0, n).map(p => ({ x: p.x, y: p.y, w: rw, h: rh }));
      const start = ((R / 2) | 0) * C + ((C / 2) | 0);
      const M = this.build(C, R, rooms, start); Object.assign(d, { C, R, cw, ch, P, M, rooms, pos: start, walk: 0, stun: 0 });
      const X = i => P + (i % C + .5) * cw, Y = i => P + (((i / C) | 0) + .5) * ch; d.X = X; d.Y = Y;
      let walls = "";
      for (let i = 0; i < C * R; i++) {
        const x = i % C, y = (i / C) | 0, x0 = P + x * cw, y0 = P + y * ch;
        if (x < C - 1 && !M.open[i].has(i + 1)) walls += `M${x0 + cw} ${y0}V${y0 + ch}`;
        if (y < R - 1 && !M.open[i].has(i + C)) walls += `M${x0} ${y0 + ch}H${x0 + cw}`;
      }
      walls += `M${P} ${P}H${W - P}V${H - P}H${P}Z`;
      ar.innerHTML = `<svg class="mz-walls" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${rooms.map((r, k) => `<rect x="${P + r.x * cw + 2}" y="${P + r.y * ch + 2}" width="${r.w * cw - 4}" height="${r.h * ch - 4}" rx="10" fill="${GM_COLS[k]}" opacity=".28"/>`).join("")}<path d="${walls}" stroke-linecap="round"/></svg>
      ${rooms.map((r, k) => `<div class="mz-room" style="left:${P + r.x * cw + 5}px;top:${P + r.y * ch + 5}px;width:${r.w * cw - 10}px;height:${r.h * ch - 10}px;--bc:${GM_COLS[k]}">${gmOpt(q, k, "mz-card")}</div>`).join("")}<div class="gm-tip">${gt("games.maze.tip")}</div>`;
      d.coins = [];
      const free = [...Array(C * R).keys()].filter(i => M.roomOf[i] < 0 && i !== start && M.open[i].size);
      for (let k = 0; k < 5 && free.length; k++) { const i = free.splice((Math.random() * free.length) | 0, 1)[0]; d.coins.push({ i, el: gmActor(ar, "mz-coin", gmCoin, X(i), Y(i)) }); }
      const far = free.filter(i => Math.abs(i % C - start % C) + Math.abs(((i / C) | 0) - ((start / C) | 0)) > 3);
      d.gi = far.length ? far[(Math.random() * far.length) | 0] : free[0]; d.gprev = -1;
      const sz = Math.min(cw, ch) * .9;
      d.ghost = gmActor(ar, "mz-ghost", gmGhost, X(d.gi), Y(d.gi)); d.ghost.style.width = d.ghost.style.height = sz + "px";
      d.me = gmActor(ar, "mz-me", gmExplorer, X(start), Y(start)); d.me.style.width = d.me.style.height = sz + "px";
      ar.querySelectorAll(".mz-coin").forEach(c => { c.style.width = c.style.height = sz * .55 + "px"; });
      const cellAt = p => { const x = Math.floor((p.x - P) / cw), y = Math.floor((p.y - P) / ch); return x >= 0 && y >= 0 && x < C && y < R ? y * C + x : -1; };
      let down = null;
      ar.onpointerdown = e => { if (s.busy || s.ans[s.i] != null || e.target.closest(".gm-sheet")) return; down = gmPt(e, ar); };
      ar.onpointerup = e => {
        if (!down || s.busy || s.ans[s.i] != null) { down = null; return; }
        const p = gmPt(e, ar), dx = p.x - down.x, dy = p.y - down.y; down = null;
        if (Math.hypot(dx, dy) > 24) { const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : -1) : (dy > 0 ? C : -C); return this.run(s, dir); }
        const rm = e.target.closest(".mz-room"); if (rm) { const k = [...ar.querySelectorAll(".mz-room")].indexOf(rm); return this.goRoom(s, k); }
        const c = cellAt(p); if (c >= 0) this.goto(s, c);
      };
      gmLoop((dt, now) => {
        if (!d.gt) d.gt = now; if (now - d.gt < 620) return; d.gt = now;
        const o = [...M.open[d.gi]].filter(i => M.roomOf[i] < 0), fw = o.filter(i => i !== d.gprev), nx = (fw.length ? fw : o)[(Math.random() * (fw.length || o.length)) | 0];
        if (nx == null) return; d.gprev = d.gi; d.gi = nx; gmFly(d.ghost, X(nx), Y(nx), 560, { ease: "linear" }); this.touch(s);
      });
    },
    path(d, a, b) {
      const prev = new Map([[a, -1]]), qq = [a];
      while (qq.length) { const c = qq.shift(); if (c === b) break; for (const n of d.M.open[c]) if (!prev.has(n)) { prev.set(n, c); qq.push(n); } }
      if (!prev.has(b)) return []; const out = []; for (let c = b; c !== a; c = prev.get(c)) out.unshift(c); return out;
    },
    goRoom(s, k) {
      const d = s.d; if (d.M.roomOf[d.pos] === k) return gmChoose(k);
      let best = null; d.M.roomOf.forEach((r, i) => { if (r === k) { const p = this.path(d, d.pos, i); if (p.length && (!best || p.length < best.length)) best = p; } });
      if (best) this.follow(s, best);
    },
    goto(s, c) { const p = this.path(s.d, s.d.pos, c); if (p.length) this.follow(s, p); },
    run(s, dir) {
      const d = s.d, C = d.C, out = []; let c = d.pos;
      for (let g = 0; g < 40; g++) {
        const n = c + dir; if ((dir === 1 || dir === -1) && ((n / C) | 0) !== ((c / C) | 0)) break; if (!d.M.open[c].has(n)) break;
        out.push(n); c = n; if (d.M.roomOf[c] >= 0) break;
        const exits = [...d.M.open[c]].length; if (exits > 2) break;
        if (exits === 2 && !d.M.open[c].has(c + dir)) { const o = [...d.M.open[c]].find(x => x !== c - dir); if (o != null) dir = o - c; }
      }
      if (out.length) this.follow(s, out);
    },
    async follow(s, path) {
      const d = s.d, id = ++d.walk;
      for (const c of path) {
        if (d.walk !== id || s.busy || s.ans[s.i] != null || GM.st !== s) return;
        while (Date.now() < d.stun) { await gmWait(80); if (d.walk !== id) return; }
        const dx = d.X(c) - d.me._x; if (Math.abs(dx) > 1) d.me.firstElementChild.style.transform = `scaleX(${dx < 0 ? -1 : 1})`;
        await gmFly(d.me, d.X(c), d.Y(c), 125, { ease: "linear" }); d.pos = c;
        const ci = d.coins.findIndex(o => o.i === c); if (ci >= 0) { const o = d.coins.splice(ci, 1)[0]; o.el.remove(); s.score += 10; gmSnd("coin"); gmFloat(gm$("#gmArena"), d.X(c), d.Y(c) - 14, gt("maze.coin"), "#fde047"); gmHud(true); }
        this.touch(s);
        const rm = d.M.roomOf[c]; if (rm >= 0) { d.walk++; return gmChoose(rm); }
      }
    },
    step(s, dir) { const d = s.d, n = d.pos + dir; if ((dir === 1 || dir === -1) && ((n / d.C) | 0) !== ((d.pos / d.C) | 0)) return; if (d.M.open[d.pos].has(n)) this.follow(s, [n]); },
    touch(s) {
      const d = s.d; if (d.gi !== d.pos || Date.now() < d.stun || s.busy) return;
      d.stun = Date.now() + 900; s.score = Math.max(0, s.score - 10); gmSnd("ghost"); gmShake(d.me); gmFloat(gm$("#gmArena"), d.me._x, d.me._y - 20, gt("maze.ghost"), "#e2e8f0"); gmHud(true);
    },
    key(e, s) {
      const d = s.d, m = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -d.C, ArrowDown: d.C }[e.key];
      if (m) { d.walk++; this.step(s, m); return true; }
      if (/^[1-5]$/.test(e.key) && +e.key <= d.rooms.length) { this.goRoom(s, +e.key - 1); return true; }
      return false;
    },
    async resolve(ar, s, k, ok) {
      const d = s.d; gmStop(); d.walk++;
      const room = ar.querySelectorAll(".mz-room")[k], p = gmPos(room, ar);
      if (ok) {
        d.n++; gmSnd("win"); room.classList.add("open"); gmBanner(ar, gt("maze.treasure")); gmBurst(ar, p.x, p.y, ["#facc15", "#fde68a", "#f59e0b", "#fff"], 20, 46);
        gmFloat(ar, p.x, p.y - 20, `💰 +${s.gain}`, "#fde047"); await gmFly(d.me, d.me._x, d.me._y, 420, { arc: 30 });
      } else {
        gmSnd("no"); gmShake(room); gmBanner(ar, gt("maze.locked")); gmFloat(ar, d.ghost._x, d.ghost._y - 20, "👻😂", "#fff");
      }
      await gmWait(600);
    },
    final(s) { const n = s.d.n || 0, r = n / s.qs.length; return { win: r >= .7, medal: r >= .9 ? "👑" : r >= .6 ? "💰" : "🗺️", title: gt("maze.total", n) }; }
  }
};
/* ---- end ---- */
function gmEnd() {
  const s = GM.st; if (!s) return; s.over = true; cancelAnimationFrame(GM.raf);
  const n = s.ans.length, c = s.ans.filter((a, k) => a === s.qs[k].a).length, pct = Math.round(100 * c / s.qs.length);
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
  const F = s.G.final(s); const used = Math.floor((Date.now() - s.t0) / 1000);
  const key = `gm-best-${GM.opt.who || "x"}-${s.gid}`, prev = store.get(key, null), rec = prev == null || s.score > prev;
  if (rec) store.set(key, s.score);
  const msg = pct >= 90 ? gt("end.great") : pct >= 70 ? gt("end.good") : pct >= 40 ? gt("end.ok") : gt("end.try");
  GM.el.innerHTML = gmTop(`<div class="gm-ttl"><small>${esc(GM.opt.title)}</small><b>${gt("games." + s.gid + ".n")}</b></div>`) +
    `<div class="gm-end" style="position:relative"><canvas id="gmConf"></canvas><div class="gm-endc"><div class="gm-medal">${F.medal}</div><h2>${F.title}</h2><p>${msg}</p>
    <div class="gm-stars">${[0, 1, 2].map(k => `<span class="${k < stars ? "on" : ""}">⭐</span>`).join("")}</div>
    ${rec && s.score > 0 ? `<div class="gm-rec">${gt("rec")}</div>` : prev != null ? `<p>${gt("recOld", prev)}</p>` : ""}
    <div class="gm-stats"><div><b>${s.score}</b><small>${gt("pts")}</small></div><div><b>${c}/${n}</b><small>${gt("acc")} ${pc(pct)}</small></div><div><b>${s.best}</b><small>${gt("best")}</small></div><div><b class="keepdig">${arN(fmtClock(used))}</b><small>${gt("time")}</small></div></div>
    <div class="gm-btns"><button type="button" class="pri" data-e="again">${gt("again")}</button><button type="button" data-e="other">${gt("other")}</button><button type="button" data-e="back">${gt("back")}</button></div>
    ${GM.opt.endNote ? `<div class="gm-save">${GM.opt.endNote(s)}</div>` : ""}</div></div>`;
  gmBindTop(); arabize(GM.el);
  const gid = s.gid;
  GM.el.querySelector('[data-e="again"]').onclick = () => gmStart(gid);
  GM.el.querySelector('[data-e="other"]').onclick = () => gmPicker();
  GM.el.querySelector('[data-e="back"]').onclick = () => gmClose();
  GM.el.querySelector('[data-e="again"]').focus({ preventScroll: true });
  gmSnd(F.win || stars >= 2 ? "win" : "lose"); if (F.win || stars >= 2) gmConfetti();
  try { if (GM.opt.onEnd) GM.opt.onEnd({ score: s.score, correct: c, total: n, best: s.best, game: gid, secs: used }); } catch (e) { console.warn(e); }
}
function gmConfetti() {
  const cv = document.getElementById("gmConf"); if (!cv) return; const box = cv.parentElement, dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = box.clientWidth * dpr; cv.height = box.clientHeight * dpr; cv.style.width = box.clientWidth + "px"; cv.style.height = box.clientHeight + "px";
  const x = cv.getContext("2d"), cols = ["#f59e0b", "#ef4444", "#22c55e", "#3b82f6", "#a855f7", "#fde047", "#ec4899"];
  const P = Array.from({ length: 140 }, () => ({ x: Math.random() * cv.width, y: -Math.random() * cv.height * .6, vx: (Math.random() - .5) * 3 * dpr, vy: (2 + Math.random() * 3) * dpr, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, w: (6 + Math.random() * 6) * dpr, h: (8 + Math.random() * 8) * dpr, c: pick(cols) }));
  const t0 = performance.now();
  const step = now => { x.clearRect(0, 0, cv.width, cv.height); for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += .04 * dpr; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); } if (now - t0 < 4200 && document.body.contains(cv)) GM.conf = requestAnimationFrame(step); else { x.clearRect(0, 0, cv.width, cv.height); GM.conf = 0; } };
  GM.conf = requestAnimationFrame(step);
}

document.addEventListener("keydown", e => { if (GM.el && !e.target.closest("input,textarea")) gmKey(e); });
window.RagabGames = { _choose: k => gmChoose(k), open: openGame, close: () => gmClose(true), list: () => GM_GAMES.map(g => ({ id: g.id, name: gt("games." + g.id + ".n"), tag: gt("games." + g.id + ".tag"), desc: gt("games." + g.id + ".d"), art: g.art, c1: g.c1, c2: g.c2 })), digits: "ar" };
})();
