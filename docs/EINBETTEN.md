# Auf der eigenen Website

Es ist eine einzige Datei. Kopieren reicht:

```html
<iframe src="/games/klammeraffe/index.html" title="KLAMMERAFFE" style="width:100%;aspect-ratio:384/272;border:0" allow="fullscreen; autoplay; gamepad"></iframe>
```

- **Seitenverhältnis** 384 : 272. Ist der Platz breiter oder höher, bleibt der Rest schwarz.
- **Handy:** Hochkant braucht die Touch-Steuerung rund 160 Pixel zusätzliche Höhe. Dort dem Rahmen besser eine feste Höhe geben, etwa `height: 78vh`. Der Rahmen darf bis auf 320 Pixel schmal werden.
- **Tastatur:** Erst ins Spiel klicken, dann gehört sie ihm. Verliert es den Fokus, geht es in die Pause.
- **Content Security Policy:** Skript und Stil stehen in der Datei, nötig sind also `script-src 'unsafe-inline'` und `style-src 'unsafe-inline'`. Nachgeladen wird nichts.
- **Daten:** Bestenliste, Kürzel und Ton-Einstellungen liegen im `localStorage` des Browsers, alle Namen beginnen mit `klammeraffe.`. Keine Cookies, keine Statistik, keine Verbindung nach außen.
