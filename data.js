// Shared data helpers: tiers, storage, answer matching, daily picks.
window.TIERS = [
  { key: "stupid",   name: "ARE YOU STUPID?", pts: -10, color: "#ff4d6d", emoji: "🤡", blurb: "Typing it is bad enough. Pressing enter costs you." },
  { key: "shallows", name: "SHALLOWS",     pts: 10,  color: "#8be06c", emoji: "🐚", blurb: "The obvious one" },
  { key: "smarty",   name: "SMART ALEC",   pts: 15,  color: "#ffd166", emoji: "🤓", blurb: "Trying to be clever… like everyone" },
  { key: "reef",     name: "REEF",         pts: 30,  color: "#4cc9f0", emoji: "🐠", blurb: "Solid pick" },
  { key: "rare",     name: "RARE",         pts: 60,  color: "#b388ff", emoji: "🐙", blurb: "Not many say this" },
  { key: "deep",     name: "DEEP CUT",     pts: 85,  color: "#ff6bd6", emoji: "🦑", blurb: "Almost nobody says this" },
  { key: "alec",     name: "ALECION",pts: 100, color: "#ffb703", emoji: "🐋", blurb: "The one answer only Alec would give" },
];
window.TIER = Object.fromEntries(TIERS.map((t) => [t.key, t]));

window.Store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const KEY_Q = "alecillion.questions.v3";
const KEY_MISS = "alecillion.misses.v2";

function fixQuestion(q) {
  q.answers = q.answers || {};
  TIERS.forEach((t) => { if (!Array.isArray(q.answers[t.key])) q.answers[t.key] = []; });
  if (!q.id) q.id = "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  q.prompt = q.prompt || "";
  if (!q.fav || typeof q.fav !== "object") q.fav = {};
  return q;
}
window.loadQuestions = () => {
  const saved = Store.get(KEY_Q, null);
  const src = Array.isArray(saved) && saved.length ? saved : DEFAULT_QUESTIONS;
  return JSON.parse(JSON.stringify(src)).map(fixQuestion);
};
window.saveQuestions = (qs) => Store.set(KEY_Q, qs);
window.resetQuestions = () => Store.del(KEY_Q);
window.fixQuestion = fixQuestion;

window.loadMisses = () => Store.get(KEY_MISS, {});
window.saveMisses = (m) => Store.set(KEY_MISS, m);
window.logMiss = (qid, guess) => {
  const m = loadMisses();
  const list = (m[qid] = m[qid] || []);
  const g = guess.trim().slice(0, 60);
  if (g && !list.some((x) => x.toLowerCase() === g.toLowerCase())) list.unshift(g);
  m[qid] = list.slice(0, 60);
  saveMisses(m);
};

// ---------- matching ----------
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^a-z0-9 ]+/g, " ")
  .replace(/\s+/g, " ").trim().replace(/^(a|an|the|to) (?=.)/, "");
