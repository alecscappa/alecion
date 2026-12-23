// Question editor: make questions, add answers, drag them between rarity tiers.
window.Editor = (() => {
  const $ = (id) => document.getElementById(id);
  const { esc, pill, toast } = App;
  const RARE_FIRST = TIERS.slice().reverse();
  let qs = [], sel = 0, chip = null, armed = null, dragSrc = null;

  const q = () => qs[sel];
  const save = () => saveQuestions(qs);
  const tierIdx = (k) => TIERS.findIndex((t) => t.key === k);
  const split = (entry) => { const p = entry.split("|").map((s) => s.trim()).filter(Boolean); return { label: p[0] || "", alts: p.slice(1) }; };
  const join = (label, alts) => [label.trim(), ...alts.map((s) => s.trim()).filter(Boolean)].join("|");
  const tierOptions = (cur) => RARE_FIRST.map((t) => `<option value="${t.key}"${t.key === cur ? " selected" : ""}>${t.name} (${t.pts})</option>`).join("");
  const exists = (label) => TIERS.some((t) => q().answers[t.key].some((e) => split(e).label.toLowerCase() === label.toLowerCase()));
  function arm(key, btn, label) {
    if (armed === key) { armed = null; return true; }
    armed = key; btn.textContent = label;
    setTimeout(() => { if (armed === key) { armed = null; render(); } }, 2500);
    return false;
  }

  function open() {
    qs = loadQuestions();
    sel = Math.min(sel, qs.length - 1);
    chip = null;
    Ocean.setDepth(1800);
    App.show("editor");
    render();
  }

  // ---------- rendering ----------
  function renderList() {
    $("ed-questions").innerHTML = qs.map((x, i) => {
      const n = TIERS.reduce((a, t) => a + x.answers[t.key].length, 0);
      return `<li data-i="${i}" class="${i === sel ? "on" : ""}"><span>${x.featured ? '<span class="star">★</span> ' : ""}${esc(x.prompt || "(untitled)")}</span><small>${n}</small></li>`;
    }).join("") || `<li class="empty">No questions yet</li>`;
  }
  function chipHtml(entry, tier, i) {
    const { label, alts } = split(entry);
    const isSel = chip && chip.tier === tier && chip.i === i;
    const t = tierIdx(tier);
    return `<div class="chip${isSel ? " sel" : ""}" draggable="true" data-tier="${tier}" data-i="${i}" title="Click to edit · drag to move">
      <span>${esc(label)}</span>${alts.length ? `<em>+${alts.length}</em>` : ""}
      <button class="up" title="Rarer" ${t >= TIERS.length - 1 ? "disabled" : ""}>▲</button><button class="dn" title="More common" ${t <= 0 ? "disabled" : ""}>▼</button></div>`;
  }
  function render() {
    renderList();
    const d = $("ed-detail");
    if (!q()) { d.innerHTML = `<p class="hint">Make a question to get started.</p>`; return; }
    const misses = loadMisses()[q().id] || [];
    d.innerHTML = `
      <label class="lbl">PROMPT</label>
      <input id="e-prompt" class="ed-input full" maxlength="90" value="${esc(q().prompt)}" placeholder="Name something Alec…">
      <label class="ed-check"><input type="checkbox" id="e-feat"${q().featured ? " checked" : ""}> Always include in the Daily Dive</label>

      <label class="lbl">ADD AN ANSWER</label>
      <div class="ed-row">
        <input id="e-new" class="ed-input" placeholder="answer (use | for other spellings)">
        <select id="e-newtier" class="ed-select">${tierOptions("shallows")}</select>
        <button id="e-add" class="btn gold small">+ ADD</button>
      </div>
      <p class="hint">Drag answers between depths, or tap ▲ rarer / ▼ more common. Click one to edit its spellings.</p>

      <div class="tiers">
        ${RARE_FIRST.map((t) => `
          <div class="trow" data-drop="${t.key}">
            <span class="pill" style="background:${t.color}">${t.name}<small>${t.pts} PTS</small></span>
            <div class="chips">${q().answers[t.key].map((e, i) => chipHtml(e, t.key, i)).join("") || '<span class="empty">drop answers here</span>'}</div>
          </div>`).join("")}
        <div class="trow misses">
          <span class="pill" style="background:var(--bad);color:#fff">MISSED<small>PLAYER GUESSES</small></span>
          <div class="chips">${misses.map((m, i) => `<div class="chip miss${chip && chip.tier === "miss" && chip.i === i ? " sel" : ""}" draggable="true" data-tier="miss" data-i="${i}" title="Drag onto a tier to add it"><span>${esc(m)}</span>&nbsp;</div>`).join("") || '<span class="empty">Guesses that weren\'t on the board show up here — drag them in to accept them.</span>'}
          ${misses.length ? '<button id="e-clearmiss" class="btn ghost small">CLEAR</button>' : ""}</div>
        </div>
      </div>
      <div id="chip-edit"></div>
      <div class="ed-foot">
        <button id="e-test" class="btn small">▶ TEST THIS QUESTION</button>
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
        <div class="ed-row"><input id="ce-label" class="ed-input" value="${esc(m)}"><select id="ce-tier" class="ed-select">${tierOptions("shallows")}</select></div>
        <button id="ce-accept" class="btn gold small">✓ ADD TO BOARD</button>
        <button id="ce-dismiss" class="btn ghost small">DISMISS</button>
        <button id="ce-close" class="btn ghost small">CLOSE</button></div>`;
      return;
    }
    const entry = q().answers[chip.tier][chip.i];
    if (entry == null) { chip = null; box.innerHTML = ""; return; }
    const { label, alts } = split(entry);
    box.innerHTML = `<div class="chip-edit">
      <label class="lbl">ANSWER</label>
      <input id="ce-label" class="ed-input full" value="${esc(label)}">
      <label class="lbl" style="margin-top:12px">ALSO ACCEPT (COMMA SEPARATED)</label>
      <input id="ce-alts" class="ed-input full" value="${esc(alts.join(", "))}" placeholder="nicknames, short forms, common misspellings">
      <div class="ed-row" style="margin-top:12px">
        <select id="ce-tier" class="ed-select">${tierOptions(chip.tier)}</select>
        <button id="ce-done" class="btn gold small">✓ DONE</button>
        <button id="ce-delete" class="btn danger small">DELETE</button>
      </div></div>`;
  }

  // ---------- actions ----------
  function addAnswer(tier, entry) {
    const { label } = split(entry);
    if (!label) return false;
    if (exists(label)) { toast("ALREADY ON THE BOARD"); return false; }
    q().answers[tier].push(entry);
    save();
    return true;
  }
  function move(fromTier, i, toTier) {
    if (fromTier === "miss") {
      const all = loadMisses(), list = all[q().id] || [];
      const [m] = list.splice(i, 1);
      if (m == null) return;
      if (addAnswer(toTier, m)) { saveMisses(all); toast(`ADDED TO ${TIER[toTier].name}`); }
      chip = null;
    } else {
      if (fromTier === toTier) return;
      const [e] = q().answers[fromTier].splice(i, 1);
      q().answers[toTier].push(e);
      save();
      chip = chip && chip.tier === fromTier && chip.i === i ? { tier: toTier, i: q().answers[toTier].length - 1 } : null;
    }
    render();
  }
  function commitChip() {
    if (!chip || chip.tier === "miss") return;
    const label = $("ce-label").value, alts = $("ce-alts").value.split(",");
    if (!label.trim()) return;
    q().answers[chip.tier][chip.i] = join(label, alts);
    const newTier = $("ce-tier").value;
    save();
    if (newTier !== chip.tier) move(chip.tier, chip.i, newTier); else render();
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
  $("ed-export").onclick = () => {
    const txt = "// Exported from the Alecion editor — replace questions.js with this file to make it permanent.\nwindow.DEFAULT_QUESTIONS = " + JSON.stringify(qs, null, 2) + ";\n";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([txt], { type: "text/javascript" }));
    a.download = "questions.js"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("DOWNLOADED questions.js");
  };
  $("ed-import").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try {
      const txt = await f.text();
      const json = txt.slice(txt.indexOf("["), txt.lastIndexOf("]") + 1);
      const arr = JSON.parse(json);
      if (!Array.isArray(arr)) throw 0;
      qs = arr.map(fixQuestion); sel = 0; chip = null; save(); render();
      toast(`IMPORTED ${qs.length} QUESTIONS`);
    } catch (err) { toast("COULDN'T READ THAT FILE"); }
  };
  $("ed-reset").onclick = (e) => {
    if (!arm("reset", e.target, "SURE? CLICK AGAIN")) return;
    resetQuestions(); qs = loadQuestions(); sel = 0; chip = null; render(); toast("BACK TO DEFAULTS");
    e.target.textContent = "RESET";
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
    const id = e.target.id;
    if (id === "e-add") {
      const inp = $("e-new"), tier = $("e-newtier").value;
      if (addAnswer(tier, inp.value)) { render(); $("e-newtier").value = tier; $("e-new").focus(); }
      return;
    }
    if (id === "e-test") { if (!playable(q())) return toast("ADD A PROMPT AND ANSWERS FIRST"); return App.start("test", [q()]); }
    if (id === "e-del") {
      if (!arm("del", e.target, "SURE? CLICK AGAIN")) return;
      qs.splice(sel, 1); sel = Math.max(0, sel - 1); chip = null; save(); render(); return;
    }
    if (id === "e-clearmiss") { const m = loadMisses(); delete m[q().id]; saveMisses(m); chip = null; render(); return; }
    if (id === "ce-done") return commitChip();
    if (id === "ce-close") { chip = null; return render(); }
    if (id === "ce-delete") { q().answers[chip.tier].splice(chip.i, 1); save(); chip = null; return render(); }
    if (id === "ce-accept") {
      const all = loadMisses(), list = all[q().id] || [];
      if (addAnswer($("ce-tier").value, $("ce-label").value)) { list.splice(chip.i, 1); saveMisses(all); chip = null; render(); toast("ADDED"); }
      return;
    }
    if (id === "ce-dismiss") { const all = loadMisses(); (all[q().id] || []).splice(chip.i, 1); saveMisses(all); chip = null; return render(); }

    const c = e.target.closest(".chip"); if (!c) return;
    const tier = c.dataset.tier, i = +c.dataset.i;
    if (e.target.classList.contains("up") || e.target.classList.contains("dn")) {
      const to = TIERS[tierIdx(tier) + (e.target.classList.contains("up") ? 1 : -1)];
      if (to) move(tier, i, to.key);
      return;
    }
    chip = chip && chip.tier === tier && chip.i === i ? null : { tier, i };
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
