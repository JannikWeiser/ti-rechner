# Plan: TI-Rechner ↔ Callzone-Management verbinden

Stand 11.12.2026 · Entwurf zur Freigabe, noch nichts umgesetzt.

## 1. Ausgangslage

**TI-Rechner** (ti.comptools.cloud, GitHub Pages)
- Reine statische Seite, ohne Server.
- Rechnet den TI aus und speichert alles nur im Gerät.
- Kennt Startposition (Order), Bib, Boulder und Kurs.
- Kennt keine Namen und keine Runde von results.info.
- Die CSP erlaubt heute nur Verbindungen zur eigenen Seite (`connect-src 'self'`).

**Callzone-Management** (callzone-management.onrender.com, Node/Express auf Render, Free-Tier, Region USA)
- Hat bereits **Sessions**: `?s=<id>`, Host-Passwort, `hostKey` als Bearer-Token.
- Hat bereits eine **JP-Seite** (`?s=<id>&jp=1`) mit TI-Funktion (ARCHITECTURE 6.48 / 6.51):
  - Der JP überträgt das Ergebnis des TI-Rechners heute **von Hand**: Athlet per Bib, Boulder, und „vor Startposition X“, „keine Lücke (Ende der Startliste)“ oder „nutzt Slot von TI n“.
  - Server-Endpunkte: `POST/PUT/DELETE /api/session/:id/ti`, `POST …/done`.
- Grundsatzentscheidung dort (14.10.2026): **Die Callzone rechnet nicht.** Der TI-Rechner ist der Rechner, die Callzone übernimmt nur sein Ergebnis.
- Kennt die Startliste mit Namen (über results.info).

**Folgerung:** Die Verbindung ersetzt genau das Abtippen am JP-Formular. Es entsteht keine zweite Rechenlogik. Beide Tools bleiben eigenständig: Ohne Verbindung ändert sich an keinem etwas.

## 2. Grundidee in einem Satz

Im TI-Rechner gibt es unten in der Fußzeile „Mit Callzone verbinden“. Dort gibt man einmal die Session (Link oder ID) und das Host-Passwort ein, wie bei einer Anmeldung. Danach schickt der TI-Rechner jeden TI automatisch an die Callzone und zeigt zur Bib den Namen aus der Startliste.

## 3. Bedienung im TI-Rechner

### 3.1 Verbinden (einmal pro Wettkampftag)

1. **Fußzeile:** Unter der Kurzanleitungs-Zeile steht eine neue Zeile „Callzone-Management verbinden“, im selben Stil.
2. Ein Fenster öffnet sich, im gleichen Stil wie das Fenster der Kurzanleitung:
   - **Session:** den Link einfügen, die 8-stellige ID eintippen oder einen QR-Code nutzen (siehe unten).
   - **Passwort:** das Host-Passwort der Session, also dasselbe, das der JP heute schon verwendet. Kein zweites Passwort.
   - **Runde:** Auswahl aus den Runden im Plan der Session, je eine für Lead und eine für Boulder (nur Lead/Boulder, kein Speed). Bei Boulder mit 2 Kursen kommt der Kurs wie bisher aus dem Schalter Kurs A/B im TI-Fenster.
   - Button „Verbinden“.
3. Gespeichert werden nur Session-ID, `hostKey` (kein Passwort), die gewählten Runden und die Callzone-Kennungen der gesendeten TIs. Speicherort ist `localStorage` unter `ti.cz`.
4. **Einfachster Weg: der Link aus der Callzone.** Im Bereich „Jury President (JP)“ des Host-Panels kommt ein Link mit QR-Code „Im TI-Rechner öffnen“ dazu: `https://ti.comptools.cloud/#cz=<sessionId>`.
   - Die ID steht im `#`-Teil, sie wird also an keinen Server geschickt.
   - Der TI-Rechner öffnet das Verbindungsfenster mit eingetragener ID. Es fehlt nur noch das Passwort.
   - Danach entfernt der TI-Rechner `#cz=…` wieder aus der Adresse.
5. **Verbunden:** Die Fußzeile zeigt „Callzone: verbunden · Session abcd2345 · Runde Boulder Quali Damen“. Ein Tipp darauf öffnet das Fenster mit „Runde ändern“ und „Trennen“.

### 3.2 Im Betrieb

