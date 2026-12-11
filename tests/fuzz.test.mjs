// Zufallstest ohne Verbindung: viele Runden mit zufälligen Bedienschritten über die echten Fenster.
// Nach jedem Schritt prüft der unabhängige Prüfer (tests/lib/page.js) die Regeln; nach jedem Block wird neu geladen
// und verglichen, dass nichts verloren geht oder sich verändert.
const CONFIGS = [
  { name: "Qualifikation 5 Boulder", round: { preset: "q", ath: null } },
  { name: "Qualifikation 5 Boulder, 40 Athleten", round: { preset: "q", ath: 40 } },
  { name: "Halbfinale 4 Boulder", round: { preset: "s", ath: null } },
  { name: "Finale im Intervall, 12 Athleten (dicht)", round: { preset: "jf", ath: 12 } },
  { name: "Flash 2 Kurse à 3 Boulder, 30 Athleten", round: { preset: "jq", ath: 30 } },
  { name: "Eigene: 5 Boulder ohne Ruhe-Intervall", round: { preset: "c", n: 5, rest: false, ath: null } },
  { name: "Wechselnde Einstellungen", round: { preset: "q", ath: null }, settings: true },
  { name: "Stresstest 5 Boulder (Tippfehler, viele TIs je Athlet, außer der Reihe)", round: { preset: "q", ath: null }, hard: true },
  { name: "Stresstest 2 Kurse, 20 Athleten", round: { preset: "jq", ath: 20 }, hard: true },
  { name: "Stresstest 4 Boulder, 16 Athleten", round: { preset: "s", ath: 16 }, hard: true },
];

export async function fuzz({ chrome, site, rep, seed, long }) {
  const { ok } = rep;
  const per = long ? 6000 : 600, chunk = 150;
  console.log(`\nZufallstest ohne Verbindung (${CONFIGS.length} Rundenarten × ${per} Schritte)`);
  let total = 0;
  for (const [ci, cfg] of CONFIGS.entries()) {
    const dev = await chrome.device(site);
    await dev.ev(`setLang('de'); __setClock(9,0,0); T.round(${JSON.stringify(cfg.round)}); T.fuzzStart(); return 1;`);
    let failed = null, steps = 0, reloads = 0;
    for (let k = 0; steps < per && !failed; k++) {
      const n = Math.min(chunk, per - steps);
      const r = await dev.ev(`return T.fuzzRun(${seed * 100 + ci * 1000 + k}, ${n}, ${JSON.stringify({ settings: !!cfg.settings, hard: !!cfg.hard })});`);
      if (r.fail) { failed = { ...r, chunk: k, seed }; break; }
      steps += n;
      // Neuladen: Speicherung muss alles unverändert zurückbringen (fixe Ergebnisse werden nicht neu berechnet)
      const before = await dev.ev(`return T.state();`);
      await dev.reload(); reloads++;
      const after = await dev.ev(`return T.state();`);
      if (before !== after) { failed = { reload: true, chunk: k, before: before.slice(0, 400), after: after.slice(0, 400) }; break; }
      const errs = await dev.ev(`return T.check();`);
      if (errs.length) { failed = { afterReload: true, errs }; break; }
    }
    total += steps;
    ok(!failed, `${cfg.name}: ${steps} Schritte, ${reloads}× neu geladen, Prüfer ohne Befund`, failed);
    ok(!dev.errors.length, `${cfg.name}: keine JavaScript-Fehler`, dev.errors.slice(0, 5));
  }
  console.log(`  ${total} Zufallsschritte`);
}
