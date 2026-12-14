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
    play: "🎮 حوّلها للعبة", pick: "اختر مغامرتك", sub: "هنا لا تضغط على الإجابة فقط… تسجّل بها أهدافًا في مباراة، تتسابق بها على الحلبة، تجري نحوها، تقصفها بالمدفع أو تصل إليها في المتاهة!",
    len: "عدد الأسئلة:", qn: (i, n) => `سؤال ${i} / ${n}`, next: "التالي", finish: "النتيجة", sol: "الشرح",
    again: "🔁 العب مرة أخرى", other: "🎲 مغامرة أخرى", back: "رجوع للخريطة", sure: "تخرج من اللعبة؟ لن تُحفظ هذه الجولة.", yes: "نعم، اخرج", no: "أكمل اللعب",
    praise: ["ممتاز!", "رائع!", "أحسنت!", "عبقري!", "مذهل!", "يا سلام!"], rightIs: l => `الإجابة الصحيحة (${l})`, wrongSub: "اقرأ الشرح ثم تابع",
    acc: "الدقة", best: "أفضل متتالية", time: "الوقت", pts: "النقاط", rec: "🏅 رقم قياسي جديد!", recOld: s => `أفضل نتيجة لك: ${s}`, saved: "حُفظت الجولة في نتائجك ✓", saveFail: "تعذّر حفظ الجولة",
    streak: n => `${n} متتالية 🔥`, noQs: "لا توجد أسئلة كافية.",
    games: {
      match: { n: "مباراة كرة القدم", d: "مباراة حقيقية في استاد ثلاثي الأبعاد! كل إجابتين صحيحتين متتاليتين = هدف لفريقك، وكل خطأين متتاليين = هدف للخصم.", tag: "كرة قدم", task: "⚽ إجابتان صحيحتان متتاليتان = هدف لك", tip: "اختر الإجابة الصحيحة" },
      race: { n: "سباق السيارات", d: "حلبة سباق ثلاثية الأبعاد! كل إجابتين صحيحتين متتاليتين = نيترو وتتقدّم على الخصم، وكل خطأين متتاليين = تنزلق ويتقدّم الخصم.", tag: "سباق", task: "🏎️ إجابتان صحيحتان متتاليتان = نيترو وتتقدّم", tip: "اختر الإجابة الصحيحة" },
      dribble: { n: "مراوغة الأبطال", d: "راوغ المدافعين بالكرة واجمع النجوم، ثم سدّد في مرمى الإجابة الصحيحة… لا تدعهم يخطفون الكرة!", tag: "كرة قدم", task: "⚽ راوغ وادخل مرمى الإجابة الصحيحة", tip: "اضغط أو اسحب ليجري اللاعب • أو الأسهم" },
      hoops: { n: "تحدي السلة", d: "صالة كرة سلة ثلاثية الأبعاد وسلة لكل إجابة! اختر السلة الصحيحة، واضغط «سدّد» والمؤشر في المنطقة الخضراء. ٣ سلات صحيحة متتالية = الكرة تشتعل 🔥", tag: "سلة", task: "🏀 سدّد في سلة الإجابة الصحيحة", tip: "اختر الإجابة ثم اضغط «سدّد» والمؤشر في الأخضر" },
      runner: { n: "عدّاء الغابة", d: "اجرِ في الغابة، اقفز فوق الجذوع وتفادَ الصخور واجمع العملات، ثم ادخل باب الإجابة الصحيحة!", tag: "جري", task: "🏃 اجرِ إلى باب الإجابة الصحيحة", tip: "اسحب يمينًا ويسارًا لتغيير المسار • اسحب لأعلى للقفز" },
      shooter: { n: "غزو الفضاء", d: "أطباق فضائية تهبط وكل طبق يحمل إجابة. حرّك مركبتك وأطلق الليزر على طبق الإجابة الصحيحة، وفجّر النيازك!", tag: "فضاء", task: "🛸 أطلق الليزر على طبق الإجابة الصحيحة", tip: "اسحب لتحريك المركبة • زر الإطلاق أو اضغط على الطبق" },
      castle: { n: "حارس القلعة", d: "قلعة ثلاثية الأبعاد ووحوش تزحف نحوها! كل إجابتين صحيحتين متتاليتين = طلقة مدفع تدمّر وحشًا، وكل خطأين متتاليين = وحش يضرب الأسوار.", tag: "دفاع", task: "🏰 إجابتان صحيحتان متتاليتان = طلقة مدفع", tip: "اختر الإجابة الصحيحة" },
      maze: { n: "متاهة الكنز", d: "تجوّل في المتاهة، اجمع العملات واهرب من الشبح، ثم ادخل غرفة الكنز التي فيها الإجابة الصحيحة!", tag: "استكشاف", task: "🗺️ ادخل غرفة الإجابة الصحيحة", tip: "اسحب للجري • اضغط على أي مكان للذهاب إليه • أو استخدم الأسهم" }
    },
    dribble: { goal: "جوووول! ⚽", miss: "مرمى خطأ! 🙈", steal: "خطف المدافع الكرة! -10", star: "+10 ⭐", total: n => `سجّلت ${n} أهداف` },
    runner: { open: "الباب الصحيح! 🎉", locked: "باب مغلق! 🔒", trip: "تعثّرت! -10", coin: "+5", jump: "⬆ قفز", dash: "⚡ انطلق", total: n => `فتحت ${n} أبواب` },
    shooter: { fire: "🔥 إطلاق", hit: "إصابة! 💥", wrong: "طبق خطأ! ⚡", meteor: "+5", crash: "نيزك! -10", total: n => `أسقطت ${n} أطباق صحيحة` },
    hoops: { you: "🏀 أنت", them: "الخصم", load: "يجهّز صالة السلة…", rule: "سلة صحيحة = +٢ لك • سلة خاطئة = +٢ للخصم", go: "🏀 سدّد!", aim: "اضغط «سدّد» والمؤشر في الأخضر", in: "سلة! +٢ 🏀", three: "🔥 ثلاثية! +٣", wrong: "سلة في الإجابة الخطأ… +٢ للخصم", short: "قصيرة! ضربت الحلقة… سدّد مرة أخرى", long: "قوية زيادة! ارتدّت من اللوحة… سدّد مرة أخرى", fire: "🔥 الكرة مشتعلة! السلة الصحيحة القادمة = ٣ نقاط", win: (a, b) => `فزت بالمباراة ${a} - ${b} 🏆`, draw: (a, b) => `تعادل ${a} - ${b} 🤝`, lose: (a, b) => `خسرت ${a} - ${b}… حاول مجددًا 💪`, off: "العرض ثلاثي الأبعاد غير متاح على هذا الجهاز، واللعب مستمر بالنتيجة" },
    castle: { you: "🎯 أنت", them: "الوحوش 👾", load: "يجهّز القلعة…", rule: "✅✅ = طلقة مدفع • ❌❌ = وحش يضرب الأسوار", one: "إجابة صحيحة أخرى = طلقة مدفع! 💥", danger: "انتبه! خطأ آخر = وحش يضرب الأسوار", hit: "إصابة مباشرة! 💥", wall: "الوحش ضرب الأسوار! 🧱", win: (a, b) => `حميت القلعة! دمّرت ${a} وحوش مقابل ${b} ضربات 🏰`, hold: (a, b) => `تعادل ${a} - ${b}… صمدت القلعة 🛡️`, lose: (a, b) => `الوحوش ضربت الأسوار ${b} مرات ودمّرت ${a} فقط… حاول مجددًا`, off: "العرض ثلاثي الأبعاد غير متاح على هذا الجهاز، واللعب مستمر بالنتيجة" },
    maze: { treasure: "كنز! 💰", locked: "باب مغلق! 🔒", ghost: "👻 بووو! -10", coin: "+10", total: n => `وجدت ${n} كنوز` },
    match: { you: "أنت", them: "الخصم", load: "يجهّز الاستاد…", rule: "✅✅ = هدف لك • ❌❌ = هدف للخصم", one: "إجابة صحيحة أخرى = هدف! ⚽", danger: "انتبه! خطأ آخر = هدف للخصم", goal: "هـــدف! ⚽", og: "هدف للخصم 😬", win: (a, b) => `فزت بالمباراة ${a} - ${b} 🏆`, draw: (a, b) => `تعادل ${a} - ${b} 🤝`, lose: (a, b) => `خسرت ${a} - ${b}… المباراة الجاية لك!`, off: "العرض ثلاثي الأبعاد غير متاح على هذا الجهاز، واللعب مستمر بالنتيجة" },
    race: { you: "أنت", them: "الخصم", load: "يجهّز الحلبة…", rule: "✅✅ = نيترو لك • ❌❌ = الخصم يتقدّم", one: "إجابة صحيحة أخرى = نيترو! ⚡", danger: "انتبه! خطأ آخر = الخصم يتقدّم", boost: "⚡ نيترو! تتقدّم", spin: "🌀 انزلقت! الخصم يتقدّم", win: (a, b) => `فزت بالسباق ${a} - ${b} 🏁`, draw: (a, b) => `تعادل ${a} - ${b} 🤝`, lose: (a, b) => `الخصم سبقك ${b} - ${a}… السباق الجاي لك!`, off: "العرض ثلاثي الأبعاد غير متاح على هذا الجهاز، واللعب مستمر بالنتيجة" },
    end: { great: "أداء أبطال!", good: "أداء رائع!", ok: "بداية جيدة!", try: "حاول مرة أخرى!" }
  },
  en: {
    play: "🎮 Play it as a game", pick: "Choose your adventure", sub: "Your answers do more than click here… they score goals in a match, win a car race, run to doors, blast monsters or find treasure in a maze!",
    len: "Questions:", qn: (i, n) => `Q ${i} / ${n}`, next: "Next", finish: "Results", sol: "Solution",
    again: "🔁 Play again", other: "🎲 Another adventure", back: "Back to the idea", sure: "Leave the game? This round won't be saved.", yes: "Yes, leave", no: "Keep playing",
    praise: ["Excellent!", "Great!", "Well done!", "Genius!", "Amazing!", "Superb!"], rightIs: l => `Correct answer (${l})`, wrongSub: "Read the solution, then go on",
    acc: "Accuracy", best: "Best streak", time: "Time", pts: "Points", rec: "🏅 New personal best!", recOld: s => `Your best: ${s}`, saved: "Round saved to your results ✓", saveFail: "Could not save this round",
    streak: n => `${n} in a row 🔥`, noQs: "Not enough questions for this idea.",
    games: {
      match: { n: "Football Match", d: "A real match in a 3D stadium! Every two right answers in a row = a goal for your team; every two wrong answers in a row = a goal for the rivals.", tag: "Football", task: "⚽ Two right answers in a row = a goal for you", tip: "Choose the right answer" },
      race: { n: "Car Race", d: "A 3D race track! Every two right answers in a row = nitro and you pull ahead; every two wrong answers in a row = you spin and the rival pulls ahead.", tag: "Race", task: "🏎️ Two right answers in a row = nitro", tip: "Choose the right answer" },
      dribble: { n: "Dribble Stars", d: "Dribble past the defenders, collect stars, then score in the goal with the right answer — don't let them steal the ball!", tag: "Football", task: "⚽ Dribble into the correct answer's goal", tip: "Tap or drag to run • or use the arrows" },
      hoops: { n: "Hoops Challenge", d: "A 3D basketball arena with a hoop for every answer! Pick the right hoop and press “Shoot” while the marker is in the green. 3 right baskets in a row = the ball is on fire 🔥", tag: "Basketball", task: "🏀 Shoot into the correct answer's hoop", tip: "Pick an answer, then press “Shoot” while the marker is in the green" },
      runner: { n: "Jungle Runner", d: "Run through the jungle, jump the logs, dodge the rocks, grab coins, then run through the door with the right answer!", tag: "Run", task: "🏃 Run to the correct answer's door", tip: "Swipe left/right to change lane • swipe up to jump" },
      shooter: { n: "Space Invaders", d: "Saucers are landing, each carrying an answer. Move your ship and laser the right saucer — and blast the meteors!", tag: "Space", task: "🛸 Laser the saucer with the correct answer", tip: "Drag to move the ship • Fire button or tap a saucer" },
      castle: { n: "Castle Guard", d: "A 3D castle with monsters marching on it! Every two right answers in a row = a cannon shot that destroys a monster; every two wrong answers in a row = a monster hits the walls.", tag: "Defence", task: "🏰 Two right answers in a row = a cannon shot", tip: "Choose the right answer" },
      maze: { n: "Treasure Maze", d: "Explore the maze, collect coins, escape the ghost, then enter the treasure room with the right answer!", tag: "Explore", task: "🗺️ Enter the room with the correct answer", tip: "Swipe to run • tap anywhere to walk there • or use the arrows" }
    },
    dribble: { goal: "GOAL! ⚽", miss: "Wrong goal! 🙈", steal: "Ball stolen! -10", star: "+10 ⭐", total: n => `You scored ${n} goals` },
    runner: { open: "Right door! 🎉", locked: "Locked door! 🔒", trip: "Tripped! -10", coin: "+5", jump: "⬆ Jump", dash: "⚡ Dash", total: n => `You opened ${n} doors` },
    shooter: { fire: "🔥 Fire", hit: "Hit! 💥", wrong: "Wrong saucer! ⚡", meteor: "+5", crash: "Meteor! -10", total: n => `You downed ${n} correct saucers` },
    hoops: { you: "🏀 You", them: "Rivals", load: "Getting the arena ready…", rule: "Right basket = +2 for you • wrong basket = +2 for the rivals", go: "🏀 Shoot!", aim: "Press “Shoot” while the marker is in the green", in: "Basket! +2 🏀", three: "🔥 Three! +3", wrong: "Basket in the wrong answer… +2 for the rivals", short: "Too short! It hit the rim… shoot again", long: "Too strong! Off the backboard… shoot again", fire: "🔥 On fire! Your next right basket = 3 points", win: (a, b) => `You won the game ${a} - ${b} 🏆`, draw: (a, b) => `Draw ${a} - ${b} 🤝`, lose: (a, b) => `You lost ${a} - ${b}… try again 💪`, off: "3D view isn't available on this device; the game goes on with the score" },
    castle: { you: "🎯 You", them: "Monsters 👾", load: "Getting the castle ready…", rule: "✅✅ = cannon shot • ❌❌ = a monster hits the wall", one: "One more right answer = cannon shot! 💥", danger: "Careful! One more mistake = a monster hits the wall", hit: "Direct hit! 💥", wall: "The monster hit the wall! 🧱", win: (a, b) => `Castle saved! ${a} monsters destroyed, ${b} hits taken 🏰`, hold: (a, b) => `Draw ${a} - ${b}… the castle held 🛡️`, lose: (a, b) => `The monsters hit the wall ${b} times and you destroyed only ${a}… try again`, off: "3D view isn't available on this device; the game goes on with the score" },
    maze: { treasure: "Treasure! 💰", locked: "Locked door! 🔒", ghost: "👻 Boo! -10", coin: "+10", total: n => `You found ${n} treasures` },
    match: { you: "You", them: "Rivals", load: "Getting the stadium ready…", rule: "✅✅ = your goal • ❌❌ = rivals' goal", one: "One more right answer = GOAL! ⚽", danger: "Careful! One more mistake = rivals' goal", goal: "GOAL! ⚽", og: "Rivals score 😬", win: (a, b) => `You won the match ${a} - ${b} 🏆`, draw: (a, b) => `Draw ${a} - ${b} 🤝`, lose: (a, b) => `You lost ${a} - ${b}… the next match is yours!`, off: "3D view isn't available on this device; the game goes on with the score" },
    race: { you: "You", them: "Rival", load: "Getting the track ready…", rule: "✅✅ = your nitro • ❌❌ = rival pulls ahead", one: "One more right answer = NITRO! ⚡", danger: "Careful! One more mistake = rival pulls ahead", boost: "⚡ Nitro! You pull ahead", spin: "🌀 You spun! The rival pulls ahead", win: (a, b) => `You won the race ${a} - ${b} 🏁`, draw: (a, b) => `Draw ${a} - ${b} 🤝`, lose: (a, b) => `The rival beat you ${b} - ${a}… the next race is yours!`, off: "3D view isn't available on this device; the game goes on with the score" },
    end: { great: "Champion play!", good: "Great play!", ok: "Good start!", try: "Try again!" }
  }
};
const gt = (k, ...a) => { const v = k.split(".").reduce((o, x) => o && o[x], GM_TX[LANGUI === "en" ? "en" : "ar"]); return typeof v === "function" ? v(...a) : v; };
const GM = { el: null, st: null, raf: 0, mute: !!store.get("gm-mute", false), n: store.get("gm-len", 10), timers: [], lots: [] };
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
/* ---- pro art: outlined sticker-style sprites (one outline colour, base + shade + highlight) ---- */
const GO = "#2b1d3a";
const gmStarPath = (cx, cy, R, r) => { let p = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; p += (i ? "L" : "M") + (cx + Math.cos(a) * q).toFixed(1) + " " + (cy + Math.sin(a) * q).toFixed(1); } return p + "Z"; };
const gmAt = (svg, x, y, w, h, extra = "") => svg.replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${h}" ${extra} `);
const gmIn = s => s.replace(/<\/?svg[^>]*>/g, "");
const gmKid = (sh, pa, mood = "happy", o = {}) => {
  const sk = o.sk || "#f6c7a1", hr = o.hair || "#3b2416", num = o.num == null ? "" : o.num, sock = o.sock || "#fff", S = `stroke="${GO}" stroke-width="2.2" stroke-linejoin="round"`;
  const brow = mood === "angry" ? `M29.5 13.5 L37 16.5 M50.5 13.5 L43 16.5` : `M30 15.5 Q33.5 13 37 15 M43 15 Q46.5 13 50 15.5`;
  const mouth = mood === "angry" ? `<path d="M35 28.6 Q40 25.4 45 28.6" stroke="${GO}" stroke-width="2" fill="none" stroke-linecap="round"/>` : `<path d="M34.6 26.6 Q40 32.5 45.4 26.6 Z" fill="#8a1c2c" ${S} stroke-width="1.5"/><path d="M37.5 29.4 Q40 31 42.5 29.4" stroke="#f08a8a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const hat = o.hat ? `<path d="M17 15.5 Q40 7 63 15.5 Q61 19.5 40 19.5 Q19 19.5 17 15.5Z" fill="#c8913f" ${S}/><path d="M26 14.5 Q26 1.5 40 1.5 Q54 1.5 54 14.5 Q40 17 26 14.5Z" fill="#dba552" ${S}/><path d="M26.4 11.5 Q40 14 53.6 11.5 L54 14.5 Q40 17 26 14.5Z" fill="#7c3f12"/><path d="M31 6 Q35 3 40 3" stroke="rgba(255,255,255,.55)" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : `<path d="M24.6 20 Q22.5 4 40 4 Q57.5 4 55.4 20 Q53 13 47.5 11.5 Q44 15 38 14 Q32.5 13 31 10.5 Q26.5 13.5 24.6 20Z" fill="${hr}" ${S} stroke-width="2"/><path d="M31 8 Q35 5.6 40 5.4" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const pack = o.pack ? `<path d="M18 37 Q16 52 22 58 L27 56 L26 36Z" fill="#b45309" ${S}/>` : "";
  return `<svg viewBox="0 0 80 104" aria-hidden="true"><ellipse cx="40" cy="100" rx="19" ry="3.6" fill="rgba(0,0,0,.28)"/>${pack}
<g class="kd-legs"><g class="lg1"><rect x="27.5" y="63" width="10.5" height="24" rx="5" fill="${sk}" ${S}/><rect x="27.5" y="75" width="10.5" height="12" rx="3" fill="${sock}" ${S}/><path d="M23 86.5 H38.5 V92 Q38.5 95 35.5 95 H22.5 Q19.5 95 20.5 91.5 Q21 86.5 23 86.5Z" fill="#1f2937" ${S}/><path d="M23 89 H36" stroke="rgba(255,255,255,.35)" stroke-width="1.6"/></g>
<g class="lg2"><rect x="42" y="63" width="10.5" height="24" rx="5" fill="${sk}" ${S}/><rect x="42" y="75" width="10.5" height="12" rx="3" fill="${sock}" ${S}/><path d="M41.5 86.5 H57 Q59 86.5 59.5 91.5 Q60.5 95 57.5 95 H44.5 Q41.5 95 41.5 92Z" fill="#1f2937" ${S}/><path d="M44 89 H57" stroke="rgba(255,255,255,.35)" stroke-width="1.6"/></g></g>
<path d="M23.5 55 H56.5 L59 71 Q50 74.5 42 71.5 L40 66 L38 71.5 Q30 74.5 21 71Z" fill="${pa}" ${S}/><path d="M48 56 H56.5 L59 71 Q54 73 49 72.5Z" fill="rgba(0,0,0,.18)"/>
<g class="kd-arms"><path d="M24 39 Q15 47 14 60 M56 39 Q65 47 66 60" stroke="${GO}" stroke-width="10.6" stroke-linecap="round" fill="none"/><path d="M24 39 Q15 47 14 60 M56 39 Q65 47 66 60" stroke="${sk}" stroke-width="6.2" stroke-linecap="round" fill="none"/><circle cx="14" cy="61" r="4.6" fill="${sk}" ${S}/><circle cx="66" cy="61" r="4.6" fill="${sk}" ${S}/></g>
<rect x="35" y="27" width="10" height="7" fill="${sk}" ${S}/>
<path d="M24.5 33.5 Q15.5 36.5 13.5 46 L21.5 49 Q23.5 43 26 41Z M55.5 33.5 Q64.5 36.5 66.5 46 L58.5 49 Q56.5 43 54 41Z" fill="${sh}" ${S}/>
<path d="M22.5 38 Q23 31.5 31 31 H49 Q57 31.5 57.5 38 L58.5 58 Q40 62 21.5 58Z" fill="${sh}" ${S}/><path d="M49 31.4 Q56.8 32 57.4 38 L58.4 57.6 Q53 59 48 59.4Z" fill="rgba(0,0,0,.17)"/><path d="M27 36 Q25.5 39 25.5 46" stroke="rgba(255,255,255,.45)" stroke-width="2.6" stroke-linecap="round" fill="none"/>
<path d="M34 31.2 Q40 37.5 46 31.2" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2.6" stroke-linecap="round"/>
${num !== "" ? `<text x="40" y="52.5" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="13" text-anchor="middle" fill="#fff" stroke="${GO}" stroke-width=".9" paint-order="stroke">${num}</text>` : ""}
<circle cx="24.6" cy="21.5" r="3.6" fill="${sk}" ${S} stroke-width="1.8"/><circle cx="55.4" cy="21.5" r="3.6" fill="${sk}" ${S} stroke-width="1.8"/>
<circle cx="40" cy="20" r="15.2" fill="${sk}" ${S}/><path d="M49 8.5 Q55.5 13.5 55 22 Q53.5 31 45 34 Q51 27 49 8.5Z" fill="rgba(0,0,0,.08)"/>
${hat}
<ellipse cx="34" cy="21.4" rx="3.4" ry="4" fill="#fff" stroke="${GO}" stroke-width="1.2"/><ellipse cx="46" cy="21.4" rx="3.4" ry="4" fill="#fff" stroke="${GO}" stroke-width="1.2"/>
<circle cx="34.7" cy="22.1" r="2.15" fill="#1b1230"/><circle cx="46.7" cy="22.1" r="2.15" fill="#1b1230"/><circle cx="35.5" cy="21" r=".85" fill="#fff"/><circle cx="47.5" cy="21" r=".85" fill="#fff"/>
<path d="${brow}" stroke="${GO}" stroke-width="1.9" stroke-linecap="round" fill="none"/>
<circle cx="29.2" cy="26.2" r="2.6" fill="#ff7b8a" opacity=".45"/><circle cx="50.8" cy="26.2" r="2.6" fill="#ff7b8a" opacity=".45"/>${mouth}</svg>`;
};
const gmExplorer = gmKid("#15803d", "#a16207", "happy", { hat: 1, pack: 1, sock: "#a16207" });
const gmBall = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17.5" fill="#fff" stroke="${GO}" stroke-width="2.2"/><path d="M20 12.5 L27 17.6 L24.4 25.8 H15.6 L13 17.6Z" fill="#1f2937"/><path d="M20 12.5 V3 M27 17.6 L36 14.5 M24.4 25.8 L30 33.5 M15.6 25.8 L10 33.5 M13 17.6 L4 14.5" stroke="#1f2937" stroke-width="1.6"/><path d="M13.5 3.6 L20 3 L26.5 3.6 L20 6.6Z M36.6 22 L37.3 14 L33 19Z M3.4 22 L2.7 14 L7 19Z M23 37 L31 33 L26 31.5Z M17 37 L9 33 L14 31.5Z" fill="#1f2937"/><path d="M8 13 Q11 7 17 5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/><path d="M34 26 Q30 34 21 36.5 Q30 30 34 26Z" fill="rgba(0,0,0,.12)"/></svg>`;
const gmStar = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${gmStarPath(20, 21, 17, 7.6)}" fill="#fbbf24" stroke="${GO}" stroke-width="2.2" stroke-linejoin="round"/><path d="${gmStarPath(20, 21, 10, 4.5)}" fill="#fde68a"/><path d="M13 14 Q15 10 18 9" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const gmCoin = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21.5" r="16" fill="#c27c0e" stroke="${GO}" stroke-width="2.2"/><circle cx="20" cy="19.5" r="16" fill="#f5b301" stroke="${GO}" stroke-width="2.2"/><circle cx="20" cy="19.5" r="11.5" fill="#ffd23f" stroke="#c27c0e" stroke-width="1.6"/><path d="${gmStarPath(20, 20, 7.2, 3.1)}" fill="#f5b301" stroke="#c27c0e" stroke-width="1.2" stroke-linejoin="round"/><path d="M9.5 14 Q12.5 8.5 19 7.2" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"/></svg>`;
const gmRock = `<svg viewBox="0 0 60 54" aria-hidden="true"><ellipse cx="31" cy="49" rx="25" ry="4.5" fill="rgba(0,0,0,.28)"/><path d="M6 45 L4 30 L12 14 L26 6 L42 8 L54 19 L57 36 L50 46Z" fill="#8f94a0" stroke="${GO}" stroke-width="2.4" stroke-linejoin="round"/><path d="M42 8 L54 19 L57 36 L50 46 L35 47 L40 30Z" fill="#6c717d"/><path d="M12 14 L26 6 L31 16 L17 24Z" fill="#b8bdc8"/><path d="M26 6 L42 8 L40 30 L31 16Z" fill="#a0a5b0"/><path d="M20 30 l7 4 l3 8 M44 22 l-4 6" stroke="${GO}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/><path d="M6 45 Q14 38 25 42 Q18 47 6 45Z M44 46.5 Q49 42 55 40 Q54 45 50 46Z" fill="#65a30d" stroke="${GO}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const gmLog = `<svg viewBox="0 0 120 52" aria-hidden="true"><ellipse cx="60" cy="46" rx="54" ry="5" fill="rgba(0,0,0,.28)"/><rect x="8" y="10" width="100" height="32" rx="16" fill="#8a4b1c" stroke="${GO}" stroke-width="2.4"/><path d="M14 33 Q60 40 100 33 V38 Q60 46 14 38Z" fill="rgba(0,0,0,.2)"/><path d="M22 18 H62 M30 26 H80 M18 33 H44 M70 18 H88" stroke="#5b2e0e" stroke-width="2.4" stroke-linecap="round"/><path d="M20 15 H50" stroke="rgba(255,255,255,.28)" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="102" cy="26" rx="10" ry="16" fill="#e4b47a" stroke="${GO}" stroke-width="2.4"/><ellipse cx="102" cy="26" rx="6" ry="10" fill="none" stroke="#b07a3e" stroke-width="1.8"/><ellipse cx="102" cy="26" rx="2.4" ry="4.2" fill="#b07a3e"/><path d="M48 10 Q44 2 52 0 Q54 7 48 10Z" fill="#22c55e" stroke="${GO}" stroke-width="1.6"/></svg>`;
const gmMeteor = `<svg viewBox="0 0 60 84" aria-hidden="true"><path d="M30 2 Q50 36 44 60 L16 60 Q10 36 30 2Z" fill="#f97316" opacity=".88"/><path d="M30 18 Q42 42 38 60 L22 60 Q18 42 30 18Z" fill="#fde047" opacity=".95"/><g class="mt-rock"><circle cx="30" cy="62" r="17" fill="#8b6f5c" stroke="${GO}" stroke-width="2.4"/><path d="M41 51 Q49 62 42 73 Q35 79 25 78 Q40 71 41 51Z" fill="rgba(0,0,0,.22)"/><circle cx="24" cy="58" r="4.4" fill="#6b5444" stroke="${GO}" stroke-width="1.4"/><circle cx="35" cy="68" r="3.2" fill="#6b5444" stroke="${GO}" stroke-width="1.2"/><circle cx="35" cy="55" r="2" fill="#6b5444"/><path d="M19 54 Q22 49 27 48" stroke="rgba(255,255,255,.5)" stroke-width="2" fill="none" stroke-linecap="round"/></g></svg>`;
const gmRocket = (c1, c2) => `<svg viewBox="0 0 100 60" aria-hidden="true"><g class="fl"><path d="M17 22 Q-8 30 17 38 Q6 30 17 22Z" fill="#fb923c"/><path d="M17 25 Q2 30 17 35Z" fill="#fef08a"/></g><rect x="11" y="23" width="9" height="14" rx="2.5" fill="#475569" stroke="${GO}" stroke-width="2.2"/>
<path d="M38 22 L27 4 Q26 1 30 1 H45 Q49 1.5 51 5.5 L60 22Z M38 38 L27 56 Q26 59 30 59 H45 Q49 58.5 51 54.5 L60 38Z" fill="${c2}" stroke="${GO}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="34" cy="6" r="2.4" fill="#f87171" stroke="${GO}" stroke-width="1.2"/><circle cx="34" cy="54" r="2.4" fill="#4ade80" stroke="${GO}" stroke-width="1.2"/>
<path d="M17 21.5 H62 Q90 23.5 98.5 30 Q90 36.5 62 38.5 H17 Q13 30 17 21.5Z" fill="${c1}" stroke="${GO}" stroke-width="2.4" stroke-linejoin="round"/><path d="M15.5 31 H98.5 Q90 36.5 62 38.5 H17 Q14 35 15.5 31Z" fill="rgba(0,0,0,.18)"/><path d="M22 25 H58" stroke="rgba(255,255,255,.5)" stroke-width="2.4" stroke-linecap="round"/>
<path d="M85 25.6 Q94 27.6 98.5 30 Q94 32.4 85 34.4Z" fill="#ef4444" stroke="${GO}" stroke-width="1.8" stroke-linejoin="round"/><path d="M38 22 V38 M44 22 V38" stroke="${c2}" stroke-width="3"/>
<ellipse cx="67" cy="29.5" rx="11" ry="5.6" fill="#7dd3fc" stroke="${GO}" stroke-width="2.2"/><path d="M60.5 28 Q64 25.6 70 25.6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const gmUfo = c => `<svg viewBox="0 0 100 62" aria-hidden="true"><ellipse cx="50" cy="23" rx="9.5" ry="10.5" fill="#86efac" stroke="${GO}" stroke-width="1.8"/><path d="M45 13.5 L42 7 M55 13.5 L58 7" stroke="${GO}" stroke-width="1.6"/><circle cx="42" cy="6.5" r="2.2" fill="#fde047" stroke="${GO}" stroke-width="1.2"/><circle cx="58" cy="6.5" r="2.2" fill="#fde047" stroke="${GO}" stroke-width="1.2"/><ellipse cx="46" cy="22" rx="2.8" ry="3.6" fill="#111827"/><ellipse cx="54" cy="22" rx="2.8" ry="3.6" fill="#111827"/><circle cx="46.8" cy="20.8" r=".9" fill="#fff"/><circle cx="54.8" cy="20.8" r=".9" fill="#fff"/><path d="M47 28 Q50 30 53 28" stroke="${GO}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M29 32 Q29 6 50 6 Q71 6 71 32Z" fill="#bae6fd" fill-opacity=".45" stroke="${GO}" stroke-width="2.2"/><path d="M35 22 Q37 12 45 9.5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>
<ellipse cx="50" cy="38" rx="46" ry="12.5" fill="${c}" stroke="${GO}" stroke-width="2.4"/><path d="M4.4 39.5 Q50 62 95.6 39.5 Q90 49 50 51 Q10 49 4.4 39.5Z" fill="rgba(0,0,0,.25)"/><ellipse cx="50" cy="32.5" rx="30" ry="5.5" fill="rgba(255,255,255,.3)"/><ellipse cx="50" cy="31.5" rx="21" ry="3.4" fill="#64748b" stroke="${GO}" stroke-width="1.6"/>
<g class="uf-l" fill="#fde047" stroke="${GO}" stroke-width="1.2"><circle cx="16" cy="40" r="3"/><circle cx="32" cy="44" r="3"/><circle cx="50" cy="45.5" r="3"/><circle cx="68" cy="44" r="3"/><circle cx="84" cy="40" r="3"/></g></svg>`;
const gmGhost = `<svg viewBox="0 0 60 66" aria-hidden="true"><path d="M8 60 V28 Q8 6 30 6 Q52 6 52 28 V60 L45 53.5 L37.5 61 L30 54 L22.5 61 L15 53.5Z" fill="#f8fafc" stroke="${GO}" stroke-width="2.4" stroke-linejoin="round"/><path d="M39 8.5 Q52 13 52 28 V60 L45 53.5 L43.5 29 Q43.5 15 39 8.5Z" fill="#c7d2fe" opacity=".6"/><path d="M8 34 Q1 35 1.5 43 M52 34 Q59 33 60 26" stroke="${GO}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M15 17 Q18 11 24 10" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="22.5" cy="27" rx="4.4" ry="5.6" fill="#1b1230"/><ellipse cx="37.5" cy="27" rx="4.4" ry="5.6" fill="#1b1230"/><circle cx="24" cy="25" r="1.5" fill="#fff"/><circle cx="39" cy="25" r="1.5" fill="#fff"/><ellipse cx="30" cy="39" rx="4.4" ry="5" fill="#1b1230"/><ellipse cx="30" cy="41" rx="2.4" ry="2" fill="#f472b6"/><circle cx="16.5" cy="35" r="3" fill="#f9a8d4" opacity=".6"/><circle cx="43.5" cy="35" r="3" fill="#f9a8d4" opacity=".6"/></svg>`;
const gmMonster = c => `<svg viewBox="0 0 60 66" aria-hidden="true"><g class="mo-legs"><rect class="lg1" x="17" y="47" width="10" height="16" rx="5" fill="${c}" stroke="${GO}" stroke-width="2.2"/><rect class="lg2" x="33" y="47" width="10" height="16" rx="5" fill="${c}" stroke="${GO}" stroke-width="2.2"/></g><g class="mo-body"><path d="M16 15 L10 1.5 L25 10.5Z M44 15 L50 1.5 L35 10.5Z" fill="#fef3c7" stroke="${GO}" stroke-width="2" stroke-linejoin="round"/><path d="M7 37 Q5 9 30 8.5 Q55 9 53 37 Q53 54 30 54 Q7 54 7 37Z" fill="${c}" stroke="${GO}" stroke-width="2.4"/><path d="M42 11.5 Q54 18 53 37 Q53 51 38 53.5 Q48 44 42 11.5Z" fill="rgba(0,0,0,.16)"/><path d="M14 22 Q16 14 23 12" stroke="rgba(255,255,255,.5)" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="21.5" cy="27" r="7.6" fill="#fff" stroke="${GO}" stroke-width="1.6"/><circle cx="38.5" cy="27" r="7.6" fill="#fff" stroke="${GO}" stroke-width="1.6"/><circle class="mo-eye" cx="22.5" cy="28" r="3.7" fill="#1b1230"/><circle class="mo-eye" cx="37.5" cy="28" r="3.7" fill="#1b1230"/><circle cx="23.6" cy="26.6" r="1.3" fill="#fff"/><circle cx="38.6" cy="26.6" r="1.3" fill="#fff"/><path d="M19 39 Q30 48 41 39 Q30 43 19 39Z" fill="#7f1d1d" stroke="${GO}" stroke-width="2" stroke-linejoin="round"/><path d="M23.5 40.6 l2.2 3.2 l2.2 -2.6 M32.3 41.2 l2.2 2.6 l2.2 -3.2" fill="#fff"/></g></svg>`;
const gmCastle = `<svg viewBox="0 0 70 200" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="gmBrick" width="22" height="14" patternUnits="userSpaceOnUse"><rect width="22" height="14" fill="#bdb2a6"/><path d="M0 .7H22M0 7.7H22M11 .7V7.7M.7 7.7V14M21.3 7.7V14" stroke="#857a6e" stroke-width="1.4"/><path d="M2 2.4H9M13 9.4H20" stroke="#d9d0c6" stroke-width="1.2"/></pattern></defs><rect x="0" y="16" width="70" height="184" fill="url(#gmBrick)"/><path d="M0 16 V1 H12 V8 H24 V1 H36 V8 H48 V1 H60 V8 H70 V16Z" fill="#cfc6bb" stroke="${GO}" stroke-width="2"/><rect x="0" y="16" width="70" height="5" fill="#9b9084"/><rect x="58" y="16" width="12" height="184" fill="rgba(43,29,58,.28)"/><path d="M26 64 Q32 54 38 64 V84 H26Z M26 134 Q32 124 38 134 V154 H26Z" fill="#2b1d3a" stroke="#6b5f54" stroke-width="2"/></svg>`;
const gmCannon = `<span class="cs-barrel"><i></i></span><svg class="cs-base" viewBox="0 0 40 30" aria-hidden="true"><path d="M6 20 L14 9 H28 L34 20Z" fill="#8a4b1c" stroke="${GO}" stroke-width="2"/><circle cx="20" cy="20" r="9" fill="#5b2e0e" stroke="${GO}" stroke-width="2"/><circle cx="20" cy="20" r="6" fill="none" stroke="#c08a3e" stroke-width="1.6"/><path d="M14 20 H26 M20 14 V26" stroke="#c08a3e" stroke-width="1.6"/><circle cx="20" cy="20" r="2.2" fill="#fbbf24" stroke="${GO}" stroke-width="1"/></svg>`;
const gmChest = `<svg viewBox="0 0 60 48" aria-hidden="true"><path d="M6 20 Q6 4 30 4 Q54 4 54 20Z" fill="#b45309" stroke="${GO}" stroke-width="2.2"/><rect x="6" y="20" width="48" height="24" rx="3" fill="#92400e" stroke="${GO}" stroke-width="2.2"/><path d="M6 20 H54" stroke="#fbbf24" stroke-width="4"/><path d="M14 5.5 V44 M46 5.5 V44" stroke="#fbbf24" stroke-width="4"/><rect x="25" y="16" width="10" height="12" rx="2" fill="#fde047" stroke="${GO}" stroke-width="1.8"/><circle cx="30" cy="22" r="1.8" fill="${GO}"/><path d="M12 10 Q20 6 28 6" stroke="rgba(255,255,255,.4)" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;

/* ---- picker art (scenes built from the same sprites) ---- */
const gmSky = (a, b) => `<defs><linearGradient id="sk${a.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="300" height="128" fill="url(#sk${a.slice(1)})"/>`;
const GM_GAMES = [
  { id: "match", c1: "#16a34a", c2: "#0b1530", art: `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="amS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1530"/><stop offset="1" stop-color="#2a3d74"/></linearGradient></defs><rect width="300" height="128" fill="url(#amS)"/><g fill="#fffbe6"><circle cx="30" cy="12" r="5"/><circle cx="270" cy="12" r="5"/></g><path d="M0 40 L300 40 L300 54 L0 54Z" fill="#232b48"/><g fill="#e63946"><circle cx="20" cy="46" r="3"/><circle cx="60" cy="47" r="3"/><circle cx="140" cy="46" r="3"/><circle cx="220" cy="47" r="3"/></g><g fill="#2f6fe0"><circle cx="40" cy="47" r="3"/><circle cx="100" cy="46" r="3"/><circle cx="180" cy="46" r="3"/><circle cx="260" cy="46" r="3"/></g><path d="M-20 128 L40 56 H260 L320 128Z" fill="#2f7a2b"/><path d="M10 128 L52 56 H82 L48 128Z M108 128 L112 56 H142 L146 128Z M206 128 L188 56 H218 L246 128Z" fill="#388a33"/><g fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2"><path d="M40 56 H260 L320 128 M-20 128 L40 56 M150 56 V128"/><ellipse cx="150" cy="92" rx="34" ry="12"/></g><g transform="translate(150 96)"><circle r="9" fill="#fff" stroke="#111" stroke-width="1.5"/><path d="M0 -4 L4 -1 L2.5 4 H-2.5 L-4 -1Z" fill="#111"/></g><g transform="translate(96 74)"><rect x="-5" y="0" width="10" height="16" rx="3" fill="#e63946"/><circle cy="-5" r="5" fill="#e9b48a"/><rect x="-5" y="16" width="4" height="10" fill="#fff"/><rect x="1" y="16" width="4" height="10" fill="#fff"/></g><g transform="translate(204 74)"><rect x="-5" y="0" width="10" height="16" rx="3" fill="#2f6fe0"/><circle cy="-5" r="5" fill="#c98a5e"/><rect x="-5" y="16" width="4" height="10" fill="#13204a"/><rect x="1" y="16" width="4" height="10" fill="#13204a"/></g><g font-family="sans-serif" font-weight="900" font-size="18" text-anchor="middle"><rect x="118" y="8" width="64" height="24" rx="7" fill="rgba(0,0,0,.55)"/><text x="150" y="26" fill="#fff">2 - 1</text></g></svg>` },
  { id: "hoops", c1: "#ea580c", c2: "#1e1b4b", art: `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="hpW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9a25a"/><stop offset="1" stop-color="#b8692b"/></linearGradient><radialGradient id="hpB" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffb26b"/><stop offset="1" stop-color="#d4581a"/></radialGradient></defs><rect width="300" height="128" fill="#1e1b4b"/><g fill="#312e81">${Array.from({ length: 26 }, (_, i) => `<circle cx="${i * 12 + 4}" cy="${30 + (i % 3) * 4}" r="5"/>`).join("")}</g><g>${["#ef4444", "#3b82f6", "#facc15", "#22c55e", "#f472b6"].map((c, k) => Array.from({ length: 6 }, (_, i) => `<circle cx="${k * 62 + i * 10 + 6}" cy="${42 + (i % 2) * 5}" r="3.5" fill="${c}"/>`).join("")).join("")}</g><path d="M0 70 H300 V128 H0Z" fill="url(#hpW)"/><path d="M0 70 H300" stroke="#fff" stroke-width="2"/><path d="M40 128 Q150 70 260 128" fill="none" stroke="#fff" stroke-width="2.5"/>${[["#ef4444", "أ", 62], ["#f59e0b", "ب", 150], ["#22c55e", "ج", 238]].map(([c, l, x]) => `<rect x="${x - 2}" y="34" width="4" height="40" fill="#9ca3af"/><rect x="${x - 22}" y="14" width="44" height="28" rx="2" fill="#fff" stroke="${c}" stroke-width="3"/><circle cx="${x}" cy="24" r="8" fill="${c}"/><text x="${x}" y="28" font-size="11" font-weight="900" text-anchor="middle" fill="#fff">${l}</text><ellipse cx="${x}" cy="44" rx="10" ry="3" fill="none" stroke="#f97316" stroke-width="2.5"/><path d="M${x - 9} 45 L${x - 5} 56 L${x + 5} 56 L${x + 9} 45" fill="none" stroke="#fff" stroke-width="1.2"/>`).join("")}<path d="M120 112 Q150 20 236 40" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 5" opacity=".8"/><circle cx="118" cy="112" r="13" fill="url(#hpB)"/><path d="M105 112 H131 M118 99 V125 M108 103 Q118 112 108 121 M128 103 Q118 112 128 121" stroke="#3b1a07" stroke-width="1.4" fill="none"/></svg>` },
  { id: "race", c1: "#e10600", c2: "#1e3a8a", art: `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="arS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a6fb8"/><stop offset="1" stop-color="#dfe9ee"/></linearGradient></defs><rect width="300" height="128" fill="url(#arS)"/><path d="M0 50 Q60 36 120 48 T300 44 V60 H0Z" fill="#7fae6a"/><path d="M0 128 L0 60 H300 V128Z" fill="#5f9e4f"/><path d="M-30 128 C40 90 80 70 150 66 C220 62 260 70 330 60 V82 C260 92 220 86 150 90 C90 94 50 110 10 128Z" fill="#3a3d44"/><path d="M-30 128 C40 90 80 70 150 66 C220 62 260 70 330 60" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="10 8"/><path d="M10 128 C50 110 90 94 150 90 C220 86 260 92 330 82" fill="none" stroke="#e10600" stroke-width="3" stroke-dasharray="8 8"/><g transform="translate(150 80) rotate(-4)"><rect x="-26" y="-7" width="52" height="12" rx="5" fill="#e10600"/><rect x="-10" y="-12" width="18" height="7" rx="3" fill="#111"/><circle cx="-16" cy="6" r="5" fill="#111"/><circle cx="16" cy="6" r="5" fill="#111"/><path d="M-26 -2 L-36 -6 L-36 4Z" fill="#ffcf3a"/></g><g transform="translate(232 72) rotate(-3) scale(.8)"><rect x="-26" y="-7" width="52" height="12" rx="5" fill="#1e5bff"/><rect x="-10" y="-12" width="18" height="7" rx="3" fill="#111"/><circle cx="-16" cy="6" r="5" fill="#111"/><circle cx="16" cy="6" r="5" fill="#111"/></g><g><rect x="40" y="6" width="10" height="34" fill="#ddd"/><rect x="250" y="6" width="10" height="34" fill="#ddd"/><rect x="40" y="6" width="220" height="12" fill="#111"/><g fill="#fff"><rect x="40" y="6" width="10" height="6"/><rect x="60" y="6" width="10" height="6"/><rect x="80" y="6" width="10" height="6"/><rect x="50" y="12" width="10" height="6"/><rect x="70" y="12" width="10" height="6"/></g><text x="160" y="16" fill="#ffcf3a" font-family="sans-serif" font-weight="900" font-size="10" text-anchor="middle">🏁 FINISH</text></g></svg>` },
  { id: "castle", c1: "#b45309", c2: "#431407", art: `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice">${gmSky("#7dd3fc", "#e0f2fe")}<circle cx="40" cy="26" r="14" fill="#fde047" stroke="#f59e0b" stroke-width="3"/><path d="M0 100 Q60 70 130 96 Q200 74 300 98 V128 H0Z" fill="#86efac"/><path d="M0 112 Q90 94 170 110 Q240 98 300 110 V128 H0Z" fill="#4ade80"/><g transform="translate(246 2) scale(.78 .62)">${gmIn(gmCastle)}</g><path d="M262 6 V-8 M262 -8 L276 -4 L262 0" stroke="${GO}" stroke-width="2" fill="#ef4444"/>${gmAt(gmMonster("#a855f7"), 26, 60, 44, 48)}${gmAt(gmMonster("#22c55e"), 96, 46, 50, 55)}${gmAt(gmMonster("#f97316"), 162, 66, 40, 44)}<circle cx="214" cy="62" r="5" fill="#1c1917"/><path d="M222 60 Q230 56 236 62" stroke="#fde047" stroke-width="2" fill="none" stroke-dasharray="3 3"/></svg>` },
  { id: "maze", c1: "#7c3aed", c2: "#2e1065", art: `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMid slice"><rect width="300" height="128" fill="#2a2440"/><g fill="#352e52"><rect x="0" y="0" width="30" height="30" rx="4"/><rect x="60" y="30" width="30" height="30" rx="4"/><rect x="120" y="60" width="30" height="30" rx="4"/><rect x="180" y="0" width="30" height="30" rx="4"/><rect x="240" y="60" width="30" height="30" rx="4"/><rect x="30" y="90" width="30" height="30" rx="4"/><rect x="210" y="90" width="30" height="30" rx="4"/></g><g stroke-linecap="round" fill="none"><path d="M20 12 H280 V116 H20Z M60 12 V60 H110 M150 40 V116 M110 84 H200 M200 12 V60 H250 M240 84 V116 M60 84 V116" stroke="#4c3f63" stroke-width="10" transform="translate(0 3)"/><path d="M20 12 H280 V116 H20Z M60 12 V60 H110 M150 40 V116 M110 84 H200 M200 12 V60 H250 M240 84 V116 M60 84 V116" stroke="#a89bc2" stroke-width="8"/></g><rect x="26" y="18" width="30" height="22" rx="4" fill="#ef4444" opacity=".55"/><rect x="246" y="18" width="30" height="22" rx="4" fill="#22c55e" opacity=".55"/><rect x="26" y="90" width="30" height="22" rx="4" fill="#f59e0b" opacity=".55"/><rect x="246" y="90" width="30" height="22" rx="4" fill="#8b5cf6" opacity=".55"/>${gmAt(gmChest, 250, 20, 24, 19)}${gmAt(gmExplorer, 112, 40, 36, 47)}${gmAt(gmGhost, 196, 62, 30, 33)}${gmAt(gmCoin, 82, 92, 16, 16)}${gmAt(gmCoin, 170, 22, 16, 16)}</svg>` }
];
/* ---- Lottie + GSAP kit (same character pack as BoardPlus, served from kid/) ---- */
const GMK = { p: null, j: {} };
function gmKit() {
  if (GMK.p) return GMK.p;
  const ld = f => new Promise(r => { const s = document.createElement("script"); s.src = "kid/" + f; s.onload = r; s.onerror = r; document.head.appendChild(s); });
  GMK.p = Promise.all([window.lottie ? 1 : ld("lottie_light.min.js"), window.gsap ? 1 : ld("gsap.min.js")]);
  return GMK.p;
}
const gmJson = n => GMK.j[n] || (GMK.j[n] = fetch("kid/" + n + ".json").then(r => r.ok ? r.json() : null).catch(() => null));
function gmLot(el, name, o = {}) {
  return gmKit().then(() => gmJson(name)).then(d => {
    if (!d || !window.lottie || !el.isConnected) return null;
    el.innerHTML = "";
    const a = lottie.loadAnimation({ container: el, renderer: "svg", loop: o.loop !== false, autoplay: true, animationData: JSON.parse(JSON.stringify(d)), rendererSettings: { preserveAspectRatio: o.par || "xMidYMid meet" } });
    if (o.speed) a.setSpeed(o.speed);
    a.__el = el; GM.lots.push(a); el.classList.add("on"); return a;
  }).catch(() => null);
}
function gmLots(root) {
  if (!root) return;
  root.querySelectorAll(".gm-lot[data-lot]:not(.on):not(.ld)").forEach(el => {
    el.classList.add("ld");
    gmLot(el, el.dataset.lot, { loop: el.dataset.loop !== "0", speed: +el.dataset.sp || 0 }).then(a => { if (a && el.dataset.rnd) a.goToAndPlay(Math.random() * a.totalFrames, true); });
  });
}
function gmLotKill(scope) { GM.lots = GM.lots.filter(a => { if (scope && a.__el.isConnected && !scope.contains(a.__el)) return true; try { a.destroy(); } catch (e) { } return false; }); }
function gmCheer(ok) {
  const w = gm$("#gmWorld"), owl = gm$(".gm-owl"), G = window.gsap;
  if (owl && G) { G.killTweensOf(owl); ok ? G.fromTo(owl, { y: 0 }, { y: -12, duration: .2, yoyo: true, repeat: 3, ease: "power2.out" }) : G.fromTo(owl, { rotation: -16 }, { rotation: 0, duration: .8, ease: "elastic.out(1,.3)" }); }
  if (!ok) { if (w) gmShake(w); return; }
  if (!w) return; const c = document.createElement("div"); c.className = "gm-conf"; w.appendChild(c);
  gmLot(c, "confetti", { loop: false, par: "xMidYMid slice" }).then(a => { if (a) a.addEventListener("complete", () => { gmLotKill(c); c.remove(); }); else c.remove(); });
  GM.timers.push(setTimeout(() => { if (c.isConnected) { gmLotKill(c); c.remove(); } }, 3200));
}
const GM_HUE = [0, 38, 115, 255, 318];
/* ---- shell ---- */
function openGame(opts) {
  gmClose(true); GM.opt = opts;
  const d = document.createElement("div"); d.id = "gm"; d.dir = "rtl"; d.lang = "ar"; d.tabIndex = -1;
  document.body.appendChild(d); GM.el = d; document.documentElement.classList.add("gm-open");
  if (opts.game) gmStart(opts.game); else gmPicker();
  if (!d.contains(document.activeElement)) d.focus({ preventScroll: true });
}

/* ---- 3D arena (football match / car race from BoardPlus) ---- */
let GMA = null;
function gmArenaLoad() {
  if (GMA) return GMA;
  GMA = new Promise(ok => { if (window.ARENA) return ok(true); const sc = document.createElement("script"); sc.src = "kid/arena.js"; sc.onload = () => ok(!!window.ARENA); sc.onerror = () => { GMA = null; ok(false); }; document.head.appendChild(sc); })
    .then(ok => ok && window.ARENA.webgl() ? window.ARENA.load() : false);
  return GMA;
}
function gmArenaStop() { if (GM.eng) { try { GM.eng.stop(); } catch (e) { } GM.eng = null; } }
const gmLite = () => (window.innerWidth < 760) || ((navigator.deviceMemory || 8) <= 4);
function gmArenaInit(s, kind) {
  const d = s.d; if (d.init) return; d.init = 1; d.me = 0; d.op = 0; d.cc = 0; d.wc = 0; d.done = 0;
  gmArenaLoad().then(ok => {
    const host = gm$("#ar3d"); if (GM.st !== s || !host) return;
    if (!ok) { host.classList.add("off"); host.innerHTML = `<div class="ar-load off">${gt((kind === "foot" ? "match" : kind) + ".off")}</div>`; return; }
    try {
      window.ARENA_MUTE = !!GM.mute; ARENA.lang(LANGUI); ARENA.com(null); gmArenaStop();
      if (kind === "foot") d.eng = ARENA.foot(host, { lite: gmLite(), me: { t: "r", name: gt("match.you") } });
      else if (kind === "castle") d.eng = ARENA.castle(host, { lite: gmLite() });
      else if (kind === "hoops") { d.eng = ARENA.hoops(host, { lite: gmLite(), rtl: LANGUI !== "en" }); if (d.q) { d.eng.round(d.q.o.length, LETS(), GM_COLS); d.eng.score(d.me, d.op); d.eng.fire(s.streak >= 2); if (d.aim >= 0) d.eng.aim(d.aim); } }
      else { d.nQ = s.qs.length + Math.ceil(s.qs.length / 2); d.eng = ARENA.car(host, { n: d.nQ }, { lite: gmLite() }); gmRaceSync(s, false); }
      GM.eng = d.eng; const l = host.querySelector(".ar-load"); if (l) setTimeout(() => l.remove(), 400);
    } catch (e) { console.warn(e); host.classList.add("off"); }
  });
}
function gmRaceSync(s, fin) {
  const d = s.d, e = d.eng; if (!e) return;
  try { e.sync([{ sid: "me", name: gt("race.you"), col: "#e10600", idx: 0, prog: d.done + d.me, fin, me: true }, { sid: "cpu", name: "", col: "#1e5bff", idx: 1, prog: d.done + d.op, fin }]); } catch (x) { console.warn(x); }
}
function gmArenaPaint(ar, s, g) {
  const d = s.d, b = ar.querySelector(".ar-bug"), r = ar.querySelector(".ar-rule"); if (!b) return;
  b.innerHTML = `<span class="me">${gt(g + ".you")} <b>${d.me}</b></span><i>-</i><span class="op"><b>${d.op}</b> ${gt(g + ".them")}</span>`;
  r.className = "ar-rule" + (d.cc ? " hot" : d.wc ? " warn" : "");
  r.innerHTML = d.cc ? `✅ ${gt(g + ".one")}` : d.wc ? `❌ ${gt(g + ".danger")}` : gt(g + ".rule");
  b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); arabize(b); arabize(r);
}
function gmArenaUI(ar, s, q, g) {
  window.ARENA_MUTE = !!GM.mute;
  ar.innerHTML = `<div class="ar-wrap"><div class="ar-top"><div class="ar-bug"></div><div class="ar-rule"></div></div><div class="ar-opts ${gmGrid(q)}">${q.o.map((o, i) => gmOpt(q, i, "ar-card")).join("")}</div></div>`;
  ar.querySelectorAll(".ar-card").forEach(b => b.onclick = () => gmChoose(+b.dataset.opt));
  gmArenaPaint(ar, s, g);
}
function gmHoopPaint(ar, s) {
  const d = s.d, b = ar.querySelector(".ar-bug"), r = ar.querySelector(".ar-rule"); if (!b) return;
  b.innerHTML = `<span class="me">${gt("hoops.you")} <b>${d.me}</b></span><i>-</i><span class="op"><b>${d.op}</b> ${gt("hoops.them")}</span>`;
  const fire = s.streak >= 2 && s.ans[s.i] == null; r.className = "ar-rule" + (fire ? " hot" : "");
  r.innerHTML = fire ? gt("hoops.fire") : d.aim >= 0 && s.ans[s.i] == null ? gt("hoops.aim") : gt("hoops.rule");
  b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); arabize(b); arabize(r);
}
function gmHoopAim(s, k) {
  const d = s.d, ar = gm$("#gmArena"), q = s.qs[s.i]; if (GM.st !== s || s.busy || d.fly || s.ans[s.i] != null || !ar || !(k >= 0 && k < q.o.length)) return;
  d.aim = k; ar.querySelectorAll(".hp-card").forEach(b => b.classList.toggle("aim", +b.dataset.opt === k));
  const box = ar.querySelector(".hp-shot"), zone = ar.querySelector(".hp-zone"), ndl = ar.querySelector(".hp-ndl"); box.hidden = false;
  const Z = Math.min(.42, .15 + d.miss * .09); d.zone = Z; zone.style.left = (50 - Z * 100) + "%"; zone.style.width = (Z * 200) + "%";
  box.style.setProperty("--hc", GM_COLS[k % GM_COLS.length]);
  if (d.eng) { try { d.eng.aim(k); } catch (x) { } } else gmSnd("tap");
  let t = Math.random() * 6; d.pos = .5;
  gmLoop(dt => { t += dt * (1.9 + Math.min(.8, s.i * .05)); d.pos = (Math.sin(t) + 1) / 2; ndl.style.left = (d.pos * 100) + "%"; const inZ = Math.abs(d.pos - .5) <= d.zone; ndl.classList.toggle("in", inZ); });
  gmHoopPaint(ar, s); const g = box.querySelector(".hp-go"); if (g) g.focus({ preventScroll: true });
}
async function gmHoopShoot(s) {
  const d = s.d, ar = gm$("#gmArena"); if (GM.st !== s || s.busy || d.fly || d.aim < 0 || s.ans[s.i] != null || !ar) return;
  cancelAnimationFrame(GM.raf); const k = d.aim, p = d.pos, dist = Math.abs(p - .5);
  const kind = d.miss >= 3 || dist <= d.zone ? "in" : p < .5 ? "short" : "long";
  d.fly = 1; ar.querySelector(".hp-shot").hidden = true; ar.querySelectorAll(".hp-card").forEach(b => b.disabled = true);
  if (d.eng) { try { await d.eng.shoot(k, kind); } catch (x) { } } else await gmWait(500);
  if (GM.st !== s) return; d.fly = 0;
  if (kind === "in") { gmChoose(k); return; }
  d.miss++; gmBanner(ar, gt(kind === "short" ? "hoops.short" : "hoops.long")); gmSnd("no");
  ar.querySelectorAll(".hp-card").forEach(b => b.disabled = false); gmHoopAim(s, k);
}
function gmMaze3d(ar, s) {
  const d = s.d, qi = s.i;
  gmArenaLoad().then(ok => {
    if (!ok || GM.st !== s || s.i !== qi || !ar.isConnected) return;
    try {
      if (!GM.eng || GM.eng.kind !== "maze") { gmArenaStop(); GM.eng = ARENA.maze({ lite: gmLite() }); }
      ar.querySelectorAll(".mz-room").forEach((el, k) => { const r = d.rooms[k]; el.style.paddingTop = Math.max(0, Math.min(r.h * d.ch * .38, 64) - 4) + "px"; });
      GM.eng.mount(ar, { W: d.W, H: d.H, P: d.P, cw: d.cw, ch: d.ch, Cn: d.C, Rn: d.R, open: d.M.open, rooms: d.rooms, cols: GM_COLS, lets: LETS(), coins: d.coins.map(o => ({ i: o.i, x: d.X(o.i), y: d.Y(o.i) })) }, () => {
        const R0 = ar.getBoundingClientRect(), c = el => { const r = el.getBoundingClientRect(); return [r.left - R0.left + r.width / 2, r.top - R0.top + r.height / 2]; };
        return { me: c(d.me), ghost: c(d.ghost), coins: d.coins.map(o => o.i), stun: Date.now() < d.stun };
      });
      ar.classList.add("mz3d");
    } catch (x) { ar.classList.remove("mz3d"); }
  });
}
function gmClose(silent) {
  gmArenaStop();
  GM.timers.forEach(clearTimeout); GM.timers = []; cancelAnimationFrame(GM.raf); GM.raf = 0; if (GM.conf) { cancelAnimationFrame(GM.conf); GM.conf = 0; }
  gmLotKill(); if (GM.el) { GM.el.remove(); GM.el = null; } GM.st = null; document.documentElement.classList.remove("gm-open");
  if (!silent && GM.opt && GM.opt.onClose) GM.opt.onClose();
}
function gmTop(mid) {
  return `<header class="gm-top"><button type="button" class="gm-ib" data-gx aria-label="✕">✕</button>${mid}<button type="button" class="gm-ib" data-gsnd aria-label="sound">${GM.mute ? "🔇" : "🔊"}</button></header>`;
}
function gmBindTop() {
  gm$("[data-gx]").onclick = () => { const s = GM.st; if (s && !s.over && s.ans.length) gmAsk(); else gmClose(); };
  gm$("[data-gsnd]").onclick = e => { GM.mute = !GM.mute; store.set("gm-mute", GM.mute); try { window.ARENA ? ARENA.mute(GM.mute) : (window.ARENA_MUTE = GM.mute); } catch (x) { } e.currentTarget.textContent = GM.mute ? "🔇" : "🔊"; if (!GM.mute) gmSnd("tap"); };
}
function gmAsk() {
  const m = document.createElement("div"); m.className = "gm-modal";
  m.innerHTML = `<div><b>${gt("sure")}</b><div class="gm-btns"><button type="button" class="pri" data-y>${gt("yes")}</button><button type="button" data-n>${gt("no")}</button></div></div>`;
  GM.el.appendChild(m); m.querySelector("[data-n]").focus();
  m.querySelector("[data-y]").onclick = () => gmClose(); m.querySelector("[data-n]").onclick = () => m.remove();
}
function gmPicker() {
  gmArenaStop();
  const I = { t: GM.opt.title }; GM.st = null; cancelAnimationFrame(GM.raf); gmLotKill();
  GM.el.innerHTML = gmTop(`<div class="gm-ttl"><small>${esc(I.t)}</small><b>${gt("pick")}</b></div>`) +
    `<div class="gm-pick"><span class="gm-lot gm-owlpick" data-lot="owl"></span><h2>${gt("pick")}</h2><p class="sub">${gt("sub")}</p><div class="gm-cards">${GM_GAMES.map(g => `<button type="button" class="gm-card" data-g="${g.id}" style="--c1:${g.c1};--c2:${g.c2}"><span class="art">${g.art}</span><span class="tag">${gt("games." + g.id + ".tag")}</span><span class="txt"><b>${gt("games." + g.id + ".n")}</b><span>${gt("games." + g.id + ".d")}</span></span></button>`).join("")}</div>
    <div class="gm-len"><span>${gt("len")}</span>${[6, 10, 15].map(n => `<button type="button" data-len="${n}" aria-pressed="${GM.n === n}">${n}</button>`).join("")}</div></div>`;
  gmBindTop(); arabize(GM.el); gmLots(GM.el);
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
  gmArenaStop();
  let qs = [];
  try { qs = GM.opt.make(GM.n); } catch (e) { console.warn(e); qs = []; }
  if (!qs.length) { alert(gt("noQs")); return; }
  const G = GMG[gid]; gmLotKill();
  GM.st = { gid, G, qs, i: 0, ans: [], score: 0, streak: 0, best: 0, gain: 0, t0: Date.now(), qT: Date.now(), over: false, busy: false, ready: false, d: {} };
  GM.el.innerHTML = gmTop(`<div class="gm-hud"><span class="gm-lot gm-owl" data-lot="owl"></span><span class="gm-chip" id="gmQn"></span><span class="gm-chip">⭐ <b id="gmSc">0</b></span><span class="gm-chip" id="gmStk">🔥 <b>0</b></span></div>`) +
    `<div class="gm-world g-${gid}" id="gmWorld"><div class="gm-bg">${G.bg ? G.bg() : ""}</div><div class="gm-mission" id="gmMis"></div><div class="gm-arena" id="gmArena"></div><div class="gm-sheet" id="gmSheet" hidden></div></div>`;
  gmBindTop(); gmLots(GM.el); gmRound();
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
  mis.scrollTop = 0; gmLotKill(ar); ar.innerHTML = ""; ar.onclick = ar.onpointermove = ar.onpointerdown = ar.onpointerup = ar.onpointercancel = null;
  s.G.round(ar, s, q); arabize(mis); arabize(ar); gmFit(ar); gmLots(ar); gmHud(); s.qT = Date.now();
}
async function gmChoose(k) {
  const s = GM.st; if (!s || s.busy || s.ans[s.i] != null) return;
  const q = s.qs[s.i]; if (!(k >= 0 && k < q.o.length)) return;
  s.busy = true; s.ans[s.i] = k; const ok = k === q.a, secs = (Date.now() - s.qT) / 1000, ar = gm$("#gmArena");
  ar.querySelectorAll(".gx-opt").forEach(b => b.disabled = true); const tip = ar.querySelector(".gm-tip"); if (tip) tip.remove();
  try { if (GM.opt.onAnswer) GM.opt.onAnswer(q, ok, secs); } catch (e) { console.warn(e); }
  if (ok) { s.streak++; s.best = Math.max(s.best, s.streak); s.gain = Math.round(100 * gmStreakMul(s) + Math.max(0, 50 - secs * 1.5)); s.score += s.gain; } else { s.streak = 0; s.gain = 0; }
  try { await s.G.resolve(ar, s, k, ok, q); } catch (e) { console.warn(e); }
  if (GM.st !== s) return; gmCheer(ok);
  ar.querySelectorAll(".gx-opt").forEach(b => { const i = +b.dataset.opt; b.classList.add(i === q.a ? "ok" : i === k ? "no" : "dim"); });
  gmHud(true);
  const sh = gm$("#gmSheet"), last = s.i + 1 >= s.qs.length, tr = gm$("#gmTr"); if (tr) { tr.innerHTML = trHTML(q, q.a); arabize(tr); }
  sh.innerHTML = `${q.s && q.s.length ? `<details class="gm-sol explain ${ok ? "ok" : "no"}" ${ok ? "" : "open"}><summary>${gt("sol")}</summary>${q.s.map(x => `<p>${x}</p>`).join("")}</details>` : ""}
  <div class="gm-row">${ok ? `<span class="msg ok"><span class="gm-lot gm-ck" data-lot="check" data-loop="0"></span>${pick(gt("praise"))} +${s.gain}<small>${s.streak >= 3 ? gt("streak", s.streak) : ""}</small></span>` : `<span class="msg no">${gt("rightIs", LETS()[q.a])}<small>${gt("wrongSub")}</small></span>`}
  <button type="button" class="gm-next" id="gmNext">${last ? gt("finish") : gt("next")} ${LANGUI === "en" ? "→" : "←"}</button></div>`;
  sh.hidden = false; arabize(sh); gmLots(sh); gm$("#gmNext").onclick = gmNext; gm$("#gmNext").focus({ preventScroll: true });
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
  /* ⚽ BoardPlus football match (three.js): two right in a row = your goal, two wrong in a row = the rivals' goal */
  match: {
    bg: () => `<div class="ar3d" id="ar3d"><div class="ar-load">⚽ ${gt("match.load")}</div></div>`,
    round(ar, s, q) { gmArenaInit(s, "foot"); gmArenaUI(ar, s, q, "match"); },
    async resolve(ar, s, k, ok, q) {
      const d = s.d, e = d.eng; let goal = null;
      if (ok) { d.cc++; d.wc = 0; if (d.cc >= 2) { d.cc = 0; d.me++; goal = "r"; } } else { d.wc++; d.cc = 0; if (d.wc >= 2) { d.wc = 0; d.op++; goal = "b"; } }
      if (e) { try { if (ok) e.answer("r", "", true); else if (goal) e.answer("b", gt("match.them")); else e.lose(); } catch (x) { } }
      if (goal) {
        if (e) { try { e.setGoals({ r: d.me, b: d.op }); } catch (x) { } const t0 = Date.now(), want = goal === "r" ? d.me : d.op; while (GM.st === s && Date.now() - t0 < 12000) { let sh = null; try { sh = e.shown(); } catch (x) { } if (!sh || sh[goal] >= want) break; await gmWait(200); } await gmWait(600); }
        else { gmBanner(ar, goal === "r" ? gt("match.goal") : gt("match.og")); await gmWait(900); }
        gmSnd(goal === "r" ? "win" : "lose");
      } else await gmWait(350);
      gmArenaPaint(ar, s, "match");
      if (e) { try { e.clock(Math.min(90, Math.round(90 * (s.i + 1) / s.qs.length))); } catch (x) { } }
      if (s.i + 1 >= s.qs.length && e) { const w = d.me > d.op ? "r" : d.me < d.op ? "b" : "d"; try { e.final(w, { r: d.me, b: d.op }); } catch (x) { } await gmWait(2200); }
    },
    final(s) { const d = s.d; gmArenaStop(); return d.me > d.op ? { win: true, medal: "🏆", title: gt("match.win", d.me, d.op) } : d.me === d.op ? { win: false, medal: "🤝", title: gt("match.draw", d.me, d.op) } : { win: false, medal: "⚽", title: gt("match.lose", d.me, d.op) }; }
  },

  /* 🏀 3D basketball: a hoop for every answer — aim, time the power bar, shoot */
  hoops: {
    bg: () => `<div class="ar3d" id="ar3d"><div class="ar-load">🏀 ${gt("hoops.load")}</div></div>`,
    round(ar, s, q) {
      const d = s.d; d.q = q; d.aim = -1; d.miss = 0; d.fly = 0;
      gmArenaInit(s, "hoops");
      if (d.eng) { try { d.eng.round(q.o.length, LETS(), GM_COLS); d.eng.fire(s.streak >= 2); } catch (x) { } }
      ar.innerHTML = `<div class="ar-wrap"><div class="ar-top"><div class="ar-bug"></div><div class="ar-rule"></div></div><div class="hp-shot" hidden><div class="hp-bar"><i class="hp-zone"></i><b class="hp-ndl"></b></div><button type="button" class="hp-go">${gt("hoops.go")}</button></div><div class="ar-opts ${gmGrid(q)}">${q.o.map((o, i) => gmOpt(q, i, "ar-card hp-card")).join("")}</div></div>`;
      ar.querySelectorAll(".hp-card").forEach(b => { b.style.setProperty("--hc", GM_COLS[+b.dataset.opt % GM_COLS.length]); b.onclick = () => gmHoopAim(s, +b.dataset.opt); });
      ar.querySelector(".hp-go").onclick = () => gmHoopShoot(s);
      gmHoopPaint(ar, s);
    },
    key(e, s) { if (/^[1-5]$/.test(e.key)) { gmHoopAim(s, +e.key - 1); return true; } if (e.key === " " || e.key === "Enter") { if (s.d.aim >= 0) { gmHoopShoot(s); return true; } } return false; },
    async resolve(ar, s, k, ok, q) {
      const d = s.d, e = d.eng; cancelAnimationFrame(GM.raf);
      if (ok) { const p = s.streak >= 3 ? 3 : 2; d.me += p; gmBanner(ar, p === 3 ? gt("hoops.three") : gt("hoops.in")); } else { d.op += 2; gmBanner(ar, gt("hoops.wrong")); }
      if (e) { try { e.result(k, ok); e.score(d.me, d.op); e.fire(s.streak >= 2); } catch (x) { } }
      gmSnd(ok ? "win" : "lose"); gmHoopPaint(ar, s); await gmWait(1200);
      if (s.i + 1 >= s.qs.length && e) { try { e.final(d.me > d.op ? "w" : d.me < d.op ? "l" : "d"); } catch (x) { } await gmWait(2400); }
    },
    final(s) { const d = s.d; gmArenaStop(); return d.me > d.op ? { win: true, medal: "🏆", title: gt("hoops.win", d.me, d.op) } : d.me === d.op ? { win: false, medal: "🤝", title: gt("hoops.draw", d.me, d.op) } : { win: false, medal: "🏀", title: gt("hoops.lose", d.me, d.op) }; }
  },

  /* 🏎️ BoardPlus car race (three.js): two right in a row = nitro, two wrong in a row = a spin and the rival pulls ahead */
  race: {
    bg: () => `<div class="ar3d" id="ar3d"><div class="ar-load">🏎️ ${gt("race.load")}</div></div>`,
    round(ar, s, q) { gmArenaInit(s, "car"); gmArenaUI(ar, s, q, "race"); },
    async resolve(ar, s, k, ok, q) {
      const d = s.d; let ev = null;
      if (ok) { d.cc++; d.wc = 0; if (d.cc >= 2) { d.cc = 0; d.me++; ev = "boost"; } } else { d.wc++; d.cc = 0; if (d.wc >= 2) { d.wc = 0; d.op++; ev = "spin"; } }
      d.done = s.i + 1; const last = d.done >= s.qs.length; gmRaceSync(s, last);
      const e = d.eng;
      if (ev === "boost") { if (e) try { e.nitro("me"); } catch (x) { } gmBanner(ar, gt("race.boost")); gmSnd("boost"); await gmWait(1300); }
      else if (ev === "spin") { if (e) try { e.spin("me"); e.nitro("cpu"); } catch (x) { } gmBanner(ar, gt("race.spin")); gmSnd("lose"); await gmWait(1300); }
      else await gmWait(400);
      gmArenaPaint(ar, s, "race");
      if (last && e) { try { const order = d.me >= d.op ? ["me", "cpu"] : ["cpu", "me"]; e.ranks(order); if (d.me > d.op) e.party(); } catch (x) { } await gmWait(2600); }
    },
    final(s) { const d = s.d; gmArenaStop(); return d.me > d.op ? { win: true, medal: "🏁", title: gt("race.win", d.me, d.op) } : d.me === d.op ? { win: false, medal: "🤝", title: gt("race.draw", d.me, d.op) } : { win: false, medal: "🏎️", title: gt("race.lose", d.me, d.op) }; }
  },

  /* ⚽ dribble past the defenders and score in the answer's goal */
  dribble: {
    bg: () => `<div class="db-stripes"></div><div class="db-vig"></div>`,
    round(ar, s, q) {
      const d = s.d; d.n = d.n || 0; const n = q.o.length;
      ar.innerHTML = `<div class="db-mark"></div><div class="db-box"></div><div class="db-goals" style="--n:${n}">${q.o.map((o, i) => `<div class="db-goal" data-goal="${i}" style="--bc:${GM_COLS[i]}">${gmOpt(q, i, "db-card")}</div>`).join("")}</div><div class="gm-tip">${gt("games.dribble.tip")}</div>`;
      const W = ar.clientWidth, H = ar.clientHeight, gr = gmPos(ar.querySelector(".db-goals"), ar);
      d.line = gr.y + gr.h / 2;
      d.goals = [...ar.querySelectorAll(".db-goal")].map(g => { const p = gmPos(g, ar); return { k: +g.dataset.goal, x0: p.x - p.w / 2, x1: p.x + p.w / 2, x: p.x, y: p.y }; });
      d.home = { x: W / 2, y: H - 34 }; d.p = { ...d.home }; d.t = null; d.face = 1; d.inv = 1; d.kx = d.ky = 0;
      d.kid = gmActor(ar, "db-kid kd", gmKid("#2563eb", "#f8fafc", "happy", { num: 10 }), d.p.x, d.p.y);
      d.ball = gmActor(ar, "db-ball", gmBall, d.p.x + 12, d.p.y + 16);
      const span = H - 110 - (d.line + 46), rows = span > 300 ? 3 : 2; d.def = [];
      for (let r = 0; r < rows; r++) {
        const y = d.line + 46 + span * (rows > 1 ? r / (rows - 1) : .5), x = 40 + Math.random() * (W - 80), v = (Math.min(W, 900) / 900 * 40 + 34 + Math.random() * 36 + s.i * 3) * (Math.random() < .5 ? -1 : 1);
        d.def.push({ x, y, v, el: gmActor(ar, "db-def kd", gmKid("#dc2626", "#111827", "angry", { num: 2 + r * 3 }), x, y) });
      }
      d.stars = [];
      for (let k = 0; k < 2; k++) { const x = 30 + Math.random() * (W - 60), y = d.line + 34 + Math.random() * Math.max(20, H - d.line - 110); d.stars.push({ x, y, el: gmActor(ar, "db-star", gmStar, x, y) }); }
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
    bg: () => `<div class="rn-trees"></div><svg class="rn-canopy" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V40 Q380 70 350 52 Q330 86 296 60 Q270 92 240 64 Q214 96 186 62 Q160 94 130 60 Q104 90 76 56 Q50 84 26 52 Q12 66 0 56Z" fill="#0b3b1e"/><path d="M0 0 H400 V22 Q372 46 340 30 Q310 56 280 34 Q250 58 218 34 Q190 56 160 32 Q130 56 100 30 Q70 52 40 28 Q18 44 0 30Z" fill="#14532d"/></svg>`,
    round(ar, s, q) {
      const d = s.d; d.n = d.n || 0; const n = q.o.length;
      ar.innerHTML = `<div class="rn-doors" style="--n:${n}">${q.o.map((o, i) => `<div class="rn-door" data-door="${i}" style="--bc:${GM_COLS[i]}">${gmOpt(q, i, "rn-card")}</div>`).join("")}</div>
      <div class="rn-track" style="--n:${n}">${q.o.map((o, i) => `<div class="rn-lane" data-lane="${i}"></div>`).join("")}</div><div class="rn-prog"><i></i></div>
      <div class="rn-btns"><button type="button" class="rn-btn" data-rn="jump">${gt("runner.jump")}</button><button type="button" class="rn-btn hot" data-rn="dash">${gt("runner.dash")}</button></div><div class="gm-tip">${gt("games.runner.tip")}</div>`;
      const W = ar.clientWidth, H = ar.clientHeight, track = ar.querySelector(".rn-track"), tp = gmPos(track, ar);
      const lanes = [...ar.querySelectorAll(".rn-lane")].map(l => gmPos(l, ar).x), order = lanes.map((x, i) => i).sort((a, b) => lanes[a] - lanes[b]);
      const lw = gmPos(ar.querySelector(".rn-lane"), ar).w; d.lanes = lanes; d.order = order; d.top = tp.y - tp.h / 2; d.ky0 = H - (W < 600 ? 104 : 74); d.lane = order[Math.floor(n / 2)];
      d.x = lanes[d.lane]; d.p = 0; d.jump = 0; d.dash = false; d.inv = 0; d.obs = []; d.spawn = 1.4; d.off = 0;
      d.kid = gmActor(ar, "rn-kid kd go", gmKid("#f59e0b", "#7c2d12", "happy", { num: 7 }), d.x, d.ky0); const ks = Math.max(44, Math.min(70, lw * .55)); d.kid.style.width = ks + "px"; d.kid.style.height = ks * 1.3 + "px";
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
    bg: () => `<div class="sh-neb"></div><svg class="sh-pl" viewBox="0 0 120 80" aria-hidden="true"><ellipse cx="60" cy="40" rx="56" ry="13" fill="none" stroke="#fde68a" stroke-width="5" transform="rotate(-16 60 40)" opacity=".8"/><circle cx="60" cy="40" r="26" fill="#f59e0b" stroke="#2b1d3a" stroke-width="2.4"/><path d="M38 34 Q60 28 82 36 M36 46 Q60 40 84 48" stroke="#c2410c" stroke-width="4" fill="none" opacity=".6"/><path d="M8 46 Q60 62 112 34" stroke="#fde68a" stroke-width="5" fill="none" transform="rotate(-6 60 40)"/></svg><svg class="sh-moon" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#cbd5e1" stroke="#2b1d3a" stroke-width="2"/><circle cx="14" cy="15" r="4" fill="#94a3b8"/><circle cx="25" cy="25" r="5" fill="#94a3b8"/></svg>`,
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
        if (d.spawn <= 0) { d.spawn = 2.4 + Math.random() * 1.8; const x = 30 + Math.random() * (W - 60), y0 = rb.y + rb.h / 2 + d.dy + 10; d.met.push({ x, y: y0, vy: 70 + Math.random() * 50, r: 0, el: gmActor(ar, "sh-met", gmMeteor, x, y0) }); }
        for (let i = d.met.length - 1; i >= 0; i--) {
          const m = d.met[i]; m.y += m.vy * dt; gmPut(m.el, m.x, m.y, 1, 0);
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
    bg: () => `<div class="ar3d" id="ar3d"><div class="ar-load">🏰 ${gt("castle.load")}</div></div>`,
    round(ar, s, q) { gmArenaInit(s, "castle"); gmArenaUI(ar, s, q, "castle"); },
    async resolve(ar, s, k, ok, q) {
      const d = s.d, e = d.eng; let ev = null;
      if (ok) { d.cc++; d.wc = 0; if (d.cc >= 2) { d.cc = 0; d.me++; ev = "fire"; } } else { d.wc++; d.cc = 0; if (d.wc >= 2) { d.wc = 0; d.op++; ev = "attack"; } }
      if (e) { try { e.answer(ok); } catch (x) { } }
      if (ev) {
        if (e) { try { ev === "fire" ? e.fire() : e.attack(); } catch (x) { } const t0 = Date.now(), key = ev === "fire" ? "me" : "op", want = d[key]; while (GM.st === s && Date.now() - t0 < 6000) { let sh = null; try { sh = e.shown(); } catch (x) { } if (!sh || sh[key] >= want) break; await gmWait(150); } await gmWait(700); }
        else { gmBanner(ar, ev === "fire" ? gt("castle.hit") : gt("castle.wall")); await gmWait(900); }
        gmSnd(ev === "fire" ? "win" : "lose");
      } else await gmWait(350);
      gmArenaPaint(ar, s, "castle");
      if (s.i + 1 >= s.qs.length && e) { try { e.final(d.me > d.op ? "w" : d.me < d.op ? "l" : "d"); } catch (x) { } await gmWait(2400); }
    },
    final(s) { const d = s.d; gmArenaStop(); return d.me > d.op ? { win: true, medal: "🏰", title: gt("castle.win", d.me, d.op) } : d.me === d.op ? { win: false, medal: "🛡️", title: gt("castle.hold", d.me, d.op) } : { win: false, medal: "👾", title: gt("castle.lose", d.me, d.op) }; }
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
      ar.innerHTML = `<svg class="mz-walls" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${rooms.map((r, k) => `<rect x="${P + r.x * cw + 2}" y="${P + r.y * ch + 2}" width="${r.w * cw - 4}" height="${r.h * ch - 4}" rx="10" fill="${GM_COLS[k]}" opacity=".28"/>`).join("")}<path class="mz-sh" d="${walls}" transform="translate(0 3)"/><path d="${walls}"/></svg>
      ${rooms.map((r, k) => `<div class="mz-room" style="left:${P + r.x * cw + 5}px;top:${P + r.y * ch + 5}px;width:${r.w * cw - 10}px;height:${r.h * ch - 10}px;--bc:${GM_COLS[k]}"><span class="mz-chest">${gmChest}</span>${gmOpt(q, k, "mz-card")}</div>`).join("")}<div class="gm-tip">${gt("games.maze.tip")}</div>`;
      d.coins = [];
      const free = [...Array(C * R).keys()].filter(i => M.roomOf[i] < 0 && i !== start && M.open[i].size);
      for (let k = 0; k < 5 && free.length; k++) { const i = free.splice((Math.random() * free.length) | 0, 1)[0]; d.coins.push({ i, el: gmActor(ar, "mz-coin", gmCoin, X(i), Y(i)) }); }
      d.W = W; d.H = H;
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
      gmMaze3d(ar, s);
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
      const e3 = GM.eng && GM.eng.kind === "maze" ? GM.eng : null; if (e3) { try { ok ? e3.open(k) : e3.lock(k); } catch (x) { } }
      if (ok) {
        d.n++; gmSnd("win"); room.classList.add("open"); gmBanner(ar, gt("maze.treasure")); gmBurst(ar, p.x, p.y, ["#facc15", "#fde68a", "#f59e0b", "#fff"], 20, 46);
        gmFloat(ar, p.x, p.y - 20, `💰 +${s.gain}`, "#fde047"); await gmFly(d.me, d.me._x, d.me._y, 420, { arc: 30 });
      } else {
        gmSnd("no"); gmShake(room); gmBanner(ar, gt("maze.locked")); gmFloat(ar, d.ghost._x, d.ghost._y - 20, "👻😂", "#fff");
      }
      await gmWait(600);
    },
    final(s) { gmArenaStop(); const n = s.d.n || 0, r = n / s.qs.length; return { win: r >= .7, medal: r >= .9 ? "👑" : r >= .6 ? "💰" : "🗺️", title: gt("maze.total", n) }; }
  }
};
/* ---- end ---- */
function gmEnd() {
  const s = GM.st; if (!s) return; s.over = true; cancelAnimationFrame(GM.raf); gmLotKill();
  const n = s.ans.length, c = s.ans.filter((a, k) => a === s.qs[k].a).length, pct = Math.round(100 * c / s.qs.length);
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
  const F = s.G.final(s); const used = Math.floor((Date.now() - s.t0) / 1000);
  const key = `gm-best-${GM.opt.who || "x"}-${s.gid}`, prev = store.get(key, null), rec = prev == null || s.score > prev;
  if (rec) store.set(key, s.score);
  const msg = pct >= 90 ? gt("end.great") : pct >= 70 ? gt("end.good") : pct >= 40 ? gt("end.ok") : gt("end.try");
  GM.el.innerHTML = gmTop(`<div class="gm-ttl"><small>${esc(GM.opt.title)}</small><b>${gt("games." + s.gid + ".n")}</b></div>`) +
    `<div class="gm-end" style="position:relative"><canvas id="gmConf"></canvas><div class="gm-endc"><div class="gm-medal">${F.win || stars >= 2 ? `<span class="gm-lot gm-big" data-lot="trophy" data-loop="0">${F.medal}</span>` : stars >= 1 ? `<span class="gm-lot gm-big" data-lot="thumbs" data-loop="0">${F.medal}</span>` : F.medal}</div><h2>${F.title}</h2><p>${msg}</p>
    <div class="gm-stars">${[0, 1, 2].map(k => `<span class="${k < stars ? "on" : ""}">⭐</span>`).join("")}</div>
    ${rec && s.score > 0 ? `<div class="gm-rec">${gt("rec")}</div>` : prev != null ? `<p>${gt("recOld", prev)}</p>` : ""}
    <div class="gm-stats"><div><b>${s.score}</b><small>${gt("pts")}</small></div><div><b>${c}/${n}</b><small>${gt("acc")} ${pc(pct)}</small></div><div><b>${s.best}</b><small>${gt("best")}</small></div><div><b class="keepdig">${arN(fmtClock(used))}</b><small>${gt("time")}</small></div></div>
    <div class="gm-btns"><button type="button" class="pri" data-e="again">${gt("again")}</button><button type="button" data-e="other">${gt("other")}</button><button type="button" data-e="back">${gt("back")}</button></div>
    ${GM.opt.endNote ? `<div class="gm-save">${GM.opt.endNote(s)}</div>` : ""}</div></div>`;
  gmBindTop(); arabize(GM.el); gmLots(GM.el);
  try { if (window.gsap) gsap.from(GM.el.querySelectorAll(".gm-stats div,.gm-btns button"), { y: 24, opacity: 0, duration: .45, stagger: .07, delay: .25, ease: "back.out(2)" }); } catch (e) { }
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
