# Recht zitieren

**Zitiergenerator für Schweizer Rechtsquellen und juristische Literatur – nach den Zitierrichtlinien der FHNW und weiteren gängigen Schweizer Standards.**

Gesetzesartikel, BGE, Urteile, Botschaften, Kommentare, Bücher, Aufsätze und Internetquellen korrekt zitieren: Angaben eingeben oder per Bookmarklet direkt von Fedlex oder bger.ch übernehmen, Richtlinie wählen, Zitat kopieren – mit Formatierung (kursiv, Kapitälchen) für Word.

**→ [acceptable-vibecoding.github.io/Recht-Zitieren](https://acceptable-vibecoding.github.io/Recht-Zitieren/)**

![Recht zitieren: Buch im Stil FHNW Wirtschaftsrecht mit Fussnote und Literaturverzeichnis](docs/screenshot.png)

## Funktionen

- **7 Zitierrichtlinien**, umgesetzt nach den offiziellen Leitfäden und gegen deren Beispiele getestet.
- **12 Quellentypen**, vom Gesetzesartikel bis zum Zeitungsartikel.
- **Alle Zitatformen auf einmal:** Fussnote, Kurzzitat, Fliesstext, Literatur-, Abkürzungs- oder Materialienverzeichnis – je nachdem, was die Richtlinie verlangt.
- **Bookmarklet:** übernimmt Erlass, SR-Nummer, Datum und markierten Artikel von Fedlex, Urteile von bger.ch und Metadaten anderer Seiten.
- **Kopieren mit Formatierung:** Kursiv und Kapitälchen bleiben beim Einfügen in Word erhalten.
- **Vergleich:** dieselbe Quelle in allen Richtlinien nebeneinander.
- **Option «vgl.»** für sinngemässe Verweise.
- **Keine Daten verlassen den Browser.** Kein Server, kein Tracking, kein Konto.

## Zitierrichtlinien

| Richtlinie | Grundlage |
|---|---|
| FHNW Wirtschaftsrecht (Bachelor of Law) | [Wegleitung Bachelorarbeit Wirtschaftsrecht, 31.3.2026](https://www.fhnw.ch/plattformen/wirtschaft-studierendenprojekte/wp-content/uploads/sites/153/2026/04/wirtschaftsrecht_wegleitung-gestaltung-bachelorarbeit_2026-03-31.pdf) |
| FHNW Paralegal | [Merkblatt zur Zitierweise DAS Paralegal, 21.2.2023](https://www.fhnw.ch/de/weiterbildung/wirtschaft/das-paralegal-fhnw/media/merkblatt-zitieren-das-paralegal.pdf/@@display-file/file) |
| FHNW Soziale Arbeit (Autor-Jahr) | [Leitfaden wissenschaftliche Arbeiten HSA, Kap. 4–6](https://www.fhnw.ch/de/die-fhnw/bibliothek-fhnw/lernen-und-arbeiten/wissenschaftliches-arbeiten/media/leitfaden-wiss-arbeiten_hsa_fhnw.pdf/@@display-file/file) |
| FHNW Wirtschaft (APA 7) | [Academic Guide HSW](https://www.fhnw.ch/plattformen/academicguide/de/literaturverzeichnis-vollbeleg/) |
| Universität Bern | [Formalia-Kompendium (Tschentscher), 2015](https://www.servat.unibe.ch/jurisprudentia/lit/formalia2015.pdf) |
| Forstmoser/Ogorek/Schindler (sic!) | [Richtlinien für Beiträge, sic!/legalis.ch 2025](https://www.legalis.ch/wp-content/uploads/RL_Beitraege_2025-angepasst-DE-1.pdf) |
| Bundeskanzlei | [Schreibweisungen, neue Zitierregeln für AS und BBl](https://www.bk.admin.ch/dam/de/sd-web/iC-Kk2ViyoHH/20211105_SW_neue%20Zitierregeln%20f%C3%BCr%20AS%20und%20BBl.pdf) |

Regelt eine Richtlinie einen Quellentyp nicht, bildet das Tool das Zitat analog und zeigt einen Hinweis dazu an.

## Quellentypen

| Bereich | Typen |
|---|---|
| Rechtsquellen | Erlass / Gesetzesartikel (Bund, Kanton, Staatsvertrag, EU) |
| Rechtsprechung | BGE · anderes Urteil (BGer unpubliziert, BVGer, kantonal) · EGMR / EuGH |
| Materialien | Botschaft / Bundesblatt · Amtliches Bulletin |
| Literatur | Buch / Dissertation · Kommentar · Sammelband / Festschrift · Zeitschriftenaufsatz |
| Weitere | Internetquelle · Zeitungsartikel |

## Beispiel

Dasselbe Lehrbuch (Gauch/Schluep/Schmid/Emmenegger, OR AT, Bd. I, 11. Aufl. 2020, N 1234) in drei Richtlinien:

| Richtlinie | Zitat | Verzeichnis |
|---|---|---|
| FHNW Wirtschaftsrecht | *Gauch/Schluep/Schmid/Emmenegger* N 1234. | *Gauch Peter/Schluep Walter R./Schmid Jörg/Emmenegger Susan*, Schweizerisches Obligationenrecht Allgemeiner Teil, Bd. I, 11. Aufl., Zürich/Basel/Genf 2020 |
| FHNW Wirtschaft (APA 7) | (Gauch et al., 2020, N 1234) | Gauch, P., Schluep, W. R., Schmid, J., & Emmenegger, S. (2020). *Schweizerisches Obligationenrecht Allgemeiner Teil* (11. Aufl.). Schulthess. |
| Universität Bern | P. GAUCH/W.R. SCHLUEP/J. SCHMID/S. EMMENEGGER, Schweizerisches Obligationenrecht Allgemeiner Teil, 11. Aufl. 2020, N 1234. | GAUCH PETER U.A., Schweizerisches Obligationenrecht Allgemeiner Teil, Band I, 11. Aufl., Zürich u.a., Schulthess 2020. |

Ein Gesetzesartikel, z.B. von Fedlex übernommen, ergibt nach FHNW Wirtschaftsrecht:

- **Im Haupttext:** Art. 336 Abs. 1 lit. d OR
- **Abkürzungsverzeichnis:** OR Bundesgesetz betreffend die Ergänzung des Schweizerischen Zivilgesetzbuches (Fünfter Teil: Obligationenrecht) vom 30. März 1911 (SR 220)

## Bookmarklet

1. [Seite öffnen](https://acceptable-vibecoding.github.io/Recht-Zitieren/#bookmarklet) und den roten Button **«Zitieren»** in die Lesezeichenleiste ziehen.
2. Auf einer Quelle – z.B. einem Erlass auf [Fedlex](https://www.fedlex.admin.ch) oder einem Urteil auf [bger.ch](https://www.bger.ch) – optional den zitierten Artikel markieren (etwa «Art. 336 Abs. 1 lit. d»).
3. Lesezeichen anklicken: Das Tool öffnet sich mit ausgefüllten Feldern.

Erkannt werden:

| Quelle | Übernommen |
|---|---|
| Fedlex | Titel, Datum, SR-Nummer, Abkürzung (rund 40 häufige Bundeserlasse), markierter Artikel |
| bger.ch | BGE (Band, Teil, Seite) und unpublizierte Urteile (Datum, Geschäftsnummer) aus der Adresse |
| Bundesblatt | Botschaften (Jahr, Seite, Titel) |
| Markierter Text | «BGE 147 II 13», Geschäftsnummern wie «4A_123/2020», Artikelangaben |
| Andere Seiten | Zeitschriften- und Buch-Metadaten (`citation_*`), sonst Internetquelle mit Titel, URL und Abrufdatum |

Das Bookmarklet liest nur Adresse, Titel, Markierung und Meta-Tags der aktuellen Seite und übergibt sie im Adress-Fragment (`#…`) an das Tool. Es sendet nichts an einen Server.

## Hinweis

Das Tool ersetzt nicht die Lektüre der Richtlinie. Prüfen Sie die Zitate vor der Abgabe, insbesondere wenn Ihr Institut oder Ihre Betreuungsperson abweichende Vorgaben macht. Fehler und neue Fassungen von Richtlinien gerne als [Issue](https://github.com/acceptable-vibecoding/Recht-Zitieren/issues) melden.

## Entwicklung

Eine statische Seite ohne Build und ohne Abhängigkeiten:

| Datei | Inhalt |
|---|---|
| `index.html` | Oberfläche |
| `cite.js` | Zitierregeln, Quellentypen und Import; läuft im Browser und in Node |
| `test.js` | Tests |

Lokal starten (das Bookmarklet braucht `http(s)`, nicht `file://`):

```sh
python3 -m http.server
```

Tests:

```sh
node test.js
```

Die Tests prüfen die Ausgabe gegen die wörtlichen Beispiele der Richtlinien, den Bookmarklet-Import (Fedlex, bger.ch, markierter Text), das Escaping importierter Daten und alle Kombinationen von Richtlinie und Quellentyp auf leere Felder.

Eine neue Richtlinie ist ein Eintrag in `STYLES` in `cite.js` mit `label`, `url` und einer `render(type, d, opt)`-Funktion; die Oberfläche übernimmt sie automatisch.

## Lizenz

[MIT](LICENSE)