Am Ablauf ändert sich nichts. Der Schiedsrichter legt TIs an wie bisher.

**Senden geht automatisch** beim Anlegen, Speichern und Löschen sowie bei jeder Neuberechnung (siehe 5).
- In der Übersichtskarte unter den Buttons steht eine kleine graue Zeile:
  - „Callzone ✓ gesendet“
  - „Callzone … wird gesendet“
  - „⚠ Callzone nicht erreicht – wird wiederholt“, mit Link „Jetzt senden“
- Die Zeile steht **nicht** im orangen Ergebniskasten. Der bleibt nur für berechnete Werte.

**Namen:** Im TI-Fenster steht unter Startposition bzw. Bib eine graue Zeile, z. B. „Pos 7 = #104 MÜLLER Anna“.
- Ist die Bib leer, wird sie aus der Startposition ergänzt.
- Wird nur die Bib getippt, wird die Startposition ergänzt.
- Passen beide nicht zusammen, erscheint ein Hinweis, wie im JP-Formular der Callzone.

**Benennung überall:** `tiName()` liefert mit Verbindung „Bib 104 Müller“ statt „Bib 104“. Das gilt für Reiter, Countdown, Grafik und Lücken-Karte.

**Optional (Boulder):** Das Feld „Athleten in der Startliste“ wird aus der Startliste vorgeschlagen, sofern es leer ist.

### 3.3 Ohne Verbindung

Alles bleibt wie heute:
- keine Netzwerk-Anfrage
- kein zusätzliches Element außer der Fußzeilen-Zeile
- keine Namen

Fällt die Verbindung aus (Hallen-WLAN, Render schläft), **rechnet der TI-Rechner normal weiter**. Gesendet wird nachgeholt, sobald die Callzone wieder erreichbar ist.

## 4. Was übertragen wird (Abbildung)

| TI-Rechner | Callzone (`session.ti`) |
|---|---|
| Runde (im Verbindungsfenster gewählt) | `roundId` |
| Kurs A/B bzw. alle Boulder der Runde | `routeIds` (Block) |
| Boulder B | `boulderRouteId` = B-ter Boulder des Blocks |
| Startposition (echte, **nicht** `effPos`) / Bib | `athleteId` (aus der Startliste aufgelöst) |
| Ergebnis „vor Startposition X“ (auch Szenario 1 „vor dem nächsten Athleten“) | `beforeAthleteId` = Athlet an Position X |
| „keine Lücke – Ende der Startliste“ | `beforeAthleteId: null` |
| „nutzt Slot von TI n“ | `reuseOf` = Callzone-ID von TI n |
| Lead: Route, Startposition, „vor Startposition X“ | `routeIds:[Route]`, `athleteId`, `beforeAthleteId` |
| TI-Nummer + Geräte-Kennung | **neu:** `ext` (Schlüssel für Abgleich, siehe 5) |

Hinweise zur Abbildung:
- **Die Zuordnung von Position, Bib, Boulder und Kurs zu den results.info-IDs übernimmt die Callzone.** Ihre Logik für Startpositionen und Blöcke (`collectRouteGroups`, `route_start_positions`) gibt es schon. Der TI-Rechner bekommt die fertige Liste über einen neuen Lese-Endpunkt (6.2). Er spricht damit nur in seinen eigenen Begriffen und muss die Datenstruktur von results.info nicht kennen.
- **Lead:** Der TI-Rechner sagt heute „nach ca. X Athleten“. Für die Callzone braucht es eine feste Position. Vorschlag: Mit Verbindung schlägt das TI-Fenster „vor Startposition P + X“ vor, und der JP kann sie ändern. **Das ist eine offene Frage (F4).**
- **World Series (Finals):** Der TI-Rechner rechnet dort nichts. Der TI wird mit „Ende der laufenden Rotation“ übertragen, und der JP trägt die Position wie heute in der Callzone ein. Alternativ wird dort gar nichts gesendet.

## 5. Abgleich statt Einzelbefehle

Im TI-Rechner ändern sich Ergebnisse auch ohne Zutun:
- „vor Startposition X“ wird live aus allen Lücken berechnet.
- `repairStale` meldet „neuen Slot durchgeben!“.
- Geister-Slots entstehen.
- Die Uhrzeit verschiebt die Startliste (`shift`).

