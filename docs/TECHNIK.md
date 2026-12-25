# Technik

Reines JavaScript, Canvas, Web Audio. Keine Bibliothek, kein Netzzugriff, keine Bild- oder Tondatei.

## Bauen

`tools/build.mjs` hängt alle Dateien aus `src/` in Namensreihenfolge aneinander, packt sie in eine einzige Funktion und setzt sie in `src/index.template.html` ein. Heraus kommt `index.html`. Die Datei nie von Hand ändern: Ein Test vergleicht sie mit den Quellen.

| Datei | Aufgabe |
|:--|:--|
| `00-config.js` | Maße, Farben, Spielstand, Kalender, Speicher |
| `10-font.js` · `20-gfx.js` | Zeichensatz, Bildspeicher, Zeichenbefehle, Röhre |
| `30-sound.js` · `40-musik.js` | Klangerzeugung, Effekte, Noten |
| `45-bilder.js` | die 16 Bildschirme |
| `50-welt.js` | **der Spielkern** |
| `55-eingabe.js` | Tastatur, Gamepad, Touch |
| `60-malen.js` · `70-hintergruende.js` | Affe, Klammern, Zeilen, Gegner, Kulissen |
| `75-demo.js` | Vorführungen, erzeugt von `loesen.mjs` |
| `80-szenen.js` · `90-spiel.js` · `95-ende.js` | Vorspann mit Logo, Titel, Btx-Seiten, Spielablauf, Abspann |
| `99-haupt.js` | Start, Touch-Tasten, 50-Hertz-Takt |

## Der Spielkern

`neueWelt(nr)` liefert ein einfaches Objekt, `schritt(welt, bits)` rechnet es 1/50 Sekunde weiter. Die Bits: 1 links, 2 rechts, 4 Sprung, 8 runter. Der Kern kennt weder Bild noch Ton. Was passiert ist, legt er in `welt.ev` ab, und die Szene macht daraus Funken und Klänge.

Zufall kommt aus einem Generator, dessen Zustand in der Welt steckt. Sinuswerte kommen aus einer gerundeten Tabelle, damit jeder Browser gleich rechnet. Gleiche Eingaben ergeben deshalb immer dasselbe Spiel. Eine Aufzeichnung ist nur eine Zeichenkette: `34b72c` heißt 34 Schritte lang rechts, dann 72 Schritte lang Sprung mit rechts.

Dass kein Bildschirm in einer Sackgasse enden kann, liegt an der Regel für die falsche Reihenfolge: Eine graue Klammer schließt ihr Gegenstück irgendwo im Stapel. Ein Test probiert das auf jedem Bildschirm mit 25 zufälligen Reihenfolgen.

## Der Lösungsbot

`tools/loesen.mjs` sucht mit dem echten Spielkern und den echten Tasten einen Weg, für jeden Bildschirm dreimal:

1. **flach:** möglichst sofort wieder zumachen
2. **tief:** erst schachteln, dann schließen
3. **tief mit `-O2`:** dasselbe mit schnelleren Gegnern

Er kopiert die Welt, probiert Zugfolgen aus, bewertet das Ergebnis und nimmt die beste. Alle 48 Lösungen kommen ohne Tod und ohne Warnung aus und liegen in `tests/loesungen.json`. Die Regressionstests spielen sie nach. Ändert jemand Sprunghöhe, Gegner oder Bildschirme so, dass eine Lösung nicht mehr aufgeht, wird der Test rot.

Lösbar heißt nicht leicht. `tests/balance.mjs` lässt deshalb einen absichtlich ungeschickten Bot 24-mal je Bildschirm spielen und zählt seine Unfälle. Das ist ein Vergleichswert zwischen den Bildschirmen, kein Ersatz für Menschen.

## Bild

Der Bildspeicher besteht aus 384 × 272 Farbnummern von 0 bis 15. Das innere Bild hat 320 × 200 Punkte, der Rest ist Rahmen, in dem Punkte und Stapel stehen. Mehr Farben sind nicht möglich, Verläufe entstehen durch Dithering. Ein Test malt jede Szene und zählt nach.

Das Logo von Wissmann Soft im Vorspann ist reine Textgrafik: `wsLogo(t)` liefert für jedes Bild 40 × 25 Felder mit Zeichen und Farbe, bei 8 × 8 Punkten je Zeichen genau das innere Bild. Es läuft sieben Sekunden und lässt sich mit jeder Taste überspringen. Ein Test vergleicht Form und Bewegung mit der abgenommenen Vorlage.

## Ton

`30-sound.js` bildet einen kleinen Klangchip nach: Pulsbreite, Arpeggios im 50-Hertz-Takt, Rauschen, Filter. Jede Stapeltiefe hat eine feste Tonhöhe. Wer `([{}])` schließt, spielt die Töne des Öffnens rückwärts.

## Ein eigener Bildschirm

In `src/45-bilder.js`:

```js
{ name: 'MEIN BILD', datei: 'MEIN.BAS', witz: 'HÖCHSTENS 48 ZEICHEN.', musik: 'zuhause',
  text: [[1, 18, '10 PRINT CHR$(64¤'], [20, 12, 'REM WEG', 'rem']],
  karte: `…12 Reihen zu 20 Feldern, Klammern und ein @ für den Start…`,
  gegner: [['kaefer', 0]] }
```

`¤` ist die fehlende Klammer, sie erscheint am Ende. Zu jeder Klammer braucht es ein Gegenstück gleicher Art. Danach:

```bash
node tools/loesen.mjs && node tools/build.mjs && node tests/regression.mjs
```

Die Zahl 16 steht auch in Tests und Texten. Wer einen Bildschirm ergänzt statt ersetzt, bekommt das von den Tests gesagt.

## Hintertüren zum Entwickeln

`index.html#bild=7` startet Bildschirm 7, `index.html#szene=ende&arg=1` eine Szene. Beides zählt nicht für die Bestenliste. Nach dem Ändern der Adresse neu laden.

`node tools/bilder.mjs` erzeugt die Bilder in `assets/` direkt aus dem Bildspeicher, ganz ohne Browser.

## Grenzen

- Die Bestenliste liegt im Browser und lässt sich dort natürlich fälschen. Es ist ein Affenspiel.
- Es gibt kein Speichern mitten im Durchgang. `GOTO` auf dem Titelbild hilft beim Üben.
- Geprüft ist bisher nur Chromium.
