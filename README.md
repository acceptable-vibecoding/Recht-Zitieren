# Recht-Zitieren

Zitiergenerator für Schweizer Rechtsquellen und Literatur: eine statische Seite (`index.html` + `cite.js`) ohne Build und ohne Abhängigkeiten, mit Bookmarklet.

## Zitierrichtlinien

| Stil | Grundlage |
|---|---|
| FHNW Wirtschaftsrecht (Bachelor of Law) | Wegleitung Bachelorarbeit Wirtschaftsrecht, 31.3.2026 |
| FHNW Paralegal (Merkblatt HSW) | Merkblatt zur Zitierweise DAS Paralegal FHNW, 21.2.2023 |
| FHNW Soziale Arbeit (Autor-Jahr) | Leitfaden wissenschaftliche Arbeiten HSA FHNW, Kap. 4–6 |
| FHNW Wirtschaft (APA 7) | Academic Guide HSW FHNW |
| Universität Bern | Formalia-Kompendium (Tschentscher), 2015 |
| Forstmoser/Ogorek/Schindler (sic!) | Richtlinien sic!/legalis.ch 2025 |
| Bundeskanzlei | Schreibweisungen Ziff. 7.2 (AS, BBl, SR, BGE), 2024 |

Quellentypen: Erlass/Gesetzesartikel (Bund, Kanton, Staatsvertrag, EU), BGE, andere Urteile (BGer unpubliziert, BVGer, kantonal), EGMR/EuGH, Botschaft/BBl, Amtliches Bulletin, Buch/Dissertation, Kommentar, Sammelband/Festschrift, Zeitschrift, Internetquelle, Zeitung.

Regelt eine Richtlinie einen Typ nicht, bildet das Tool das Zitat analog und zeigt einen Hinweis.

## Benutzen

`index.html` im Browser öffnen oder über GitHub Pages hosten. Das Bookmarklet funktioniert nur, wenn die Seite über `http(s)` erreichbar ist.

## Tests

```
node test.js
```

Die Tests prüfen die Ausgabe gegen die wörtlichen Beispiele der Richtlinien sowie den Bookmarklet-Import (Fedlex, bger.ch, markierter Text).
