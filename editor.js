// Question editor: make questions, add answers, drag them between tiers.
// Two views of the same answers: RARITY (normal Alecion) and FAVOURITES (what Alec likes most).
window.Editor = (() => {
  const $ = (id) => document.getElementById(id);
  const { esc, toast } = App;
  const TOP_FIRST = TIERS.slice().reverse();
  let qs = [], sel = 0, chip = null, armed = null, dragSrc = null, view = "rarity";

  const q = () => qs[sel];
  const save = () => saveQuestions(qs);
  const tierIdx = (k) => TIERS.findIndex((t) => t.key === k);
  // An entry is "Label|alt|alt" with an optional "?" part meaning "not checked by Alec yet".
  const split = (entry) => {
    const p = entry.split("|").map((s) => s.trim()).filter(Boolean);
    return { label: p[0] || "", alts: p.slice(1).filter((x) => x !== "?"), unchecked: p.includes("?") };
  };
  const join = (label, alts, unchecked) => [label.trim(), ...alts.map((s) => s.trim()).filter(Boolean), ...(unchecked ? ["?"] : [])].join("|");
  const confirm = (entry) => { const s = split(entry); return join(s.label, s.alts, false); };
  const tierOptions = (cur) => TOP_FIRST.map((t) => `<option value="${t.key}"${t.key === cur ? " selected" : ""}>${tierName(t.key, view)} (${t.pts})</option>`).join("");
  const exists = (label) => TIERS.some((t) => q().answers[t.key].some((e) => split(e).label.toLowerCase() === label.toLowerCase()));
  const uncheckedCount = (x) => TIERS.reduce((a, t) => a + x.answers[t.key].filter(isUnchecked).length, 0);
  function arm(key, btn, label) {
    if (armed === key) { armed = null; return true; }
    armed = key; btn.textContent = label;
    setTimeout(() => { if (armed === key) { armed = null; render(); } }, 2500);
    return false;
  }

  function open() {
    qs = loadQuestions();
    sel = Math.max(0, Math.min(sel, qs.length - 1));
    chip = null;
    Ocean.setDepth(1800);
    $("ed-copykey").classList.toggle("hidden", !Store.get("alecion.ghkey", ""));
    App.show("editor");
    render();
  }

  // ---------- rendering ----------
  function renderList() {
    $("ed-questions").innerHTML = qs.map((x, i) => {
      const n = TIERS.reduce((a, t) => a + x.answers[t.key].length, 0), u = uncheckedCount(x);
      return `<li data-i="${i}" class="${i === sel ? "on" : ""}"><span>${x.featured ? '<span class="star">★</span> ' : ""}${esc(x.prompt || "(untitled)")}</span><small>${u ? `<span class="qmark">${u}?</span> ` : ""}${n}</small></li>`;
    }).join("") || `<li class="empty">No questions yet</li>`;
  }
  function chipHtml(a, rowKey) {
    const { label, alts, unchecked } = split(a.entry);
    const isSel = chip && chip.tier === a.src && chip.i === a.i;
    const r = tierIdx(rowKey);
    const hand = view === "fav" && isFavSet(q(), label);
    return `<div class="chip${isSel ? " sel" : ""}${unchecked ? " unchecked" : ""}" draggable="true" data-tier="${a.src}" data-i="${a.i}" data-row="${rowKey}" title="Click to edit · drag to move">
      ${unchecked ? '<button class="ok" title="Yes, this is right">✓</button>' : ""}<span>${hand ? "♥ " : ""}${esc(label)}</span>${alts.length ? `<em>+${alts.length}</em>` : ""}
      <button class="up" title="Higher" ${r >= TIERS.length - 1 ? "disabled" : ""}>▲</button><button class="dn" title="Lower" ${r <= 0 ? "disabled" : ""}>▼</button><button class="x" title="Delete">✕</button></div>`;
  }
  function render() {
    renderList();
    const d = $("ed-detail");
    if (!q()) { d.innerHTML = `<p class="hint">Make a question to get started.</p>`; return; }
    const misses = loadMisses()[q().id] || [];
    const board = boardFor(q(), view);
    const u = uncheckedCount(q());
    d.innerHTML = `
      <div class="ed-view">
        <button data-view="rarity" class="btn small ${view === "rarity" ? "gold" : "ghost"}">RARITY</button>
        <button data-view="fav" class="btn small ${view === "fav" ? "pink" : "ghost"}">♥ FAVOURITES</button>
      </div>
      <p class="hint">${view === "rarity"
        ? "<b>Rarity</b> is the normal game. Common answers go low, answers only you would say go high."
        : "<b>Favourites</b> mode: higher means you like it or do it more. Answers start flipped from Rarity. Anything you move here gets a ♥ and stays put."}</p>

      <label class="lbl">PROMPT</label>
      <input id="e-prompt" class="ed-input full" maxlength="90" value="${esc(q().prompt)}" placeholder="Name something Alec…">
      <label class="ed-check"><input type="checkbox" id="e-feat"${q().featured ? " checked" : ""}> Always include in the Daily Dive</label>

      ${view === "rarity" ? `
      <label class="lbl">ADD AN ANSWER</label>
      <div class="ed-row">
        <input id="e-new" class="ed-input" placeholder="answer (use | for other spellings)">
        <select id="e-newtier" class="ed-select">${tierOptions("reef")}</select>
        <button id="e-add" class="btn gold small">+ ADD</button>
      </div>` : ""}
      <p class="hint">✕ deletes · ▲▼ moves · drag between rows · click to edit spellings.${u ? ` Dashed answers with ✓ are my guesses (${u} left). Tick them if they're right, ✕ if not.` : ""}</p>
      ${u ? `<button id="e-okall" class="btn small">✓ ALL ${u} GUESSES ARE RIGHT</button>` : ""}
      ${view === "fav" && Object.keys(q().fav).length ? `<button id="e-favreset" class="btn ghost small">UNDO MY ♥ MOVES</button>` : ""}

      <div class="tiers">
        ${TOP_FIRST.map((t) => `
          <div class="trow" data-drop="${t.key}">
            <span class="pill" style="background:${t.color}">${tierName(t.key, view)}<small>${t.pts} PTS</small></span>
            <div class="chips">${board[t.key].map((a) => chipHtml(a, t.key)).join("") || '<span class="empty">drop answers here</span>'}</div>
          </div>`).join("")}
        ${view === "rarity" ? `
        <div class="trow misses">
          <span class="pill" style="background:var(--bad);color:#fff">MISSED<small>PLAYER GUESSES</small></span>
          <div class="chips">${misses.map((m, i) => `<div class="chip miss${chip && chip.tier === "miss" && chip.i === i ? " sel" : ""}" draggable="true" data-tier="miss" data-i="${i}" title="Drag onto a tier to add it"><span>${esc(m)}</span>&nbsp;</div>`).join("") || '<span class="empty">Guesses that weren\'t on the board show up here. Drag them in to accept them.</span>'}
          ${misses.length ? '<button id="e-clearmiss" class="btn ghost small">CLEAR</button>' : ""}</div>
        </div>` : ""}
      </div>
      <div id="chip-edit"></div>
      <div class="ed-foot">
        <button id="e-test" class="btn small">▶ TEST THIS QUESTION${view === "fav" ? " (FAVOURITES)" : ""}</button>
        <button id="e-del" class="btn danger small">DELETE QUESTION</button>
      </div>`;
    renderChipEdit();
  }
  function renderChipEdit() {
    const box = $("chip-edit");
    if (!chip) { box.innerHTML = ""; return; }
    if (chip.tier === "miss") {
      const m = (loadMisses()[q().id] || [])[chip.i];
      if (m == null) { chip = null; box.innerHTML = ""; return; }
      box.innerHTML = `<div class="chip-edit">
        <label class="lbl">MISSED GUESS</label>
        <div class="ed-row"><input id="ce-label" class="ed-input" value="${esc(m)}"><select id="ce-tier" class="ed-select">${tierOptions("reef")}</select></div>
        <button id="ce-accept" class="btn gold small">✓ ADD TO BOARD</button>
        <button id="ce-dismiss" class="btn ghost small">DISMISS</button>
        <button id="ce-close" class="btn ghost small">CLOSE</button></div>`;
      return;
    }
    const entry = q().answers[chip.tier][chip.i];
    if (entry == null) { chip = null; box.innerHTML = ""; return; }
    const { label, alts } = split(entry);
    const cur = view === "fav" ? favTierOf(q(), chip.tier, label) : chip.tier;
    box.innerHTML = `<div class="chip-edit">
      <label class="lbl">ANSWER</label>
      <input id="ce-label" class="ed-input full" value="${esc(label)}">
      <label class="lbl" style="margin-top:12px">ALSO ACCEPT (COMMA SEPARATED)</label>
      <input id="ce-alts" class="ed-input full" value="${esc(alts.join(", "))}" placeholder="nicknames, short forms, common misspellings">
      <div class="ed-row" style="margin-top:12px">
        <select id="ce-tier" class="ed-select">${tierOptions(cur)}</select>
        <button id="ce-done" class="btn gold small">✓ DONE</button>
        <button id="ce-delete" class="btn danger small">DELETE</button>
      </div></div>`;
  }

  // ---------- actions ----------
  function addAnswer(tier, entry) {
    const { label } = split(entry);
    if (!label) return false;
    if (exists(label)) { toast("ALREADY ON THE BOARD"); return false; }
    q().answers[tier].push(entry.replace(/\|\?$/, ""));
    save();
    return true;
  }
  function removeAnswer(src, i) {
    const [e] = q().answers[src].splice(i, 1);
    if (e) delete q().fav[favKey(split(e).label)];
    chip = null; save(); render();
  }
  // Move an answer to another row in the current view.
  function move(src, i, toKey) {
    if (src === "miss") {
      const all = loadMisses(), list = all[q().id] || [];
      const [m] = list.splice(i, 1);
      if (m == null) return;
      if (addAnswer(toKey, m)) { saveMisses(all); toast(`ADDED TO ${tierName(toKey, "rarity")}`); }
      chip = null;
      return render();
    }
    const entry = q().answers[src][i];
    if (entry == null) return;
    const label = split(entry).label;
    if (view === "fav") {
      q().fav[favKey(label)] = toKey;
    } else if (src !== toKey) {
      q().answers[src].splice(i, 1);
      q().answers[toKey].push(entry);
      if (chip && chip.tier === src && chip.i === i) chip = { tier: toKey, i: q().answers[toKey].length - 1 };
      else chip = null;
    }
    save();
    render();
  }
  function commitChip() {
    if (!chip || chip.tier === "miss") return;
    const old = split(q().answers[chip.tier][chip.i]);
    const label = $("ce-label").value, alts = $("ce-alts").value.split(",");
    if (!label.trim()) return;
    q().answers[chip.tier][chip.i] = join(label, alts, false); // editing it counts as checking it
    const oldKey = favKey(old.label), newKey = favKey(label);
    if (oldKey !== newKey && q().fav[oldKey]) { q().fav[newKey] = q().fav[oldKey]; delete q().fav[oldKey]; }
    const target = $("ce-tier").value;
    save();
    const cur = view === "fav" ? favTierOf(q(), chip.tier, label) : chip.tier;
    if (target !== cur) move(chip.tier, chip.i, target); else render();
  }

  // ---------- events ----------
  $("ed-back").onclick = () => App.home();
  $("ed-questions").addEventListener("click", (e) => {
    const li = e.target.closest("li[data-i]"); if (!li) return;
    sel = +li.dataset.i; chip = null; render();
  });
  $("ed-new").onclick = () => {
    qs.push(fixQuestion({ prompt: "" })); sel = qs.length - 1; chip = null; save(); render();
    $("e-prompt").focus();
  };
  // ---------- publish straight to GitHub ----------
  const API = "https://api.github.com/repos/alecscappa/alecion/contents/questions.js";
  const toB64 = (txt) => { const b = new TextEncoder().encode(txt); let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); };
  async function publish() {
    const key = Store.get("alecion.ghkey", "");
    if (!key) { $("ed-key").classList.remove("hidden"); $("key-input").focus(); return; }
    const btn = $("ed-publish");
    btn.disabled = true; btn.textContent = "PUBLISHING…";
    try {
      const headers = { Authorization: "Bearer " + key, Accept: "application/vnd.github+json" };
      const cur = await fetch(API + "?ref=main", { headers, cache: "no-store" });
      if (cur.status === 401 || cur.status === 403 || cur.status === 404) throw new Error("key");
      const { sha } = await cur.json();
      const txt = "// Saved from the Alecion editor.\nwindow.DEFAULT_QUESTIONS = " + JSON.stringify(qs, null, 2) + ";\n";
      const put = await fetch(API, { method: "PUT", headers, body: JSON.stringify({ message: "Update questions from the editor", content: toB64(txt), sha, branch: "main" }) });
      if (put.status === 401 || put.status === 403 || put.status === 404) throw new Error("key");
      if (!put.ok) throw new Error("net");
      toast("PUBLISHED! LIVE IN ABOUT A MINUTE");
    } catch (err) {
      if (err.message === "key") {
        Store.del("alecion.ghkey");
        $("ed-key").classList.remove("hidden");
        toast("THAT KEY DIDN'T WORK. MAKE A NEW ONE");
      } else toast("COULDN'T PUBLISH. CHECK YOUR INTERNET AND TRY AGAIN");
    }
    btn.disabled = false; btn.textContent = "⬆ PUBLISH";
  }
  $("ed-publish").onclick = publish;
  // Copy the saved key so it can be pasted into another browser.
  $("ed-copykey").onclick = () => {
    const k = Store.get("alecion.ghkey", "");
    if (!k) return;
    const ok = () => toast("KEY COPIED. PASTE IT IN YOUR OTHER BROWSER");
    navigator.clipboard.writeText(k).then(ok, () => toast("COULDN'T COPY. TRY AGAIN"));
  };
  $("key-save").onclick = () => {
    const k = $("key-input").value.trim();
    if (!/^(github_pat_|ghp_)/.test(k)) return toast("PASTE THE KEY THAT STARTS WITH github_pat_");
    Store.set("alecion.ghkey", k);
    $("key-input").value = "";
    $("ed-key").classList.add("hidden");
    publish();
  };
  $("key-cancel").onclick = () => $("ed-key").classList.add("hidden");
  $("ed-reset").onclick = (e) => {
    if (!arm("reset", e.target, "SURE? CLICK AGAIN")) return;
    resetQuestions(); qs = loadQuestions(); sel = 0; chip = null; render(); toast("CHANGES UNDONE");
    e.target.textContent = "UNDO ALL CHANGES";
  };

  const d = $("ed-detail");
  d.addEventListener("input", (e) => {
    if (e.target.id === "e-prompt") { q().prompt = e.target.value; save(); renderList(); }
  });
  d.addEventListener("change", (e) => {
    if (e.target.id === "e-feat") { q().featured = e.target.checked; save(); renderList(); }
    if (e.target.id === "ce-tier" && chip && chip.tier !== "miss") commitChip();
  });
  d.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    if (e.target.id === "e-new") { e.preventDefault(); $("e-add").click(); }
    if (e.target.id === "ce-label" || e.target.id === "ce-alts") { e.preventDefault(); chip && chip.tier === "miss" ? $("ce-accept").click() : commitChip(); }
  });
  d.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    const id = btn ? btn.id : "";
    if (btn && btn.dataset.view) { view = btn.dataset.view; chip = null; return render(); }
    if (id === "e-add") {
      const tier = $("e-newtier").value;
      if (addAnswer(tier, $("e-new").value)) { render(); $("e-newtier").value = tier; $("e-new").focus(); }
      return;
    }
    if (id === "e-okall") { TIERS.forEach((t) => (q().answers[t.key] = q().answers[t.key].map(confirm))); save(); return render(); }
    if (id === "e-favreset") { q().fav = {}; save(); return render(); }
    if (id === "e-test") { if (!playable(q())) return toast("ADD A PROMPT AND ANSWERS FIRST"); return App.start(view === "fav" ? "testfav" : "test", [q()]); }
    if (id === "e-del") {
      if (!arm("del", btn, "SURE? CLICK AGAIN")) return;
      qs.splice(sel, 1); sel = Math.max(0, sel - 1); chip = null; save(); render(); return;
    }
    if (id === "e-clearmiss") { const m = loadMisses(); delete m[q().id]; saveMisses(m); chip = null; render(); return; }
    if (id === "ce-done") return commitChip();
    if (id === "ce-close") { chip = null; return render(); }
    if (id === "ce-delete") return removeAnswer(chip.tier, chip.i);
    if (id === "ce-accept") {
      const all = loadMisses(), list = all[q().id] || [];
      if (addAnswer($("ce-tier").value, $("ce-label").value)) { list.splice(chip.i, 1); saveMisses(all); chip = null; render(); toast("ADDED"); }
      return;
    }
    if (id === "ce-dismiss") { const all = loadMisses(); (all[q().id] || []).splice(chip.i, 1); saveMisses(all); chip = null; return render(); }

    const c = e.target.closest(".chip"); if (!c) return;
    const src = c.dataset.tier, i = +c.dataset.i, row = c.dataset.row;
    if (btn && btn.classList.contains("x")) return removeAnswer(src, i);
    if (btn && btn.classList.contains("ok")) { q().answers[src][i] = confirm(q().answers[src][i]); save(); return render(); }
    if (btn && (btn.classList.contains("up") || btn.classList.contains("dn"))) {
      const to = TIERS[tierIdx(row) + (btn.classList.contains("up") ? 1 : -1)];
      if (to) move(src, i, to.key);
      return;
    }
    chip = chip && chip.tier === src && chip.i === i ? null : { tier: src, i };
    render();
    const l = $("ce-label"); if (l) l.focus();
  });

  // drag & drop
  d.addEventListener("dragstart", (e) => {
    const c = e.target.closest && e.target.closest(".chip"); if (!c) return;
    dragSrc = { tier: c.dataset.tier, i: +c.dataset.i };
    c.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    try { e.dataTransfer.setData("text/plain", "chip"); } catch (err) {}
  });
  d.addEventListener("dragend", () => { dragSrc = null; d.querySelectorAll(".dragging,.over").forEach((x) => x.classList.remove("dragging", "over")); });
  d.addEventListener("dragover", (e) => {
    const row = e.target.closest("[data-drop]"); if (!row || !dragSrc) return;
    e.preventDefault();
    d.querySelectorAll(".trow.over").forEach((x) => x !== row && x.classList.remove("over"));
    row.classList.add("over");
  });
  d.addEventListener("dragleave", (e) => { const row = e.target.closest("[data-drop]"); if (row && !row.contains(e.relatedTarget)) row.classList.remove("over"); });
  d.addEventListener("drop", (e) => {
    const row = e.target.closest("[data-drop]"); if (!row || !dragSrc) return;
    e.preventDefault();
    const src = dragSrc; dragSrc = null;
    move(src.tier, src.i, row.dataset.drop);
  });

  return { open };
})();