const stemWord = (w) => (w.length > 4 ? w.replace(/ing$/, "").replace(/(es|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w);
const stem = (s) => s.split(" ").map(stemWord).join(" ");
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}
window.answerLabel = (entry) => entry.split("|")[0].trim();
// Returns { tier, text } or null.
window.matchAnswer = (q, guess) => {
  const g = norm(guess);
  if (!g) return null;
  const gs = stem(g), padded = " " + gs + " ";
  let best = null, bestScore = 0;
  for (const t of TIERS) {
    for (const entry of q.answers[t.key]) {
      for (const part of entry.split("|")) {
        const c = norm(part);
        if (!c) continue;
        const cs = stem(c);
        let score = 0;
        const tolFor = (L) => (L >= 12 ? 3 : L >= 8 ? 2 : L >= 5 ? 1 : 0);
        const tol = tolFor(c.length), tolWhole = tolFor(Math.min(c.length, g.length));
        const squash = (x) => x.replace(/ /g, "");
        if (cs === gs || c === g || squash(cs) === squash(gs)) score = 1000;
        else if (tolWhole) {
          const d = lev(squash(gs), squash(cs));
          if (d <= tolWhole) score = 500 - d;
        }
        if (!score && c.length >= 4 && padded.includes(" " + cs + " ")) score = 100 + c.length;
        if (!score && tol) {
          // typo inside a longer guess, e.g. "reading mobi dik"
          const gw = gs.split(" "), n = cs.split(" ").length;
          for (let k = 0; k + n <= gw.length && !score; k++) {
            const d = lev(squash(gw.slice(k, k + n).join(" ")), squash(cs));
            if (d <= tol) score = 90 - d;
          }
        }
        if (score > bestScore) { bestScore = score; best = { tier: t.key, text: answerLabel(entry) }; }
      }
    }
  }
  if (best) return best;

  // Part of an answer: "meditation" → "Meditation videos". Every real word typed must be in the answer.
  const gWords = gs.split(" ").filter((w) => !STOP.has(w));
  const content = gWords.filter((w) => !GENERIC.has(w));
  const wordEq = (a, b) => a === b || (a.length >= 5 && lev(a, b) <= (a.length >= 8 ? 2 : 1));
  let anyHasGeneric = null;
  for (const t of TIERS) {
    for (const entry of q.answers[t.key]) {
      for (const part of entry.split("|")) {
        const cw = stem(norm(part)).split(" ");
        if (!anyHasGeneric) anyHasGeneric = gWords.find((w) => GENERIC.has(w) && cw.includes(w));
        if (!content.length || !gWords.every((w) => cw.some((x) => wordEq(w, x)))) continue;
        const score = 60 - (cw.length - gWords.length);
        if (score > bestScore) { bestScore = score; best = { tier: t.key, text: answerLabel(entry), partial: true }; }
      }
    }
  }
  if (best) return best;

  // Just the type of thing ("videos", "games") when an answer mentions it → the most common tier.
  if (!content.length && anyHasGeneric) {
    const word = g.split(" ").find((w) => stemWord(w) === anyHasGeneric) || anyHasGeneric;
    return { tier: "shallows", text: word[0].toUpperCase() + word.slice(1), implicit: true };
  }
  return null;
};
// Words that don't count on their own when matching part of an answer (already stemmed).
const STOP = new Set("play watch do doe go his her my me i with on in at of and for by some a an the to like lov love about him he alec mak make get got really just".split(" "));
const GENERIC = new Set("video vid game book movie film show music song stuff thing content stream tv serie series podcast channel clip short vlog tutorial documentary documentarie".split(" "));

// ---------- daily ----------
function hash(str) { let h = 1779033703; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353), (h = (h << 13) | (h >>> 19)); return h >>> 0; }
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
window.shuffle = (arr, r = Math.random) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
window.playable = (q) => q.prompt.trim() && TIERS.some((t) => q.answers[t.key].length);
window.pickDaily = (all, dateStr, n) => {
  const r = rng(hash(dateStr));
  const pool = all.filter(playable);
  const feat = pool.filter((q) => q.featured);
  const rest = shuffle(pool.filter((q) => !q.featured), r);
  return shuffle(feat.slice(0, n), r).concat(rest).slice(0, n);
};

// ---------- favourites mode ----------
// Same answers, but points go to what Alec likes / does the most.
// By default the rarity tiers are flipped; Alec can set any answer by hand (q.fav).
window.FAV_NAMES = { stupid: "ARE YOU STUPID?", shallows: "NOT REALLY", smarty: "SMART ALEC", reef: "SOMETIMES", rare: "LIKES IT", deep: "LOVES IT", alec: "ALEC'S FAVOURITE" };
const FLIP = { stupid: "stupid", smarty: "smarty", shallows: "alec", reef: "deep", rare: "rare", deep: "reef", alec: "shallows" };
window.favKey = (label) => label.trim().toLowerCase();
window.favTierOf = (q, rarityTier, label) => (q.fav && q.fav[favKey(label)]) || FLIP[rarityTier];
window.isFavSet = (q, label) => !!(q.fav && q.fav[favKey(label)]);
window.tierFor = (q, m, view) => (view === "fav" && !m.implicit ? favTierOf(q, m.tier, m.text) : m.tier);
window.tierName = (key, view) => (view === "fav" ? FAV_NAMES[key] : TIER[key].name);
// All answers grouped by tier for a view: { tierKey: [{ entry, src, i }] }
window.boardFor = (q, view) => {
  const b = Object.fromEntries(TIERS.map((t) => [t.key, []]));
  TIERS.forEach((t) => q.answers[t.key].forEach((entry, i) => {
    b[view === "fav" ? favTierOf(q, t.key, answerLabel(entry)) : t.key].push({ entry, src: t.key, i });
  }));
  return b;
};
window.isUnchecked = (entry) => entry.split("|").some((p) => p.trim() === "?");
