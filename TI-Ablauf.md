# Technischer Zwischenfall (TI) – Ablauf & Regeln

*English version: [TI-Procedure.md](TI-Procedure.md).*

Zusammenfassung für Lead und Boulder, auf Basis von:

- **World Climbing Rules 2026** (Competition Rules §6, §11, Definitionen)
- **Event Regulations 2026**: Annex A (Lead) §8, Annex C (Boulder) §8
- **Judge Guide 2026** (V0.1): §1.2.11, §2.16, §3.6, §4.10, §5.2
- **Nationales Regelwerk Klettern**, Entwurf 27.1 (09.09.2026): §11, Anhang A §8, Anhang C §8
- **Amendments & Errata** (1. April 2026): enthält keine TI-relevanten Änderungen

> Der Rechner ist ein Hilfsmittel. Ob ein TI vorliegt und wann der Athlet wieder einsteigt, entscheidet der Jury-Präsident bzw. DAV-Schiedsrichter (JU/JP).

---

## 1. Was ist ein Technischer Zwischenfall?

Ein TI ist laut Definition:

| | Ursache |
|---|---|
| A | gebrochener oder loser Griff |
| B | falsch positionierte Expressschlinge / Karabiner |
| C | Straffseil durch Handlung oder Versäumnis des Sichernden (hilft **oder** behindert) |
| D | kritisches Versagen eines offiziellen Zeitmesssystems |
| E | jeder ungewöhnliche/unvorhergesehene Umstand, der den Athleten in eine andere Lage als seine Konkurrenten bringt |

**Für jeden Fall müssen beide Bedingungen erfüllt sein:**

1. Er führt zu einem **wesentlichen Nach- oder Vorteil** für den Versuch, und
2. er ist **nicht das Ergebnis des eigenen Handelns oder Nichthandelns** des Athleten.

**Kritischer Ausfall der Zeitmessung:**
- *Lead:* Die Zeit wird zu Beginn jedes Versuchs angezeigt **und** die Anzeige fällt aus, wenn weniger als 1 Minute übrig ist.
- *Boulder:* Beginn oder Ende der Kletterzeit kann nicht gemessen werden. Eine kurze Unterbrechung der Anzeige, bei der Start-/Stopp-Signal funktionieren, ist **kein** TI.

**Kein TI:**
- Blutende Verletzungen (außer sie sind selbst Folge eines TI)
- Ein Athlet ohne eigenes Tape/Erste-Hilfe-Material
- Ein Griff, der sich dreht, ist nicht automatisch ein TI

## 2. Allgemeiner Ablauf (alle Disziplinen)

1. **Melden:** Wer einen möglichen TI bemerkt (Athlet, Teamoffizieller, Sichernder, Routenbauer, Official), meldet ihn **sofort** dem DAV-Schiedsrichter / International Judge.
2. **Entscheiden:** Die On-field Officials entscheiden, falls nötig zusammen mit dem Chefroutenbauer, ob ein TI vorliegt. Die Entscheidung kann während oder nach dem Versuch fallen.
3. **Annehmen oder nicht:** Klettert der Athlet nach einem TI, der ihm geschadet hat, weiter, gilt der TI als **akzeptiert und abgeschlossen**. Ein TI, der einen **Vorteil** verschafft hat, kann nicht durch Akzeptieren abgeschlossen werden.
4. **Bei bestätigtem TI** (§11.4):
   - A) Der Versuch kann an Stelle und Zeitpunkt des TI als nicht erfolgreich gewertet werden.
   - B) Der Athlet darf neu starten, sobald die Ursache behoben ist. Die Kletterzeit wird zurückgesetzt oder angepasst.
   - C) Gewertet wird das **bessere** Ergebnis aus dem Versuch vor dem TI und dem Versuch nach dem Neustart.
5. **Isolation:** Bis zum Neustart bleibt der Athlet in einem separaten Bereich. Er sieht die Route nicht und spricht nur mit Officials. **Verlässt er den Bereich ohne Erlaubnis, ist der TI abgeschlossen.**

---

## 3. Lead

### Frist
Ein TI kann nur reklamiert werden, **bis der planmäßig nächste Athlet in der betroffenen Route gestartet ist** (Annex A §8.1).

### Erholungszeit (Annex A §8.2 B)

> **1 Minute pro gewertetem Griff, der vor dem TI benutzt wurde, höchstens 20 Minuten.**

| Gewertete Griffe vor dem TI | Erholungszeit |
|---|---|
| 5 | 5 min |
| 12 | 12 min |
| 23 / 23+ | 20 min (Maximum) |