Deshalb gibt es **eine** Funktion `czSync()`:
1. Aus allen TIs des Geräts den **Soll-Zustand** berechnen: die Liste der Callzone-Einträge, wie sie sein sollten.
2. Mit dem **zuletzt bestätigten Stand** vergleichen (`ti.cz.sent`, je `ext`).
3. Nur die Unterschiede senden: neu → POST, geändert → PUT, weg → DELETE. Die Reihenfolge ist so gewählt, dass `reuseOf` immer auf einen bestehenden Eintrag zeigt.
4. Bei Fehler: alles bleibt im Soll und wird nach 10 s, beim Ereignis `online` und beim nächsten Speichern erneut versucht.

Wann `czSync()` läuft:
- nach Anlegen, Speichern und Löschen
- nach `recomputeAll`
- nach dem Verbinden
- alle 60 s im sichtbaren Tab (wegen der Live-Positionen)

Was das zusätzlich bringt:
- **Die Callzone verliert bei einem Neustart alle TIs** (6.48: Speicher nur im RAM). Der TI-Rechner merkt beim nächsten Abgleich, dass seine Einträge fehlen, und sendet sie neu. Heute muss der JP sie von Hand neu eintragen.
- **„TI erledigt“ bleibt allein Sache der Callzone.** Der TI-Rechner fasst `done` nie an und legt einen erledigten TI nicht neu an.
- **Doppelte Bedienung:** Ändert der JP einen TI aus dem TI-Rechner von Hand in der Callzone, überschreibt der TI-Rechner das beim nächsten Abgleich. Die Callzone zeigt deshalb bei solchen TIs „aus TI-Rechner – Änderungen bitte dort“. Die Felder bleiben änderbar, nur mit diesem Hinweis.

## 6. Änderungen im Callzone-Management

Klein gehalten. Die bestehende JP-Seite funktioniert unverändert weiter.

1. **CORS nur für den TI-Rechner:**
   - `Access-Control-Allow-Origin: https://ti.comptools.cloud`, für lokale Tests zusätzlich `http://localhost:8765`.
   - Erlaubt: `Authorization`, `Content-Type`; Methoden GET, POST, PUT, DELETE, OPTIONS.
   - Gilt nur für `/api/session/:id/rechner*`.
2. **Neuer Lese-Endpunkt** `GET /api/session/:id/rechner` (mit `hostKey`). Er liefert:
   - die Lead- und Boulder-Runden des Plans: `{roundId, name, discipline}`
   - je gewählter Runde (`?round=`) die Blöcke `[{course: "A"|"B"|null, routeIds, boulders:[{n, routeId, name}]}]`
   - die Startliste je Block `[{pos, athleteId, bib, firstName, lastName}]`
   - die TIs mit `ext` und `done`

   Er nutzt den vorhandenen Cache (3 s) und die vorhandene Block-Logik. Der Server-Teil von `collectRouteGroups` muss dafür in ein gemeinsames Modul wandern, wie `session-plan.js`.
3. **Abgleich-Endpunkt** `PUT /api/session/:id/rechner/ti/:ext`, ein Upsert in Begriffen des TI-Rechners:
   - Body: `{roundId, course, boulder, pos|bib, before: {pos} | {end:true} | {reuseExt}}`
   - Der Server löst alles in IDs auf und prüft wie `readTiBody`.
   - Speichert `source:"ti-rechner"` und `ext`.
   - Dazu `DELETE …/rechner/ti/:ext`.

   Damit bleibt die Auflösung an einer Stelle, und ein doppelt gesendeter Aufruf schadet nicht.
4. **JP-Liste:**
   - kleines Etikett „TI-Rechner“ bei solchen TIs
   - Hinweis beim Bearbeiten (siehe 5)
   - im JP-Bereich des Host-Panels der Link mit QR-Code „Im TI-Rechner öffnen“ (3.1)
5. **Nur-Lücke-Eintrag (offene Frage F2):** In 6.51 steht schon als „Not built (asked, to be decided)“: ein TI, der im TI-Rechner gelöscht wurde, dessen Lücke aber als Geist weiter zählt. Mit Verbindung wird daraus ein Eintrag ohne Athlet (`athleteId:null`), der auf allen Bouldern „TI: kein Athlet“ zeigt.
6. Tests in `test/sessions.test.js`: CORS, Upsert, Auflösung, `reuseExt`, Neustart.

