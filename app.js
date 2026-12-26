/* Rangér Det! – quiz game.
 * One page, two roles:
 *   #host        -> Quizmaster/TV. Owns the game state, saves it in this browser.
 *   ?room=CODE   -> Team phone. Connects straight to the TV browser via PeerJS.
 */
(() => {
  "use strict";

  const QUIZ = window.QUIZ;
  const PEER_PREFIX = "rangerdet-quiz-v1-";
  const STORE_KEY = "rangerdet-host-state";
  const REVEAL_MS = 1500;
  const POINTS = { exact: 3, near: 1, perfect: 5 };
  const COLORS = [
    { hex: "#ff6b6b", name: "Rød" },
    { hex: "#ffa94d", name: "Orange" },
    { hex: "#ffd93d", name: "Gul" },
    { hex: "#6bcb77", name: "Grøn" },
    { hex: "#5c9dff", name: "Blå" },
    { hex: "#c39bff", name: "Lilla" }
  ];
  const TEAMS = ["t1", "t2"];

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
    // never show the correct order by accident
    if (arr.every((it, i) => it.id === items[i].id)) arr.push(arr.shift());
    return arr;
  }
  function roundCards(code, r) {
    const q = QUIZ[r];
    return shuffled(q.items, code + ":" + q.id).map((it, i) => ({
      id: it.id, name: it.name, color: COLORS[i].hex, colorName: COLORS[i].name
    }));
  }
  function colorMap(code, r) {
    const m = {};
    for (const c of roundCards(code, r)) m[c.id] = c;
    return m;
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
  function confetti() {
    const box = $("confetti");
    box.innerHTML = "";
    const cols = COLORS.map((c) => c.hex).concat(["#ffc93c", "#4cd7f5", "#ffffff"]);
    for (let i = 0; i < 160; i++) {
      box.append(h("i", {
        style: `left:${Math.random() * 100}vw;background:${cols[i % cols.length]};` +
          `animation-duration:${2.5 + Math.random() * 3}s;animation-delay:${Math.random() * 1.5}s;` +
          `transform:rotate(${Math.random() * 360}deg)`
      }));
    }
    setTimeout(() => (box.innerHTML = ""), 7500);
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

    function newState() {
      return {
        code: randomCode(),
        names: { t1: "Hold 1", t2: "Hold 2" },
        phase: "lobby", // lobby | ranking | reveal | final
        round: 0,
        subs: { t1: null, t2: null },
        step: 0, // reveal progress 0..6
        results: [] // per round: { t1: score, t2: score }
      };
    }
    function loadState() {
      try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch { return null; }
    }
    function save() { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
    function totals(includeCurrent = true) {
      const t = { t1: 0, t2: 0 };
      S.results.forEach((res, r) => {
        if (!res) return;
        if (!includeCurrent && r === S.round && S.phase === "reveal" && S.step < 6) return;
        for (const k of TEAMS) t[k] += res[k].total;
      });
      return t;
    }
    function connectedTeams() {
      const on = { t1: false, t2: false };
      for (const c of conns) if (c.open && c.team) on[c.team] = true;
      return on;
    }
    const baseUrl = () => location.origin + location.pathname;
    const teamUrl = (t) => `${baseUrl()}?room=${S.code}&team=${t === "t1" ? 1 : 2}`;

    // ---------- networking
    function startPeer() {
      if (peer) try { peer.destroy(); } catch {}
      peer = new Peer(PEER_PREFIX + S.code);
      peer.on("open", () => render());
      peer.on("disconnected", () => { try { peer.reconnect(); } catch {} });
      peer.on("error", (e) => {
        console.warn("peer error", e.type, e);
        if (e.type === "unavailable-id" || e.type === "network" || e.type === "server-error" || e.type === "socket-error") {
          setTimeout(startPeer, 3000);
        }
      });
      peer.on("connection", (conn) => {
        conn.team = null;
        conns.add(conn);
        conn.on("open", () => send(conn));
        conn.on("data", (msg) => onPhoneMsg(conn, msg));
        conn.on("close", () => { conns.delete(conn); renderScores(); });
        conn.on("error", () => { conns.delete(conn); renderScores(); });
      });
    }
    function onPhoneMsg(conn, msg) {
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "hello") {
        conn.team = TEAMS.includes(msg.team) ? msg.team : null;
        send(conn);
        renderScores();
        return;
      }
      const team = conn.team;
      if (!team || S.phase !== "ranking") return;
      if (msg.type === "submit") {
        const ids = QUIZ[S.round].items.map((i) => i.id);
        const order = Array.isArray(msg.order) ? msg.order : [];
        const valid = order.length === ids.length && ids.every((id) => order.includes(id));
        if (!valid) return;
        S.subs[team] = order.slice();
      } else if (msg.type === "unsubmit") {
        S.subs[team] = null;
      } else return;
      save();
      broadcast();
      renderScores();
      renderControls();
    }
    function phoneState(team) {
      const q = QUIZ[S.round];
      const inRound = S.phase === "ranking" || S.phase === "reveal";
      const done = S.phase === "reveal" && S.step >= 6;
      return {
        type: "state",
        code: S.code,
        phase: S.phase,
        names: S.names,
        totals: totals(false),
        round: S.round,
        rounds: QUIZ.length,
        q: inRound ? {
          id: q.id, category: q.category, emoji: q.emoji, question: q.question, order: q.order,
          cards: roundCards(S.code, S.round)
        } : null,
        sub: team ? S.subs[team] : null,
        revealing: S.phase === "reveal" && !done,
        result: done && team ? {
          mine: S.results[S.round][team],
          correct: q.items.map((i) => ({ id: i.id, name: i.name, value: i.value })),
          colors: colorMap(S.code, S.round)
        } : null,
        history: S.phase === "final" ? S.results : null
      };
    }
    function send(conn) {
      if (conn.open) try { conn.send(phoneState(conn.team)); } catch {}
    }
    function broadcast() { for (const c of conns) send(c); }
    setInterval(() => { for (const c of conns) if (c.open) try { c.send({ type: "ping" }); } catch {} }, 4000);

    // ---------- game actions
    function startQuiz() {
      S.phase = "ranking"; S.round = 0; S.subs = { t1: null, t2: null }; S.step = 0; S.results = [];
      commit();
    }
    function showResults() {
      const q = QUIZ[S.round];
      S.results[S.round] = { t1: score(S.subs.t1, q), t2: score(S.subs.t2, q) };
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
        if (S.step >= 6) { broadcast(); render(); if (bestRound()) confetti(); }
        else renderStage();
        runReveal();
      }, S.step === 0 ? 700 : REVEAL_MS);
    }
    function bestRound() {
      const r = S.results[S.round];
      return r && (r.t1.bonus || r.t2.bonus);
    }
    function nextRound() {
      if (S.round >= QUIZ.length - 1) { S.phase = "final"; commit(); confetti(); return; }
      S.round++; S.phase = "ranking"; S.subs = { t1: null, t2: null }; S.step = 0;
      commit();
    }
    function resetGame() {
      if (!confirm("Start et helt nyt spil? Point nulstilles (holdene beholder deres link).")) return;
      const code = S.code, names = S.names;
      S = newState(); S.code = code; S.names = names;
      commit();
    }
    function prevRound() {
      if (!confirm("Gå tilbage til forrige kategori? Pointene for den aktuelle runde slettes.")) return;
      S.results.length = Math.max(0, S.round);
      if (S.phase === "reveal") { S.phase = "ranking"; S.subs = { t1: null, t2: null }; }
      else if (S.round > 0) { S.round--; S.phase = "ranking"; S.subs = { t1: null, t2: null }; S.results.length = S.round; }
      S.step = 0;
      commit();
    }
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
      if (S.phase === "lobby") return;
      const t = totals(false);
      const on = connectedTeams();
      for (const k of TEAMS) {
        let status = on[k] ? "Forbundet" : "Ikke forbundet";
        let cls = "status";
        if (S.phase === "ranking") {
          if (S.subs[k]) { status = "✓ Svar låst"; cls += " locked"; }
          else if (on[k]) status = "Rangerer…";
        }
        box.append(h("div", { class: `score-chip ${k}` },
          h("span", { class: "badge" }, k === "t1" ? "1" : "2"),
          h("div", {},
            h("div", {}, S.names[k]),
            h("div", { class: cls }, h("span", { class: "dot" + (on[k] ? " on" : "") }), " ", status)),
          h("span", { class: "pts" }, t[k])));
      }
    }

    function renderControls() {
      const box = $("tv-controls");
      const hint = $("tv-hint");
      box.innerHTML = "";
      const ghost = (label, fn) => h("button", { class: "btn ghost", onclick: fn }, label);
      const main = (label, fn, dis) => h("button", { class: "btn", onclick: fn, disabled: dis || null }, label);
      if (S.phase === "lobby") {
        hint.textContent = "Scan QR-koden med holdets telefon. Tryk → eller mellemrum for at starte.";
        box.append(ghost("Nyt spil", resetGame), ghost("📖 Regler", showRules), main("Start quiz ▶", startQuiz));
      } else if (S.phase === "ranking") {
        const both = S.subs.t1 && S.subs.t2;
        hint.textContent = both ? "Begge hold har låst deres svar!" : "Holdene rangerer kortene på deres telefon …";
        box.append(ghost("◀ Tilbage", prevRound), ghost("Vis QR-koder", showQrOverlay), main("Vis resultat ✨", showResults));
      } else if (S.phase === "reveal") {
        hint.textContent = S.step < 6 ? "Afslører den rigtige rækkefølge …" : "Point er givet. Klar til næste kategori?";
        const last = S.round >= QUIZ.length - 1;
        box.append(ghost("◀ Tilbage", prevRound),
          main(last ? "Se vinderen 🏆" : "Næste kategori ▶", nextRound, S.step < 6));
      } else if (S.phase === "final") {
        hint.textContent = "Tak for spillet!";
        box.append(main("Nyt spil", resetGame));
      }
    }

    function renderStage() {
      const st = $("tv-stage");
      st.innerHTML = "";
      if (S.phase === "lobby") return st.append(lobbyView());
      if (S.phase === "final") return st.append(finalView());
      const q = QUIZ[S.round];
      st.append(h("div", { class: "q-head" },
        h("div", { class: "cat" }, `${q.emoji} ${q.category}`, h("span", { class: "round" }, `· Kategori ${S.round + 1} af ${QUIZ.length}`)),
        h("h1", {}, q.question),
        h("div", { class: "order" }, `⬆ ${q.order}`)));
      st.append(S.phase === "ranking" ? cardsView() : revealView());
    }

    function lobbyView() {
      const wrap = h("div", { class: "lobby" });
      wrap.append(h("div", { class: "lobby-intro" },
        h("h1", {}, "Velkommen til Rangér Det!"),
        h("p", {}, "Hvert hold scanner sin QR-kode. Ranger de seks kort i den rigtige rækkefølge — 3 point for præcis plads, 1 point hvis I er én plads fra, +5 bonus for en perfekt runde."),
        h("p", { class: "lobby-code" }, "Spilkode: ", h("b", {}, S.code))));
      const on = connectedTeams();
      for (const k of TEAMS) wrap.append(joinCard(k, on[k]));
      return wrap;
    }
    function joinCard(k, isOn) {
      const input = h("input", { value: S.names[k], maxlength: 24, "aria-label": "Holdnavn" });
      input.addEventListener("input", () => { S.names[k] = input.value || (k === "t1" ? "Hold 1" : "Hold 2"); save(); broadcast(); });
      const qr = h("div", { class: "qr" });
      qr.innerHTML = qrSvg(teamUrl(k));
      return h("div", { class: `join-card ${k}` },
        input, qr,
        h("div", { class: "pill" }, h("span", { class: "dot" + (isOn ? " on" : "") }), isOn ? "Telefon forbundet" : "Venter på telefon …"),
        h("div", { class: "link" }, teamUrl(k)));
    }
    function qrSvg(url) {
      const qr = qrcode(0, "M");
      qr.addData(url);
      qr.make();
      return qr.createSvgTag({ cellSize: 8, margin: 1, scalable: true });
    }
    function showQrOverlay() {
      const ov = h("div", {
        style: "position:fixed;inset:0;background:rgba(8,10,30,.92);display:grid;place-items:center;z-index:40",
        onclick: () => ov.remove()
      });
      const inner = h("div", { class: "lobby", style: "width:min(1100px,90vw)" });
      const on = connectedTeams();
      for (const k of TEAMS) inner.append(joinCard(k, on[k]));
      ov.append(inner);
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
          step("3", "Lås jeres svar", "Tryk \"Lås vores svar\". I kan fortryde, indtil quizmasteren viser resultatet."),
          step("4", "Se resultatet", "Den rigtige rækkefølge afsløres fra nr. 6 op til nr. 1, og I får point.")),
        h("div", { class: "points" },
          pts("p3", "+3", "Præcis rigtig plads"),
          pts("p1", "+1", "Én plads ved siden af"),
          pts("bonus", "+5", "Bonus for perfekt rækkefølge")),
        h("p", { class: "foot" }, "10 kategorier · Max 23 point pr. runde · Flest point vinder 🏆"),
        h("p", { class: "close" }, "Klik for at lukke")));
      document.body.append(ov);
    }

    function cardsView() {
      const grid = h("div", { class: "cards" });
      const imgById = Object.fromEntries(QUIZ[S.round].items.map((i) => [i.id, i]));
      roundCards(S.code, S.round).forEach((c, i) => {
        grid.append(h("div", { class: "card", style: `--c:${c.color};animation-delay:${i * 90}ms` },
          h("div", { class: "photo", style: imgStyle(c.id) }),
          h("div", { class: "swatch" }, c.colorName),
          h("div", { class: "name" }, imgById[c.id].name)));
      });
      return grid;
    }

    function revealView() {
      const q = QUIZ[S.round];
      const res = S.results[S.round];
      const colors = colorMap(S.code, S.round);
      const box = h("div", { class: "reveal" });
      box.append(h("div", { class: "reveal-head" },
        h("div", { class: "th" }, "Plads"), h("div", {}, "Rigtigt svar"),
        h("div", { class: "th" }, S.names.t1), h("div", { class: "th" }, S.names.t2)));
      q.items.forEach((it, idx) => {
        // reveal from the bottom (#6) up to #1
        const shown = S.step >= q.items.length - idx;
        const guess = (k) => {
          const g = res[k].per[it.id];
          return h("div", { class: "guess" },
            h("span", { class: "placed" }, g.placed ? `lagt som nr. ${g.placed}` : "intet svar"),
            h("span", { class: "gain p" + g.pts }, `+${g.pts}`));
        };
        box.append(h("div", { class: "r-row " + (shown ? "shown" : "hidden-row"), style: `--c:${colors[it.id].color}` },
          h("div", { class: "stripe" }),
          h("div", { class: "rank" }, idx + 1),
          h("div", { class: "item" },
            h("div", { class: "thumb", style: imgStyle(it.id) }),
            h("div", { class: "txt" }, h("div", { class: "n" }, it.name), h("div", { class: "v" }, it.value))),
          guess("t1"), guess("t2")));
      });
      const wrap = h("div", { style: "flex:1;display:flex;flex-direction:column;min-height:0" }, box);
      if (S.step >= 6) {
        const sum = (k) => h("div", { class: `s ${k}` }, `${S.names[k]}: +${res[k].total}`,
          res[k].bonus ? h("span", { class: "bonus" }, ` (inkl. +${res[k].bonus} perfekt-bonus!)`) : null,
          res[k].answered ? null : h("span", { style: "color:var(--muted)" }, " (intet svar)"));
        wrap.append(h("div", { class: "round-sum" }, sum("t1"), sum("t2")));
        wrap.append(h("div", { style: "text-align:center;color:var(--muted);margin-top:.6vh;font-size:.95rem" }, `Kilde: ${q.source}`));
      }
      return wrap;
    }

    function finalView() {
      const t = totals();
      const winner = t.t1 === t.t2 ? null : t.t1 > t.t2 ? "t1" : "t2";
      const rows = QUIZ.map((q, r) => {
        const res = S.results[r];
        return h("tr", {}, h("td", {}, `${q.emoji} ${q.category}`),
          h("td", { class: "n" }, res ? res.t1.total : "–"), h("td", { class: "n" }, res ? res.t2.total : "–"));
      });
      return h("div", { class: "final" },
        h("div", { class: "crown" }, winner ? "🏆" : "🤝"),
        h("h1", {}, winner ? `${S.names[winner]} vinder!` : "Uafgjort!"),
        h("div", { class: "totals" },
          ...TEAMS.map((k) => h("div", { class: `tot ${k}` }, h("div", { class: "nm" }, S.names[k]), h("div", { class: "sc" }, t[k])))),
        h("table", {}, h("tr", {}, h("th", {}, "Kategori"), h("th", {}, S.names.t1), h("th", {}, S.names.t2)), ...rows));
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
    let peer = null, conn = null, retryTimer = null, lastData = 0;
    let state = null, lastKey = "";
    let sortable = null;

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
      retryTimer = setTimeout(() => {
        if (!peer || peer.destroyed) return startPeer();
        if (peer.disconnected) { try { peer.reconnect(); } catch {} }
        openConn();
      }, 2500);
    }
    // if the TV goes quiet (laptop slept, wifi blip) reconnect
    setInterval(() => {
      if (conn && conn.open && Date.now() - lastData > 15000) { lastData = Date.now(); openConn(); }
    }, 5000);
    function sendMsg(m) {
      if (conn && conn.open) { conn.send(m); return true; }
      alert("Ikke forbundet til TV'et lige nu — prøv igen om et øjeblik.");
      return false;
    }

    function onData(msg) {
      lastData = Date.now();
      if (!msg || msg.type !== "state") return;
      state = msg;
      render();
    }

    // ---------- rendering
    function renderTeamTag() {
      const box = $("ph-team");
      box.innerHTML = "";
      if (!team || !state) return;
      box.append(h("div", { class: `team-tag ${team}` },
        h("span", { class: "badge" }, team === "t1" ? "1" : "2"), state.names[team]));
    }
    function render() {
      renderTeamTag();
      const key = JSON.stringify([team, state.phase, state.round, state.sub, !!state.result, state.revealing, state.names, state.totals]);
      if (key === lastKey) return; // nothing new – don't disturb a drag in progress
      lastKey = key;
      if (sortable) { sortable.destroy(); sortable = null; }
      const body = $("ph-body");
      body.innerHTML = "";
      if (!team) return body.append(pickTeam());
      if (state.phase === "lobby") {
        const msg = centerMsg("🎉", "I er med!", "Venter på at quizmasteren starter spillet.");
        msg.append(h("div", { class: "ph-rules" },
          h("b", {}, "Sådan spiller I"),
          h("p", {}, "Træk de seks kort i rækkefølge, nr. 1 øverst, og tryk \"Lås vores svar\"."),
          h("p", {}, h("span", { class: "gain p3" }, "+3"), " præcis rigtig plads"),
          h("p", {}, h("span", { class: "gain p1" }, "+1"), " én plads ved siden af"),
          h("p", {}, h("span", { class: "gain bonus" }, "+5"), " bonus for perfekt rækkefølge")));
        return body.append(msg);
      }
      if (state.phase === "final") return body.append(finalMsg());
      if (state.phase === "ranking") return body.append(rankingView());
      if (state.revealing) return body.append(centerMsg("👀", "Kig på TV'et!", "Den rigtige rækkefølge bliver afsløret nu …"));
      if (state.result) return body.append(resultView());
    }
    function centerMsg(big, title, text) {
      return h("div", { class: "ph-center" }, h("div", { class: "big" }, big), h("h2", {}, title), h("p", {}, text));
    }
    function pickTeam() {
      const choose = (t) => () => {
        team = t;
        localStorage.setItem("rangerdet-team-" + code, t);
        history.replaceState(null, "", `?room=${code}&team=${t === "t1" ? 1 : 2}`);
        conn && conn.open && conn.send({ type: "hello", team });
        render();
      };
      return h("div", { class: "ph-center" },
        h("div", { class: "big" }, "🙋"), h("h2", {}, "Hvilket hold er I?"),
        h("div", { class: "team-pick" },
          h("button", { class: "t1", onclick: choose("t1") }, state.names.t1),
          h("button", { class: "t2", onclick: choose("t2") }, state.names.t2)));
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
      const locked = !!state.sub;
      let order = locked ? state.sub : null;
      if (!order) {
        try { order = JSON.parse(localStorage.getItem(orderKey())); } catch {}
        if (!Array.isArray(order) || order.length !== q.cards.length || !order.every((id) => byId[id])) order = q.cards.map((c) => c.id);
      }
      const list = h("div", { class: "ph-list" }, ...order.map((id) => cardEl(byId[id])));
      const ranks = h("div", { class: "ph-ranks" }, ...order.map((_, i) => h("div", {}, i + 1)));
      const wrap = h("div", { class: "ph-body" + (locked ? " locked" : "") },
        header(), h("div", { class: "ph-list-wrap" }, ranks, list));
      const currentOrder = () => [...list.children].map((el) => el.dataset.id);
      if (!locked) {
        sortable = new Sortable(list, {
          animation: 180, delay: 0, touchStartThreshold: 3, forceFallback: true, fallbackTolerance: 3,
          onEnd: () => localStorage.setItem(orderKey(), JSON.stringify(currentOrder()))
        });
        wrap.append(h("div", { class: "ph-actions" },
          h("button", { class: "btn", onclick: () => sendMsg({ type: "submit", order: currentOrder() }) }, "🔒 Lås vores svar")));
      } else {
        wrap.append(h("div", { class: "ph-actions" },
          h("div", { class: "ph-locked-note" }, "✓ Svar låst — venter på quizmasteren"),
          h("button", { class: "btn ghost", onclick: () => sendMsg({ type: "unsubmit" }) }, "Fortryd og ret svaret")));
      }
      return wrap;
    }
    function resultView() {
      const { mine, correct, colors } = state.result;
      const rows = correct.map((it, idx) => {
        const g = mine.per[it.id];
        return h("div", { class: "ph-res-row", style: `--c:${colors[it.id].color}` },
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
        h("span", { class: "pill" }, state.names.t1, ": ", h("b", {}, state.totals.t1)),
        h("span", { class: "pill" }, state.names.t2, ": ", h("b", {}, state.totals.t2)));
    }
    function finalMsg() {
      const t = state.totals;
      const other = team === "t1" ? "t2" : "t1";
      const won = t[team] > t[other], tie = t[team] === t[other];
      if (won) confetti();
      return h("div", { class: "ph-center" },
        h("div", { class: "big" }, tie ? "🤝" : won ? "🏆" : "👏"),
        h("h2", {}, tie ? "Uafgjort!" : won ? "I vandt!" : `${state.names[other]} vandt`),
        scores());
    }

    startPeer();
  }

  // ======================================================================
  //  ROUTING
  // ======================================================================
  const params = new URLSearchParams(location.search);
  const room = (params.get("room") || "").toUpperCase().replace(/[^A-Z]/g, "");
  const teamParam = params.get("team") === "1" ? "t1" : params.get("team") === "2" ? "t2" : null;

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