Die Erholungszeit läuft **ab dem Moment, in dem der Athlet rausfällt**. Danach wird der Neustart **so bald wie möglich** angesetzt. Der betroffene Athlet und **alle noch startenden Athleten** müssen informiert werden.

### Ablauf
1. TI melden, Athlet ablassen.
2. Athlet in den separaten Bereich mit Aufwärmmöglichkeit. Kontakt nur mit Officials.
3. Ursache prüfen und beheben. Zwei Kontrollkletterer stehen bereit und klettern die Route unter Aufsicht des JU (Judge Guide §3.6).
4. Ist kein TI bestätigt, wird der Athlet freigelassen und das ursprüngliche Ergebnis gilt.
5. Ist der TI bestätigt, legt der JP die Erholungszeit fest und fügt den Athleten in die Startfolge ein.
6. **Neustart entfällt**, wenn er die Platzierung am Ende der Runde nicht mehr beeinflussen kann (§8.3).
7. Gewertet wird das bessere Ergebnis aus beiden Versuchen (§8.4).
8. **Quali mit 2 Routen, TI an Route 1:** Zwischen dem Ende des Neustart-Versuchs an Route 1 und dem Start an Route 2 müssen mindestens **50 Minuten** liegen (Anhang A §4.4). Die Startzeit an Route 2 muss also geprüft und gegebenenfalls verschoben werden.

Das gilt sowohl für On-sight- als auch für Flash-Runden (Judge Guide §2.16).

### Sonderfall: Sichernder zieht den Athleten hoch
Das ist ein TI. Das Ergebnis wird auf den letzten kontrollierten Griff vor dem Vorteil gesetzt. Der Athlet kann einen weiteren Versuch nach den TI-Regeln erhalten (Judge Guide §2.15).

### So rechnet der Rechner
- Erholungszeit = `min(Griffe, 20)` Minuten
- Frühester Neustart = Uhrzeit des Sturzes + Erholungszeit
- Einsetzen nach ca. `⌈Erholungszeit / Starttakt⌉` nachfolgenden Athleten
- Mit Verbindung zum Callzone-Management: Starttakt = dort gemessener Durchschnitt pro Athlet der Route

---

## 4. Boulder

### Frist
Ein TI kann nur reklamiert werden **bis zum Beginn des nächsten planmäßigen Intervalls** (Annex C §8.1).

### Entscheidung des Athleten
**TI ist vor dem nächsten Intervall behoben** (§8.2). Der Athlet wählt:
- **A)** im laufenden Intervall weiterklettern, **ohne** zusätzliche Zeit oder Versuche, oder
- **B)** seine Versuche bis zu einem vom JP festgelegten Zeitpunkt aussetzen.

**TI ist nicht rechtzeitig behebbar** (§8.3): Die Runde wird für den betroffenen Athleten und für alle, die den Boulder noch nicht versucht haben, ausgesetzt. Ist der Boulder nicht reparierbar, wird er gestrichen.

**Transitbereich** (§8.4): Wer ihn vor der Klärung verlässt, darf seine Versuche nicht wieder aufnehmen.

### Gutschrift (§8.5)
> Ausgeglichen wird **nur die verlorene bzw. nicht genutzte Zeit**, höchstens die **Restzeit im unterbrochenen Intervall zu dem Moment, als der betroffene Versuch begonnen hat**.

Als ungefähre Gutschrift gilt die **Restzeit bei Beginn des betroffenen Versuchs**. Beispiel: Der Versuch beginnt bei 2:40 Restzeit, der Griff bricht bei 2:10. Die Gutschrift beträgt ca. 2:40.

**Zählt der TI-Versuch als Versuch?** Das hängt vom Einzelfall ab, der JP entscheidet. Für die Berechnung des Wiedereinstiegs spielt das keine Rolle, deshalb fragt der Rechner die Versuchsnummer nicht ab.

### Wann steigt der Athlet wieder ein? Intervall-Format (Judge Guide §5.2)
Für den Athleten wird ein zusätzlicher **Rotation-Slot** in die Startliste eingefügt. Der Slot läuft wie ein „Geister-Athlet“ durch alle Boulder. Der TI-Athlet nutzt ihn, wenn der Slot am betroffenen Boulder ankommt. Bis dahin klettert der Athlet seine restlichen Boulder ganz normal.

**4 Boulder** (z. B. Semifinale)