## 7. Änderungen im TI-Rechner

1. **CSP:** `connect-src 'self' https://callzone-management.onrender.com`. Ohne Verbindung findet trotzdem keine Anfrage statt.
2. **Fußzeile:** eine Zeile (3.1). Das Fenster `czDlg` entspricht im Aufbau `guideDlg`.
3. **Modul `cz*` in index.html** (ohne Bibliothek):
   - `czConnect`, `czLoadContext` (Startliste, Cache im Speicher und kurz in `localStorage`), `czSync`, `czStatus`
   - Zeitlimit 8 s je Anfrage, beim ersten Aufruf 60 s, weil Render schläft und dann „Callzone startet …“ meldet.
4. **TI-Fenster:** Namenszeile und Bib/Position ergänzen (3.2). Nur mit Verbindung sichtbar.
5. **`tiName()` / `leadName()`:** Nachname anhängen, wenn bekannt. Alle Ausgaben gehen wie bisher durch `esc()`.
6. **Service Worker:** Anfragen an die Callzone nie cachen (fremder Origin, wird schon heute übergangen, prüfen).
7. **Datenschutz:** neuer Abschnitt „Optionale Verbindung zum Callzone-Management“.
   - Nur nach aktiver Verbindung.
   - Übertragen werden TI-Daten (Startposition, Bib, Boulder), geladen wird die öffentliche Startliste mit Namen.
   - Server bei Render in den USA (Data Privacy Framework).
   - Speicherung lokal.

   Den Stand des Datums anpassen. Das Impressum bleibt.
8. **Doku:** AGENTS.md (neuer Abschnitt), TI-Ablauf.md und TI-Procedure.md (Abschnitt 5), Kurzanleitung DE/EN. Dort höchstens eine Zeile, und die Seite muss eine Seite bleiben. In der Callzone: ARCHITECTURE 6.6x, AGENTS, ANLEITUNG, CHANGELOG.

## 8. Reihenfolge der Umsetzung

1. **Callzone:** CORS, Lese-Endpunkt, Upsert/Delete mit `ext`, Etikett, Link mit QR-Code, Tests. Deploy auf Render.
2. **TI-Rechner, Teil 1:** Verbinden, Trennen, Fußzeile, Namen anzeigen (nur lesen). Damit ist schon ohne Schreibzugriff ein Nutzen da.
3. **TI-Rechner, Teil 2:** `czSync` für Boulder, mit Status-Zeile.
4. **Lead** nachziehen (nach Entscheidung F4).
5. **Tests:**
   - Der bestehende Zufallstest bekommt eine nachgebaute Callzone. Nach jedem Schritt muss die Callzone genau den Soll-Zustand haben, auch nach simuliertem Neustart und Funkloch.
   - Dazu ein Live-Test mit `dav-stage.results.info` und einer Test-Session.
6. Doku, Datenschutz, Kurzanleitungen.

## 9. Entscheidungen (11.12.2026) – umgesetzt

- **F1 – Senden:** nur per Button „An Callzone senden“. Die Statuszeile zeigt, ob die Anzeige aktuell ist.
- **F2 – Gelöschter TI mit Geist-Lücke:** Eintrag ohne Athlet, Anzeige „TI: kein Athlet“.
- **F3 – Namen:** anzeigen **und** Startnummer ↔ Startposition gegenseitig ergänzen („Alles ergänzen“); selbst Getipptes wird nie überschrieben.
- **F4 – Lead:** „Nach X Athleten vor Startposition Y“. Die Callzone misst auf dem Server (Render) die durchschnittliche Zeit pro Versuch je Route; der Rechner nimmt diesen Takt für X und hält ihn beim Speichern fest.
- **F5 – Mehrere Geräte:** synchronisieren sich. Der Stand jeder Runde liegt mit Version auf dem Server; gleichzeitige Änderungen werden als Operationen auf dem neuen Stand wiederholt. Damit ersetzt der gemeinsame Stand den in Abschnitt 5 beschriebenen Einzelabgleich pro Gerät.

Umsetzung und Details: AGENTS.md, Abschnitt „Verbindung zum Callzone-Management“; Callzone: ARCHITECTURE.md 6.60.
