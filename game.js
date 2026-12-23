// Game flow: title → 7 prompts → results.
window.App = (() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ROUNDS = 7, TIME = 25, MAXD = 7000;
  const KEY_DAILY = "alecillion.daily.v1", KEY_BEST = "alecillion.best.v1";
  let G = null, timerId = null, t0 = 0, nextReadyAt = 0;

  // ---------- utils ----------
  function show(name) {
    ["title", "play", "results", "editor"].forEach((s) => $("s-" + s).classList.toggle("hidden", s !== name));
    document.body.dataset.screen = name;
    scrollTo(0, 0);
  }
  let toastT;
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 1800); }
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const diveNo = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return Math.max(1, Math.floor((d - new Date(2026, 11, 23)) / 864e5) + 1); };
  const fmt = (m) => m.toLocaleString() + "m";
  const pill = (t, view) => `<span class="pill" style="background:${t.color}">${tierName(t.key, view)}</span>`;
  const viewOf = (mode) => (mode === "fav" || mode === "testfav" ? "fav" : "rarity");
  const isTest = (mode) => mode === "test" || mode === "testfav";
  function rankFor(d) {
    if (d >= 6500) return "🐋 Basically IS Alec";
    if (d >= 5000) return "🦑 Abyssal mind-reader";
    if (d >= 3500) return "🐙 Knows the deep lore";
    if (d >= 2000) return "🐠 Reef regular";
    if (d >= 900) return "🐚 Paddling in the shallows";
    return "🦐 Still on the beach";
  }

  // ---------- title ----------
  function renderTitle() {
    const done = Store.get(KEY_DAILY, {})[today()];
    const best = Store.get(KEY_BEST, 0);
    $("daily-status").innerHTML = done
      ? `DIVE #${diveNo()} DONE · <b>${fmt(done.score * 10)}</b>${best ? `<br>BEST EVER · <b>${fmt(best)}</b>` : ""}`
      : `TODAY: DIVE #${diveNo()}${best ? `<br>BEST EVER · <b>${fmt(best)}</b>` : ""}`;
    $("btn-daily").textContent = done ? "★ TODAY'S RESULT" : "▶ DAILY DIVE";
    $("tier-legend").innerHTML = TIERS.slice().reverse().map((t) =>
      `<li>${pill(t)}<span class="pts">${t.pts * 10}m</span><span class="bl">${t.blurb}</span></li>`).join("");
    Ocean.setDepth(0);
    show("title");
  }

  // ---------- game ----------
  function start(mode, override) {
    const all = loadQuestions().filter(playable);
    const qs = override || (mode === "daily" ? pickDaily(all, today(), ROUNDS) : shuffle(all.slice()).slice(0, ROUNDS));
    if (!qs.length) return toast("NO QUESTIONS — ADD SOME IN THE EDITOR");
    G = { mode, view: viewOf(mode), qs, i: 0, rows: [], score: 0 };
    Ocean.setDepth(30);
    updateHud();
    show("play");
    prompt();
  }
  function updateHud() {
    $("hud-round").textContent = `${Math.min(G.i + 1, G.qs.length)}/${G.qs.length}`;
    $("hud-depth").textContent = fmt(G.score * 10);
    $("hud-score").textContent = G.score;
    const pct = Math.min(100, ((G.score * 10) / MAXD) * 100);
    $("gauge-fill").style.height = pct + "%";
    $("gauge-sub").style.top = pct + "%";
  }
  function prompt() {
    const q = G.qs[G.i];
    $("prompt").textContent = q.prompt;
    $("answer-form").classList.remove("hidden");
    $("btn-skip").classList.remove("hidden");
    $("timer").classList.remove("hidden", "low");
    $("reveal").classList.add("hidden");
    $("timer").innerHTML = "<i></i>".repeat(TIME);
    const inp = $("answer");
    inp.value = ""; inp.disabled = false; inp.focus();
    G.stupid = null;
    hideConfirm();
    $("miss-msg").textContent = "";
    updateHud();
    t0 = performance.now();
    clearInterval(timerId);
    timerId = setInterval(tick, 100);
  }
  function tick() {
    const left = TIME - (performance.now() - t0) / 1000;
    const on = Math.ceil(Math.max(0, left));
    [...$("timer").children].forEach((el, k) => el.classList.toggle("off", k >= on));
    $("timer").classList.toggle("low", left <= 5);
    if (left <= 0) submit($("answer").value, true);
  }
  function submit(raw, timedOut, accepted) {
    clearInterval(timerId);
    const q = G.qs[G.i];
    const guess = (raw || "").trim();
    // Time ran out while "Did you mean…?" was up: take the suggestion.
    if (!accepted && timedOut && G.pending) accepted = G.pending;
    const m = accepted || (G.stupid && guess === STUPID ? G.stupid : guess ? matchAnswer(q, guess) : null);
    hideConfirm();
    // Only part of an answer ("meditation" → "Meditation videos"): ask first, unless time is up.
    if (m && m.partial && !accepted && !timedOut) {
      G.pending = m;
      $("confirm-text").textContent = `DID YOU MEAN "${m.text.toUpperCase()}"?`;
      $("confirm").classList.remove("hidden");
      $("answer").focus();
      timerId = setInterval(tick, 100);
      return;
    }
    // Not on the board: clear the box and let them try again while the timer runs.
    if (guess && !m && !timedOut) {
      logMiss(q.id, guess);
      const box = $("answer");
      box.value = "";
      $("miss-msg").textContent = `"${guess}" ISN'T ON THE BOARD. TRY AGAIN!`;
      box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      box.focus();
      timerId = setInterval(tick, 100);
      return;
    }
    const key = m ? tierFor(q, m, G.view) : null;
    const t = key ? TIER[key] : null;
    const pts = t ? t.pts : 0;
    if (guess && !m) logMiss(q.id, guess);
    G.score += pts;
    G.rows.push({ prompt: q.prompt, guess, text: m ? m.text : guess, tier: key, pts });

    $("answer").disabled = true;
    $("answer-form").classList.add("hidden");
    $("btn-skip").classList.add("hidden");
    $("timer").classList.add("hidden");
    $("miss-msg").textContent = "";
    const stamp = $("rv-stamp");
    stamp.className = "stamp " + (t ? "t-" + t.key : "miss");
    stamp.style.background = t ? t.color : "";
    stamp.textContent = t ? (t.key === "alec" ? (G.view === "fav" ? "ALEC'S FAVOURITE!" : "ONE IN AN ALECION!") : tierName(t.key, G.view)) : !guess ? (timedOut ? "TIME'S UP" : "SKIPPED") : "NOT ON THE BOARD";
    $("rv-answer").textContent = m ? m.text : guess ? `"${guess}"` : "—";
    $("rv-points").innerHTML = pts > 0 ? `+${pts} PTS · DIVE ${pts * 10}M DEEPER` : pts < 0 ? `${pts} PTS · YOU FLOAT UP ${-pts * 10}M` : `+0 · YOU STAY AT ${fmt(G.score * 10)}`;
    const board = boardFor(q, G.view);
    $("rv-others").innerHTML = TIERS.slice().reverse().filter((x) => board[x.key].length).map((x) => {
      const names = board[x.key].map((a) => answerLabel(a.entry));
      let shown = names.slice(0, 3);
      if (key === x.key && !shown.includes(m.text)) shown = [m.text, ...shown.slice(0, 2)];
      const more = names.length - shown.length;
      return `<div class="rv-tier${key === x.key ? " mine" : ""}">${pill(x, G.view)}<span>${shown.map(esc).join(", ")}${more > 0 ? ` <i class="dim">+${more}</i>` : ""}</span></div>`;
    }).join("");
    $("reveal").classList.remove("hidden");
    if (!t || pts < 0) { $("s-play").querySelector(".prompt-panel").classList.add("shake"); setTimeout(() => $("s-play").querySelector(".prompt-panel").classList.remove("shake"), 300); }
    Ocean.setDepth(G.score * 10);
    if (pts >= 85) Ocean.burst(["#ffc93c", "#ff6bd6", "#ffffff", "#8be06c"], pts === 100 ? 120 : 60);
    updateHud();
    nextReadyAt = performance.now() + 450;
    $("btn-next").textContent = G.i + 1 >= G.qs.length ? "FINISH ▶" : "NEXT ▶";
    $("btn-next").focus();
  }
  function next() {
    if (performance.now() < nextReadyAt) return;
    G.i++;
    if (G.i >= G.qs.length) return finish();
    prompt();
  }
  function finish() {
    const result = { score: G.score, rows: G.rows, mode: G.mode, no: diveNo() };
    if (G.mode === "daily") { const d = Store.get(KEY_DAILY, {}); d[today()] = result; Store.set(KEY_DAILY, d); }
    if (!isTest(G.mode)) Store.set(KEY_BEST, Math.max(Store.get(KEY_BEST, 0), G.score * 10));
    showResults(result);
  }
  function showResults(r) {
    const depth = r.score * 10;
    $("res-title").textContent = r.mode === "daily" ? `DAILY DIVE #${r.no}` : isTest(r.mode) ? "TEST DIVE" : r.mode === "fav" ? "FAVOURITES DIVE" : "UNLIMITED DIVE";
    $("res-depth").textContent = fmt(depth);
    $("res-rank").textContent = rankFor(depth * (ROUNDS / Math.max(1, r.rows.length)));
    $("res-emoji").textContent = r.rows.map((x) => (x.tier ? TIER[x.tier].emoji : "❌")).join("");
    $("res-rows").innerHTML = r.rows.map((x) => {
      const t = x.tier ? TIER[x.tier] : null;
      return `<li><span class="q">${esc(x.prompt)}</span><span class="a">${x.text ? esc(x.text) : '<i class="dim">—</i>'}</span>${t ? pill(t, viewOf(r.mode)) : '<span class="pill" style="background:var(--bad);color:#fff">MISS</span>'}</li>`;
    }).join("");
    $("btn-share").onclick = () => {
      const txt = `ALECION ${r.mode === "daily" ? "Dive #" + r.no : r.mode === "fav" ? "Favourites" : "Unlimited"} 🌊\n${$("res-emoji").textContent}\n${fmt(depth)} deep`;
      const ok = () => toast("COPIED!");
      try { navigator.clipboard.writeText(txt).then(ok, () => fallbackCopy(txt) && ok()); } catch (e) { fallbackCopy(txt) && ok(); }
    };
    Ocean.setDepth(depth);
    const pct = Math.min(100, (depth / MAXD) * 100);
    $("gauge-fill").style.height = pct + "%"; $("gauge-sub").style.top = pct + "%";
    if (depth >= 5000) setTimeout(() => Ocean.burst(["#ffc93c", "#ff6bd6", "#4cc9f0", "#ffffff"], 140), 600);
    show("results");
  }
  function fallbackCopy(txt) {
    try { const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); return ok; } catch (e) { return false; }
  }

  function hideConfirm() { if (G) G.pending = null; $("confirm").classList.add("hidden"); }
  $("btn-yes").onclick = () => { if (G && G.pending) submit($("answer").value, false, G.pending); };
  $("btn-no").onclick = () => { hideConfirm(); $("answer").value = ""; $("answer").focus(); };

  // Typing an "ARE YOU STUPID?" answer swaps the text out as you type.
  const STUPID = "ARE YOU STUPID?";
  $("answer").addEventListener("input", (e) => {
    if (!G || e.target.value === STUPID) return;
    if (G.pending) hideConfirm();
    const m = matchAnswer(G.qs[G.i], e.target.value);
    if (m && tierFor(G.qs[G.i], m, G.view) === "stupid") { G.stupid = m; e.target.value = STUPID; }
  });

  // ---------- wiring ----------
  $("answer-form").addEventListener("submit", (e) => { e.preventDefault(); if ($("answer").disabled) return; G.pending ? submit($("answer").value, false, G.pending) : submit($("answer").value, false); });
  $("btn-skip").onclick = () => submit("", false);
  $("btn-next").onclick = next;
  $("btn-quit").onclick = () => { clearInterval(timerId); isTest(G.mode) ? Editor.open() : renderTitle(); };
  document.addEventListener("keydown", (e) => {
    if (document.body.dataset.screen === "play" && !$("reveal").classList.contains("hidden") && e.key === "Enter") { e.preventDefault(); next(); }
  });
  $("btn-daily").onclick = () => {
    const done = Store.get(KEY_DAILY, {})[today()];
    done ? showResults(done) : start("daily");
  };
  $("btn-unlimited").onclick = () => start("unlimited");
  $("btn-fav").onclick = () => start("fav");
  $("btn-again").onclick = () => start(G && viewOf(G.mode) === "fav" ? "fav" : "unlimited");
  $("btn-home").onclick = () => (G && isTest(G.mode) ? Editor.open() : renderTitle());
  $("btn-how").onclick = () => $("how").classList.toggle("hidden");
  // The editor only exists on Alec's own computer, never on the public website.
  // Open the website with #edit on the end once, or have a publish key saved, to see it.
  const LOCAL = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  if (location.hash === "#edit") Store.set("alecion.editor", true);
  if (LOCAL || Store.get("alecion.editor", false) || Store.get("alecion.ghkey", "")) $("btn-editor").onclick = () => Editor.open();
  else $("btn-editor").remove();

  setTimeout(renderTitle, 0);
  return { show, toast, start, home: renderTitle, esc, pill };
})();
