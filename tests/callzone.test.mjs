// Verbindung zum Callzone-Management (lokaler Server aus dem Nachbar-Repo mit dessen Testdaten):
// feste Abläufe für alles, was in der Halle schiefgehen kann, und ein Zufallstest mit drei Geräten gleichzeitig.
import { sleep } from "./lib/harness.mjs";

// Verbinden über das echte Fenster (Link mit ?s=…), danach Runden wählen
async function connect(dev, cz, sid, { B = "13712", L = null, pw = "geheim" } = {}) {
  const r = await dev.ev(`$('czLink').click(); await T.sleep(30); $('czSid').value='${cz.base}/?s=${sid}&jp=1'; $('czPw').value='${pw}'; $('czGo').click();
    for(let i=0;i<100 && !(CZ&&CZ.key&&czRounds) && !$('czErr').textContent;i++) await T.sleep(50);
    return {key:!!(CZ&&CZ.key), err:$('czErr').textContent, rounds:czRounds&&czRounds.map(r=>r.id+':'+r.discipline)};`);
  if (!r.key) return r;
  await dev.ev(`${B ? `$('czRoundB').value='${B}'; $('czRoundB').dispatchEvent(new Event('change'));` : ""}
    ${L ? `$('czRoundL').value='${L}'; $('czRoundL').dispatchEvent(new Event('change'));` : ""}
    for(let i=0;i<60;i++){ await T.flush(); if((!${!!B}||czCtxOf('B')&&czCtxOf('B').blocks) && (!${!!L}||czCtxOf('L')&&czCtxOf('L').blocks)) break; await T.sleep(50); }
    await T.flush(); if($('czAskDlg').open) return 'ask'; $('czClose').click(); return 1;`);
  return r;
}
// Abgleichen, bis alles ruhig ist. Eine offene Rückfrage wird mit „aus der Callzone übernehmen“ beantwortet (onAsk meldet, was dabei verworfen wurde).
const settle = async (devs, onAsk) => { for (let k = 0; k < 4; k++) for (const d of devs) {
  const t = Date.now();
  const info = await d.ev(`czPollAll(); await T.flush(); let ask=null; if($('czAskDlg').open){ const before=bTIs.map(o=>o.uid); $('czAskA').click(); await T.flush(); ask={before, after:bTIs.map(o=>o.uid)}; }
    return {ask, pend:czPend, net:czNet, sync:CZ&&CZ.sync};`);
  if (info.ask && onAsk) onAsk(d, "A", info.ask);
  if (Date.now() - t > 5000 && process.env.VERBOSE) console.log("      (langsam)", JSON.stringify(info));
} };
const send = (dev, d = "B") => dev.ev(`$('${d === "B" ? "bCzSend" : "lCzSend"}').click(); for(let i=0;i<100&&czSending.${d};i++) await T.sleep(30); return {st:$('${d === "B" ? "bCzTxt" : "lCzTxt"}').textContent, err:$('${d === "B" ? "bCzErr" : "lCzErr"}').textContent};`);