| TI an | Slot vor dem … nachfolgenden Athleten | Sekundäre Isolation |
|---|---|---|
| B1 | Szenario 1: behoben vor Intervallende → **nächstes** Intervall an B1<br>Szenario 2: sonst **8.** | nein |
| B2 | **6.** | nein |
| B3 | **6.** (sofort) | 2 Intervalle nach B4, dann Call Zone |
| B4 | **8.** (sofort) | 6 Intervalle, dann Call Zone |

**5 Boulder** (z. B. Qualifikation)

| TI an | Slot vor dem … nachfolgenden Athleten | Sekundäre Isolation |
|---|---|---|
| B1 | Szenario 1: **nächstes** Intervall<br>Szenario 2: **10.** | nein |
| B2 | **8.** | nein |
| B3 | **6.** (sofort) | nein |
| B4 | **8.** (sofort) | 4 Intervalle nach B5, dann Call Zone |
| B5 | **10.** (sofort) | 8 Intervalle, dann Call Zone |

**Boulder 1, Szenario 1 im Detail:** Der Athlet hat den TI in seinem geplanten Startintervall an B1. Im **nächsten Intervall** bekommt er die verbleibende Kletterzeit an B1. Danach hat er **ein Intervall Pause** und geht dann an B2. Der Slot wird vor dem nächsten Athleten eingefügt. Damit verschieben sich sein weiterer Ablauf und alle nachfolgenden Athleten um 1 Intervall.

Im Slot startet der Athlet, wenn auf der Intervalluhr noch die **gutgeschriebene Zeit** steht. Beispiel: Bei 1:30 Gutschrift startet er, wenn noch 1:30 übrig sind.

**Allgemeine Formel** (daraus ergeben sich alle Tabellenwerte; N = Anzahl Boulder, B = TI-Boulder):

```
k = max( 2·(N − B) + 2 ,  2·B )
```

`k` ist die Zahl der Intervalle nach dem TI-Intervall, bis der Athlet wieder an Boulder B klettert. Gleichzeitig ist der Slot vor dem k-ten nachfolgenden Athleten einzufügen.
- Der erste Term bedeutet: Der Athlet hat seine restlichen Boulder beendet und ein Intervall Pause gehabt.
- Der zweite Term bedeutet: Der Slot kann frühestens 2 Intervalle später an Boulder 1 starten, weil der nächste Athlet schon in der Call Zone steht. Danach braucht er 2·(B−1) Intervalle bis Boulder B.
- Sekundäre Isolation = Wartezeit nach dem letzten Boulder − 1 Intervall Call Zone.

**Lücke an Boulder 1:** Der Slot beginnt an Boulder 1. Dort bleibt deshalb im Intervall

```
L = k − 2·(B − 1)
```

nach dem TI-Intervall ein Platz frei. In der Call Zone B1 wird dafür vor dem k-ten nachfolgenden Athleten niemand aufgerufen. Dieser Athlet und alle nach ihm rücken ein Intervall nach. So ist Boulder B frei, wenn der TI-Athlet dort ankommt. Beispiel: Bei 5 Bouldern und einem TI an B4 ist k = 8 und L = 2, die Lücke an B1 liegt also im übernächsten Intervall.

**+1 oder +2:** Laut Judge Guide bleibt B1 frühestens im **übernächsten** Intervall frei, weil der nächste Athlet meist schon in der Call Zone aufgerufen ist. Der JP kann in der Call Zone aber auch entscheiden, B1 schon im **nächsten** Intervall frei zu lassen. Dann wird in der Formel die 2 durch eine 1 ersetzt (`k = max(2·(N−B)+2, 2·B − 1)`), und der Athlet kommt ein Intervall früher dran. Das wirkt sich nur bei TIs an den hinteren Bouldern aus.

Uhrzeit: Ein Intervall dauert Kletterzeit + 15 s Wechselpause. Beispiel: 5:00 + 0:15 = 5:15.

### Ende der Startliste
Die Tabellen gehen davon aus, dass nach dem TI-Athleten noch genug Athleten kommen. Kurz vor Ende der Runde ist der TI-Boulder oft schon früher frei, weil niemand mehr nachkommt. Das Regelwerk regelt diesen Fall nicht eigens. Der Grundsatz ist „so früh wie praktikabel“ mit möglichst wenig Auswirkung auf die anderen (Annex C §8.2 B).
- Ist im Rechner die **Zahl der Athleten in der Startliste** eingetragen, prüft er, ob Boulder B schon früher frei ist als laut Tabelle. Er ist frei, sobald der letzte Athlet ihn hinter sich hat. An B1 ist dann **keine Lücke nötig**.
- Der Athlet hat trotzdem **mindestens 1 Intervall Pause** nach dem TI und nach seinem letzten Boulder (Call Zone).
- Beispiel (5 Boulder, 40 Athleten): TI des letzten Athleten an B5 ergibt **+2** statt +10. TI an B5 bei Startposition 36 ergibt +5.
- Ist der TI vor dem nächsten Intervall behoben, kann der Athlet ohnehin im laufenden Intervall weiterklettern, ohne Zusatzzeit (Annex C §8.2 A).

