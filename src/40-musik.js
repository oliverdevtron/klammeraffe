// ─── Musik ───────────────────────────────────────────────────────────────────
// Eigene Stücke in einem Mini-Trackerformat: NOTE:LÄNGE in Sechzehnteln, "-" ist Pause.
// lead = Pulsweitenmodulation, zwei = zweite Stimme, arp = Akkord im 50-Hz-Arpeggio (m Moll, M Dur, o vermindert),
// wurzel = ein Basston pro Takt, daraus entsteht die Bassfigur. drum: k Trommel, s Snare, h Becken.
// Einzige fremde Melodie: „O Tannenbaum“ (Volksweise, 16. Jahrhundert), längst gemeinfrei.
const MUSIK = {
  titel: { bpm: 122, v: 0.5,
    lead: `D5:4 F#5:2 A5:2 B5:4 A5:4 | G5:2 F#5:2 E5:4 F#5:2 D5:2 A4:4 | B4:4 D5:2 G5:2 F#5:4 E5:4 | E5:2 F#5:2 G5:2 E5:2 A5:8 | D5:4 F#5:2 A5:2 D6:4 C#6:4 | B5:2 A5:2 G5:4 A5:2 F#5:2 D5:4 | G5:2 F#5:2 E5:2 D5:2 C#5:2 E5:2 G5:2 C#5:2 | D5:12 -:4`,
    arp: 'D4M:16 A3M:8 D4M:8 G3M:16 A3M:16 D4M:16 G3M:8 D4M:8 G3M:8 A3M:8 D4M:16', wurzel: 'D2 A1 G1 A1 D2 G1 A1 D2', drum: 'k-h-s-h-k-k-s-hh' },
  zuhause: { bpm: 134, v: 0.4,
    lead: `G4:2 B4:2 D5:2 B4:2 E5:3 D5:1 B4:4 | A4:2 C5:2 E5:2 C5:2 D5:3 B4:1 G4:4 | G4:2 B4:2 D5:2 G5:2 F#5:3 E5:1 D5:4 | E5:2 D5:2 C5:2 A4:2 B4:4 -:4
      | C5:2 E5:2 G5:2 E5:2 D5:2 B4:2 G4:4 | A4:2 B4:2 C5:2 E5:2 D5:6 B4:2 | C5:3 B4:1 A4:2 G4:2 F#4:2 A4:2 C5:2 E5:2 | D5:2 C5:2 A4:2 F#4:2 G4:6 -:2`,
    arp: 'G3M:16 A3m:8 G3M:8 G3M:16 A3m:8 G3M:8 C4M:8 G3M:8 A3m:8 G3M:8 A3m:8 D4M:8 D4M:8 G3M:8', wurzel: 'G1 A1 G1 A1 C2 G1 D2 G1', drum: 'k-h-s-hhk-h-s-h-' },
  telefon: { bpm: 128, v: 0.42,
    lead: `D5:4 A4:2 D5:2 F5:4 E5:4 | D5:2 C5:2 A4:4 -:4 A4:2 C5:2 | D5:4 A4:2 D5:2 G5:4 F5:4 | E5:2 F5:2 E5:2 C5:2 D5:8 | Bb4:4 D5:4 F5:2 E5:2 D5:4 | C5:4 E5:4 G5:2 F5:2 E5:4 | F5:2 E5:2 D5:2 C5:2 Bb4:2 A4:2 G4:2 E4:2 | A4:4 C#5:4 E5:4 -:4`,
    arp: 'D4m:16 F3M:8 A3m:8 D4m:8 G3m:8 A3m:8 D4m:8 Bb3M:16 C4M:16 D4m:8 G3m:8 A3M:16', wurzel: 'D2 A1 D2 D2 Bb1 C2 G1 A1', drum: 'k--hs-h-k-khs-h-' },
  maschine: { bpm: 146, v: 0.4,
    lead: `E4:1 -:1 E5:1 -:1 B4:2 E5:2 G5:2 F#5:2 E5:4 | D5:1 -:1 D5:1 -:1 B4:2 D5:2 E5:8 | C5:1 -:1 C5:1 -:1 E5:2 G5:2 F#5:2 E5:2 D5:4 | B4:2 D5:2 F#5:2 A5:2 G5:4 F#5:4
      | E5:2 G5:2 B5:4 A5:2 G5:2 F#5:4 | G5:2 F#5:2 E5:2 D5:2 B4:8 | C5:2 E5:2 A5:2 G5:2 F#5:2 D#5:2 B4:4 | E5:4 B4:4 E5:8`,
    arp: 'E4m:16 D4M:8 E4m:8 C4M:16 B3m:8 D4M:8 E4m:8 A3m:8 G3M:8 B3m:8 A3m:8 B3M:8 E4m:16', wurzel: 'E1 D2 C2 B1 E1 G1 A1 E1', drum: 'k-hks-h-k-hks-hh' },
  zentrum: { bpm: 152, v: 0.4,
    lead: `C5:3 G4:1 C5:2 D#5:2 D5:3 C5:1 G4:4 | G#4:3 C5:1 D#5:2 F5:2 D#5:4 D5:4 | C5:3 G4:1 C5:2 D#5:2 G5:3 F5:1 D#5:4 | D5:2 D#5:2 F5:2 D5:2 B4:4 G4:4 | G#5:2 G5:2 F5:2 D#5:2 F5:4 C5:4 | G5:2 F5:2 D#5:2 D5:2 D#5:4 C5:4 | F5:2 D#5:2 D5:2 C5:2 B4:2 D5:2 F5:2 G#5:2 | G5:4 D5:4 C5:8`,
    arp: 'C4m:16 G#3M:16 C4m:16 G3M:16 F3m:16 C4m:16 F3m:8 G3M:8 G3M:8 C4m:8', wurzel: 'C2 G#1 C2 G1 F1 C2 F1 G1', drum: 'k-hhs-hkk-hks-hh' },
  kommentar: { bpm: 172, v: 0.42,
    lead: `G5:1 D5:1 B4:1 D5:1 G5:1 D5:1 B4:1 D5:1 A5:1 E5:1 C5:1 E5:1 A5:1 E5:1 C5:1 E5:1 | B5:1 G5:1 D5:1 G5:1 B5:1 G5:1 D5:1 G5:1 C6:1 A5:1 F#5:1 D5:1 F#5:1 A5:1 C6:1 D6:1`, wurzel: 'G1 G1', drum: 'k-s-k-s-k-s-k-ss' },
  crack: { bpm: 130, v: 0.5,
    lead: `-:64 | A4:1 C5:1 E5:1 A5:1 G5:1 E5:1 C5:1 G4:1 A4:4 B4:4 | C5:3 B4:3 A4:2 G4:4 E4:4 | F4:1 A4:1 C5:1 F5:1 E5:1 C5:1 A4:1 E4:1 F4:4 G4:4 | A4:3 B4:3 C5:2 D5:4 E5:4
      | E5:3 D5:3 C5:2 D5:3 C5:3 A4:2 | C5:3 B4:3 G4:2 A4:8 | F5:3 E5:3 C5:2 D5:3 E5:3 G5:2 | E5:8 G#4:4 B4:4`,
    arp: 'A3m:16 G3M:16 F3M:16 E3M:16 A3m:16 C4M:8 G3M:8 F3M:16 A3m:8 D4m:8 F3M:8 G3M:8 C4M:8 A3m:8 F3M:8 G3M:8 E3M:16', wurzel: 'A1 G1 F1 E1 A1 G1 F1 D2 F1 A1 F1 E1', drum: 'k--hs-hkk--hs-hh' },
  leise: { bpm: 78, v: 0.42,
    lead: `G4:8 D5:8 | C5:6 B4:2 G4:8 | E4:8 B4:8 | A4:6 G4:2 D4:8 | C4:8 G4:8 | B4:6 A4:2 G4:8 | A4:4 C5:4 B4:4 A4:4 | G4:16`,
    arp: 'G3M:16 C4M:8 G3M:8 E3m:16 D3M:16 C4M:16 G3M:16 A3m:8 D3M:8 G3M:16', bass: 'G1:16 C2:8 G1:8 E1:16 D2:16 C2:16 G1:16 A1:8 D2:8 G1:16' },
  tannenbaum: { bpm: 108, v: 0.5,
    lead: `C4:4 | F4:3 F4:1 F4:4 G4:4 | A4:3 A4:1 A4:4 A4:2 A4:2 | G4:2 A4:2 Bb4:4 E4:4 | G4:4 F4:4 C5:2 C5:2 | A4:2 D5:6 C5:4 | C5:2 Bb4:2 Bb4:4 Bb4:2 Bb4:2 | G4:2 C5:6 Bb4:4 | Bb4:2 A4:2 A4:4 C4:4 | F4:3 F4:1 F4:4 G4:4 | A4:3 A4:1 A4:4 A4:2 A4:2 | G4:2 A4:2 Bb4:4 E4:4 | G4:4 F4:4`,
    arp: 'F3M:4 F3M:12 F3M:12 C4M:12 F3M:12 F3M:12 C4M:12 C4M:12 F3M:12 F3M:12 F3M:12 C4M:12 F3M:8', bass: 'F1:4 F1:12 F1:12 C2:12 F1:12 F1:12 C2:12 C2:12 F1:12 F1:12 F1:12 C2:12 F1:8' },
  fertig: { bpm: 148, v: 0.5, einmal: true, lead: 'D5:1 F#5:1 A5:2 F#5:1 A5:1 D6:2 C#6:2 A5:2 D6:4 | -:16', arp: 'D4M:8 A3M:4 D4M:4 -:16', bass: 'D2:8 A1:4 D2:4 -:16' },
  vorbei: { bpm: 96, v: 0.5, einmal: true, lead: 'D5:3 C5:1 A4:4 Bb4:3 A4:1 F4:4 | G4:4 E4:4 D4:8', arp: 'D4m:8 Bb3M:8 G3m:4 A3M:4 D3m:8', bass: 'D2:8 Bb1:8 G1:4 A1:4 D2:8' },
};