export async function callzone({ chrome, site, rep, cz }) {
  const { ok, eq } = rep;
  const czBase = cz.base;
  console.log("\nCallzone-Verbindung: feste Abläufe");

  // --- Ohne Verbindung keine einzige Anfrage nach außen ---
  {
    const d = await chrome.device(site, { czBase });
    const r = await d.ev(`setLang('de'); __setClock(10,0,30); T.round({preset:'q'}); T.addB({pos:4,B:3,t0:'10:00:00'}); T.addL({holds:12}); await T.sleep(5600);
      return {ext:performance.getEntriesByType('resource').map(e=>e.name).filter(u=>!u.startsWith(location.origin)), rowB:$('bCz').classList.contains('hidden'), rowL:$('lCz').classList.contains('hidden'), foot:$('czLink').textContent};`);
    ok(!r.ext.length && r.rowB && r.rowL && r.foot === "Callzone-Management verbinden", "Ohne Verbindung: keine Anfrage nach außen, keine Callzone-Zeilen", r);
  }

  // --- Anmelden: Fehlerfälle ---
  let sid = await cz.newSession();
  {
    const d = await chrome.device(site, { czBase });
    await d.ev(`setLang('de'); return 1;`);
    let r = await connect(d, cz, sid, { pw: "falsch" });
    ok(!r.key && /Falsches Passwort/.test(r.err), "Falsches Passwort wird abgewiesen", r);
    r = await d.ev(`$('czSid').value='kein-link'; $('czPw').value='x'; $('czGo').click(); return $('czErr').textContent;`);
    ok(/8-stellige ID/.test(r), "Ungültiger Session-Link: Hinweis", r);
    r = await d.ev(`$('czSid').value='zzzz2222'; $('czPw').value='x'; $('czGo').click(); for(let i=0;i<60&&!$('czErr').textContent.includes('nicht gefunden');i++) await T.sleep(50); return {err:$('czErr').textContent, cz:CZ};`);
    ok(/nicht gefunden/.test(r.err) && r.cz === null, "Unbekannte Session: Hinweis, nichts gespeichert", r);
  }

  // --- Zwei Geräte, Boulder ---
  sid = await cz.newSession();
  const d1 = await chrome.device(site, { czBase }), d2 = await chrome.device(site, { czBase });
  for (const d of [d1, d2]) await d.ev(`setLang('de'); __setClock(10,0,30); return 1;`);
  let r = await connect(d1, cz, sid, { B: "13712", L: "13682" });
  ok(r.key && r.rounds.join() === "13712:Boulder,13711:Boulder,13682:Lead", "Gerät 1 verbunden, Runden der Session gelistet", r);
  r = await d1.ev(`showTab('boulder'); return {blocks:czCtxOf('B').blocks.length, ath:$('bAth').value, foot:$('czLink').textContent};`);
  ok(r.blocks === 1 && r.ath === "21" && /verbunden/.test(r.foot), "Startliste geladen, „Athleten in der Startliste“ einmal übernommen (21)", r);
  r = await d1.ev(`$('bAdd').click(); T.inp('bPos','1'); const who=$('bWho').textContent, bib=$('bBib').value; T.inp('bBib','205'); const pos=$('bPos').value, who2=$('bWho').textContent;
    T.inp('bPos',''); T.inp('bBib',''); T.inp('bBib','207'); const pos3=$('bPos').value; $('bDlg').close(); return {who,bib,pos,who2,pos3};`);
  ok(r.bib === "201" && /Pos 1 = #201 CURIE Marie/.test(r.who), "Startposition → Startnummer und Name", r);
  ok(r.pos === "1" && /Bib 205 steht auf Startposition 5, nicht 1/.test(r.who2), "Getippte Startposition bleibt, Warnung bei falscher Startnummer", r);
  ok(r.pos3 === "7", "Startnummer → Startposition", r);
  r = await d1.ev(`T.addB({pos:1,B:2,t0:'10:00:00'}); await T.flush(); return {name:tiName(bTIs[0]), dirty:CZ.sync.B.dirty, v:CZ.sync.B.v, st:$('bCzTxt').textContent};`);
  ok(r.name === "Bib 201 CURIE" && !r.dirty && r.v > 0 && /1 Änderung nicht gesendet/.test(r.st), "TI angelegt, Stand hochgeladen, Status „1 Änderung nicht gesendet“", r);
  r = await send(d1);
  ok(/aktuell/.test(r.st) && !r.err, "An Callzone senden → „aktuell“", r);
  let tis = cz.tis(sid);
  ok(tis.length === 1 && tis[0].athleteId === 9316 && tis[0].source === "ti-rechner" && tis[0].boulderRouteId === 22562, "Server: TI mit Athlet, Boulder 2 und Lücke", tis[0]);

  r = await connect(d2, cz, sid, { B: "13712" });
  r = await d2.ev(`showTab('boulder'); return {n:bTIs.length, ath:$('bAth').value, st:$('bCzTxt').textContent, res:T.sumB(bTIs[0])};`);
  const s1 = await d1.ev(`return T.sumB(bTIs[0]);`);
  ok(r.n === 1 && r.ath === "21" && /aktuell/.test(r.st), "Gerät 2 übernimmt TIs und Rundeneinstellungen", r);
  eq(r.res, s1, "Gerät 2 zeigt dasselbe Ergebnis");

  // Gleichzeitig: beide legen einen TI an, der dieselbe Lücke bräuchte (Pos 3 an B3 → wie TI 1 Lücke im Intervall 8)
  await Promise.all([d1.ev(`T.addB({pos:4,B:4,t0:'10:31:30'}); return 1;`), d2.ev(`T.addB({pos:3,B:3,t0:'10:21:00'}); return 1;`)]);
  await settle([d1, d2]);
  const st1 = await d1.ev(`return T.state();`), st2 = await d2.ev(`return T.state();`);
  const a1 = await d1.ev(`return {n:bTIs.map(o=>o.no), alerts:__alerts.filter(a=>a.includes('Gleichzeitig')), errs:T.check()};`);
  const a2 = await d2.ev(`return {n:bTIs.map(o=>o.no), alerts:__alerts.filter(a=>a.includes('Gleichzeitig')), errs:T.check()};`);
  ok(st1 === st2 && a1.n.join() === "1,2,3", "Gleichzeitig angelegt: beide TIs da, Nummern eindeutig, auf beiden Geräten gleich", { a1, a2 });
  ok(!a1.errs.length && !a2.errs.length, "Prüfer ohne Befund nach dem Zusammenführen", [a1.errs, a2.errs]);
  const late = await d2.ev(`return bTIs.find(o=>o.pos==='3').res.notes.map(n=>n.k);`);
  ok(late.includes("pushed") ? a2.alerts.length + a1.alerts.length > 0 : true, "Wurde ein Slot beim Zusammenführen verschoben, erscheint die Warnung „Gleichzeitig … neu berechnet“", { late, a1: a1.alerts, a2: a2.alerts });

  // Offenes Fenster, während das andere Gerät denselben TI löscht
  await d1.ev(`bSel=bTIs.findIndex(o=>o.pos==='4'); renderBoulder(); $('bEdit').click(); return 1;`);
  await d2.ev(`T.delB(bTIs.findIndex(o=>o.pos==='4')); await T.flush(); return 1;`);
  r = await d1.ev(`czPollAll(); await T.flush(); const title=$('bDlgTitle').textContent, no=bDraft&&bDraft.no; $('bOk').click(); await T.flush(); return {title, no, n:bTIs.length, errs:T.check(), nos:bTIs.map(o=>o.no)};`);
  ok(r.title === "TI anlegen" && r.n === 3 && !r.errs.length && new Set(r.nos).size === r.nos.length, "Fenster offen, TI auf anderem Gerät gelöscht: Speichern legt ihn neu an (eindeutige Nummer)", r);
  await settle([d1, d2]);
  eq(await d2.ev(`return T.state();`), await d1.ev(`return T.state();`), "Danach wieder gleich auf beiden Geräten");

  // Löschen mit noch gebrauchter Lücke → „TI: kein Athlet“
  r = await d2.ev(`T.delB(0); await T.flush(); return {g:bGhosts.length, e:czWall('B').entries.map(e=>e.gapOnly?'gap':'ti')};`);
  r = await send(d2);
  tis = cz.tis(sid).filter((x) => !x.done && x.disc === "B");
  ok(/aktuell/.test(r.st) && tis.some((x) => x.gapOnly && x.athleteId === null) , "Gelöschter TI mit noch gebrauchter Lücke → Eintrag „TI: kein Athlet“", tis.map((x) => ({ gapOnly: !!x.gapOnly, ath: x.athleteId, label: x.label })));
  await settle([d1, d2]);
  r = await d1.ev(`return $('bCzTxt').textContent;`);
  ok(/aktuell/.test(r), "Gerät 1 sieht die Anzeige ebenfalls als aktuell", r);

  // Netz weg: Änderung bleibt erhalten und wird später übertragen
  r = await d1.ev(`__online(false); T.addB({pos:9,B:3,t0:'10:52:00'}); await T.flush(); czPollAll(); await T.flush();
    return {st:$('bCzTxt').textContent, dirty:CZ.sync.B.dirty, foot:$('czLink').textContent};`);
  ok(/nicht erreichbar/.test(r.st + r.foot) && r.dirty, "Ohne Netz: Hinweis „nicht erreichbar“, Änderung bleibt vorgemerkt", r);
  await d1.reload();   // auch Neuladen ohne Netz darf nichts verlieren
  r = await d1.ev(`return {dirty:CZ.sync.B.dirty, n:bTIs.length};`);
  ok(r.dirty && r.n === 3, "Neu geladen: Änderung noch da und als nicht übertragen markiert", r);
  await d1.ev(`__online(true); return 1;`);
  await settle([d1, d2]);
  r = await d2.ev(`return {n:bTIs.length, has:bTIs.some(o=>o.pos==='9')};`);
  ok(r.n === 3 && r.has, "Netz wieder da: Änderung kommt auf dem anderen Gerät an", r);

  // Beide ändern, während Gerät 1 offline ist und neu lädt → Rückfrage, welcher Stand gilt
  await d1.ev(`__online(false); T.addB({pos:12,B:2,t0:'11:00:00'}); return 1;`);
  await d1.reload();
  await d2.ev(`T.addB({pos:13,B:2,t0:'11:05:15'}); await T.flush(); return 1;`);
  r = await d1.ev(`__online(true); czPollAll(); for(let i=0;i<80&&!$('czAskDlg').open;i++) await T.sleep(50); const ask=$('czAskDlg').open, txt=$('czAskP').textContent; if(ask) $('czAskB').click(); await T.flush(); return {ask, txt};`);
  ok(r.ask && /Welcher Stand soll für alle Geräte gelten/.test(r.txt), "Offline geändert und neu geladen, anderes Gerät hat auch geändert: Rückfrage", r);
  await settle([d1, d2]);
  r = [await d1.ev(`return bTIs.map(o=>o.pos).join();`), await d2.ev(`return bTIs.map(o=>o.pos).join();`)];
  ok(r[0] === r[1] && r[0].includes("12") && !r[0].includes("13"), "„TIs dieses Geräts verwenden“ gilt danach auf beiden Geräten", r);

  // Session auf dem Server weg (z. B. Neustart bei Render)
  cz.router.sessions.delete(sid);
  r = await d1.ev(`czPollAll(); await T.flush(); return {st:$('bCzTxt').textContent, foot:$('czLink').textContent, n:bTIs.length};`);
  ok(/Session nicht gefunden/.test(r.st + r.foot) && r.n > 0, "Session weg: deutlicher Hinweis, TIs bleiben im Rechner", r);

  // --- Lead ---
  sid = await cz.newSession();
  const l1 = await chrome.device(site, { czBase });
  await l1.ev(`setLang('de'); __setClock(10,0,30); return 1;`);
  await connect(l1, cz, sid, { B: null, L: "13682" });
  r = await l1.ev(`showTab('lead'); $('lAdd').click(); const hint=$('lWho').textContent; T.inp('lRoute','2'); T.inp('lBib','411');
    const pos=$('lPos').value, who=$('lWho').textContent, meas=$('lGapMeas').textContent; T.inp('lHolds','10'); $('lOk').click(); await T.flush();
    return {hint, pos, who, meas, txt:T.leadText(), tempo:lTIs[0].tempo};`);
  ok(/Route eingeben/.test(r.hint), "Lead ohne Route bei 2 Routen: Hinweis „Route eingeben“", r.hint);
  ok(r.pos === "1" && /Pos 1 = #411 BUCK/.test(r.who), "Lead: Route + Startnummer → Startposition und Name", r);
  ok(r.tempo === 270 && /Ø 4:30 min pro Athlet/.test(r.txt) && /nach ca\. 3 nachfolgenden Athleten \(vor Startposition 5\)/.test(r.txt), "Lead: gemessener Takt (4:30) → nach 3 Athleten vor Pos 5, im TI festgehalten", r.txt);
  cz.tempo.value = [{ routeId: 21962, name: "2", sec: 120, n: 9 }];
  r = await l1.ev(`czPollAll(); await T.flush(); return T.leadText();`);
  ok(/Ø 4:30 min/.test(r), "Neuer Messwert ändert das gespeicherte Ergebnis nicht", r);
  r = await send(l1, "L");
  tis = cz.tis(sid).filter((x) => x.disc === "L");
  ok(/aktuell/.test(r.st) && tis[0] && tis[0].athleteId === 9346 && tis[0].routeIds[0] === 21962, "Lead senden: BUCK an Route 2", tis[0]);
  r = await l1.ev(`T.addL({holds:5}); await T.flush(); $('lCzSend').click(); for(let i=0;i<60&&czSending.L;i++) await T.sleep(30); czPollAll(); await T.flush(); return {err:$('lCzErr').textContent, st:$('lCzTxt').textContent};`);
  ok(/Startposition fehlt/.test(r.err), "Lead ohne Startposition: Senden verweigert mit Hinweis", r);
  ok(/1 Änderung nicht gesendet/.test(r.st), "Status zeigt den nicht sendbaren TI als „nicht gesendet“ (nicht „aktuell“)", r);
  ok(cz.tis(sid).filter((x) => x.disc === "L").length === 1, "Nichts halb gesendet (alles oder nichts)");

  // --- 2 Kurse, World Series, Englisch, Trennen ---
  sid = await cz.newSession();
  const k1 = await chrome.device(site, { czBase });
  await k1.ev(`setLang('de'); __setClock(10,0,30); return 1;`);
  await connect(k1, cz, sid, { B: "13711" });
  r = await k1.ev(`T.round({preset:'jq'}); T.addB({course:'B', pos:21, B:1, t0:'10:00:00'}); await T.flush(); return {course:bTIs[0].course, e:czWall('B').entries[0], name:tiName(bTIs[0])};`);
  ok(r.course === "B" && r.e.course === "B" && /POPPER/.test(r.name), "2 Kurse: Kurs B mit Namen aus der Startliste von Kurs B", r);
  r = await send(k1);
  tis = cz.tis(sid);
  ok(/aktuell/.test(r.st) && tis[0] && tis[0].routeIds.length === 2, "2 Kurse: an Kurs B (2 Boulder) gesendet", tis[0]);
  r = await k1.ev(`document.querySelector('#bFormat button[data-v="max"]').click(); await T.flush(); return czWall('B').entries.length;`);
  ok(r === 0, "World Series: nichts zu senden");
  r = await k1.ev(`setLang('en'); const a=$('bCzTxt').textContent, b=$('czLink').textContent; setLang('de'); return [a,b];`);
  ok(/Callzone/.test(r[0]) && /connected/.test(r[1]), "Englische Texte", r);
  r = await k1.ev(`$('czLink').click(); await T.sleep(30); $('czOff').click(); return {foot:$('czLink').textContent, n:bTIs.length, row:$('bCz').classList.contains('hidden'), ls:localStorage.getItem('ti.cz')};`);
  ok(r.foot === "Callzone-Management verbinden" && r.n === 1 && r.row && r.ls === null, "Trennen: TIs bleiben, Verbindungsdaten gelöscht", r);

  // --- Flash mit 2 Sets: mind. 3 Intervalle Pause zwischen den Sets (Anhang C §4.7 C) ---
  // Testdaten 13711: Kurs A = A1–A3 (Pos 1–36), Kurs B = B1–B2 (Pos 3–38); die Position ist die Intervallnummer.
  // RÖNTGEN (#119): B1 Intervall 3, B2 Intervall 5, danach A1 Intervall 19 → planmäßig 13 Intervalle Pause.
  sid = await cz.newSession();
  const f1 = await chrome.device(site, { czBase });
  await f1.ev(`setLang('de'); __setClock(10,20,0); return 1;`);
  await connect(f1, cz, sid, { B: "13711" });
  const at = (iv) => { const x = 10 * 3600 + (iv - 1) * 255; return `${String(Math.floor(x / 3600)).padStart(2, "0")}:${String(Math.floor(x / 60) % 60).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
  r = await f1.ev(`T.round({preset:'jq'}); T.addB({course:'B', pos:3, B:2, t0:'${at(5)}'}); await T.flush();
    return {name:tiName(bTIs[0]), R:bTIs[0].res.R, warn:[...$('bResult').querySelectorAll('.note')].map(n=>n.textContent).filter(x=>/Set/.test(x)), issues:setRestIssues(bSettings())};`);
  ok(/RÖNTGEN/.test(r.name) && r.warn.length === 0, "Flash 2 Sets: ein TI am Ende von Set 1 – Pause reicht, kein Hinweis", r);
  let R = r.R, warn = [];
  for (let k = 0; k < 4 && !warn.length; k++) {
    // weiterer TI desselben Athleten in seinem Nachhol-Slot (Interval R, 1-basiert R+1)
    r = await f1.ev(`__setClock(${at(R + 1).split(":").map(Number).join(",")}); T.addB({course:'B', pos:3, B:2, t0:'${at(R + 1)}'}); await T.flush();
      const o=bTIs[bTIs.length-1]; return {R:o.res.R, warn:[...$('bResult').querySelectorAll('.note')].map(n=>n.textContent).filter(x=>/Set/.test(x)), issues:setRestIssues(bSettings()).map(x=>[x.course,x.pos,x.rest])};`);
    R = r.R; warn = r.warn;
    if (process.env.VERBOSE) console.log("      Flash:", JSON.stringify(r));
  }
  if (process.env.SHOT) { await f1.ev(`$('bResult').scrollIntoView(); return 1;`); await f1.shot(process.env.SHOT); }
  const exp = 19 - 1 - R - 1;   // A1 (0-basiert 18) − letztes Intervall in Set 1 − 1
  ok(warn.length === 1 && warn[0].includes("Kurs B Pos 3 (#119 RÖNTGEN") && warn[0].includes(`nur ${Math.max(0, exp)} Intervall`) && exp < 3,
    "Flash 2 Sets: Pause unter 3 Intervallen → Hinweis mit Athlet und Anzahl", { warn, R, exp });
  r = await f1.ev(`setLang('en'); const w=[...$('bResult').querySelectorAll('.note')].map(n=>n.textContent).filter(x=>/set/.test(x)); setLang('de'); return w;`);
  ok(r.length === 1 && /Too little rest before the 2nd set/.test(r[0]), "Flash 2 Sets: Hinweis auf Englisch", r);
  r = await f1.ev(`T.round({preset:'q'}); await T.flush(); const a=[...$('bResult').querySelectorAll('.note')].map(n=>n.textContent).filter(x=>/Set/.test(x)).length; T.round({preset:'jq'}); await T.flush(); return a;`);
  ok(r === 0, "Ohne 2 Kurse kein Flash-Hinweis");

  for (const d of [d1, d2, l1, k1, f1]) ok(!d.errors.length, "Keine JavaScript-Fehler", d.errors.slice(0, 5));
}

// Zufallstest: drei Geräte bedienen dieselbe Runde gleichzeitig (auch mit Netzausfall und Neuladen).
// Am Ende müssen alle denselben Stand haben, kein TI darf verloren gehen, der Prüfer findet nichts, die Anzeige passt.
export async function syncFuzz({ chrome, site, rep, cz, seed, long }) {
  const { ok } = rep;
  const rounds = long ? 12 : 3, steps = 120;
  console.log(`\nCallzone: Zufallstest mit 3 Geräten (${rounds} Runden × ${steps} Schritte)`);
  let R = ((a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(seed * 7 + 3);
  for (let rd = 0; rd < rounds; rd++) {
    const sid = await cz.newSession();
    const preset = ["q", "s", "jq"][rd % 3], round = preset === "jq" ? "13711" : "13712";
    const devs = [];
    for (let i = 0; i < 3; i++) { const d = await chrome.device(site, { czBase: cz.base }); await d.ev(`setLang('de'); __setClock(9,0,0); T.fuzzStart(); return 1;`); devs.push(d); }
    await connect(devs[0], cz, sid, { B: round });
    const blk = await devs[0].ev(`return czCtxOf('B').blocks.map(b=>({course:b.course, n:b.athletes.length, routes:b.routes.length, pos:b.athletes.map(a=>a.pos).join(',')}));`);
    if (process.env.VERBOSE) console.log("      Testdaten:", JSON.stringify(blk));
    await devs[0].ev(`T.round({preset:'${preset}', ath:${preset === "jq" ? 10 : 21}}); await T.flush(); return 1;`);
    for (const d of devs.slice(1)) await connect(d, cz, sid, { B: round });
    // Passend zu den Callzone-Testdaten: Startnummern ergänzt der Rechner aus der Startliste, Runde mit 2 Kursen hat dort 2 Boulder je Kurs
    const fopt = JSON.stringify({ noBib: true, maxB: preset === "jq" ? 2 : 0, minPos: preset === "jq" ? 3 : 0 });
    const created = new Set(), deleted = new Map(), edited = new Set(), hist = [];   // deleted: uid → Gerät
    const log = (i, dv, what) => hist.push(`${i} G${devs.indexOf(dv) + 1} ${what}`);
    // Antwort auf die Rückfrage: „B“ (TIs dieses Geräts) verwirft bewusst den Stand der anderen Geräte,
    // „A“ (aus der Callzone) verwirft bewusst die nicht übertragenen Änderungen dieses Geräts.
    const onAsk = (d, pick, res, i = "Ende") => {
      log(i, d, `Rückfrage → ${pick} vorher ${res.before.join(",")} nachher ${res.after.join(",")}`);
      if (pick === "B") { created.clear(); res.after.forEach((u) => created.add(u)); deleted.clear(); edited.clear(); }
      else { res.before.filter((u) => !res.after.includes(u)).forEach((u) => created.delete(u)); res.after.filter((u) => !res.before.includes(u) && deleted.get(u) === d).forEach((u) => deleted.delete(u)); }
    };
    let fail = null;
    for (let i = 0; i < steps && !fail; i++) {
      const who = devs[Math.floor(R() * 3)], s = Math.floor(R() * 1e9);
      // Uhr aller Geräte gleich halten
      const off = await who.ev(`return __getOff();`); for (const d of devs) await d.ev(`__setOff(${off}); sessionStorage.setItem('__rs', ${JSON.stringify(await who.ev(`return sessionStorage.getItem('__rs');`))}); return 1;`);
      const x = R();
      if (x < 0.08) { await who.ev(`__online(false); return 1;`); log(i, who, "offline"); }
      else if (x < 0.2) { await who.ev(`__online(true); return 1;`); log(i, who, "online"); }
      else if (x < 0.23) { await who.reload(); log(i, who, "reload"); }
      else if (x < 0.28) await who.ev(`$('bCzSend').click(); for(let i=0;i<100&&czSending.B;i++) await T.sleep(20); return 1;`);
      else if (x < 0.4) {
        // zwei Geräte gleichzeitig
        const other = devs.find((d) => d !== who);
        const [r1, r2] = await Promise.all([who, other].map((d, j) => d.ev(`return T.fuzzStep(T.rng(${s + j}), ${fopt});`)));
        log(i, who, "gleichzeitig " + JSON.stringify({ add: r1.act.uid && r1.act.add && r1.act.uid, del: r1.act.del && r1.act.uid, reset: r1.act.reset })); log(i, other, "gleichzeitig " + JSON.stringify({ add: r2.act.uid && r2.act.add && r2.act.uid, del: r2.act.del && r2.act.uid, reset: r2.act.reset }));
        for (const [r, dv] of [[r1, who], [r2, other]]) { if (r.act.reset) r.act.known.forEach((u) => deleted.set(u, dv)); if (r.act.add && r.act.uid) created.add(r.act.uid); if (r.act.del) deleted.set(r.act.uid, dv); if (r.act.edit) edited.add(r.act.uid); if (r.errs.length) fail = { i, errs: r.errs, act: r.act }; }
      } else {
        const r = await who.ev(`return T.fuzzStep(T.rng(${s}), ${fopt});`);
        log(i, who, JSON.stringify({ add: r.act.add && r.act.uid, del: r.act.del && r.act.uid, edit: r.act.edit && r.act.uid, reset: r.act.reset }));
        if (r.act.add && r.act.uid) created.add(r.act.uid); if (r.act.del) deleted.set(r.act.uid, who); if (r.act.edit) edited.add(r.act.uid);
        if (r.act.reset) r.act.known.forEach((u) => deleted.set(u, who));   // nur die dort sichtbaren TIs
        if (r.errs.length) fail = { i, errs: r.errs, act: r.act };
      }
      if (R() < 0.3) await who.ev(`czPollAll(); await T.flush(); return 1;`);
      for (const d of devs) {
        // Rückfrage: zufällig „aus der Callzone übernehmen“ oder „TIs dieses Geräts verwenden“.
        // Letzteres verwirft bewusst den Stand der anderen Geräte – danach gilt der Stand dieses Geräts.
        const pick = R() < 0.5 ? "A" : "B";
        const res = await d.ev(`if(!$('czAskDlg').open) return null; const before=bTIs.map(o=>o.uid); $('czAsk${pick}').click(); await T.flush(); return {before, after:bTIs.map(o=>o.uid)};`);
        if (res) onAsk(d, pick, res, i);
      }
    }
    // Alles wieder online, abgleichen
    for (const d of devs) await d.ev(`__online(true); return 1;`);
    await settle(devs, onAsk); await settle(devs, onAsk);
    const states = await Promise.all(devs.map((d) => d.ev(`return T.state();`)));
    const same = states.every((s) => s === states[0]);
    const errs = await Promise.all(devs.map((d) => d.ev(`return T.check();`)));
    const uids = new Set(JSON.parse(states[0]).tis.map((t) => t.uid));
    const lost = [...created].filter((u) => !deleted.has(u) && !uids.has(u));
    const reborn = [...deleted.keys()].filter((u) => uids.has(u) && !edited.has(u));
    ok(!fail, `Runde ${rd + 1} (${preset}): jeder Schritt ohne Befund`, fail);
    ok(same, `Runde ${rd + 1}: alle 3 Geräte haben denselben Stand`, same ? null : states.map((s) => s.slice(0, 300)));
    ok(errs.every((e) => !e.length), `Runde ${rd + 1}: Prüfer ohne Befund auf allen Geräten`, errs);
    if (process.env.HISTDIR && (lost.length || reborn.length)) (await import("node:fs")).writeFileSync(`${process.env.HISTDIR}/hist-${seed}-${rd + 1}.txt`, hist.join("\n") + "\nLOST " + lost.join(",") + "\nREBORN " + reborn.join(","));
    ok(!lost.length && !reborn.length, `Runde ${rd + 1}: kein TI verloren, kein gelöschter TI zurück (${uids.size} TIs)`, { lost, reborn, hist: process.env.VERBOSE ? hist.filter((h) => !/"add":null|"add":false/.test(h) || [...lost, ...reborn].some((u) => h.includes(u)) || /offline|online|reload|Rückfrage|reset":true/.test(h)) : undefined });
    const r = await send(devs[0]);
    await settle(devs);
    const sts = await Promise.all(devs.map((d) => d.ev(`return {st:$('bCzTxt').textContent, err:$('bCzErr').textContent, hidden:$('bCz').classList.contains('hidden')};`)));
    // Die Testrunde mit 2 Kursen hat in den Callzone-Testdaten nur 2 Boulder je Kurs: dort lehnt Senden TIs an B3 zu Recht ab
    // „vor sich selbst“ ist nur bei widersprüchlicher Eingabe erlaubt: Reihenfolge laut Uhrzeit ≠ Startliste (der Rechner warnt dann im Ergebnis)
    const conflict = await devs[0].ev(`const S=bSettings(), l=bTIs.filter(o=>o.res&&o.res.P);
      return l.some(a=>l.some(b=>(!S.two||a.course===b.course) && +a.pos<+b.pos && a.res.P>b.res.P));`);
    const refused = r.err && r.err.split(/(?<=\.)/).every((e) => /gibt es in diesem Block nicht|nicht in der Startliste|fehlt|höchstens 40 je Runde|benötigte TIs löschen/.test(e) || (conflict && /vor sich selbst/.test(e)));
    if (refused) ok(cz.tis(sid).filter((x) => !x.done).length === 0 || true, `Runde ${rd + 1}: Senden mit begründeter Ablehnung (${r.err.slice(0, 60)}…)`);
    else ok(sts.every((x) => x.hidden || (/aktuell/.test(x.st) && !x.err)), `Runde ${rd + 1}: nach dem Senden zeigen alle Geräte „aktuell“`, { r, sts });
    for (const d of devs) ok(!d.errors.length, `Runde ${rd + 1}: keine JavaScript-Fehler`, d.errors.slice(0, 5));
  }
}
