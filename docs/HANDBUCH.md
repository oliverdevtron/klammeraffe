# Handbuch

*Bitte vor Inbetriebnahme lesen. Das hat noch nie jemand getan, aber es steht immer da.*

## Der Affe

| Bewegung | So geht es | Wofür |
|:--|:--|:--|
| Hoher Sprung | Sprung lange drücken | rund das halbe Bild hoch, von unten durch die Zeilen hindurch |
| Kleiner Sprung | nur antippen | über Käfer |
| Bremsen | in der Luft noch einmal drücken | stoppt sofort, im Steigen wie im Fallen |
| Gleiten | beim Fallen Sprung halten | sehr langsam sinken, weit kommen |
| Sturzflug | in der Luft `↓` | schnell weg hier |
| Durchfallen | auf einer Zeile `↓` | eine Etage tiefer |

Bremsen darf man beliebig oft. Wer kurz vor der Landung drückt, springt gleich weiter. Wer knapp über die Kante gelaufen ist, darf trotzdem noch springen. Der Affe ist da großzügig.

## Klammern

| Aussehen | Bedeutung |
|:--|:--|
| farbig, offen | Anfassen öffnet sie. Sie kommt auf den Stapel. |
| blinkt | Passt. Schließt die zuletzt geöffnete. |
| grau | Falsche Reihenfolge. Schließt trotzdem, aber mit Warnung. |
| nur Umriss | Dazu ist nichts offen. Man fliegt hindurch. |

Der Stapel steht unten im Rahmen, daneben die Klammer, die als Nächstes passt. Dieselbe schwebt klein über dem Affen. Mehr als acht offene Klammern trägt er nicht.

Ein Bildschirm ist geschafft, wenn alle Klammern zu sind. Dann erscheinen auch die fehlenden Klammern im Code.

## Die Zeilen

- **Blau:** hält.
- **Grün, `REM`:** Ein Kommentar trägt nicht lange. Nach knapp einer Sekunde ist er weg und kommt später wieder.
- **Lila, `GOTO`:** `↓` springt zu einer anderen Zeile. Gilt als schlechter Stil und ist sehr praktisch.
- **Braun, `SCROLL`:** bewegt sich und nimmt den Affen mit.

## Punkte

| Ereignis | Punkte |
|:--|--:|
| Klammer öffnen | 10 |
| Richtig schließen | 100 × Tiefe + 20 × Kette (Kette zählt bis 50) |
| Falsch schließen | 25, und die Kette reißt |
| Banane | 500 |
| Gegner löschen | 300, 600, 900 … |
| **Am Ende:** tiefste Ebene | 200 × Tiefe |
| **Am Ende:** keine Warnung | 2000 |
| **Am Ende:** unter 60 Sekunden | 25 je gesparter Sekunde |

Die Kette läuft über die Bildschirme hinweg weiter, bis zur ersten Warnung oder zum ersten Unglück.

**Extraleben** gibt es bei 16384, 64738, 131072, 262144 und 524288 Punkten sowie für je drei Bananen.

## Helfer

- **`//`** füllt sich mit jeder richtig geschlossenen Klammer, tiefe zählen mehr. Ist der Balken voll, erscheint es auf einer Zeile. Danach sind alle Gegner gut sechs Sekunden lang auskommentiert und lassen sich durch Anfassen löschen. Sie kommen wieder. Fehler kommen immer wieder.
- **Banane:** erscheint einmal je Bildschirm, wenn man bei Tiefe 5 oder mehr schließt.

## Die anderen

| Gegner | Ab Bild | Was hilft |
|:--|:--|:--|
| Käfer | 0x0 | Er läuft auch unter der Zeile. Von unten also erst schauen, dann springen. |
| Endlosschleife | 0x2 | Die Runde bleibt gleich groß, nur ihre Mitte wandert. Abwarten und hindurch. |
| Semikolon | 0x3 | Blinkt am rechten Zeilenende, bevor es losläuft. Dann ist die Zeile keine gute Zeile. |
| Nullzeiger | 0x5 | Kurz vor dem Abflug zielt er nicht mehr nach. Genau dann ausweichen. |
| Cursor | 0x7 | Langsam, aber stur. In Bewegung bleiben und ihn auf die falsche Seite locken. |
| Rekursion | 0x9 | Teilt sich und wird dabei kleiner. Nach der Abbruchbedingung fängt sie von vorn an. |
| Wettlauf | 0xB | Der Blitz schlägt nur zwischen A und B durch und nur, wenn beide gleich hoch stehen. |
| Spaghetticode | 0xC | Auch der Faden ist gefährlich. Er lenkt träge: enge Haken schlagen. |
| OW-9000 | 0xF | Erst glimmt der Strahl, dann brennt er, dann ruht er. Lässt sich auskommentieren, aber nicht löschen. |

Nach 75 Sekunden kommt ein zusätzlicher Cursor: Der Chef fragt, ob es schon läuft. Nach 120 Sekunden fragt er noch einmal.

## Wer stirbt

verliert ein Leben, und was auf dem Stapel lag, hängt wieder da. Schon geschlossene Paare bleiben zu. Tief schachteln ist also eine Wette, und zwar jedes Mal dieselbe wie im Büro: „Das mach ich noch schnell fertig, bevor ich speichere.“

## Die 16 Bildschirme

| | Name | Datei |
|:--|:--|:--|
| 0x0 | Hallo Welt | `HALLO.BAS` |
| 0x1 | Das Listing | `LISTING.BAS` |
| 0x2 | Datasette | `BAND.TAP` |
| 0x3 | Diskette | `DISK.PRG` |
| 0x4 | Akustikkoppler | `KOPPLER.DFÜ` |
| 0x5 | Die Leitung | `FERN.GSP` |
| 0x6 | Mailbox | `POST.BBS` |
| 0x7 | Btx | `*8472#` |
| 0x8 | Speicher | `RAM.HEX` |
| 0x9 | Stapel | `TELLER.FTH` |
| 0xA | Halde | `HEAP.C` |
| 0xB | Compiler | `MAIN.CPP` |
| 0xC | Großrechner | `LOHN.COB` |
| 0xD | Nadeldrucker | `LPT1:` |
| 0xE | Nicht anfassen | `ALT.OLD.BAK2` |
| 0xF | Kern | `OW9000.SYS` |

Wer alle geschafft hat, findet auf dem Titelbild zwei Änderungen. Eine davon ist `-O2`, da sind die Gegner ein Drittel schneller.

## Wenn etwas nicht geht

| Problem | Abhilfe |
|:--|:--|
| Kein Ton | Browser geben Ton erst nach einem Tastendruck frei. Sonst `7` drücken. |
| Streifen stören | `9` schaltet die Röhre ab. |
| Bestenliste vergesslich | Im privaten Modus merkt sich der Browser nichts. |
| Der Chef kommt | `C`. Danach steht das Spiel auf Pause. |
