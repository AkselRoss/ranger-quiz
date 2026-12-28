/* Rangér Det! – quiz game.
 * One page, two roles:
 *   #host        -> Quizmaster/TV. Owns the game state, saves it in this browser.
 *   ?room=CODE   -> Team phone. Connects straight to the TV browser via PeerJS.
 */
(() => {
  "use strict";

  const QUIZZES = window.QUIZZES;
  const PEER_PREFIX = "rangerdet-quiz-v1-";
  const STORE_KEY = "rangerdet-host-state-v2";
  const REVEAL_MS = 1500;
  const COUNTDOWN_OPTIONS = [0, 10, 15, 20, 30, 45, 60]; // 0 = off
  const COUNTDOWN_DEFAULT = 15; // seconds the other teams get after the first team locks
  const MIN_TEAMS = 2, MAX_TEAMS = 8;
  const POINTS = { exact: 3, near: 1, perfect: 5 };
  const COLORS = [
    { hex: "#ff6b6b", name: "Rød" },
    { hex: "#ffa94d", name: "Orange" },
    { hex: "#ffd93d", name: "Gul" },
    { hex: "#6bcb77", name: "Grøn" },
    { hex: "#5c9dff", name: "Blå" },
    { hex: "#c39bff", name: "Lilla" }
  ];
  const TEAM_COLORS = ["#ffc93c", "#4cd7f5", "#ff7eb6", "#a3f06b", "#b69cff", "#ff9f5a", "#5eead4", "#f0abfc"];
  const teamColor = (id) => TEAM_COLORS[(parseInt(id.slice(1), 10) - 1) % TEAM_COLORS.length];

  // ---------------------------------------------------------------- helpers
  const $ = (id) => document.getElementById(id);
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "style") el.style.cssText = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  function imgStyle(id, extra = "") {
    return `background-image:url("img/${id}.jpg");background-position:center 30%;${extra}`;
  }
  function show(sectionId) {
    for (const id of ["start", "host", "phone"]) $(id).classList.toggle("hidden", id !== sectionId);
  }
  function randomCode() {
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    return Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
  }
  // Seeded shuffle so the TV and phones always agree on the card order
  function shuffled(items, seedText) {
    let seed = 0;
    for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.every((it, i) => it.id === items[i].id)) arr.push(arr.shift()); // never show the answer
    return arr;
  }
  function roundCards(code, quizId, q) {
    return shuffled(q.items, code + ":" + quizId + ":" + q.id).map((it, i) => ({
      id: it.id, name: it.name, color: COLORS[i].hex, colorName: COLORS[i].name
    }));
  }
  // Scoring: 3 for exact spot, 1 for one spot off, +5 for a perfect ranking
  function score(order, q) {
    const per = {};
    let base = 0;
    q.items.forEach((it, correctIdx) => {
      const placed = order ? order.indexOf(it.id) : -1;
      const diff = placed < 0 ? 99 : Math.abs(placed - correctIdx);
      const pts = diff === 0 ? POINTS.exact : diff === 1 ? POINTS.near : 0;
      per[it.id] = { placed: placed < 0 ? null : placed + 1, pts };
      base += pts;
    });
    const perfect = !!order && q.items.every((it, i) => order[i] === it.id);
    const bonus = perfect ? POINTS.perfect : 0;
    return { per, base, bonus, total: base + bonus, answered: !!order };
  }
  function validOrder(order, q) {
    const ids = q.items.map((i) => i.id);
    return Array.isArray(order) && order.length === ids.length && ids.every((id) => order.includes(id));
  }
  function confetti() {
    const box = $("confetti");
    box.innerHTML = "";
    const cols = COLORS.map((c) => c.hex).concat(TEAM_COLORS, ["#ffffff"]);
    for (let i = 0; i < 160; i++) {
      box.append(h("i", {
        style: `left:${Math.random() * 100}vw;background:${cols[i % cols.length]};` +
          `animation-duration:${2.5 + Math.random() * 3}s;animation-delay:${Math.random() * 1.5}s;` +
          `transform:rotate(${Math.random() * 360}deg)`
      }));
    }
    setTimeout(() => (box.innerHTML = ""), 7500);
  }
  function badge(team, extraClass = "") {
    return h("span", { class: "badge " + extraClass, style: `background:${team.color}` }, team.id.slice(1));
  }

  // ======================================================================
  //  QUIZMASTER / TV
  // ======================================================================
  function startHost() {
    show("host");
    let S = loadState() || newState();
    let peer = null;
    const conns = new Set();
    let revealTimer = null;

    function makeTeams(n, oldTeams = []) {
      return Array.from({ length: n }, (_, i) => {
        const id = "t" + (i + 1);
        const old = oldTeams.find((t) => t.id === id);
        return { id, name: old ? old.name : `Hold ${i + 1}` };
      });
    }
    function newState() {
      return {
        code: randomCode(),
        quizId: QUIZZES[0].id,
        countdown: COUNTDOWN_DEFAULT, // set in the lobby; 0 = no countdown
        teams: makeTeams(2),
        phase: "lobby", // lobby | ranking | reveal | final
        round: 0,
        subs: {},       // teamId -> locked order
        drafts: {},     // teamId -> current order on the phone (for auto-lock)
        deadline: null, // ms timestamp when the countdown ends
        timeUp: false,
        step: 0,        // reveal progress 0..6
        results: []     // per round: { teamId: score }
      };
    }
    function loadState() {
      try {
        const s = JSON.parse(localStorage.getItem(STORE_KEY));
        if (!(s && Array.isArray(s.teams) && QUIZZES.some((q) => q.id === s.quizId))) return null;
        if (typeof s.countdown !== "number") s.countdown = COUNTDOWN_DEFAULT;
        return s;
      } catch { return null; }
    }
    function save() { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }

    const quiz = () => QUIZZES.find((q) => q.id === S.quizId) || QUIZZES[0];
    const cats = () => quiz().categories;
    const cur = () => cats()[S.round];
    const teamsFull = () => S.teams.map((t) => ({ ...t, color: teamColor(t.id) }));
    const ids = () => S.teams.map((t) => t.id);

    function totals(includeCurrent = true) {
      const t = Object.fromEntries(ids().map((id) => [id, 0]));
      S.results.forEach((res, r) => {
        if (!res) return;
        if (!includeCurrent && r === S.round && S.phase === "reveal" && S.step < 6) return;
        for (const id of ids()) t[id] += res[id] ? res[id].total : 0;
      });
      return t;
    }
    function connectedTeams() {
      const on = {};
      for (const c of conns) if (c.open && c.team) on[c.team] = true;
      return on;
    }
    const allLocked = () => ids().every((id) => S.subs[id]);
    const remainingMs = () => (S.deadline ? Math.max(0, S.deadline - Date.now()) : null);
    const baseUrl = () => location.origin + location.pathname;
    const teamUrl = (id) => `${baseUrl()}?room=${S.code}&team=${id.slice(1)}`;

    // ---------- networking
    function startPeer() {
      if (peer) try { peer.destroy(); } catch {}
      peer = new Peer(PEER_PREFIX + S.code);
      peer.on("open", () => render());
      peer.on("disconnected", () => { try { peer.reconnect(); } catch {} });
      peer.on("error", (e) => {
        console.warn("peer error", e.type, e);
        if (["unavailable-id", "network", "server-error", "socket-error"].includes(e.type)) setTimeout(startPeer, 3000);
      });
      peer.on("connection", (conn) => {
        conn.team = null;
        conns.add(conn);
        conn.on("open", () => send(conn));
        conn.on("data", (msg) => onPhoneMsg(conn, msg));
        conn.on("close", () => { conns.delete(conn); renderScores(); renderLobbyStatus(); });
        conn.on("error", () => { conns.delete(conn); renderScores(); renderLobbyStatus(); });
      });
    }
    function onPhoneMsg(conn, msg) {
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "hello") {
        conn.team = ids().includes(msg.team) ? msg.team : null;
        send(conn);
        renderScores();
        renderLobbyStatus();
        return;
      }
      const team = conn.team;
      if (msg.type === "rename") {
        const t = S.teams.find((x) => x.id === team);
        const name = typeof msg.name === "string" ? msg.name.replace(/\s+/g, " ").trim().slice(0, 24) : "";
        if (!t || !name || name === t.name) return;
        t.name = name;
        save(); broadcast(); renderScores();
        const inp = document.querySelector(`.join-card[data-team="${team}"] input`);
        if (inp && document.activeElement !== inp) inp.value = name;
        if (S.phase === "final" || (S.phase === "reveal" && S.step >= 6)) renderStage(); // don't interrupt a running reveal
        return;
      }
      if (!team || !ids().includes(team) || S.phase !== "ranking") return;
      if (msg.type === "draft") {
        if (validOrder(msg.order, cur())) { S.drafts[team] = msg.order.slice(); save(); }
        return;
      }
      if (msg.type === "submit") {
        if (S.timeUp || S.subs[team] || !validOrder(msg.order, cur())) return;
        S.subs[team] = msg.order.slice();
        if (S.countdown > 0 && !S.deadline && !allLocked()) S.deadline = Date.now() + S.countdown * 1000; // first lock starts the clock
        save();
        broadcast();
        renderScores();
        renderStage();
        renderControls();
      }
    }
    function phoneState(team) {
      const inRound = S.phase === "ranking" || S.phase === "reveal";
      const done = S.phase === "reveal" && S.step >= 6;
      const q = inRound ? cur() : null;
      const cards = q ? roundCards(S.code, S.quizId, q) : null;
      return {
        type: "state",
        code: S.code,
        phase: S.phase,
        teams: teamsFull(),
        totals: totals(false),
        round: S.round,
        rounds: cats().length,
        q: q ? { id: q.id, category: q.category, emoji: q.emoji, question: q.question, order: q.order, cards } : null,
        sub: team ? S.subs[team] || null : null,
        countdown: S.countdown,
        remaining: S.phase === "ranking" && !allLocked() ? remainingMs() : null,
        timeUp: S.timeUp,
        revealing: S.phase === "reveal" && !done,
        result: done && team && S.results[S.round] && S.results[S.round][team] ? {
          mine: S.results[S.round][team],
          correct: q.items.map((i) => ({ id: i.id, name: i.name, value: i.value })),
          colors: Object.fromEntries(cards.map((c) => [c.id, c.color]))
        } : null
      };
    }
    function send(conn) {
      if (conn.open) try { conn.send(phoneState(conn.team)); } catch {}
    }
    function broadcast() { for (const c of conns) send(c); }
    setInterval(() => { for (const c of conns) if (c.open) try { c.send({ type: "ping" }); } catch {} }, 4000);

    // ---------- countdown
    setInterval(() => {
      if (S.phase !== "ranking" || !S.deadline || S.timeUp) return;
      if (allLocked()) return;
      if (Date.now() >= S.deadline) autoLock();
      else updateCountdown();
    }, 200);
    function autoLock() {
      const q = cur();
      for (const id of ids()) {
        if (!S.subs[id]) S.subs[id] = validOrder(S.drafts[id], q) ? S.drafts[id] : null;
      }
      S.timeUp = true;
      commit();
    }
    function updateCountdown() {
      const el = $("tv-countdown");
      if (!el) return;
      const s = Math.ceil(remainingMs() / 1000);
      el.querySelector(".sec").textContent = s;
      el.classList.toggle("urgent", s <= 5);
    }

    // ---------- game actions
    function resetRound() { S.subs = {}; S.drafts = {}; S.deadline = null; S.timeUp = false; S.step = 0; }
    function startQuiz() {
      S.phase = "ranking"; S.round = 0; S.results = []; resetRound();
      commit();
    }
    function showResults() {
      const q = cur();
      S.results[S.round] = Object.fromEntries(ids().map((id) => [id, score(S.subs[id] || null, q)]));
      S.phase = "reveal"; S.step = 0;
      commit();
      runReveal();
    }
    function runReveal() {
      clearTimeout(revealTimer);
      if (S.phase !== "reveal" || S.step >= 6) return;
      revealTimer = setTimeout(() => {
        S.step++;
        save();
        if (S.step >= 6) {
          broadcast(); render();
          if (Object.values(S.results[S.round]).some((r) => r.bonus)) confetti();
        } else renderStage();
        runReveal();
      }, S.step === 0 ? 700 : REVEAL_MS);
    }
    function nextRound() {
      if (S.round >= cats().length - 1) { S.phase = "final"; commit(); confetti(); return; }
      S.round++; S.phase = "ranking"; resetRound();
      commit();
    }
    function resetGame() {
      if (!confirm("Start et helt nyt spil? Point nulstilles (holdene og deres QR-koder beholdes).")) return;
      const keep = { code: S.code, teams: S.teams, quizId: S.quizId, countdown: S.countdown };
      S = Object.assign(newState(), keep);
      commit();
    }
    function goHome() {
      if (!confirm("Start helt forfra?\n\nAlt nulstilles: quiz, hold, holdnavne, point og indstillinger. Telefonerne bliver koblet fra og skal scanne de nye QR-koder.")) return;
      for (const c of conns) try { c.send({ type: "reset" }); } catch {} // tell old phones the game is gone
      setTimeout(() => {
        for (const c of conns) try { c.close(); } catch {}
        conns.clear();
        S = newState();          // new code = new QR codes, default teams and settings
        save();
        startPeer();             // drops the old game address completely
        render();
      }, 300);
    }
    $("home-btn").addEventListener("click", goHome);
    function prevRound() {
      if (!confirm("Gå tilbage? Pointene for den aktuelle runde slettes.")) return;
      if (S.phase === "ranking" && S.round > 0) S.round--;
      S.results.length = S.round;
      S.phase = "ranking"; resetRound();
      commit();
    }
    function setTeamCount(n) {
      n = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, n));
      S.teams = makeTeams(n, S.teams);
      commit();
    }
    function setQuiz(id) { S.quizId = id; commit(); }
    function setCountdown(sec) { S.countdown = sec; commit(); }
    function commit() { save(); broadcast(); render(); }

    // primary action for keyboard / clicker
    function primary() {
      if (S.phase === "lobby") startQuiz();
      else if (S.phase === "ranking") showResults();
      else if (S.phase === "reveal" && S.step >= 6) nextRound();
    }

    // ---------- full screen
    const fsBtn = $("fs-btn");
    const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
    function toggleFullscreen() {
      const el = document.documentElement;
      if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    }
    function updateFsBtn() {
      fsBtn.textContent = isFs() ? "✕" : "⛶";
      fsBtn.title = isFs() ? "Afslut fuld skærm (F / Esc)" : "Fuld skærm (F)";
    }
    fsBtn.onclick = toggleFullscreen;
    document.addEventListener("fullscreenchange", updateFsBtn);
    document.addEventListener("webkitfullscreenchange", updateFsBtn);

    document.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "f" || e.key === "F") { e.preventDefault(); toggleFullscreen(); return; }
      if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") { e.preventDefault(); primary(); }
    });

    // ---------- rendering
    function render() { renderScores(); renderStage(); renderControls(); }

    function renderScores() {
      const box = $("tv-scores");
      box.innerHTML = "";
      box.classList.toggle("many", S.teams.length > 3);
      box.classList.toggle("lots", S.teams.length > 6);
      if (S.phase === "lobby") return;
      const t = totals(false);
      const on = connectedTeams();
      for (const team of teamsFull()) {
        let status = on[team.id] ? "Forbundet" : "Ikke forbundet";
        let cls = "status";
        if (S.phase === "ranking") {
          if (S.subs[team.id]) { status = "✓ Låst"; cls += " locked"; }
          else if (S.timeUp) status = "Intet svar";
          else if (on[team.id]) status = "Rangerer…";
        }
        box.append(h("div", { class: "score-chip", style: `--tc:${team.color}` },
          badge(team),
          h("div", { class: "who" },
            h("div", { class: "nm" }, team.name),
            h("div", { class: cls }, h("span", { class: "dot" + (on[team.id] ? " on" : "") }), " ", status)),
          h("span", { class: "pts" }, t[team.id])));
      }
    }

    function renderControls() {
      const box = $("tv-controls");
      const hint = $("tv-hint");
      box.innerHTML = "";
      const ghost = (label, fn) => h("button", { class: "btn ghost", onclick: fn }, label);
      const main = (label, fn, dis) => h("button", { class: "btn", onclick: fn, disabled: dis || null }, label);
      if (S.phase === "lobby") {
        hint.textContent = "Vælg quiz og antal hold. Hvert hold scanner sin QR-kode. Tryk → eller mellemrum for at starte.";
        box.append(ghost("Nyt spil", resetGame), ghost("📖 Regler", showRules), main("Start quiz ▶", startQuiz));
      } else if (S.phase === "ranking") {
        if (allLocked()) hint.textContent = "Alle hold har låst deres svar!";
        else if (S.timeUp) hint.textContent = "Tiden er gået — svarene er låst.";
        else if (S.deadline) hint.textContent = `Første hold har låst — de andre har ${S.countdown} sekunder!`;
        else if (S.countdown > 0) hint.textContent = `Holdene rangerer på telefonen. Når første hold låser, får resten ${S.countdown} sekunder.`;
        else hint.textContent = "Holdene rangerer på telefonen. Tryk \"Vis resultat\", når alle er klar.";
        box.append(ghost("◀ Tilbage", prevRound), ghost("Vis QR-koder", showQrOverlay), main("Vis resultat ✨", showResults));
      } else if (S.phase === "reveal") {
        hint.textContent = S.step < 6 ? "Afslører den rigtige rækkefølge …" : "Point er givet. Klar til næste kategori?";
        const last = S.round >= cats().length - 1;
        box.append(ghost("◀ Tilbage", prevRound),
          main(last ? "Se vinderen 🏆" : "Næste kategori ▶", nextRound, S.step < 6));
      } else if (S.phase === "final") {
        hint.textContent = "Tak for spillet! Vælg en ny quiz med \"Nyt spil\".";
        box.append(main("Nyt spil", resetGame));
      }
    }

    function renderStage() {
      const st = $("tv-stage");
      st.innerHTML = "";
      if (S.phase === "lobby") return st.append(lobbyView());
      if (S.phase === "final") return st.append(finalView());
      const q = cur();
      const head = h("div", { class: "q-head" },
        h("div", { class: "cat" }, `${q.emoji} ${q.category}`, h("span", { class: "round" }, `· Kategori ${S.round + 1} af ${cats().length}`)),
        h("h1", {}, q.question),
        h("div", { class: "order" }, `⬆ ${q.order}`));
      st.append(h("div", { class: "q-row" }, head, S.phase === "ranking" ? countdownEl() : null));
      st.append(S.phase === "ranking" ? cardsView() : revealView());
    }
    function countdownEl() {
      if (allLocked()) return h("div", { class: "countdown done" }, "✓ Alle har låst");
      if (S.timeUp) return h("div", { class: "countdown done" }, "⏱ Tiden er gået");
      if (!S.deadline) return null;
      const s = Math.ceil(remainingMs() / 1000);
      return h("div", { class: "countdown" + (s <= 5 ? " urgent" : ""), id: "tv-countdown" },
        h("span", { class: "sec" }, s), h("span", { class: "lbl" }, "sek."));
    }

    // lobby
    function lobbyView() {
      const wrap = h("div", { class: "lobby" });
      const quizPick = h("div", { class: "seg" },
        ...QUIZZES.map((q) => h("button", { class: q.id === S.quizId ? "on" : "", onclick: () => setQuiz(q.id), title: q.note || "" }, q.title)));
      const timerPick = h("div", { class: "seg", title: "Sekunder de andre hold får, når første hold har låst" },
        ...COUNTDOWN_OPTIONS.map((sec) => h("button", { class: sec === S.countdown ? "on" : "", onclick: () => setCountdown(sec) }, sec === 0 ? "Fra" : `${sec}s`)));
      const stepper = h("div", { class: "stepper" },
        h("button", { onclick: () => setTeamCount(S.teams.length - 1), disabled: S.teams.length <= MIN_TEAMS || null }, "−"),
        h("span", {}, `${S.teams.length} hold`),
        h("button", { onclick: () => setTeamCount(S.teams.length + 1), disabled: S.teams.length >= MAX_TEAMS || null }, "+"));
      wrap.append(h("div", { class: "lobby-intro" },
        h("h1", {}, "Velkommen til Rangér Det!"),
        h("div", { class: "setup" },
          h("div", { class: "setup-item" }, h("span", { class: "lbl" }, "Quiz"), quizPick),
          h("div", { class: "setup-item" }, h("span", { class: "lbl" }, "Hold"), stepper),
          h("div", { class: "setup-item" }, h("span", { class: "lbl" }, "Nedtælling"), timerPick),
          h("div", { class: "setup-item" }, h("span", { class: "lbl" }, "Spilkode"), h("b", { class: "code" }, S.code)))));
      wrap.append(joinGrid());
      return wrap;
    }
    function joinGrid() {
      const n = S.teams.length;
      const cols = n <= 3 ? n : n === 4 ? 4 : n <= 6 ? 3 : 4;
      const qr = n <= 2 ? "min(26vh,260px)" : n <= 4 ? "min(22vh,220px)" : n <= 6 ? "min(15vh,150px)" : "min(14vh,140px)";
      const grid = h("div", { class: "join-grid", style: `--cols:${cols};--qr:${qr}` });
      const on = connectedTeams();
      for (const team of teamsFull()) grid.append(joinCard(team, on[team.id]));
      return grid;
    }
    function joinCard(team, isOn) {
      const input = h("input", { value: team.name, maxlength: 24, "aria-label": "Holdnavn" });
      input.addEventListener("input", () => {
        const t = S.teams.find((x) => x.id === team.id);
        t.name = input.value || `Hold ${team.id.slice(1)}`;
        save(); broadcast();
      });
      const qr = h("div", { class: "qr" });
      qr.innerHTML = qrSvg(teamUrl(team.id));
      return h("div", { class: "join-card", style: `--tc:${team.color}`, "data-team": team.id },
        h("div", { class: "jc-head" }, badge(team), input), qr,
        h("div", { class: "pill" }, h("span", { class: "dot" + (isOn ? " on" : "") }), isOn ? "Telefon forbundet" : "Venter på telefon …"));
    }
    function renderLobbyStatus() {
      const on = connectedTeams();
      document.querySelectorAll(".join-card").forEach((card) => {
        const pill = card.querySelector(".pill");
        const isOn = !!on[card.dataset.team];
        pill.replaceChildren(h("span", { class: "dot" + (isOn ? " on" : "") }), isOn ? "Telefon forbundet" : "Venter på telefon …");
      });
    }
    function qrSvg(url) {
      const qr = qrcode(0, "M");
      qr.addData(url);
      qr.make();
      return qr.createSvgTag({ cellSize: 8, margin: 1, scalable: true });
    }
    function showQrOverlay() {
      const ov = h("div", { class: "rules-overlay", onclick: () => ov.remove() },
        h("div", { style: "width:min(1500px,92vw)" }, joinGrid(), h("p", { class: "close", style: "text-align:center" }, "Klik for at lukke")));
      document.body.append(ov);
    }
    function showRules() {
      const ov = h("div", { class: "rules-overlay", onclick: () => ov.remove() });
      const step = (n, title, text) => h("div", { class: "rule" },
        h("div", { class: "num" }, n), h("div", {}, h("h3", {}, title), h("p", {}, text)));
      const pts = (cls, p, text) => h("div", { class: "pt" }, h("span", { class: "gain " + cls }, p), h("span", {}, text));
      ov.append(h("div", { class: "rules" },
        h("h1", {}, "Sådan spiller I"),
        h("div", { class: "rule-grid" },
          step("1", "Se de seks kort", "Hver runde har en kategori og seks billeder på TV'et. Det er ikke nødvendigvis top 6. Det kan fx være nr. 1, 7, 20 og 50 på listen."),
          step("2", "Ranger dem på telefonen", "Træk kortene i rækkefølge med nr. 1 øverst. Spørgsmålet fortæller, hvad der tæller, fx \"Størst øverst\"."),
          step("3", "Lås jeres svar", S.countdown > 0
            ? `Tryk "Lås vores svar". Når første hold har låst, har de andre hold ${S.countdown} sekunder — så låses deres svar automatisk.`
            : "Tryk \"Lås vores svar\", når I er sikre. Et låst svar kan ikke ændres."),
          step("4", "Se resultatet", "Den rigtige rækkefølge afsløres fra nr. 6 op til nr. 1, og I får point.")),
        h("div", { class: "points" },
          pts("p3", "+3", "Præcis rigtig plads"),
          pts("p1", "+1", "Én plads ved siden af"),
          pts("bonus", "+5", "Bonus for perfekt rækkefølge")),
        h("p", { class: "foot" }, `${cats().length} kategorier · Max 23 point pr. runde · Flest point vinder 🏆`),
        h("p", { class: "close" }, "Klik for at lukke")));
      document.body.append(ov);
    }

    function cardsView() {
      const grid = h("div", { class: "cards" });
      const byId = Object.fromEntries(cur().items.map((i) => [i.id, i]));
      roundCards(S.code, S.quizId, cur()).forEach((c, i) => {
        grid.append(h("div", { class: "card", style: `--c:${c.color};animation-delay:${i * 90}ms` },
          h("div", { class: "photo", style: imgStyle(c.id) }),
          h("div", { class: "swatch" }, c.colorName),
          h("div", { class: "name" }, byId[c.id].name)));
      });
      return grid;
    }

    function revealView() {
      const q = cur();
      const res = S.results[S.round];
      const teams = teamsFull();
      const colors = Object.fromEntries(roundCards(S.code, S.quizId, q).map((c) => [c.id, c.color]));
      const many = teams.length > 3;
      const cols = `5rem minmax(0,1fr) repeat(${teams.length}, ${teams.length > 6 ? "6.5rem" : many ? "7.5rem" : "11rem"})`;
      const box = h("div", { class: "reveal" + (many ? " many" : "") });
      box.append(h("div", { class: "reveal-head", style: `grid-template-columns:${cols}` },
        h("div", { class: "th" }, "Plads"), h("div", {}, "Rigtigt svar"),
        ...teams.map((t) => h("div", { class: "th team", style: `color:${t.color}` }, t.name))));
      q.items.forEach((it, idx) => {
        const shown = S.step >= q.items.length - idx; // reveal from #6 up to #1
        const guess = (t) => {
          const g = res[t.id].per[it.id];
          return h("div", { class: "guess" },
            h("span", { class: "placed" }, g.placed ? (many ? `nr. ${g.placed}` : `lagt som nr. ${g.placed}`) : "–"),
            h("span", { class: "gain p" + g.pts }, `+${g.pts}`));
        };
        box.append(h("div", { class: "r-row " + (shown ? "shown" : "hidden-row"), style: `--c:${colors[it.id]};grid-template-columns:${cols}` },
          h("div", { class: "stripe" }),
          h("div", { class: "rank" }, idx + 1),
          h("div", { class: "item" },
            h("div", { class: "thumb", style: imgStyle(it.id) }),
            h("div", { class: "txt" }, h("div", { class: "n" }, it.name), h("div", { class: "v" }, it.value))),
          ...teams.map(guess)));
      });
      const wrap = h("div", { style: "flex:1;display:flex;flex-direction:column;min-height:0" }, box);
      if (S.step >= 6) {
        wrap.append(h("div", { class: "round-sum" }, ...teams.map((t) => {
          const r = res[t.id];
          return h("div", { class: "s", style: `border-color:${t.color}` }, `${t.name}: +${r.total}`,
            r.bonus ? h("span", { class: "bonus" }, " 🎉 perfekt!") : null,
            r.answered ? null : h("span", { style: "color:var(--muted)" }, " (intet svar)"));
        })));
        wrap.append(h("div", { style: "text-align:center;color:var(--muted);margin-top:.6vh;font-size:.95rem" }, `Kilde: ${q.source}`));
      }
      return wrap;
    }

    function finalView() {
      const t = totals();
      const teams = teamsFull().sort((a, b) => t[b.id] - t[a.id]);
      const best = t[teams[0].id];
      const winners = teams.filter((x) => t[x.id] === best);
      const medals = ["🥇", "🥈", "🥉"];
      let place = 0, prev = null;
      const standings = teams.map((x, i) => {
        if (t[x.id] !== prev) { place = i; prev = t[x.id]; }
        return h("div", { class: "tot" + (place === 0 ? " win" : ""), style: `--tc:${x.color}` },
          h("div", { class: "pl" }, medals[place] || `${place + 1}.`),
          h("div", { class: "nm" }, x.name),
          h("div", { class: "sc" }, t[x.id]));
      });
      return h("div", { class: "final" },
        h("div", { class: "crown" }, winners.length > 1 ? "🤝" : "🏆"),
        h("h1", {}, winners.length > 1 ? `Uafgjort mellem ${winners.map((w) => w.name).join(" og ")}!` : `${winners[0].name} vinder!`),
        h("div", { class: "totals" }, ...standings));
    }

    save(); // keep the room code stable across TV page reloads
    startPeer();
    render();
    if (S.phase === "reveal") runReveal();
  }

  // ======================================================================
  //  TEAM PHONE
  // ======================================================================
  function startPhone(code, teamParam) {
    show("phone");
    const hostId = PEER_PREFIX + code;
    let team = teamParam || localStorage.getItem("rangerdet-team-" + code) || null;
    let peer = null, conn = null, retryTimer = null, lastData = 0, gameOver = false;
    let state = null, lastKey = "";
    let sortable = null, localDeadline = null;

    function status(big, title, text) {
      lastKey = "";
      const body = $("ph-body");
      body.innerHTML = "";
      body.append(h("div", { class: "ph-center" }, h("div", { class: "big" }, big), h("h2", {}, title), text ? h("p", {}, text) : null));
    }

    // ---------- networking
    function startPeer() {
      status("📡", "Forbinder …", "Finder quizzen på TV'et.");
      peer = new Peer();
      peer.on("open", openConn);
      peer.on("disconnected", () => { try { peer.reconnect(); } catch {} });
      peer.on("error", (e) => {
        console.warn("peer error", e.type);
        if (e.type === "peer-unavailable") status("🔎", "Finder ikke spillet", `Er quizzen åben på TV'et? Kode: ${code}. Prøver igen …`);
        retry();
      });
    }
    function openConn() {
      clearTimeout(retryTimer);
      if (conn) try { conn.close(); } catch {}
      conn = peer.connect(hostId, { reliable: true });
      conn.on("open", () => { lastData = Date.now(); conn.send({ type: "hello", team }); });
      conn.on("data", onData);
      conn.on("close", retry);
      conn.on("error", retry);
    }
    function retry() {
      clearTimeout(retryTimer);
      if (gameOver) return;
      retryTimer = setTimeout(() => {
        if (!peer || peer.destroyed) return startPeer();
        if (peer.disconnected) { try { peer.reconnect(); } catch {} }
        openConn();
      }, 2500);
    }
    setInterval(() => { // if the TV goes quiet (laptop slept, wifi blip) reconnect
      if (!gameOver && conn && conn.open && Date.now() - lastData > 15000) { lastData = Date.now(); openConn(); }
    }, 5000);
    function sendMsg(m, quiet) {
      if (conn && conn.open) { conn.send(m); return true; }
      if (!quiet) alert("Ikke forbundet til TV'et lige nu — prøv igen om et øjeblik.");
      return false;
    }

    function onData(msg) {
      lastData = Date.now();
      if (msg && msg.type === "reset") { // the quizmaster started completely over: this game is gone
        gameOver = true;
        clearTimeout(retryTimer);
        localStorage.removeItem("rangerdet-team-" + code);
        if (sortable) { sortable.destroy(); sortable = null; }
        $("ph-team").innerHTML = "";
        setTimeout(() => { try { conn.close(); } catch {} try { peer.destroy(); } catch {} }, 100);
        return status("🔄", "Spillet er startet forfra", "Scan den nye QR-kode på TV'et for at være med igen.");
      }
      if (!msg || msg.type !== "state") return;
      state = msg;
      if (team && !state.teams.some((t) => t.id === team)) team = null; // team removed on the TV
      localDeadline = state.remaining != null ? Date.now() + state.remaining : null;
      render();
    }

    // ---------- countdown on the phone
    setInterval(() => {
      const el = $("ph-timer");
      if (!el || !localDeadline) return;
      const ms = Math.max(0, localDeadline - Date.now());
      el.querySelector(".sec").textContent = Math.ceil(ms / 1000);
      el.querySelector(".bar i").style.width = `${(ms / ((state.countdown || 15) * 1000)) * 100}%`;
      el.classList.toggle("urgent", ms <= 5000);
    }, 100);

    // ---------- rendering
    const myTeam = () => state && state.teams.find((t) => t.id === team);
    function renderTeamTag() {
      const box = $("ph-team");
      box.innerHTML = "";
      const t = myTeam();
      if (!t) return;
      box.append(h("button", { class: "team-tag", title: "Skift holdnavn", onclick: () => {
        const n = prompt("Jeres holdnavn:", t.name);
        if (n && n.trim()) sendMsg({ type: "rename", name: n.trim().slice(0, 24) });
      } }, badge(t), t.name, h("span", { class: "edit" }, "✏️")));
    }
    function render() {
      renderTeamTag();
      if (document.activeElement && document.activeElement.id === "ph-name") return; // typing a team name – don't redraw under the keyboard
      const key = JSON.stringify([team, state.phase, state.round, state.q && state.q.id, state.sub, state.remaining != null, state.timeUp,
        !!state.result, state.revealing, state.teams, state.totals]);
      if (key === lastKey) return; // nothing new – don't disturb a drag in progress
      lastKey = key;
      if (sortable) { sortable.destroy(); sortable = null; }
      const body = $("ph-body");
      body.innerHTML = "";
      if (!team) return body.append(pickTeam());
      if (state.phase === "lobby") return body.append(lobbyMsg());
      if (state.phase === "final") return body.append(finalMsg());
      if (state.phase === "ranking") return body.append(rankingView());
      if (state.revealing) return body.append(centerMsg("👀", "Kig på TV'et!", "Den rigtige rækkefølge bliver afsløret nu …"));
      if (state.result) return body.append(resultView());
    }
    function centerMsg(big, title, text) {
      return h("div", { class: "ph-center" }, h("div", { class: "big" }, big), h("h2", {}, title), h("p", {}, text));
    }
    function lobbyMsg() {
      const msg = centerMsg("🎉", "I er med!", "Venter på at quizmasteren starter spillet.");
      const t = myTeam();
      const input = h("input", { id: "ph-name", value: t ? t.name : "", maxlength: 24, placeholder: "Fx Team Bobler", "aria-label": "Holdnavn" });
      const send = () => {
        const n = input.value.trim();
        if (n && (!t || n !== t.name)) sendMsg({ type: "rename", name: n.slice(0, 24) });
      };
      const saveName = () => { send(); input.blur(); };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") saveName(); });
      // leaving the field also saves; redraw a moment later so a tap on "Gem" still lands
      input.addEventListener("blur", () => { send(); setTimeout(() => { lastKey = ""; render(); }, 400); });
      msg.append(h("div", { class: "ph-rename" },
        h("label", { for: "ph-name" }, "Giv jeres hold et navn"),
        h("div", { class: "row" }, input, h("button", { class: "btn", onclick: saveName }, "Gem"))));
      msg.append(h("div", { class: "ph-rules" },
        h("b", {}, "Sådan spiller I"),
        h("p", {}, "Træk de seks kort i rækkefølge, nr. 1 øverst, og tryk \"Lås vores svar\"."),
        state.countdown > 0 ? h("p", {}, `⏱ Når første hold har låst, har resten ${state.countdown} sekunder.`) : null,
        h("p", {}, h("span", { class: "gain p3" }, "+3"), " præcis rigtig plads"),
        h("p", {}, h("span", { class: "gain p1" }, "+1"), " én plads ved siden af"),
        h("p", {}, h("span", { class: "gain bonus" }, "+5"), " bonus for perfekt rækkefølge")));
      return msg;
    }
    function pickTeam() {
      const choose = (id) => () => {
        team = id;
        localStorage.setItem("rangerdet-team-" + code, id);
        history.replaceState(null, "", `?room=${code}&team=${id.slice(1)}`);
        sendMsg({ type: "hello", team }, true);
        lastKey = "";
        render();
      };
      return h("div", { class: "ph-center" },
        h("div", { class: "big" }, "🙋"), h("h2", {}, "Hvilket hold er I?"),
        h("div", { class: "team-pick" },
          ...state.teams.map((t) => h("button", { style: `background:${t.color}`, onclick: choose(t.id) }, t.name))));
    }
    function header() {
      const q = state.q;
      return h("div", { class: "ph-q" },
        h("div", { class: "cat" }, `${q.emoji} ${q.category} · ${state.round + 1}/${state.rounds}`),
        h("h2", {}, q.question),
        h("div", { class: "order" }, `⬆ ${q.order}`));
    }
    function orderKey() { return `rangerdet-order-${code}-${team}-${state.round}-${state.q.id}`; }
    function cardEl(c) {
      return h("div", { class: "ph-card", "data-id": c.id, style: `--c:${c.color}` },
        h("div", { class: "thumb", style: imgStyle(c.id) }),
        h("div", { class: "nm" }, c.name),
        h("div", { class: "grip" }, "☰"));
    }
    function rankingView() {
      const q = state.q;
      const byId = Object.fromEntries(q.cards.map((c) => [c.id, c]));
      const locked = !!state.sub || state.timeUp;
      let order = state.sub;
      if (!order) {
        try { order = JSON.parse(localStorage.getItem(orderKey())); } catch {}
        if (!Array.isArray(order) || order.length !== q.cards.length || !order.every((id) => byId[id])) order = q.cards.map((c) => c.id);
      }
      const list = h("div", { class: "ph-list" }, ...order.map((id) => cardEl(byId[id])));
      const ranks = h("div", { class: "ph-ranks" }, ...order.map((_, i) => h("div", {}, i + 1)));
      const wrap = h("div", { class: "ph-body" + (locked ? " locked" : "") }, header());
      if (!locked && state.remaining != null) {
        wrap.append(h("div", { class: "ph-timer", id: "ph-timer" },
          h("div", { class: "row" }, h("span", {}, "⏱ Et hold har låst — skynd jer!"), h("b", { class: "sec" }, Math.ceil(state.remaining / 1000))),
          h("div", { class: "bar" }, h("i", { style: `width:${(state.remaining / ((state.countdown || 15) * 1000)) * 100}%` }))));
      }
      wrap.append(h("div", { class: "ph-list-wrap" }, ranks, list));
      const currentOrder = () => [...list.children].map((el) => el.dataset.id);
      if (!locked) {
        sendMsg({ type: "draft", order: currentOrder() }, true); // so the TV can auto-lock this order
        sortable = new Sortable(list, {
          animation: 180, touchStartThreshold: 3, forceFallback: true, fallbackTolerance: 3,
          onEnd: () => {
            const o = currentOrder();
            localStorage.setItem(orderKey(), JSON.stringify(o));
            sendMsg({ type: "draft", order: o }, true);
          }
        });
        wrap.append(h("div", { class: "ph-actions" },
          h("button", { class: "btn", onclick: () => sendMsg({ type: "submit", order: currentOrder() }) }, "🔒 Lås vores svar")));
      } else {
        wrap.append(h("div", { class: "ph-actions" },
          h("div", { class: "ph-locked-note" },
            !state.sub ? "⏱ Tiden er gået — intet svar"
              : state.timeUp ? "⏱ Tiden er gået — jeres svar er låst"
              : "✓ Svar låst — venter på de andre hold")));
      }
      return wrap;
    }
    function resultView() {
      const { mine, correct, colors } = state.result;
      const rows = correct.map((it, idx) => {
        const g = mine.per[it.id];
        return h("div", { class: "ph-res-row", style: `--c:${colors[it.id]}` },
          h("div", { class: "rk" }, idx + 1),
          h("div", { class: "thumb", style: imgStyle(it.id) }),
          h("div", { class: "mid" }, h("div", { class: "n" }, it.name), h("div", { class: "v" }, it.value)),
          h("div", { class: "you" }, g.placed ? `I: nr. ${g.placed}` : "–"),
          h("div", { class: "gain p" + g.pts }, `+${g.pts}`));
      });
      return h("div", { class: "ph-result" },
        header(),
        h("div", { class: "total" },
          h("div", { class: "n" }, `+${mine.total}`),
          h("div", { class: "l" }, mine.bonus ? `point denne runde — inkl. +${mine.bonus} for perfekt rækkefølge! 🎉` : "point denne runde")),
        ...rows,
        scores());
    }
    function scores() {
      return h("div", { class: "ph-scores" },
        ...state.teams.map((t) => h("span", { class: "pill" + (t.id === team ? " me" : ""), style: `--tc:${t.color}` }, t.name, ": ", h("b", {}, state.totals[t.id] || 0))));
    }
    function finalMsg() {
      const t = state.totals;
      const sorted = state.teams.slice().sort((a, b) => (t[b.id] || 0) - (t[a.id] || 0));
      const place = sorted.filter((x) => (t[x.id] || 0) > (t[team] || 0)).length + 1;
      const tie = sorted.filter((x) => (t[x.id] || 0) === (t[team] || 0)).length > 1;
      if (place === 1 && !tie) confetti();
      const title = place === 1 ? (tie ? "Delt førsteplads!" : "I vandt!") : `I blev nr. ${place}`;
      return h("div", { class: "ph-center" },
        h("div", { class: "big" }, place === 1 ? "🏆" : place === 2 ? "🥈" : place === 3 ? "🥉" : "👏"),
        h("h2", {}, title),
        scores());
    }

    startPeer();
  }

  // ======================================================================
  //  ROUTING
  // ======================================================================
  const params = new URLSearchParams(location.search);
  const room = (params.get("room") || "").toUpperCase().replace(/[^A-Z]/g, "");
  const tNum = parseInt(params.get("team"), 10);
  const teamParam = tNum >= 1 && tNum <= MAX_TEAMS ? "t" + tNum : null;

  if (location.hash === "#host") startHost();
  else if (room) startPhone(room, teamParam);
  else {
    show("start");
    $("btn-host").onclick = () => { location.hash = "host"; location.reload(); };
    const join = () => {
      const c = $("code-input").value.toUpperCase().replace(/[^A-Z]/g, "");
      if (c.length === 4) location.search = "?room=" + c;
    };
    $("btn-join").onclick = join;
    $("code-input").addEventListener("keydown", (e) => e.key === "Enter" && join());
  }
})();