### Mehrere TIs in einer Runde
Jeder Slot hält genau ein Intervall an Boulder 1 frei. Die Athleten dahinter rücken jeweils um ein Intervall nach. Das entspricht dem Beispiel im Judge Guide §5.2.3, bei dem „vor dem 6. nachfolgenden Athleten“ den bereits eingefügten Slot mitzählt.
- Brauchen zwei TIs dieselbe Lücke an B1, bekommt sie **der zuerst eingetragene TI**. Der andere rückt 1 Intervall nach.
- Bereits mitgeteilte Slots bleiben **fix**, auch wenn ein anderer TI geändert oder gelöscht wird.
- Damit der Rechner die Athleten einordnen kann, braucht er bei jedem Boulder-TI die **Startposition** (Platz in der Startliste, nicht die Startnummer). Zusätzlich kann die **Startnummer (Bib)** eingetragen werden, dann heißt der TI überall z. B. „Bib 104“ statt „TI 1“.
- Bei 2 Kursen beeinflussen sich nur TIs auf demselben Kurs.
- **Freien Slot mitnutzen:** Ein eingefügter Slot zieht ab seiner Lücke an B1 alle zwei Intervalle einen Boulder weiter. Belegt ist er nur am Boulder seines eigenen TI, an allen anderen Bouldern ist er frei. Ein weiterer TI-Athlet kann diesen freien Platz nutzen, wenn der Slot seinen TI-Boulder erreicht. Voraussetzung: Der Athlet hatte nach seinem TI mindestens 1 Intervall Pause, und er klettert weder direkt davor noch direkt danach. Grundsatz: **Der Athlet klettert seinen TI-Boulder so schnell wie möglich.** Ist der freie Slot früher (oder gleich früh) als ein neuer Slot, nutzt der Rechner ihn. Dann ist keine neue Lücke an B1 nötig und die Runde wird nicht länger.
  Beispiel (5 Boulder): TI 1 an B2 (Pos. 1) bekommt die Lücke an B1 vor Pos. 9. Der Slot ist zwei Intervalle später an B2 (dort klettert TI 1), dann an B3, B4 und B5 frei. Ein TI 2 an B5 (Pos. 3) nutzt ihn und kommt nach **+6** statt nach +10 Intervallen dran.
- **Die Startzeit des TI-Intervalls ist die Uhrzeit am TI-Boulder.** Zwei TIs, die im selben Intervall passieren, stehen deshalb immer gleichzeitig im Ablauf. Passt die Uhrzeit nicht zur Startposition (z. B. weil Athleten nicht gestartet sind und alle aufgerückt sind), gilt die Uhrzeit; der Rechner zeigt die Verschiebung an. Widersprechen sich Uhrzeit und Reihenfolge der Startliste, warnt er.
- Wird ein TI geändert oder gelöscht, bleibt seine Lücke an B1 bestehen, solange sie noch gebraucht wird: wenn ein anderer TI den Slot mitnutzt oder schon weitere TIs mit dieser Lücke eingeplant wurden. Sie erscheint in der Lücken-Karte als „Slot TI n (geändert/gelöscht)“. Ein sofort korrigierter Tippfehler hinterlässt keine Lücke. Eine neue Lücke liegt nie vor dem Start eines schon eingeplanten TI-Athleten.
- Passt ein schon berechneter Slot nach einer Änderung nicht mehr zur Startliste (z. B. weil die Startposition eines älteren TI korrigiert wurde), rechnet der Rechner ihn neu, markiert ihn mit ⚠ und warnt: Der neue Slot muss dann neu durchgegeben werden.

### Format World Series (Finals) (z. B. Finale 4 min max)
Der Athlet bekommt seine zusätzlichen Versuche **so bald wie möglich** (Judge Guide §5.2). In der Praxis heißt das: **immer nach Ende der laufenden Rotation**. Er klettert dann als **einziger Athlet**, während die Gruppe wartet. Mehrere TIs kommen nacheinander dran, in der Reihenfolge, in der sie passiert sind.

