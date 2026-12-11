// Läuft im Browser (vor dem Laden der App eingebunden). Bedienung über die echten Fenster und Buttons
// und ein unabhängiger Prüfer, der nur die gespeicherten Ergebnisse und die Regeln kennt – nicht den Rechenweg der App.
window.T = {
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  inp(id, v, ev = "input") { const e = $(id); e.value = v; e.dispatchEvent(new Event(ev)); },
  // Warten, bis Abfragen/Hochladen fertig sind – oder eine Rückfrage offen ist (die blockiert die Warteschlange bewusst)
  async flush(ms = 15000) { const end = Date.now() + ms; let calm = 0;
    while (Date.now() < end && calm < 3) { await T.sleep(15); calm = (czPend.L || czPend.B) && !$("czAskDlg").open ? 0 : calm + 1; } },

  /* ---------- Boulder ---------- */
  round(o) {   // Runde einstellen: {preset, n, rot, change, rest, ath}
    if (o.preset) { $("bPreset").value = o.preset; $("bPreset").onchange(); }
    if (o.n !== undefined) T.inp("bN", String(o.n));
    if (o.rot !== undefined) T.inp("bRot", String(o.rot));
    if (o.change !== undefined) T.inp("bChange", String(o.change));
    if (o.rest !== undefined) { $("bRestRot").checked = o.rest; $("bRestRot").dispatchEvent(new Event("change")); }
    if (o.ath !== undefined) T.inp("bAth", o.ath === null ? "" : String(o.ath));
  },
  addB(o) { showTab("boulder"); $("bAdd").click(); return T.fillB(o); },
  editB(i, o) { showTab("boulder"); bSel = i; renderBoulder(); $("bEdit").click(); return T.fillB(o); },
  delB(i) { showTab("boulder"); bSel = i; renderBoulder(); $("bDel").click(); },
  fillB(o) {
    if (o.course) document.querySelector(`#bCourse button[data-v="${o.course}"]`).click();
    if (o.pos !== undefined) T.inp("bPos", String(o.pos));
    if (o.bib !== undefined) T.inp("bBib", o.bib);
    if (o.B) document.querySelector(`#bBoulder button[data-v="${o.B}"]`).click();
    if (o.t0 !== undefined) {
      T.inp("bT0", o.t0); $("bT0").dispatchEvent(new Event("change"));
      if ($("bLateDlg").open) { T.lateAsked = true; (o.late ? $("bLateYes") : $("bLateNo")).click(); } else T.lateAsked = false;
    }
    if (o.resolved !== undefined && !$("bB1Wrap").classList.contains("hidden")) { $("bResolved").checked = o.resolved; $("bResolved").dispatchEvent(new Event("change")); }
    if (o.remain !== undefined) T.inp("bRemain", o.remain);
    const gapShown = !$("bGapWrap").classList.contains("hidden");
    if (o.gap && gapShown) document.querySelector(`#bGap button[data-v="${o.gap}"]`).click();
    const prev = $("bPrev").textContent;
    $("bOk").click();
    const open = $("bDlg").open, err = open ? $("bErr").textContent : "";
    if (open) $("bDlg").close();
    return { prev, err, open, gapShown, late: T.lateAsked };
  },
  // Kurzfassung eines TI für Vergleiche
  sumB(o) { const S = bSettings(), r = o.res; return r && { no: o.no, P: r.P, t: r.t, G: r.G, R: r.R, k: r.k, scen1: !!r.scen1, reuse: !!r.reuse, reuseNo: r.reuseNo ?? null,
    vor: r.P && r.G !== null && !r.reuse ? vorPos(o, S) : null, end: isEnd(o, S), shift: o.shift || 0, notes: r.notes.map((n) => typeof n === "string" ? n : n.k) }; },
  state() { return JSON.stringify({ tis: bTIs.map((o) => ({ uid: o.uid, no: o.no, pos: o.pos, B: o.B, course: o.course, shift: o.shift || 0, t0: o.t0, res: o.res && cleanRes(o.res) })), ghosts: bGhosts.map((g) => ({ no: g.no, B: g.B, course: g.course, res: cleanRes(g.res) })), inputs: bInputs(), format: bState.format }); },

  /* ---------- Lead ---------- */
  addL(o) { showTab("lead"); $("lAdd").click(); return T.fillL(o); },
  editL(i, o) { showTab("lead"); lSel = i; calcLead(); $("lEdit").click(); return T.fillL(o); },
  fillL(o) {
    if (o.route !== undefined) T.inp("lRoute", o.route);
    if (o.bib !== undefined) T.inp("lBib", o.bib);
    if (o.pos !== undefined) T.inp("lPos", String(o.pos));
    if (o.holds !== undefined) T.inp("lHolds", String(o.holds));
    if (o.ref !== undefined) T.inp("lRef", o.ref);
    const prev = $("lPrev").textContent; $("lOk").click();
    const open = $("lDlg").open, err = open ? $("lErr").textContent : ""; if (open) $("lDlg").close();
    return { prev, err, open };
  },
  leadText() { return $("lResult").textContent.replace(/\s+/g, " ").trim(); },

  /* ---------- Unabhängiger Prüfer (Boulder, Intervall-Format) ----------
     Modell: Achse = Intervalle an Boulder 1. Lücken (G) aller Slots werden an B1 freigehalten, die regulären Athleten
     füllen die übrigen B1-Intervalle der Reihe nach und ziehen alle p Intervalle einen Boulder weiter.
     Geprüft wird nur Physik/Regel: kein Boulder doppelt belegt, keine Lücke doppelt, Pause zwischen zwei Einsätzen
     desselben Athleten, Slot liegt auf dem Weg seiner Lücke, mitgenutzter Slot passt, TI-Intervall passt zum Ablauf. */
  check() {
    const errs = [];
    if (bState.format !== "fix") return errs;
    const S = bSettings(), p = S.p, N = S.N;
    const all = bTIs.concat(bGhosts).filter((o) => o.res && o.res.P);
    for (const c of S.two ? ["A", "B"] : [null]) {
      const ax = all.filter((o) => !c || o.course === c), tis = ax.filter((o) => !o.ghost), tag = c ? `[Kurs ${c}] ` : "";
      const gaps = new Map();
      for (const o of ax) {
        const r = o.res;
        if (r.G === null) { if (!r.reuse) errs.push(tag + `TI ${o.no}: keine Lücke, aber kein mitgenutzter Slot`); continue; }
        if (gaps.has(r.G)) errs.push(tag + `Lücke im Intervall ${r.G} doppelt (TI ${gaps.get(r.G).no} und TI ${o.no})`);
        gaps.set(r.G, o);
        if (r.scen1 ? r.R !== r.G : r.R !== r.G + p * (o.B - 1)) errs.push(tag + `TI ${o.no}: Slot ${r.R} liegt nicht auf dem Weg seiner Lücke ${r.G}`);
      }
      // Gleicher Athlet = gleiche effektive Position, verschiedene Athleten = verschiedene
      const byPos = new Map(), byP = new Map();
      for (const o of tis) {
        if (byPos.has(o.pos) && byPos.get(o.pos) !== o.res.P) errs.push(tag + `Startposition ${o.pos} mit zwei Achsenplätzen`);
        byPos.set(o.pos, o.res.P);
      }
      for (const [pos, P] of byPos) { if (byP.has(P) && byP.get(P) !== pos) errs.push(tag + `Pos ${pos} und Pos ${byP.get(P)} gleichzeitig an B1 (P=${P})`); byP.set(P, pos); }
      // Athletenzahl: bekannt (Ende der Startliste) oder offen (dann genug Athleten hinter allen Lücken)
      let shiftA = 0;
      if (S.A) { const s = tis.slice().sort((a, b) => +a.pos - +b.pos); if (s.length) { shiftA = s[0].shift || 0; s.forEach((o) => { if (+o.pos <= S.A) shiftA = o.shift || 0; }); } }
      const maxG = Math.max(0, ...gaps.keys());
      const Pmax = S.A ? Math.max(S.A + shiftA, ...ax.map((o) => o.res.P)) : Math.max(...ax.map((o) => o.res.P), 0) + maxG + 2 * N + 2;
      const b1 = []; for (let i = 0, P = 1; P <= Pmax; i++) { if (gaps.has(i)) continue; b1[P++] = i; }
      const occ = new Map(), climbs = new Map();
      const put = (B, r, who, P) => {
        const k = B + ":" + r;
        if (occ.has(k)) errs.push(tag + `Boulder ${B} im Intervall ${r} doppelt belegt: ${occ.get(k)} und ${who}`); else occ.set(k, who);
        if (P) { if (!climbs.has(P)) climbs.set(P, []); climbs.get(P).push({ B, r, who, sc1: who.includes("Szenario 1") }); }
      };
      const sc1 = new Map(); tis.filter((o) => o.res.scen1).forEach((o) => sc1.set(o.res.P, o));
      for (let P = 1; P <= Pmax; P++) {
        const s0 = b1[P], base = sc1.has(P) ? sc1.get(P).res.G : s0;
        put(1, s0, "Pos" + P, P);
        for (let j = 2; j <= N; j++) put(j, base + p * (j - 1), "Pos" + P, P);
      }
      for (const o of ax) {
        const r = o.res;
        if (r.scen1) { if (!o.ghost) put(1, r.G, `TI ${o.no} (Szenario 1)`, r.P); continue; }
        if (r.reuse) {
          const own = ax.find((q) => q.res.sid === r.reuseSid && q.res.G !== null && !q.res.reuse && !q.res.scen1);
          if (!own) errs.push(tag + `TI ${o.no}: mitgenutzter Slot ${r.reuseSid} existiert nicht`);
          else {
            if (r.R !== own.res.G + p * (o.B - 1)) errs.push(tag + `TI ${o.no}: mitgenutzter Slot erreicht B${o.B} nicht im Intervall ${r.R}`);
            if (!own.ghost && own.B === o.B) errs.push(tag + `TI ${o.no}: nutzt Slot von TI ${own.no} am selben Boulder`);
          }
          put(o.B, r.R, `TI ${o.no} (mitgenutzt)`, r.P); continue;
        }
        if (!o.ghost) put(o.B, r.R, `TI ${o.no}`, r.P);
      }
      // Pause: mit Ruhe-Intervall nie zwei Einsätze direkt hintereinander (das Intervall davor ist die Call Zone)
      if (p === 2) for (const [P, list] of climbs) {
        if (!byP.has(P)) continue;
        list.sort((a, b) => a.r - b.r);
        // Ausnahme Szenario 1 (Judge Guide §5.2): Restzeit an B1 direkt im nächsten Intervall nach dem TI
        for (let i = 1; i < list.length; i++) if (list[i].r - list[i - 1].r < 2 && !(list[i].sc1 && list[i].r === list[i - 1].r + 1 && list[i - 1].B === 1)) errs.push(tag + `Pos ${byP.get(P)} ohne Pause: ${list[i - 1].who} (${list[i - 1].r}) → ${list[i].who} (${list[i].r})`);
      }
      // Das gespeicherte TI-Intervall muss zum Ablauf des Athleten passen (er war dann wirklich an diesem Boulder)
      for (const o of tis) {
        const r = o.res, mine = (climbs.get(r.P) || []).filter((x) => x.B === o.B && x.r === r.t);
        if (!mine.length) errs.push(tag + `TI ${o.no}: Athlet war im TI-Intervall ${r.t} nicht an B${o.B}`);
        if (r.R <= r.t) errs.push(tag + `TI ${o.no}: Slot ${r.R} nicht nach dem TI-Intervall ${r.t}`);
      }
    }
    return errs;
  },
  /* ---------- Zufallsbedienung ----------
     Simuliert eine Runde: Die (gesteuerte) Uhr läuft, TIs passieren meist in der Reihenfolge, manchmal nachträglich
     (späte Entscheidung, Eingabe außer der Reihe, falsche Startposition). Nach jedem Schritt: Prüfer + „Ergebnisse sind fix“. */
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  fuzzStart() { sessionStorage.setItem("__rs", String(nowSec())); },
  fuzzStep(R, opt = {}) {
    const S = bSettings(), N = S.N, p = S.p, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (l) => l[Math.floor(R() * l.length)];
    let rs = +sessionStorage.getItem("__rs"); if (!rs) { T.fuzzStart(); rs = nowSec(); }
    __advance(Math.round(R() * S.cycle * 1.3));
    let cur = Math.floor((nowSec() - rs) / S.cycle);
    // Eine Runde dauert realistisch höchstens ~70 Intervalle, danach beginnt eine neue (Stresstest: länger)
    let autoKnown = null;
    if (cur > (opt.hard ? 140 : 70)) { autoKnown = bTIs.map((o) => o.uid); $("bReset").click(); T.fuzzStart(); rs = nowSec(); cur = 0; }
    const x = R(); let act;
    const snap = new Map(bTIs.map((o) => [o.uid, o.res && JSON.stringify([o.res.t, o.res.G, o.res.R, o.res.reuseSid, o.res.scen1])]));
    const W = opt.hard ? [0.55, 0.7, 0.8, 0.83, 0.835] : [0.3, 0.4, 0.46, 0.49, 0.495];   // Anteile: neu, ändern, löschen, Einstellungen, alles löschen
    if (x < W[0] || (!bTIs.length && R() < 0.5)) {
      const course = S.two ? pick(["A", "B"]) : undefined;
      const a = Math.max(0, cur - (R() < (opt.hard ? 0.8 : 0.9) ? 0 : ri(1, opt.hard ? 4 : 2)));
      // Nur Boulder, an denen zu dieser Zeit schon jemand sein kann (B5 frühestens im Intervall p·4)
      const B = Math.min(opt.maxB || N, opt.hard ? ri(1, N) : ri(1, Math.min(N, Math.floor(a / p) + 1)));
      const base = a - p * (B - 1);
      const gaps = bTIs.concat(bGhosts).filter((o) => o.res && o.res.P && o.res.G !== null && o.res.G < base && (!S.two || o.course === course)).length;
      let pos = Math.max(1, base + 1 - gaps);
      const hard = opt.hard;   // Stresstest: viele Tippfehler und viele TIs desselben Athleten
      if (R() < (hard ? 0.15 : 0.05)) pos = Math.max(1, pos + pick([-2, -1, 1, 2]));
      if (R() < (hard ? 0.1 : 0) && bTIs.length) pos = +pick(bTIs).pos;
      if (S.A && pos > S.A) pos = ri(Math.max(1, S.A - 5), S.A);
      if (opt.minPos && course === "B") pos = Math.max(opt.minPos, pos);   // Callzone-Testdaten: Kurs B beginnt bei Startposition 3
      const t0 = secToClock(rs + a * S.cycle + ri(0, 40));
      act = { add: { course, pos, B, t0, resolved: R() < 0.4, gap: pick([1, 2, 2]), remain: R() < 0.3 ? `${ri(0, 4)}:${String(ri(0, 59)).padStart(2, "0")}` : undefined, bib: !opt.noBib && R() < 0.3 ? String(ri(100, 199)) : undefined, late: R() < 0.5 } };
      act.r = T.addB(act.add); if (!act.r.open) act.uid = bCur().uid;
    } else if (x < W[1] && bTIs.length) {
      const i = ri(0, bTIs.length - 1), o = bTIs[i], ch = {}, w = ri(0, 4);
      if (w === 0) ch.pos = Math.max(opt.minPos && o.course === "B" ? opt.minPos : 1, +o.pos + pick([-1, 1]));
      if (w === 1) ch.B = ri(1, opt.maxB || N);
      if (w === 2) ch.t0 = secToClock((timeToSec(o.t0) ?? nowSec()) + pick([-1, 1]) * S.cycle), ch.late = R() < 0.5;
      if (w === 3) ch.gap = pick([1, 2]);
      if (w === 4) ch.resolved = R() < 0.5;
      act = { edit: o.no, uid: o.uid, ch }; act.r = T.editB(i, ch);
    } else if (x < W[2] && bTIs.length) {
      const i = ri(0, bTIs.length - 1); act = { del: bTIs[i].no, uid: bTIs[i].uid }; T.delB(i);
    } else if (x < W[3] && opt.settings) {
      const w = ri(0, 3);
      if (w === 0) act = { ath: R() < 0.4 ? null : ri(15, 60) };
      if (w === 1) act = { preset: pick(["q", "s", "jf", "jq", "c"]) };
      if (w === 2) act = { rest: R() < 0.8 };
      if (w === 3) act = { rot: pick([4, 5, 4.5]) };
      T.round(act); act.settings = true;
    } else if (x < W[4]) {
      act = { reset: true, known: bTIs.map((o) => o.uid) }; $("bReset").click(); T.fuzzStart();
    } else { act = { wait: true }; }
    // Ergebnisse sind fix: Ein anderer TI darf sich nur ändern, wenn er neu berechnet und markiert wurde
    const errs = T.check();
    if (!act.settings && !act.reset) for (const o of bTIs) {
      const before = snap.get(o.uid), now = o.res && JSON.stringify([o.res.t, o.res.G, o.res.R, o.res.reuseSid, o.res.scen1]);
      const self = (act.edit && act.edit === o.no) || (act.add && act.r && !act.r.open && o === bTIs[bTIs.length - 1]);
      if (before !== undefined && before !== now && !self && !o.res.notes.some((n) => n.k === "recalc")) errs.push(`TI ${o.no} hat sich ohne Hinweis geändert (${before} → ${now})`);
    }
    if ($("bDlg").open || $("bLateDlg").open) errs.push("Fenster blieb offen");
    if (autoKnown) { act.reset = true; act.known = (act.known || []).concat(autoKnown); }
    return { act, errs };
  },
  fuzzRun(seed, n, opt) {
    const R = T.rng(seed), log = [];
    for (let i = 0; i < n; i++) {
      const pre = opt.debug ? JSON.stringify({ st: T.state(), ls: Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('ti.')).map((k) => [k, localStorage.getItem(k)])), now: nowSec(), rs: sessionStorage.getItem('__rs') }) : null; const { act, errs } = T.fuzzStep(R, opt); log.push(opt.debug ? { act, pre } : act); if (log.length > (opt.debug ? 4 : 12)) log.shift();
      if (errs.length) return { fail: true, step: i, errs, log, state: T.state() };
    }
    return { fail: false, n, tis: bTIs.length, ghosts: bGhosts.length };
  },
};
