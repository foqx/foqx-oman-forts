{
  const $ = id => document.getElementById(id);
  const num = n => Number(n).toLocaleString("ar-EG", { useGrouping: false });
  const img = id => `images/${id}.jpg`;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motion = window.gsap && !calm ? window.gsap : null; // يعمل الموقع حتى دون إنترنت
  const shuffle = list => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* التخزين مغلق */ } }
  };
  const questionsWord = n => n === 1 ? "سؤال واحد" : n === 2 ? "سؤالان" : `${num(n)} ${n <= 10 ? "أسئلة" : "سؤالًا"}`;

  let round = [], at = 0, results = [], student = "", practice = false, answered = false, streak = 0, title = "", ambient = null, watch = null, moving = false;
  for (const s of document.querySelectorAll(".sky")) s.innerHTML = skyHTML;

  /* ---------- التنقل ---------- */
  const show = id => {
    for (const m of ["home", "quiz", "result"]) $(m).hidden = m !== id;
    scrollTo(0, 0);
  };

  // باب القلعة ينغلق، تتبدل الشاشة، ثم ينفتح
  const doors = swap => {
    if (!motion || document.hidden) { swap(); return; }
    if (moving) return;
    moving = true;
    const box = $("doors"), r = box.querySelector(".r"), l = box.querySelector(".l"), knobs = box.querySelectorAll("i");
    box.hidden = false;
    motion.timeline({ onComplete: () => { box.hidden = true; moving = false; } })
      .fromTo(r, { rotateY: -100 }, { rotateY: 0, duration: 0.36, ease: "power2.in" }, 0)
      .fromTo(l, { rotateY: 100 }, { rotateY: 0, duration: 0.36, ease: "power2.in" }, 0)
      .fromTo(knobs, { rotation: -14 }, { rotation: 0, duration: 0.5, ease: "elastic.out(1.4,.3)" }, 0.36)
      .add(swap, 0.4)
      .to(r, { rotateY: -100, duration: 0.6, ease: "power2.inOut" }, 0.5)
      .to(l, { rotateY: 100, duration: 0.6, ease: "power2.inOut" }, 0.5);
  };

  // حركة المشهد الدائمة: سعف وعلم وماء وغيوم وطيور ونجوم
  const live = scene => {
    ambient?.revert();
    ambient = null;
    if (!motion) return;
    const main = scene.closest("main");
    ambient = motion.context(() => {
      const q = s => main.querySelectorAll(s), loop = { repeat: -1, yoyo: true, ease: "sine.inOut" };
      motion.fromTo(scene.querySelectorAll(".palm"), { rotation: -1.5 }, { rotation: 2, svgOrigin: "0 0", duration: 2.6, stagger: 0.4, ...loop });
      motion.fromTo(scene.querySelectorAll(".fronds"), { rotation: -4 }, { rotation: 4, svgOrigin: "0 -92", duration: 1.9, stagger: 0.3, ...loop });
      motion.fromTo(scene.querySelector(".flag"), { skewY: -4 }, { skewY: 6, svgOrigin: "368 20", duration: 1.1, ...loop });
      motion.to(scene.querySelector(".flow"), { strokeDashoffset: -120, duration: 3, repeat: -1, ease: "none" });
      motion.fromTo(scene.querySelector(".glow"), { scale: 0.9 }, { scale: 1.15, transformOrigin: "50% 50%", duration: 2.2, ...loop });
      motion.fromTo(scene.querySelector(".birds"), { x: 1500, y: 10 }, { x: -700, y: -30, duration: 24, repeat: -1, repeatDelay: 3, ease: "none" });
      motion.fromTo(scene.querySelectorAll(".wing"), { scaleY: 1 }, { scaleY: 0.25, transformOrigin: "50% 100%", duration: 0.32, stagger: 0.09, ...loop });
      q(".cloud").forEach((c, i) => {
        const w = innerWidth, from = c.offsetLeft;
        motion.timeline()
          .fromTo(c, { x: 0 }, { x: w - from + 40, duration: 60 + i * 25, ease: "none" })
          .fromTo(c, { x: -from - 200 }, { x: w - from + 40, duration: 110 + i * 25, ease: "none", repeat: -1, immediateRender: false });
      });
    });
    watch?.disconnect();
    watch = new IntersectionObserver(([e]) => ambient?.getTweens().forEach(t => t.paused(!e.isIntersecting))); // لا حركة لمشهد لا يراه الطالب
    watch.observe(scene);
  };
  // الشمس تعبر السماء من الشرق إلى الغرب، ثم يطلع القمر
  const orbit = (scene, p, quick) => {
    const night = p >= 0.85, k = night ? 0.3 + (p - 0.85) * 1.5 : 0.08 + p;
    const x = 760 - 720 * k, y = 170 - 190 * Math.sin(Math.PI * k), orb = scene.querySelector(".orb");
    if (motion && !quick) motion.to(orb, { x, y, duration: 1.4, ease: "power1.inOut" });
    else orb.setAttribute("transform", `translate(${x} ${y})`);
  };
  const drop = (scene, parts, step = 0.09, wait = 0) => {
    if (!motion || !parts.length) return;
    motion.from(parts, { y: -170, autoAlpha: 0, duration: 0.6, stagger: step, delay: wait, ease: "bounce.out", clearProps: "opacity,visibility" });
    // غبار عند ارتطام الحجر
    const fort = scene.querySelector(".fort"), boxes = parts.map(p => p.getBBox()); // القياس مرة واحدة قبل أي إضافة
    boxes.forEach((b, n) => {
      for (let i = 0; i < 3; i++) {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("cx", b.x + b.width * (i + 0.5) / 3); c.setAttribute("cy", b.y + b.height); c.setAttribute("r", 9);
        c.setAttribute("fill", "#fff"); c.setAttribute("opacity", 0);
        fort.append(c);
        motion.fromTo(c, { attr: { r: 3 }, opacity: 0.8 }, { attr: { r: 18, cy: b.y + b.height - 14 }, x: (i - 1) * 20, opacity: 0, duration: 0.6, delay: wait + 0.22 + n * step, immediateRender: false, ease: "power2.out", onComplete: () => c.remove() });
      }
    });
  };
  const draw = (scene, built, p, animate = true) => {
    scene.innerHTML = fortSVG(built);
    orbit(scene, p, true);
    live(scene);
    if (animate) drop(scene, [...scene.querySelectorAll(".part.on")].sort((a, b) => a.dataset.i - b.dataset.i));
  };
  const build = (scene, built) => {
    const fresh = [...scene.querySelectorAll(".part:not(.on)")].filter(p => +p.dataset.i < built).sort((a, b) => a.dataset.i - b.dataset.i);
    for (const p of fresh) p.classList.add("on");
    drop(scene, fresh);
  };
  const timeFor = p => p < 0.2 ? "dawn" : p < 0.5 ? "day" : p < 0.7 ? "gold" : p < 0.85 ? "dusk" : "night";
  const builtFor = right => Math.floor(right / round.length * FORT_PARTS);

  /* ---------- الرئيسية ---------- */
  // الافتتاح بالترتيب: العنوان، ثم بناء القلعة ورفع العلم، ثم لوحة البداية وعناصرها
  let intro = null;
  const opening = () => {
    if (!motion) return;
    intro?.progress(1).kill();
    const scene = $("hero-scene"), step = 0.07, wait = 0.1;
    const parts = [...scene.querySelectorAll(".part")].sort((a, b) => a.dataset.i - b.dataset.i);
    drop(scene, parts, step, wait);
    const built = wait + step * (parts.length - 1) + 0.4; // لحظة استقرار العلم
    intro = motion.timeline()
      .from("#home h1 span", { y: -70, rotation: 6, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: "back.out(1.8)", clearProps: "all" }, 0)
      .from("#start", { y: -420, autoAlpha: 0, duration: 0.55, ease: "bounce.out", clearProps: "all" }, built)
      .from("#start .who", { x: 60, autoAlpha: 0, duration: 0.3, ease: "power2.out", clearProps: "all" }, built + 0.25)
      .from("#start .pick", { y: 14, autoAlpha: 0, duration: 0.3, ease: "power2.out", clearProps: "all" }, built + 0.35)
      .from("#start .mode", { scale: 0.5, autoAlpha: 0, duration: 0.35, stagger: 0.08, ease: "back.out(2)", clearProps: "all" }, built + 0.4);
  };
  // لمسة واحدة تتخطى الانتظار
  for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => { if (intro?.isActive()) intro.progress(1); });

  const goHome = () => {
    const best = store.get("best");
    $("best").hidden = !best;
    if (best) $("best").textContent = `أفضل نتيجة على هذا الجهاز: ${num(best)}٪`;
    show("home");
    draw($("hero-scene"), FORT_PARTS, 0.07, false);
    opening();
    document.documentElement.classList.remove("wait");
  };
  const gallery = group => {
    $("filters").innerHTML = GROUPS.map(([k, t]) => `<button type="button" data-g="${k}" aria-pressed="${k === group}">${t}</button>`).join("");
    $("gallery").innerHTML = Object.entries(PLACES).filter(([, p]) => group === "all" || p.group === group).map(([id, p]) => `
      <figure><div class="window"><img src="${img(id)}" alt="${p.name}" loading="lazy"></div>
      <figcaption><h3>${p.name}</h3><p class="where">${p.where}</p><p>${p.fact}</p>
      ${p.page ? `<p class="page">صفحة ${num(p.page)} في الكتاب</p>` : ""}</figcaption></figure>`).join("");
    $("gallery").scrollLeft = 0;
  };
  $("filters").onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    gallery(b.dataset.g);
    $("filters").querySelector(`[data-g="${b.dataset.g}"]`).focus();
  };
  // جولة الصور: صورة من الكتاب واختيارات من أسماء معالم الكتاب نفسها
  const photoRound = () => shuffle(Object.keys(PLACES)).map(id => {
    const p = PLACES[id], falaj = p.group === "falaj";
    const others = Object.values(PLACES).filter(o => o !== p && (o.group === "falaj") === falaj);
    return {
      type: "choice", photo: id, q: "ماذا تمثّل هذه الصورة؟",
      options: [p.name, ...shuffle(others).slice(0, 3).map(o => o.name)],
      why: `${p.name}${id === "marah" ? "" : `، ${p.where}`}. ${p.fact}`
    };
  });
  $("start").onsubmit = e => {
    e.preventDefault();
    student = $("name").value.trim();
    store.set("student", student);
    document.activeElement?.blur(); // إغلاق لوحة مفاتيح الهاتف
    const mode = e.submitter?.value;
    const list = mode === "photos" ? photoRound() : shuffle(QUESTIONS).slice(0, mode === "10" ? 10 : undefined);
    warm(list[0]);
    doors(() => {
      title = mode === "photos" ? "ما هذه الصورة؟" : mode === "10" ? "جولة سريعة" : "الاختبار الكامل";
      begin(list, false);
    });
  };

  /* ---------- الاختبار ---------- */
  // تنزيل صور السؤال قبل ظهوره
  const warm = q => { for (const id of q ? q.images || (q.pairs ? q.pairs.map(p => p[0]) : [q.photo]) : []) new Image().src = img(id); };
  const begin = (list, isPractice) => {
    round = list; at = 0; results = []; practice = isPractice; streak = 0;
    $("quiz").dataset.time = "dawn";
    show("quiz");
    draw($("quiz-scene"), 0, 0, false);
    ask(0.25);
    if (motion && !window.confetti && !document.getElementById("confetti")) { // الألعاب النارية تُحمَّل أثناء الاختبار لا قبله
      const s = document.createElement("script");
      s.id = "confetti"; s.src = "https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js";
      document.head.append(s);
    }
  };

  const optionButton = (o, i) => `<button type="button" class="opt" data-ok="${o.ok}"><span class="key" aria-hidden="true">${num(i + 1)}</span><span>${o.text}</span><span class="mark"></span></button>`;

  const ask = (delay = 0) => {
    const q = round[at];
    answered = false;
    $("feedback").innerHTML = "";
    $("stage").classList.remove("done");
    $("quiz").dataset.time = timeFor(at / round.length);
    orbit($("quiz-scene"), at / round.length);
    $("count").textContent = `${num(at + 1)} من ${num(round.length)}`;
    $("track").innerHTML = round.map((_, i) => `<i class="${i < at ? (results[i] ? "ok" : "bad") : i === at ? "now" : ""}"></i>`).join("");
    const title = `<h2 tabindex="-1">${q.q}</h2>`;

    if (q.type === "match") askMatch(q, title);
    else {
      if (q.type === "pick") {
        const list = shuffle(q.images.map((id, i) => ({ id, ok: i === 0 })));
        $("stage").innerHTML = `${title}<div class="pics ${list.length === 3 ? "three" : ""}">${list.map((o, i) => `
          <button type="button" class="opt" data-ok="${o.ok}" data-name="${PLACES[o.id].name}" aria-label="الصورة ${num(i + 1)}">
          <img src="${img(o.id)}" alt=""><span class="cap"><span class="key">${num(i + 1)}</span><span class="mark"></span></span></button>`).join("")}</div>`;
      } else {
        const list = q.type === "tf"
          ? [{ text: "صح", ok: q.answer }, { text: "خطأ", ok: !q.answer }]
          : shuffle(q.options.map((text, i) => ({ text, ok: i === 0 })));
        $("stage").innerHTML = `<div class="split"><div class="window"><img class="photo" src="${img(q.photo)}" alt="صورة السؤال"></div><div>${title}<div class="options">${list.map(optionButton).join("")}</div></div></div>`;
      }
      const buttons = [...$("stage").querySelectorAll(".opt")];
      for (const b of buttons) b.onclick = () => {
        if (answered) return;
        const ok = b.dataset.ok === "true";
        for (const x of buttons) {
          x.disabled = true;
          const mark = x.querySelector(".mark"), name = x.dataset.name;
          if (name) x.setAttribute("aria-label", name);
          if (x.dataset.ok === "true") { x.classList.add("right"); mark.textContent = name || "الصحيحة"; }
          else if (x === b) { x.classList.add("wrong"); mark.textContent = name || "إجابتك"; }
          else if (name) mark.textContent = name;
        }
        settle(ok, b);
      };
    }
    if (motion) {
      const s = $("stage"), pane = s.querySelector(".window");
      if (pane) motion.from(pane, { y: 26, scale: 0.96, duration: 0.45, delay, ease: "power2.out", clearProps: "transform" });
      motion.from(s.querySelector("h2"), { y: -24, duration: 0.5, delay, ease: "back.out(2)", clearProps: "transform" });
      if (pane) motion.from(s.querySelectorAll(".opt"), { x: -innerWidth * 0.6, rotation: -3, duration: 0.6, stagger: 0.07, delay: delay + 0.1, ease: "back.out(1.2)", clearProps: "transform" });
      else motion.from(s.querySelectorAll(".opt, .card"), { rotateY: 92, duration: 0.6, stagger: 0.09, delay, ease: "back.out(1.4)", clearProps: "transform" });
    }
    $("stage").querySelector("h2").focus({ preventScroll: true });
    scrollTo(0, 0);
    const now = at;
    Promise.allSettled([...$("stage").querySelectorAll("img")].map(i => i.decode())).then(() => { warm(round[now + 1]); warm(round[now + 2]); });
  };

  // التوصيل والتصنيف: اختر الصورة ثم الإجابة
  const askMatch = (q, title) => {
    const pairs = shuffle(q.pairs);
    const answers = shuffle([...new Set(pairs.map(p => p[1]))]);
    const reuse = answers.length < pairs.length;
    const given = pairs.map(() => null);
    let active = 0;
    $("stage").innerHTML = `${title}<p class="hint">اضغط على الصورة ثم اختر إجابتها. يمكنك تغيير اختيارك قبل التحقق.</p>
      <div class="cards ${pairs.length === 6 ? "six" : ""}" style="--n:${pairs.length === 6 ? 6 : pairs.length}">${pairs.map(([id]) => `
        <button type="button" class="card"><img src="${img(id)}" alt=""><b>${PLACES[id].name}</b><span></span></button>`).join("")}</div>
      <div class="chips">${answers.map(a => `<button type="button" class="btn">${a}</button>`).join("")}</div>
      <div class="chips"><button type="button" class="btn main" id="check">تحقّق من الإجابة</button></div>`;
    const cards = [...$("stage").querySelectorAll(".card")];
    const chips = [...$("stage").querySelectorAll(".chips .btn:not(#check)")];
    const paint = () => {
      cards.forEach((c, i) => {
        c.classList.toggle("active", i === active);
        c.setAttribute("aria-pressed", i === active);
        c.querySelector("span").textContent = given[i] || "؟";
      });
      chips.forEach((c, i) => { c.disabled = !reuse && given.includes(answers[i]); });
      $("check").disabled = given.includes(null);
    };
    cards.forEach((c, i) => c.onclick = () => {
      if (answered) return;
      active = i;
      if (!reuse) given[i] = null; // إعادة الإجابة إلى القائمة
      paint();
    });
    chips.forEach((c, i) => c.onclick = () => {
      if (active < 0) return;
      given[active] = answers[i];
      if (motion) motion.fromTo(cards[active].querySelector("span"), { scale: 0.6 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
      active = given.indexOf(null);
      paint();
      if (active < 0) $("check").focus();
    });
    $("check").onclick = () => {
      if (answered) return;
      let ok = true;
      active = -1;
      paint();
      cards.forEach((c, i) => {
        const good = given[i] === pairs[i][1];
        ok = ok && good;
        c.disabled = true;
        c.classList.add(good ? "right" : "wrong");
        if (!good) c.querySelector("span").textContent = `الصحيح: ${pairs[i][1]}`;
      });
      for (const el of $("stage").querySelectorAll(".chips, .hint")) el.hidden = true;
      settle(ok, $("stage").querySelector(".cards"));
    };
    paint();
  };

  // حجر يطير من الإجابة إلى القلعة
  const fly = (from, done) => {
    const scene = $("quiz-scene");
    if (!motion || document.hidden) { done(); return; }
    const a = from.getBoundingClientRect(), b = scene.getBoundingClientRect();
    const x = a.left + a.width / 2, y = a.top + a.height / 2, tx = b.left + b.width / 2, ty = b.bottom - b.height * 0.45;
    const stone = document.createElement("i");
    stone.className = "stone";
    document.body.append(stone);
    motion.timeline({ onComplete: () => { stone.remove(); done(); } })
      .fromTo(stone, { x, y, scale: 0.4 }, { x: (x + tx) / 2 + 60, y: Math.min(y, ty) - 40, scale: 1.3, rotation: 200, duration: 0.38, ease: "power2.out" })
      .to(stone, { x: tx, y: ty, scale: 0.8, rotation: 360, duration: 0.3, ease: "power2.in" });
  };

  const settle = (ok, from) => {
    answered = true;
    streak = ok ? streak + 1 : 0;
    results.push(ok);
    const built = builtFor(results.filter(Boolean).length), svg = $("quiz-scene").firstElementChild;
    $("track").children[at].className = ok ? "ok" : "bad";
    const last = at === round.length - 1;
    const head = !ok ? "إجابة غير صحيحة" : streak >= 3 ? `رائع! ${num(streak)} ${streak <= 10 ? "إجابات صحيحة متتالية" : "إجابة صحيحة متتالية"}` : "إجابة صحيحة";
    $("feedback").innerHTML = `<div class="${ok ? "" : "bad"}"><div class="in"><p><b>${head}</b><br>${round[at].why}</p>
      <button type="button" class="btn" id="next">${last ? "شاهد النتيجة" : "السؤال التالي"}</button></div></div>`;
    $("stage").classList.add("done");
    $("next").onclick = () => {
      if (moving) return;
      if (last) { doors(finish); return; }
      at++;
      const items = $("stage").children;
      $("next").disabled = true;
      if (motion && !document.hidden) {
        motion.to($("feedback").firstElementChild, { y: 60, autoAlpha: 0, duration: 0.2 });
        motion.to(items, { x: innerWidth * 0.7, rotation: 3, autoAlpha: 0, duration: 0.28, ease: "power2.in", onComplete: () => ask() });
      } else ask();
    };
    $("next").focus({ preventScroll: true });
    if (ok) fly(from, () => { if ($("quiz-scene").firstElementChild === svg) build($("quiz-scene"), built); });
    if (motion) {
      motion.from($("feedback").firstElementChild, { y: 220, duration: 0.5, ease: "back.out(1.3)", clearProps: "transform" });
      if (ok) motion.fromTo(from, { scale: 0.94 }, { scale: 1, duration: 0.7, ease: "elastic.out(1.2,.35)", clearProps: "transform" });
      else motion.fromTo(from, { x: -12 }, { x: 0, duration: 0.6, ease: "elastic.out(1.6,.16)", clearProps: "transform" });
    }
    if (!ok) navigator.vibrate?.(60);
    // إظهار الإجابة الصحيحة إن كانت خلف لوحة النتيجة
    const good = $("stage").querySelector(".right") || $("stage"), sheet = $("feedback");
    const hidden = good.getBoundingClientRect().bottom + 16 - (innerHeight - sheet.offsetHeight);
    if (hidden > 0) scrollBy({ top: hidden, behavior: calm ? "auto" : "smooth" });
  };

  /* ---------- النتيجة ---------- */
  const fireworks = n => {
    for (let i = 0; i < n; i++) motion.delayedCall(1 + i * 0.45, () => {
      if ($("result").hidden) return;
      window.confetti({ particleCount: 55, spread: 360, startVelocity: 24, ticks: 70, gravity: 0.7, scalar: 0.85, origin: { x: 0.15 + Math.random() * 0.7, y: 0.12 + Math.random() * 0.35 }, colors: ["#ffffff", "#d3202e", "#2fa35c", "#ffd45e"] });
    });
  };
  const finish = () => {
    const right = results.filter(Boolean).length, total = round.length;
    const percent = Math.round(right / total * 100);
    const wrong = round.filter((_, i) => !results[i]);
    if (!practice && percent > Number(store.get("best") || 0)) store.set("best", percent);
    const who = student ? ` يا ${student}` : "";
    $("r-title").textContent = percent === 100 ? `اكتمل حصنك${who}` : percent >= 70 ? `أحسنت${who}` : percent >= 50 ? `نتيجة جيدة${who}` : `واصل المحاولة${who}`;
    $("r-score").textContent = `${num(right)} من ${num(total)}`;
    $("r-percent").textContent = `(${num(percent)}٪)`;
    $("r-note").textContent = wrong.length ? `بقي ${questionsWord(wrong.length)} للمراجعة حتى يكتمل الحصن ويرتفع العلم.` : "أجبت عن كل الأسئلة إجابة صحيحة، وارتفع العلم فوق الحصن.";
    $("retry-wrong").hidden = $("review").hidden = !wrong.length;
    $("share-note").textContent = "";
    $("review-list").innerHTML = wrong.map(q => `<li><div class="window"><img src="${img(q.photo || q.images?.[0] || q.pairs[0][0])}" alt=""></div><p><b>${q.q}</b><br>${q.why}</p></li>`).join("");
    $("retry-wrong").onclick = () => doors(() => begin(shuffle(wrong), true));
    $("share").onclick = async () => {
      const text = `اختبار قلاع عُمان وأفلاجها\nالجولة: ${title}${practice ? " (إعادة الأسئلة الخاطئة)" : ""}\nالطالب: ${student || "بدون اسم"}\nالنتيجة: ${num(right)} من ${num(total)} (${num(percent)}٪)\nالتاريخ: ${new Date().toLocaleDateString("ar-EG")}`;
      try {
        await navigator.clipboard.writeText(text);
        $("share-note").textContent = "نُسخت النتيجة. ألصقها في رسالة إلى معلمك.";
      } catch {
        prompt("انسخ النتيجة:", text);
      }
    };
    show("result");
    draw($("result-scene"), builtFor(right), 0.85);
    if (motion) {
      const c = { n: 0 };
      motion.to(c, { n: right, duration: 1.3, delay: 0.5, ease: "power2.out", onUpdate: () => { $("r-score").textContent = `${num(Math.round(c.n))} من ${num(total)}`; } });
      motion.from("#r-title", { y: -60, duration: 0.8, delay: 0.4, ease: "back.out(1.8)" });
    }
    if (percent >= 70 && motion && window.confetti) fireworks(percent === 100 ? 9 : 4);
    $("r-title").focus({ preventScroll: true });
  };

  $("again").onclick = () => doors(goHome);
  $("quit").onclick = () => { if (!results.length || confirm("هل تريد الخروج؟ لن تُحفظ إجاباتك.")) doors(goHome); };
  addEventListener("keydown", e => {
    if ($("quiz").hidden || answered || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = "123456789".indexOf(e.key) + 1 || "١٢٣٤٥٦٧٨٩".indexOf(e.key) + 1;
    if (n) $("stage").querySelectorAll(".opt")[n - 1]?.click();
  });

  $("go-all").textContent = questionsWord(QUESTIONS.length);
  $("go-photos").textContent = questionsWord(Object.keys(PLACES).length);
  $("go-short").textContent = questionsWord(10);
  $("name").value = store.get("student") || "";
  gallery("all");
  goHome();
}