### 2-Kurs-Runden (z. B. Qualifikation B (Flash), 2 Kurse à 3 Boulder)
Die Verschiebung passiert **nur auf dem betroffenen Kurs**. Der Slot wird in die Startliste dieses Kurses eingefügt, der andere Kurs läuft unverändert weiter. Für die Berechnung ist N die Anzahl der Boulder des betroffenen Kurses.

Bei Flash mit 2 Sets müssen zwischen dem Ende des ersten Sets und dem Start im zweiten Set mindestens **3 Versuchsphasen** liegen (Anhang C §4.7 C). Mit Verbindung zum Callzone-Management prüft der Rechner das automatisch für **alle Athleten** beider Kurse (mit allen Lücken, Verschiebungen und TI-Slots): Liegen zwischen dem letzten Intervall im ersten Set und dem ersten Intervall im zweiten Set weniger als 3 volle Intervalle, erscheint im Ergebnis „⚠ Zu wenig Pause vor dem 2. Set: Kurs B Pos 3 (#119 NAME) – nur 1 Intervall (mind. 3)“. Es ist nur ein Hinweis; wie die Pause hergestellt wird (z. B. Lücke im zweiten Set), entscheidet der JP. Ohne Verbindung fehlt die Startliste des anderen Kurses, dann ist es von Hand zu prüfen.

Der Judge Guide (§5.2) erwähnt als Alternative, den ganzen Kurs zu stoppen.

### Blut am Griff (Judge Guide §4.10)
- Ziehen sich die Reinigungsarbeiten bis ins nächste Intervall (nach den 15 s Wechselpause), können der folgende Athlet oder der JU einen TI ausrufen. Auch der Athlet oder sein Teamoffizieller kann einen TI verlangen.
- Ist der verletzte Athlet bereit, bevor die Reinigung fertig ist, kann er einen TI verlangen. Der JU entscheidet, z. B. abhängig davon, ob schlechtes Tapen die Ursache war.

---

## 5. Geklärte Auslegungsfragen

| Frage | Festlegung |
|---|---|
| Lead: Ab wann läuft die Erholungszeit? | Ab dem Moment, in dem der Athlet rausfällt bzw. am Boden ist |
| Boulder: Zählt der TI-Versuch als Versuch? | Kommt auf den Einzelfall an, der JP entscheidet. Für die Berechnung irrelevant |
| Boulder: Höhe der Gutschrift | Restzeit bei Beginn des betroffenen Versuchs, als ca.-Wert |
| Boulder 1, Szenario 1 | Nächstes Intervall: Restzeit an B1, dann 1 Intervall Pause, dann B2 |
| Runden mit 2 Kursen | Verschiebung nur auf dem betroffenen Kurs |
| Lead-Quali mit 2 Routen | Kein Einfluss auf die Berechnung. Mindestens 50 min zwischen dem Ende des Neustarts an Route 1 und Route 2 (Anhang A §4.4) |
| Ende der Startliste | Slot früher, sobald der TI-Boulder nach dem letzten Athleten frei ist; mindestens 1 Intervall Pause, keine Lücke an B1 |
| World Series (Finals) | Wiedereinstieg immer nach Ende der laufenden Rotation, als einziger Athlet |
| Lead: Takt bei Verbindung zur Callzone | Statt des eingestellten Starttakts gilt der dort gemessene Durchschnitt (Median) pro Athlet der Route; er wird beim Speichern des TI festgehalten |
| Gelöschter TI, dessen Lücke noch zählt | Wird an die Callzone als „TI: kein Athlet“ gesendet |
| „Alle TIs löschen“ bei mehreren Geräten | Gelöscht werden nur die TIs, die auf diesem Gerät zu sehen waren. Ein gleichzeitig auf einem anderen Gerät eingetragener TI bleibt (mit den Lücken, die er braucht) |
| Gerät war offline, hat geändert und wurde neu geladen | Beim Wiederverbinden fragt der Rechner immer, welcher Stand gelten soll – er überschreibt nie still |
| Lücke vor dem ersten Athleten (Startliste laut Uhrzeit verschoben) | „vor Startposition 1“ |
| Flash mit 2 Sets: „3 Versuchsphasen“ Pause | Mindestens 3 volle Intervalle zwischen dem letzten Intervall im ersten Set und dem ersten im zweiten Set (z. B. Ende in Intervall 9 → frühestens Intervall 13). Geprüft für alle Athleten, nur als Hinweis, nur mit Callzone-Verbindung |
