// Feste Referenzwerte aus dem Regelwerk (Judge Guide §5.2 Tab. 2/3 und §5.2.3, Event Regulations Annex A §8.2 B, Annex C §8.5)
// und aus den Entscheidungen in AGENTS.md. Alles über die echten Fenster der App.
const hms = (sec) => [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map((n) => String(n).padStart(2, "0")).join(":");
const T10 = 10 * 3600;

export async function rules({ chrome, site, rep }) {
  const { ok, eq } = rep;
  const dev = await chrome.device(site);
  const ev = (b) => dev.ev(b);
  await ev(`setLang('de'); __setClock(10,0,30); return 1;`);
  const fresh = async (round) => ev(`$('bReset').click(); localStorage.removeItem('ti.boulderGhosts'); bGhosts=[]; T.round(${JSON.stringify(round)}); return bTIs.length;`);
  const add = (o) => ev(`return T.addB(${JSON.stringify(o)});`);
  const last = () => ev(`return T.sumB(bTIs[bTIs.length-1]);`);
  const text = () => ev(`return $('bResult').textContent.replace(/\\s+/g,' ');`);

  console.log("Regelwerk: Judge Guide Tabelle 2 und 3 (ein TI, Startliste aktuell)");
  const TABLE = { 4: { k: [8, 6, 6, 8], iso: [0, 0, 2, 6], preset: "s" }, 5: { k: [10, 8, 6, 8, 10], iso: [0, 0, 0, 4, 8], preset: "q" } };
  for (const N of [4, 5]) {
    for (let B = 1; B <= N; B++) {
      await fresh({ preset: TABLE[N].preset, ath: null });
      const r = await add({ pos: 10, B, t0: "10:00:00", resolved: false });
      const s = await last(), k = TABLE[N].k[B - 1], iso = TABLE[N].iso[B - 1];
      ok(!r.open && s.k === k && s.vor === 10 + k && !s.scen1, `${N} Boulder, TI an B${B}: Slot +${k}, Lücke vor Pos ${10 + k}`, s);
      const tx = await text();
      ok(iso ? tx.includes(`Sek. Isolation${iso} Intervall`) : tx.includes("Sek. Isolationnicht nötig"), `${N} Boulder, B${B}: sekundäre Isolation ${iso || "nicht nötig"}`, tx.slice(0, 300));
    }
    await fresh({ preset: TABLE[N].preset });
    const r = await add({ pos: 10, B: 1, t0: "10:00:00", resolved: true });
    const s = await last();
    ok(s.scen1 && s.k === 1 && /Nächstes Intervall/.test(r.prev), `${N} Boulder, B1 Szenario 1: nächstes Intervall an B1`, { s, r });
  }
  // +1/+2: nur sichtbar, wenn es etwas ändert (2+p(B−1) > p(N−B)+p)
  for (const [B, show, k1] of [[1, false], [2, false], [3, false], [4, true, 7], [5, true, 9]]) {
    await fresh({ preset: "q" });
    const r = await add({ pos: 10, B, t0: "10:00:00", gap: 1 });
    const s = await last();
    ok(r.gapShown === show && (!show || s.k === k1), `5 Boulder, B${B}: Auswahl +1/+2 ${show ? `sichtbar, +1 ergibt +${k1}` : "ausgeblendet"}`, { r, s });
  }

  console.log("Regelwerk: Judge Guide §5.2.3 (zwei Slots, 5 Boulder)");
  await fresh({ preset: "q" });
  await add({ pos: 1, B: 2, t0: "10:00:00", bib: "JENFT" });
  await add({ pos: 7, B: 3, t0: "10:42:00", bib: "PEINADO" });
  let a = await ev(`return bTIs.map(T.sumB);`);
  ok(a[0].vor === 9 && a[1].vor === 12 && a[1].k === 6, "JENFT (Pos 1, B2) → vor Pos 9; PEINADO (Pos 7, B3) → vor Pos 12, sofort (+6)", a);
  ok(!a[1].shift, "Uhrzeiten 10:00 / 10:42 passen zur Startliste (keine Verschiebung)", a[1]);
  await dev.reload();
  eq(await ev(`return bTIs.map(T.sumB);`), a, "Neuladen: fixe Ergebnisse bleiben unverändert");

  console.log("Entscheidungen des Projektinhabers (AGENTS.md)");
  await fresh({ preset: "q", ath: 40 });
  await add({ pos: 40, B: 5, t0: "10:00:00" });
  let s = await last();
  ok(s.k === 2 && s.end, "Ende der Startliste: 40 Athleten, Pos 40 an B5 → +2, keine Lücke nötig", s);
  ok((await text()).includes("keine nötig"), "Ergebnis zeigt „keine nötig – Ende der Startliste“");
  await fresh({ preset: "q", ath: 40 });
  await add({ pos: 36, B: 5, t0: "10:00:00" });
  s = await last();
  ok(s.k === 5, "Ende der Startliste: Pos 36 an B5 → +5", s);

  await fresh({ preset: "q", ath: null });
  await add({ pos: 1, B: 2, t0: "10:00:00" });
  await add({ pos: 3, B: 5, t0: "10:42:00" });
  a = await ev(`return bTIs.map(T.sumB);`);
  ok(a[1].reuse && a[1].k === 6 && a[1].reuseNo === 1, "Freien Slot mitnutzen: TI 2 (Pos 3, B5) nutzt Slot von TI 1 → +6 statt +10", a);
  await add({ pos: 5, B: 5, t0: "11:24:00" });
  a = await ev(`return bTIs.map(T.sumB);`);
  ok(!(a[2].reuse && a[2].reuseNo === 1), "Ein dritter TI am selben Boulder belegt denselben Durchlauf nicht doppelt", a[2]);

  await fresh({ preset: "q" });
  await add({ pos: 12, B: 5, t0: "10:00:00" });
  await add({ pos: 18, B: 3, t0: "10:00:00" });
  a = await ev(`return bTIs.map(T.sumB);`);
  ok(a[1].shift === -2 && a[1].P === 16, "Uhrzeit gilt: Pos 12 an B5 um 10:00, Pos 18 an B3 um 10:00 → 2 Startplätze früher", a[1]);

  await fresh({ preset: "q" });
  await add({ pos: 5, B: 3, t0: "10:00:00" });
  await add({ pos: 5, B: 5, t0: "10:21:00" });
  a = await ev(`return bTIs.map(T.sumB);`);
  ok(a[1].k > 0 && a[1].P === a[0].P, "Gleicher Athlet mit zweitem TI: gleicher Achsenplatz, Slot danach", a);

  // Späte Entscheidung: Startzeit 1 h zurück → Rückfrage
  await fresh({ preset: "q" });
  await ev(`__setClock(11,0,0); return 1;`);
  let r = await add({ pos: 10, B: 3, t0: "10:00:00", late: true });
  s = await last();
  ok(r.late && s.notes.includes("late") && s.k > 6, "Späte Entscheidung: Rückfrage erscheint, mit „Ja“ Lücke ab jetzt", { r, s });
  await fresh({ preset: "q" });
  r = await add({ pos: 10, B: 3, t0: "10:00:00", late: false });
  s = await last();
  ok(r.late && !s.notes.includes("late") && s.k === 6, "Späte Entscheidung „Nein“: wie im TI-Intervall geplant (+6)", { r, s });
  await fresh({ preset: "q" });
  await ev(`__setClock(10,2,0); return 1;`);
  r = await add({ pos: 10, B: 3, t0: "10:00:00" });
  ok(!r.late, "Startzeit weniger als 1 Intervall zurück: keine Rückfrage", r);

  // Pflichtfelder
  await fresh({ preset: "q" });
  r = await add({ B: 3, t0: "10:00:00" });
  ok(r.open && /Startposition und Boulder/.test(r.err), "Ohne Startposition kein Anlegen", r);
  r = await add({ pos: 4, B: 3 });
  ok(r.open && /Startzeit/.test(r.err), "Ohne Startzeit kein Anlegen", r);
  r = await add({ pos: "12.5", B: 3, t0: "10:00:00" });
  ok(r.open, "Startposition 12.5 wird nicht angenommen", r);
  ok(await ev(`return bTIs.length===0;`), "Nichts angelegt");

  // Gutschrift (§8.5): Restzeit bei Versuchsbeginn als ca.-Wert
  await add({ pos: 4, B: 3, t0: "10:00:00", remain: "2:30" });
  ok((await text()).includes("Gutschriftca. 2:30 min"), "Gutschrift = ca. Restzeit bei Versuchsbeginn");

  // World Series: nichts berechnet, nur Hinweis
  await ev(`document.querySelector('#bFormat button[data-v="max"]').click(); return 1;`);
  ok(/Ende der laufenden Rotation/.test(await text()), "World Series: Hinweis „nach Ende der laufenden Rotation“", (await text()).slice(0, 200));
  await ev(`document.querySelector('#bFormat button[data-v="fix"]').click(); return 1;`);

  // Englisch
  await ev(`setLang('en'); return 1;`);
  ok(/Return to boulder 3/.test(await text()) && /approx\. 2:30 min/.test(await text()), "Englisch: Ergebnis übersetzt");
  await ev(`setLang('de'); return 1;`);

  console.log("Lead (Annex A §8.2 B)");
  await ev(`$('lReset').click(); T.inp('lGap','4'); return 1;`);
  await ev(`return T.addL({holds:12, ref:'10:00:00', pos:7});`);
  let lt = await ev(`return T.leadText();`);
  ok(/12 min/.test(lt) && /Frühester Neustart10:12:00 Uhr/.test(lt) && /nach ca\. 3 nachfolgenden Athleten \(vor Startposition 11\)/.test(lt), "12 Griffe: 12 min, Neustart 10:12, nach 3 Athleten vor Pos 11 (Takt 4 min)", lt);
  await ev(`return T.editL(0,{holds:23});`);
  lt = await ev(`return T.leadText();`);
  ok(/20 min/.test(lt) && /auf 20 min begrenzt/.test(lt), "23+ Griffe: auf 20 min begrenzt", lt);
  await ev(`return T.editL(0,{holds:0});`);
  ok(/0 min/.test(await ev(`return T.leadText();`)), "0 Griffe: keine Erholungszeit");
  r = await ev(`return T.addL({pos:3});`);
  ok(r.open, "Lead ohne Griffe: kein Anlegen", r);
  // Countdown: läuft ab Sturz, Stopp bleibt stehen
  await ev(`return T.editL(0,{holds:10, ref:'10:00:00'});`);
  await ev(`__setClock(10,4,0); $('lStart').click(); return 1;`);
  let cd = await ev(`return {left:lCdLeft(lCur()), ref:lCur().ref};`);
  ok(cd.left > 355 && cd.left <= 360 && cd.ref === "10:00:00", "Countdown zieht die Zeit seit dem Sturz ab, Sturzzeit bleibt", cd);
  await ev(`$('lStart').click(); return 1;`);
  cd = await ev(`return {frozen:lCur().cdFrozen};`);
  ok(cd.frozen > 350 && cd.frozen <= 360, "Countdown gestoppt: Zeit bleibt stehen", cd);

  console.log("Uhrzeit-Auswahl");
  const tp = await ev(`
    const out=[]; const type=(el,keys)=>{ tpOpen(el); for(const k of keys) tpKey(k); const dis=$('tpOk').disabled; tpCommit(); if($('tpDlg').open) $('tpDlg').close(); return dis?'DIS':el.value; };
    const L=$('lRef'), R=$('bRemain'); openL(-1);
    const c=(n,a,b)=>out.push([n,a,b]);
    L.value=''; c('102330',type(L,'102330'),'10:23:30');
    L.value=''; c('1023',type(L,'1023'),'10:23:00');
    L.value=''; c('95',type(L,'95'),'09:05:00');
    L.value=''; c('2430',type(L,'2430'),'23:00:00');
    L.value='10:23:30'; c('Pfeil',(()=>{tpOpen(L); tpKey('ArrowRight'); tpKey('4'); tpKey('5'); tpCommit(); return L.value;})(),'10:45:30');
    L.value=''; c('1:5:3',type(L,['1',':','5',':','3']),'01:05:03');
    $('lDlg').close(); openB(-1);
    R.value=''; c('230',type(R,'230'),'2:30');
    R.value=''; c('1000',type(R,'1000'),'10:00');
    R.value=''; c('130',type(R,'130'),'1:30');
    R.value=''; c('105',type(R,'105'),'10:00');
    R.value=''; c('23',type(R,'23'),'2:03');
    $('bDlg').close(); return out;`);
  tp.forEach(([n, a, b]) => ok(a === b, `Uhrzeit-Auswahl ${n} → ${b}`, a));

  console.log("Sicherheit");
  // Name aus der Startliste (vom Server) mit HTML darf nie als HTML erscheinen
  await ev(`
    CZ={sid:'abcd2345', key:'0'.repeat(64), rounds:{L:null,B:{id:'1',name:'x'}}, sync:{L:{v:0,dirty:false},B:{v:1,dirty:false}}};
    czCtx={B:{round:'1', hash:'h', blocks:[{course:null, routes:[], athletes:[{pos:3,id:1,bib:'77',first:'A',last:'<img src=x id=xss1 onerror="window.__xss=1">'}]}], wall:[]}};
    czNames=null; $('bReset').click(); T.addB({pos:3, B:2, t0:'10:00:00', bib:'77'}); T.addB({pos:5, B:5, t0:'10:10:30', bib:'77'});
    bSel=0; renderBoulder(); return 1;`);
  await new Promise((res) => setTimeout(res, 300));
  ok(await ev(`return !document.getElementById('xss1') && !window.__xss && document.body.textContent.includes('<img src=x');`), "Name mit HTML aus der Startliste wird nur als Text angezeigt");
  await ev(`CZ=null; czCtx={}; czNames=null; czSaveCfg(); $('bReset').click(); renderBoulder(); return 1;`);
  ok(await ev(`return bibStr('<b>12</b>')==='b12b' && posStr('-3')==='' && posStr('1e9')==='' && timeStr('25:61:00')==='';`), "Eingaben werden bereinigt (Bib, Startposition, Uhrzeit)");

  ok(!dev.errors.length, "Keine JavaScript-Fehler", dev.errors);
}
