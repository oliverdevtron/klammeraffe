<p align="center"><img src="assets/titel.png" alt="Titelbild von KLAMMERAFFE: Der Schriftzug beginnt mit einer offenen Klammer, darunter läuft ein kleiner Affe in Form eines @ einem Käfer hinterher" width="768"></p>

<h1 align="center">(KLAMMERAFFE</h1>
<p align="center"><strong>Wer aufmacht, muss auch zumachen.</strong></p>
<p align="center"><code>16 BILDSCHIRME</code> · <code>9 FEHLERARTEN</code> · <code>16 FARBEN</code> · <code>50 HERTZ</code> · <code>1 HTML-DATEI</code> · <code>0 FRAMEWORKS</code></p>

```
?SYNTAX ERROR IN 4711
READY.
█
```

Irgendwo in diesem Programm fehlt eine Klammer. Das behauptet jedenfalls der Compiler, und er behauptet es seit Stunden. Es ist Nacht, alle sind nach Hause gegangen. Nur einer meldet sich: ein kleiner Affe, der aussieht wie ein @. Er kommt über die Telefonleitung, turnt durch den Quelltext und räumt auf.

KLAMMERAFFE ist ein Spring-und-Sammel-Spiel im Geist der Ein-Bildschirm-Spiele der Achtziger. Die Plattformen sind Codezeilen, die Gegner sind Programmierfehler, und die Punkte gibt es für das, was der Parser schon immer wollte: ordentlich verschachteln.

## Spielen

**[index.html](index.html) herunterladen, doppelklicken, Leertaste.** Keine Installation, kein Server, keine Internetverbindung. Die ganze Datei passt auf eine 5¼-Zoll-Diskette (170 KB). Das prüft ein Test.

| | Tastatur | Gamepad |
|:--|:--|:--|
| Laufen | `←` `→` oder `A` `D` | Stick oder Steuerkreuz |
| Springen, lang drücken = höher | `Leertaste` | A, B oder X |
| In der Luft bremsen | noch einmal drücken | noch einmal drücken |
| Gleiten | beim Fallen halten | beim Fallen halten |
| Durchfallen, Sturzflug, GOTO | `↓` oder `S` | nach unten |
| Pause / Aufgeben | `P` / zweimal `Esc` | Start / zweimal Select |
| Der Chef kommt | `C` | hat kein Gamepad |
| Ton · Psst · Röhre · Vollbild | `7` · `8` · `9` · `0` | |

Auf dem Handy erscheinen ein Steuerkreuz und ein großer Sprungknopf. Der **Psst-Modus** ist für alle, bei denen nebenan jemand schläft.

## Die eine Regel

Offene Klammern kommen auf einen Stapel. Zumachen darf man nur, was man zuletzt aufgemacht hat. Man kann das brav erledigen oder mutig:

```
( ) ( ) ( )    =  100 + 100 + 100
( [ { } ] )    =  300 + 200 + 100
```

Je tiefer, desto mehr Punkte. Aber wer stirbt, dem geht der ganze Stapel wieder auf. Die falsche Reihenfolge kostet kein Leben, nur Bonus und Kette. Jeder Bildschirm ist auf mehreren Wegen lösbar, und keiner kann in einer Sackgasse enden.

Das hört man auch: Jede Tiefe hat ihren eigenen Ton. Richtig verschachtelt klingt der Weg hinein wie der Weg heraus, nur rückwärts.

<p align="center">
<img src="assets/bild-listing.png" alt="Bildschirm Das Listing: Zeilen eines abgetippten BASIC-Programms als Plattformen" width="49%"> <img src="assets/bild-leitung.png" alt="Bildschirm Die Leitung: Telefonmasten im Abendrot und eine Telefonzelle" width="49%">
<img src="assets/bild-stapel.png" alt="Bildschirm Stapel: Tellerstapel im Hintergrund, die Rekursion schwebt vorbei" width="49%"> <img src="assets/bild-halde.png" alt="Bildschirm Halde: ein Müllberg aus nicht freigegebenem Speicher" width="49%">
<img src="assets/bild-kern.png" alt="Letzter Bildschirm Kern: das rote Auge von OW-9000" width="49%"> <img src="assets/cracktro.png" alt="Cracktro mit Rasterbalken und einem drehenden @ aus Kugeln" width="49%">
</p>

## Wer etwas dagegen hat

| Gegner | Verhalten |
|:--|:--|
| **Käfer** | Krabbelt rings um seine Zeile. Es ist kein Feature. |
| **Endlosschleife** | Dreht sich. Für immer. |
| **Semikolon** | Fehlt immer. Bis es am Zeilenende auftaucht. |
| **Nullzeiger** | Zielt, fliegt, steckt fest. |
| **Cursor** | Rückt mit jedem Blinken ein Feld näher. |
| **Rekursion** | Siehe: Rekursion. |
| **Wettlauf** | Zwei Threads. Auf gleicher Höhe blitzt es. |
| **Spaghetticode** | Lang. Keiner traut sich ran. |
| **OW-9000** | Sieht alles. Ist nie schuld. |

Dagegen hilft `//`. Wer tief genug schachtelt, bekommt den doppelten Schrägstrich und kommentiert damit für ein paar Sekunden alle Gegner aus. Auskommentierten Code darf man bekanntlich löschen.

## Was drinsteckt

- **Ein Bildspeicher mit 384 × 272 Farbnummern.** 16 Farben, mehr kann er nicht darstellen.
- **Ein Spielkern ohne Zufall.** Gleiche Eingaben ergeben immer dasselbe Spiel. Darauf bauen Tests, Vorführmodus und Lösungsbot.
- **Ein Bot, der alles beweist.** Er hat jeden Bildschirm vorsichtig, tief verschachtelt und in der schnellen Stufe `-O2` gelöst. Die Tests spielen seine Lösungen nach.
- **Ein Klangchip in Web Audio.** Keine einzige Audiodatei. Alle Stücke sind eigens komponiert, bis auf ein Weihnachtslied, das nur an drei Tagen im Jahr läuft.
- **Easter Eggs.** Viele. Die Liste steht in [docs/EASTER-EGGS.md](docs/EASTER-EGGS.md). Wer zuerst dort nachsieht, liest auch bei Krimis die letzte Seite.

## Mitbauen

Node.js braucht man nur zum Bauen und Testen. Abhängigkeiten gibt es keine.

```bash
node tools/build.mjs        # packt src/ zu index.html
node tests/regression.mjs   # Regressionstests, inklusive komplettem Durchgang
node tools/loesen.mjs       # der Bot löst alle Bildschirme neu
node tests/balance.mjs      # ein ungeschickter Bot misst, wie schwer sie sind
```

| Dokument | Inhalt |
|:--|:--|
| [docs/HANDBUCH.md](docs/HANDBUCH.md) | Punkte, Bildschirme, Taktik gegen jeden Gegner |
| [docs/TECHNIK.md](docs/TECHNIK.md) | Aufbau, Spielkern, Lösungsbot, eigene Bildschirme bauen |
| [docs/EINBETTEN.md](docs/EINBETTEN.md) | Das Spiel auf der eigenen Website |
| [docs/EASTER-EGGS.md](docs/EASTER-EGGS.md) | Spoiler |

**Was getestet ist und was nicht:** Die Regressionstests spielen das ganze Spiel in Node durch. In einem Chromium-Browser sind Darstellung, Tastatur und die Touch-Steuerung in Handygröße geprüft, der Ton nur technisch, also auf Ausgabe und Übersteuerung. Firefox, Safari, echte Handys und echte Gamepads stehen noch aus. Fehlerberichte sind willkommen. Käfer sind schon genug da.

## In short (English)

KLAMMERAFFE is a retro jump-and-collect game in a single HTML file. *Klammeraffe*, literally “clinging monkey”, is the old German word for the @ sign, and *Klammer* also means bracket. So a small @-shaped monkey climbs through source code and closes open brackets. Properly nested brackets score more the deeper you go. Sixteen screens, sixteen colours, all sound synthesised live. Download `index.html`, open it, press space. Arrow keys to move, space to jump, again to brake in mid-air, hold to glide. The game speaks German; the syntax errors are international.

## Rechtliches, kurz und ernst gemeint

Quelltext, Grafik und Musik stehen unter der [MIT-Lizenz](LICENSE). Die Melodie „O Tannenbaum“ ist gemeinfrei.

KLAMMERAFFE ist ein eigenständiges Spiel. Das Sprunggefühl mit Bremsen und Gleiten verneigt sich vor *Bomb Jack* und seinem Genre. Figuren, Gegner, Bildschirme, Regeln, Texte, Grafik und Musik sind eigene Arbeit. Code oder Material anderer Spiele ist nicht enthalten, eine Verbindung zu deren Rechteinhabern besteht nicht. Genannte Marken gehören ihren Inhabern.

---

<p align="center"><sub>Gebaut an Weihnachten 2026 von Oliver Wissmann und Astra.<br>PER ASPERA AD ASTRA · <code>READY.</code></sub></p>

<p align="center"><code>)</code></p>
