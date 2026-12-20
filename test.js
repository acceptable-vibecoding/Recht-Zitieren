// Prüft die Formatierung gegen die wörtlichen Beispiele der Zitierrichtlinien. Ausführen: node test.js
const assert = require('assert');
const C = require('./cite.js');

let n = 0;
function out(style, type, data, label, opt) {
  const r = C.format(style, type, data, opt);
  const o = r.out.find(x => x.label.startsWith(label));
  assert(o, `${style}/${type}: keine Ausgabe «${label}» (vorhanden: ${r.out.map(x => x.label).join(' | ')})`);
  return C.toText(o.html);
}
function eq(actual, expected) { n++; assert.strictEqual(actual, expected); }

// ---- FHNW Wirtschaftsrecht, Wegleitung 2026 ----
eq(out('fhnw-wr', 'law', { art: '336', abs: '1', lit: 'd', abbr: 'OR' }, 'Im Haupttext'), 'Art. 336 Abs. 1 lit. d OR');
eq(out('fhnw-wr', 'law', { art: '335d', ziff: '1', abbr: 'OR' }, 'Im Haupttext'), 'Art. 335d Ziff. 1 OR');
eq(out('fhnw-wr', 'law', { art: '343', abs: '2', halbs: '1', abbr: 'aOR' }, 'Im Haupttext'), 'Art. 343 Abs. 2 Halbs. 1 aOR');
eq(out('fhnw-wr', 'law', { art: '10', abs: '3', satz: '1', abbr: 'GlG' }, 'Im Haupttext'), 'Art. 10 Abs. 3 Satz 1 GlG');
eq(out('fhnw-wr', 'bge', { vol: '147', part: 'II', page: '13', erw: '5c' }, 'Fussnote'), 'BGE 147 II 13 E. 5c.');
eq(out('fhnw-wr', 'decision', { court: 'Bundesgericht', date: '2002-01-09', docket: '4C.244/2001', erw: '2' }, 'Fussnote'),
  'Urteil des Bundesgerichts vom 9.1.2002, 4C.244/2001, E. 2.');
eq(out('fhnw-wr', 'decision', { courtAbbr: 'BGer.', journal: 'ARV', jYear: '2002', jPage: '23', erw: '3a' }, 'Fussnote'), 'BGer., ARV 2002, S. 23 ff., E. 3a.');
eq(out('fhnw-wr', 'book', { authors: 'Rehbinder, Manfred', title: 'Schweizerisches Arbeitsrecht', edition: '15', places: 'Bern', year: '2002', zit: 'Arbeitsrecht', pinType: 'Rz.', pin: '88 f.' }, 'Literaturverzeichnis'),
  'Rehbinder Manfred, Schweizerisches Arbeitsrecht, 15. Aufl., Bern 2002 (zit. Arbeitsrecht)');
eq(out('fhnw-wr', 'book', { authors: 'Rehbinder, Manfred', title: 'X', zit: 'Arbeitsrecht', pinType: 'Rz.', pin: '88 f.' }, 'Fussnote'), 'Rehbinder, Arbeitsrecht, Rz. 88 f.');
eq(out('fhnw-wr', 'book', { authors: 'Aubert, Gabriel', title: 'X', pinType: 'S.', pin: '102' }, 'Fussnote'), 'Aubert S. 102.');
eq(out('fhnw-wr', 'book', { authors: 'Santoro, Dimitri', title: 'Die Konventionalstrafe im Arbeitsvertrag', diss: 'Zürich', places: 'Bern', year: '2001' }, 'Literaturverzeichnis'),
  'Santoro Dimitri, Die Konventionalstrafe im Arbeitsvertrag, Diss. Zürich, Bern 2001');
eq(out('fhnw-wr', 'book', { authors: 'Portmann, Wolfgang; Wildhaber, Isabelle; Rudolph, Roger', title: 'Schweizerisches Arbeitsrecht', edition: '4', places: 'Zürich/St. Gallen', year: '2020', zit: 'Arbeitsrecht' }, 'Literaturverzeichnis'),
  'Portmann Wolfgang/Wildhaber Isabelle/Rudolph Roger, Schweizerisches Arbeitsrecht, 4. Aufl., Zürich/St. Gallen 2020 (zit. Arbeitsrecht)');
eq(out('fhnw-wr', 'commentary', { authors: 'Portmann, Wolfgang; Rudolph, Roger', articles: 'Art. 319–362 OR', editors: 'Widmer Lüchinger, Corinne; Oser, David', title: 'Basler Kommentar, Obligationenrecht I', edition: '8', places: 'Basel', year: '2025' }, 'Literaturverzeichnis'),
  'Portmann Wolfgang/Rudolph Roger, Art. 319–362 OR, in: Widmer Lüchinger Corinne/Oser David (Hrsg.), Basler Kommentar, Obligationenrecht I, 8. Aufl., Basel 2025');
eq(out('fhnw-wr', 'commentary', { authors: 'Portmann, Wolfgang; Rudolph, Roger', pinArt: '319', pin: '7' }, 'Fussnote'), 'Portmann/Rudolph Art. 319 N 7.');
eq(out('fhnw-wr', 'commentary', { authors: 'Rehbinder, Manfred; Stöckli, Jean-Fritz', title: 'Berner Kommentar', volume: 'VI/2/2/1', articles: 'Art. 319–362 OR', places: 'Bern', year: '2010', zit: 'BeKo' }, 'Literaturverzeichnis'),
  'Rehbinder Manfred/Stöckli Jean-Fritz, Berner Kommentar, Bd. VI/2/2/1, Art. 319–362 OR, Bern 2010 (zit. BeKo)');
eq(out('fhnw-wr', 'chapter', { authors: 'Wyler, Rémy', title: 'Salaire de base et impossibilité d’y renoncer (Art. 341 CO)', fs: 'Jean-Louis Duc', places: 'Lausanne', year: '2001', pageFrom: '399' }, 'Literaturverzeichnis'),
  'Wyler Rémy, Salaire de base et impossibilité d’y renoncer (Art. 341 CO), FS Jean-Louis Duc, Lausanne 2001, S. 399 ff.');
eq(out('fhnw-wr', 'chapter', { authors: 'Portmann, Wolfgang', title: 'Die flankierenden Massnahmen I und II zum Abkommen über die Freizügigkeit', editors: 'Thürer, Daniel; Weber, Rolf H.; Portmann, Wolfgang; Kellerhals, Andreas', bookTitle: 'Bilaterale Verträge I&II Schweiz – EU, Handbuch', places: 'Zürich/Basel/Genf', year: '2007', pageFrom: '327', zit: 'Massnahmen' }, 'Literaturverzeichnis'),
  'Portmann Wolfgang, Die flankierenden Massnahmen I und II zum Abkommen über die Freizügigkeit, in: Thürer Daniel/Weber Rolf H./Portmann Wolfgang/Kellerhals Andreas (Hrsg.), Bilaterale Verträge I&II Schweiz – EU, Handbuch, Zürich/Basel/Genf 2007, S. 327 ff. (zit. Massnahmen)');
eq(out('fhnw-wr', 'article', { authors: 'Schmid, Oliver', title: 'Rechteinhaberschaft beim Werkschaffen im Arbeitsverhältnis', journal: 'ARV', year: '2024', pageFrom: '133' }, 'Literaturverzeichnis'),
  'Schmid Oliver, Rechteinhaberschaft beim Werkschaffen im Arbeitsverhältnis, ARV 2024, S. 133 ff.');
eq(out('fhnw-wr', 'web', { authors: 'Seco', title: 'EU-Erweiterung', url: 'http://www.seco.admin.ch/themen/00385/00448/index.html?lang=de', accessed: '2022-01-04' }, 'Literaturverzeichnis'),
  'Seco, EU-Erweiterung, http://www.seco.admin.ch/themen/00385/00448/index.html?lang=de (Stand: 4. Januar 2022)');
eq(out('fhnw-wr', 'botschaft', { title: 'Botschaft zur Genehmigung des Protokolls zum Freizügigkeitsabkommen zwischen der Schweiz und der EG', date: '2004-10-01', bblYear: '2004', bblPage: '5891', zit: 'Freizügigkeitsabkommen' }, 'Literaturverzeichnis'),
  'Botschaft zur Genehmigung des Protokolls zum Freizügigkeitsabkommen zwischen der Schweiz und der EG vom 1. Oktober 2004, BBl 2004 5891 ff. (zit. Botschaft Freizügigkeitsabkommen)');
eq(out('fhnw-wr', 'botschaft', { title: 'x', bblYear: '2004', bblPage: '5891', zit: 'Freizügigkeitsabkommen', pinType: 'S.', pin: '5892' }, 'Fussnote'), 'Botschaft Freizügigkeitsabkommen, BBl 2004 5892.');
eq(out('fhnw-wr', 'botschaft', { title: 'Botschaft … (Der Arbeitsvertrag)', date: '1967-08-25', bblYear: '1967', bblVol: 'II', bblPage: '241', zit: 'Revision' }, 'Literaturverzeichnis'),
  'Botschaft … (Der Arbeitsvertrag) vom 25. August 1967, BBl 1967 II 241 ff. (zit. Botschaft Revision)');
eq(out('fhnw-wr', 'bulletin', { year: '1995', council: 'N', page: '2364' }, 'Fussnote'), 'AB 1995 N 2364.');
eq(out('fhnw-wr', 'book', { authors: 'Aubert, Gabriel', title: 'X', pinType: 'S.', pin: '102' }, 'Fussnote', { vgl: true }), 'Vgl. Aubert S. 102.');

// ---- FHNW Paralegal, Merkblatt 2023 ----
eq(out('fhnw-paralegal', 'law', { title: 'Bundesgesetz über das Verwaltungsverfahren', shortTitle: 'Verwaltungsverfahrensgesetz', abbr: 'VwVG', date: '1968-12-20', sr: '172.021' }, 'Erlassverzeichnis'),
  'Bundesgesetz über das Verwaltungsverfahren vom 20. Dezember 1968 (Verwaltungsverfahrensgesetz, VwVG; SR 172.021)');
eq(out('fhnw-paralegal', 'law', { title: 'Schweizerische Zivilprozessordnung', abbr: 'ZPO', date: '2008-12-19', sr: '272' }, 'Abkürzungsverzeichnis'),
  'Schweizerische Zivilprozessordnung (ZPO) vom 19. Dezember 2008 (SR 272)');
eq(out('fhnw-paralegal', 'law', { title: 'Gesetz betreffend die Einführung des Schweizerischen Zivilgesetzbuches', abbr: 'EG ZGB', canton: 'BS', date: '1911-04-27', collection: 'SG BS', sr: '211.100' }, 'Erlassverzeichnis'),
  'EG ZGB BS Gesetz betreffend die Einführung des Schweizerischen Zivilgesetzbuches vom 27.04.1911 (SG BS 211.100)');
eq(out('fhnw-paralegal', 'law', { para: true, art: '2', abs: '1', abbr: 'EG ZGB', canton: 'BS' }, 'Fliesstext'), '§ 2 Abs. 1 EG ZGB BS');
eq(out('fhnw-paralegal', 'law', { art: '20', abs: '1bis', abbr: 'DBG' }, 'Fliesstext'), 'Art. 20 Abs. 1bis DBG');
eq(out('fhnw-paralegal', 'bge', { vol: '129', part: 'III', page: '426', erw: '3.1.1', pinPage: '433' }, 'Fussnote'), 'BGE 129 III 426 E. 3.1.1 S. 433.');
eq(out('fhnw-paralegal', 'decision', { courtAbbr: 'BGer', docket: '5A_270/2010', date: '2010-11-25', erw: '3.1' }, 'Fussnote'), 'BGer 5A_270/2010 vom 25. November 2010 E. 3.1.');
eq(out('fhnw-paralegal', 'decision', { court: 'Bundesverwaltungsgericht', courtAbbr: 'BVGer', journal: 'BVGE', jVol: '2009/27', jPage: '339', docket: 'C-6234/2007', date: '2009-04-06' }, 'Fussnote'),
  'BVGE 2009/27, 339, Urteil des Bundesverwaltungsgerichts C-6234/2007 vom 6. April 2009.');
eq(out('fhnw-paralegal', 'decision', { court: 'Kantonsgericht Basel Landschaft', division: 'Abteilung Zivilrecht', date: '2014-11-11', docket: '420 14 207' }, 'Fussnote'),
  'Entscheid des Kantonsgerichts Basel Landschaft, Abteilung Zivilrecht, vom 11. November 2014 (420 14 207).');
eq(out('fhnw-paralegal', 'book', { authors: 'Koller, Alfred', title: 'Schweizerisches Obligationenrecht, Allgemeiner Teil', edition: '3', places: 'Bern', year: '2009', zit: 'OR AT' }, 'Literaturverzeichnis'),
  'Koller Alfred: Schweizerisches Obligationenrecht, Allgemeiner Teil (3. Auflage, Bern 2009) (zit. OR AT)');
eq(out('fhnw-paralegal', 'book', { authors: 'Koller, Alfred', title: 'X', zit: 'OR AT', pinType: 'frei', pin: '§ 38 Rz. 18' }, 'Text'), 'Koller, OR AT, § 38 Rz. 18.');
eq(out('fhnw-paralegal', 'commentary', { editors: 'Niggli, Marcel Alexander; Wiprächtiger, Hans', title: 'Basler Kommentar Strafrecht II', articles: 'Art. 111-392', edition: '3', places: 'Basel', year: '2013', abbr: 'BSK Strafrecht II' }, 'Literaturverzeichnis'),
  'Niggli Marcel Alexander/Wiprächtiger Hans (Hrsg.): Basler Kommentar Strafrecht II, Art. 111-392 (3. Auflage, Basel 2013) (zit. BSK Strafrecht II-BearbeiterIn)');
eq(out('fhnw-paralegal', 'commentary', { abbr: 'BSK OR I', authors: 'Niggli, M.; Wiprächtiger, H.; Meng, X', pinArt: '197', pinType: 'Rz.', pin: '32' }, 'Text'), 'BSK OR I-Niggli/Wiprächtiger/Meng, Art. 197 Rz. 32.');
eq(out('fhnw-paralegal', 'article', { authors: 'Rusch, Arnold F.', title: 'Aleatorische Verträge', journal: 'AJP', year: '2013', pageFrom: '1625' }, 'Literaturverzeichnis'),
  'Rusch Arnold F., Aleatorische Verträge, AJP 2013, 1625 ff.');
eq(out('fhnw-paralegal', 'article', { authors: 'Rusch, Arnold F.', pin: '1626' }, 'Text'), 'Rusch, 1626.');
eq(out('fhnw-paralegal', 'newspaper', { authors: 'Diggelmann, Oliver', title: 'Das Parlament als Hüter der Verfassung', paper: 'NZZ', date: '2014-05-28', page: '23' }, 'Literaturverzeichnis'),
  'Diggelmann Oliver, Das Parlament als Hüter der Verfassung, NZZ vom 28.05.2014, 23');

// ---- FHNW Soziale Arbeit ----
eq(out('fhnw-hsa', 'law', { title: 'Bundesgesetz über den Datenschutz', shortTitle: 'Datenschutzgesetz', abbr: 'DSG', date: '2020-09-25', sr: '235.1' }, 'Rechtsquellenverzeichnis'),
  'Bundesgesetz über den Datenschutz (Datenschutzgesetz, DSG) vom 25. September 2020 (SR 235.1)');
eq(out('fhnw-hsa', 'law', { title: 'Konvention zum Schutze der Menschenrechte und Grundfreiheiten', abbr: 'EMRK', date: '1950-11-04', sr: '0.101' }, 'Rechtsquellenverzeichnis'),
  'Konvention zum Schutze der Menschenrechte und Grundfreiheiten (EMRK) vom 4. November 1950 (SR 0.101)');
eq(out('fhnw-hsa', 'law', { title: 'Berner Gesetz über die Sozialhilfe', shortTitle: 'Sozialhilfegesetz', abbr: 'SHG', date: '2001-06-11', collection: 'BSG', sr: '860.1' }, 'Rechtsquellenverzeichnis'),
  'Berner Gesetz über die Sozialhilfe (Sozialhilfegesetz, SHG) vom 11. Juni 2001 (BSG 860.1)');
eq(out('fhnw-hsa', 'law', { art: '19b', abs: '2', satz: '2', halbs: '1', abbr: 'ZGB' }, 'Im Text'), 'Art. 19b Abs. 2 Satz 2, 1. Halbsatz ZGB');
eq(out('fhnw-hsa', 'law', { art: '21', ff: 'f.', abbr: 'ZGB' }, 'Im Text'), 'Art. 21 f. ZGB');
// Fundstelle: Seiten ohne «S.», Randnoten mit «N»/«Rz.»
eq(out('fhnw-hsa', 'book', { authors: 'Edelmann, Doris', year: '2018', pin: '82' }, 'Im Text'), '(Edelmann 2018: 82)');
eq(out('fhnw-hsa', 'book', { authors: 'Gauch, Peter; Schluep, Walter R.; Schmid, Jörg', year: '2020', pinType: 'N', pin: '1234' }, 'Im Text'), '(Gauch et al. 2020: N 1234)');
eq(out('fhnw-hsa', 'article', { authors: 'Muster, Max', year: '2020', pinType: 'Rz.', pin: '5' }, 'Im Text'), '(Muster 2020: Rz. 5)');
eq(out('unibe', 'article', { authors: 'Muster, Max', title: 'T', journal: 'AJP', year: '2020', pageFrom: '100', pinType: 'N', pin: '5' }, 'Erstzitat'), 'M. MUSTER, T, in: AJP 2020, S. 100 (N 5).');
eq(out('fhnw-hsa', 'bge', { vol: '131', part: 'IV', page: '25', erw: '3.1' }, 'Im Text'), '(BGE 131 IV 25 E. 3.1)');
eq(out('fhnw-hsa', 'decision', { court: 'Bundesgericht', docket: '1P.228/2002', date: '2003-07-09' }, 'Im Text'), '(Urteil des Bundesgerichts 1P.228/2002 vom 9. Juli 2003)');
eq(out('fhnw-hsa', 'decision', { courtAbbr: 'OGer LU', journal: 'ZBJV', jVol: '143', jYear: '2007', jPage: '290', erw: '3.3.2' }, 'Im Text'), '(OGer LU in ZBJV 143 (2007) 290 E. 3.3.2)');
eq(out('fhnw-hsa', 'intl', { court: 'EGMR', parties: 'Wa Baile gegen Schweiz', number: '43868/18', date: '2024-02-20' }, 'Im Text'), '(Urteil EGMR Wa Baile gegen Schweiz (Nr. 43868/18) vom 20. Februar 2024)');
eq(out('fhnw-hsa', 'intl', { court: 'EGMR', parties: 'Verein Klimaseniorinnen Schweiz und andere gegen Schweiz', number: '53600/20', date: '2024-04-09', grand: true }, 'Im Text'),
  '(Urteil EGMR Verein Klimaseniorinnen Schweiz und andere gegen Schweiz vom 9. April 2024 [grosse Kammer], Nr. 53600/20)');
eq(out('fhnw-hsa', 'botschaft', { title: 'Botschaft des Bundesrates an die Bundesversammlung, zu einem Gesetzesentwurf enthaltend das Schweizerische Zivilgesetzbuch', bblYear: '1904', bblVol: 'IV', bblPage: '1' }, 'Materialienverzeichnis'),
  'BBl 1904 IV 1 (Botschaft des Bundesrates an die Bundesversammlung, zu einem Gesetzesentwurf enthaltend das Schweizerische Zivilgesetzbuch)');
eq(out('fhnw-hsa', 'book', { authors: 'Uhlendorff, U.', year: '2024', title: 'Theorie und Praxis Sozialpädagogischer Fallarbeit', subtitle: 'Ein Lehrbuch', publisher: 'Beltz Juventa' }, 'Literaturverzeichnis'),
  'Uhlendorff, U. (2024). Theorie und Praxis Sozialpädagogischer Fallarbeit. Ein Lehrbuch. Beltz Juventa.');
eq(out('fhnw-hsa', 'book', { authors: 'Diez Grieser, Maria Teresa; Müller, Roland', year: '2025', title: 'Mentalisieren mit Kindern und Jugendlichen', edition: '4. überarbeitete und erweiterte', publisher: 'Klett-Cotta' }, 'Literaturverzeichnis'),
  'Diez Grieser, M.T./ Müller, R. (2025). Mentalisieren mit Kindern und Jugendlichen. 4. überarbeitete und erweiterte Aufl. Klett-Cotta.');
eq(out('fhnw-hsa', 'book', { editors: 'Matzner, M.; Eickhorst, A.', year: '2023', title: 'Handbuch Soziale Arbeit mit Müttern', publisher: 'Beltz Juventa' }, 'Literaturverzeichnis'),
  'Matzner, M./ Eickhorst, A. (Hg.). (2023). Handbuch Soziale Arbeit mit Müttern. Beltz Juventa.');
eq(out('fhnw-hsa', 'book', { authors: 'Edelmann, D.', year: '2018', pin: '82' }, 'Im Text', { vgl: true }), '(vgl. Edelmann 2018: 82)');
eq(out('fhnw-hsa', 'book', { authors: 'Sandermann, P.; Neumann, S.', year: '2022', pin: '21' }, 'Im Text', { vgl: true }), '(vgl. Sandermann/Neumann 2022: 21)');
eq(out('fhnw-hsa', 'book', { authors: 'Messmer, H.; A, B.; C, D.', year: '2021', pin: '15' }, 'Im Text'), '(Messmer et al. 2021: 15)');
eq(out('fhnw-hsa', 'chapter', { authors: 'Lenz, A.', year: '2023', title: 'Psychosoziale Arbeit mit psychisch erkrankten Müttern', editors: 'Matzner, M.; Eickhorst, A.', bookTitle: 'Handbuch Soziale Arbeit mit Müttern', publisher: 'Beltz Juventa', pageFrom: '356', pageTo: '376' }, 'Literaturverzeichnis'),
  'Lenz, A. (2023). Psychosoziale Arbeit mit psychisch erkrankten Müttern. In: Matzner, M./ Eickhorst, A. (Hg.). Handbuch Soziale Arbeit mit Müttern. Beltz Juventa. S. 356–376.');
eq(out('fhnw-hsa', 'article', { authors: 'Fellmann, L.; Koechlin, D.; Osswald, J.; Rein, A.; Wetzel, M.', year: '2022', title: 'Hilfen zur Erziehung in der Schweiz', journal: 'Forum Erziehungshilfen', vol: '28', issue: '1', pageFrom: '44', pageTo: '49' }, 'Literaturverzeichnis'),
  'Fellmann, L./ Koechlin, D./ Osswald, J./ Rein, A./ Wetzel, M. (2022). Hilfen zur Erziehung in der Schweiz. In: Forum Erziehungshilfen. 28. Jg. (1). S. 44–49.');

// ---- FHNW Wirtschaft, APA 7 (Academic Guide) ----
eq(out('fhnw-apa', 'book', { authors: 'Musterfrau, Hanna; Mustermann, Jan', year: '2012', title: 'Mustertitel', edition: '2', publisher: 'Musterverlag' }, 'Literaturverzeichnis'),
  'Musterfrau, H. & Mustermann, J. (2012). Mustertitel (2. Aufl.). Musterverlag.');
eq(out('fhnw-apa', 'chapter', { authors: 'Musterfrau, Hanna; Mustermann, Jan', year: '2014', title: 'Musterkapiteltitel', editors: 'Sonnenschein, Sonja; Donnerwetter, Max', bookTitle: 'Mustersammelbandtitel', edition: '4', pageFrom: '38', pageTo: '45', publisher: 'Musterverlag' }, 'Literaturverzeichnis'),
  'Musterfrau, H. & Mustermann, J. (2014). Musterkapiteltitel. In S. Sonnenschein & M. Donnerwetter (Hrsg.), Mustersammelbandtitel (4. Aufl., S. 38–45). Musterverlag.');
eq(out('fhnw-apa', 'article', { authors: 'Mustermann, Jan; Musterfrau, Hanna; Waldfee, Heidi', year: '2018', title: 'Musterartikeltitel', journal: 'Zeitschriftenname', vol: '43', issue: '11', pageFrom: '27', pageTo: '46', url: 'https://doi.org/10.1145/2675133.2675246' }, 'Literaturverzeichnis'),
  'Mustermann, J., Musterfrau, H., & Waldfee, H. (2018). Musterartikeltitel. Zeitschriftenname, 43(11), 27–46. https://doi.org/10.1145/2675133.2675246');
eq(out('fhnw-apa', 'book', { authors: 'Köhler, Christian', year: '2020', pin: '13' }, 'Im Text'), '(Köhler, 2020, S. 13)');

// ---- Universität Bern ----
eq(out('unibe', 'book', { authors: 'Forstmoser, Peter; Ogorek, Regina; Vogt, Hans-Ueli', title: 'Juristisches Arbeiten', subtitle: 'Eine Anleitung für Studierende', edition: '4', places: 'Zürich/Basel/Genf', year: '2008' }, 'Literaturverzeichnis'),
  'FORSTMOSER PETER/OGOREK REGINA/VOGT HANS-UELI, Juristisches Arbeiten. Eine Anleitung für Studierende, 4. Aufl., Zürich u.a. 2008.');
eq(out('unibe', 'book', { authors: 'Stevenson, Charles L.', title: 'Ethics and Language', places: 'New Haven', publisher: 'Yale University Press', year: '1944' }, 'Literaturverzeichnis'),
  'STEVENSON CHARLES L., Ethics and Language, New Haven, Yale University Press 1944.');
eq(out('unibe', 'book', { authors: 'Forstmoser, Peter; Ogorek, Regina', title: 'Juristisches Arbeiten', subtitle: 'Eine Anleitung für Studierende', edition: '4', year: '2008', pinType: 'S.', pin: '15-35' }, 'Erstzitat'),
  'P. FORSTMOSER/R. OGOREK, Juristisches Arbeiten. Eine Anleitung für Studierende, 4. Aufl. 2008, S. 15-35.');
eq(out('unibe', 'book', { authors: 'Forstmoser, Peter; Ogorek, Regina', title: 'Juristisches Arbeiten', fn: '1', pinType: 'S.', pin: '35 ff.' }, 'Weitere'), 'FORSTMOSER/OGOREK, Juristisches Arbeiten (Fn. 1), S. 35 ff.');
eq(out('unibe', 'article', { authors: 'Zimmerli, Ulrich', title: 'Verfassungsgerichtsbarkeit', journal: 'ZSR', vol: '121 I', year: '2002', pageFrom: '445', pageTo: '458' }, 'Literaturverzeichnis'),
  'ZIMMERLI ULRICH, Verfassungsgerichtsbarkeit, in: ZSR 121 I (2002), S. 445-458.');
eq(out('unibe', 'article', { authors: 'Donatsch, Andreas', title: 'Das schweizerische Strafprozessrecht', journal: 'SJZ', year: '2004', pageFrom: '321', pageTo: '328' }, 'Literaturverzeichnis'),
  'DONATSCH ANDREAS, Das schweizerische Strafprozessrecht, in: SJZ 2004, S. 321-328.');
eq(out('unibe', 'article', { authors: 'Fisahn, Andreas', title: 'Die europäische Verfassung – ein zukunftsoffener Entwurf?', journal: 'Kritische Justiz', vol: '37', year: '2004', pageFrom: '381', pin: '391' }, 'Erstzitat'),
  'A. FISAHN, Die europäische Verfassung – ein zukunftsoffener Entwurf?, in: Kritische Justiz 37 (2004), S. 381 (391).');
eq(out('unibe', 'chapter', { authors: 'Böckenförde, Ernst-Wolfgang', title: 'Entstehung und Wandel des Rechtsstaatsbegriffs', editors: 'Ehmke, Horst; Schmid, Carlo; Scharoun, Hans', fs: 'Adolf Arndt', places: 'Frankfurt a.M.', year: '1969', pageFrom: '53', pageTo: '76' }, 'Literaturverzeichnis'),
  'BÖCKENFÖRDE ERNST-WOLFGANG, Entstehung und Wandel des Rechtsstaatsbegriffs, in: Horst Ehmke u.a. (Hrsg.), FS Adolf Arndt, Frankfurt a.M. 1969, S. 53-76.');
eq(out('unibe', 'chapter', { authors: 'Böckenförde, Ernst Wolfgang', title: 'Entstehung und Wandel des Rechtsstaatsbegriffs', fs: 'Adolf Arndt', year: '1969', pageFrom: '53', pin: '54 f.' }, 'Erstzitat'),
  'E.W. BÖCKENFÖRDE, Entstehung und Wandel des Rechtsstaatsbegriffs, in: FS Arndt, 1969, S. 53 (54 f.).');
eq(out('unibe', 'commentary', { authors: 'Huwiler, Bruno', articles: 'Art. 562 ZGB', editors: 'Honsell, Heinrich; Vogt, Nedim Peter; Geiser, Thomas', title: 'Basler Kommentar zum Schweizerischen Privatrecht. Zivilgesetzbuch', volume: '2', edition: '2', places: 'Basel/Genf/München', year: '2003' }, 'Literaturverzeichnis'),
  'HUWILER BRUNO, Art. 562 ZGB, in: Heinrich Honsell u.a. (Hrsg.), Basler Kommentar zum Schweizerischen Privatrecht. Zivilgesetzbuch, Band 2, 2. Aufl., Basel u.a. 2003.');
eq(out('unibe', 'bge', { vol: '123', part: 'V', page: '98', erw: '3.d', pinPage: '103 f.', name: 'Schleudertrauma' }, 'Fussnote'), 'BGE 123 V 98 E. 3.d S. 103 f. – Schleudertrauma.');
eq(out('unibe', 'decision', { court: 'Bundesgericht', docket: '4C.197/2001', date: '2002-02-12', erw: '4b', journal: 'Pra', jYear: '2002', jNr: '152', jPage: '821' }, 'Fussnote'),
  'Urteil des Bundesgerichts 4C.197/2001 vom 12.2.2002, E. 4b, in: Pra 2002, Nr. 152, S. 821.');
eq(out('unibe', 'intl', { court: 'EGMR', report: '1997-IV, 1346', parties: 'Balmer-Schafroh vs. Schweiz', date: '1997-08-26', para: '24' }, 'Fussnote'),
  'EGMR 1997-IV, 1346 – Balmer-Schafroh vs. Schweiz (26.8.1997), Rn. 24.');
eq(out('unibe', 'law', { title: 'Bundesgesetz über die medizinisch unterstützte Fortpflanzung', shortTitle: 'Fortpflanzungsmedizingesetz', abbr: 'FMedG', date: '1998-12-18', sr: '810.11' }, 'Erstnennung'),
  'Bundesgesetz vom 18.12.1998 über die medizinisch unterstützte Fortpflanzung (Fortpflanzungsmedizingesetz, FMedG, SR 810.11).');
eq(out('unibe', 'law', { art: '3', abs: '3', abbr: 'FMedG' }, 'Im Text'), '(Art. 3 Abs. 3 FMedG)');

// ---- Forstmoser/Ogorek/Schindler (sic!/legalis) ----
eq(out('legalis', 'book', { authors: 'Troller, Alois', title: 'Immaterialgüterrecht I', edition: '3', places: 'Basel', year: '1983', pin: '232' }, 'Vollzitat'), 'A. TROLLER, Immaterialgüterrecht I, 3. Aufl., Basel 1983, 232.');
eq(out('legalis', 'book', { authors: 'Troller, Alois', pin: '232' }, 'Kurzzitat'), 'TROLLER (Fn. …), 232.');
eq(out('legalis', 'chapter', { authors: 'Büttler, Martin Rudolf', title: 'Information Highway – Rundfunk- oder Fernmeldedienst?', editors: 'Hilty, Reto Michael', bookTitle: 'Information Highway', places: 'Bern', year: '1996', pageFrom: '171' }, 'Vollzitat'),
  'M. R. BÜTTLER, Information Highway – Rundfunk- oder Fernmeldedienst?, in: R. M. Hilty (Hg.), Information Highway, Bern 1996, 171 ff.');
eq(out('legalis', 'article', { authors: 'Hyzik, M.', title: 'Das neue «private» Urheberrecht für das digitale Umfeld', journal: 'sic!', year: '2001', pageFrom: '107' }, 'Vollzitat'),
  'M. HYZIK, Das neue «private» Urheberrecht für das digitale Umfeld, sic! 2001, 107 ff.');
eq(out('legalis', 'commentary', { authors: 'Meier-Hayoz, Arthur', editors: 'Meier-Hayoz, Arthur', title: 'Berner Kommentar I/1', places: 'Bern', year: '1966', pinLaw: 'ZGB', pinArt: '1', pin: '316 ff.' }, 'Kurzzitat'), 'MEIER-HAYOZ (Fn. …), ZGB 1 N 316 ff.');
eq(out('legalis', 'bge', { vol: '130', part: 'III', page: '168', erw: '4.4' }, 'Fussnote'), 'BGE 130 III 168 ff. E. 4.4.');
eq(out('legalis', 'decision', { courtAbbr: 'BGer', journal: 'sic!', jYear: '2008', jPage: '31', erw: '4.2', name: 'Weitersenderecht II' }, 'Fussnote'), 'BGer, sic! 2008, 31 ff. E. 4.2, «Weitersenderecht II».');
eq(out('legalis', 'decision', { courtAbbr: 'BGer', date: '2010-05-27', docket: '4A_109/2010', erw: '2.3.3' }, 'Fussnote'), 'BGer vom 27. Mai 2010, 4A_109/2010, E. 2.3.3.');
eq(out('legalis', 'decision', { journal: 'Pra', jYear: '2005', jPage: '999', erw: '3' }, 'Fussnote'), 'Pra 2005, 999 ff. E. 3.');
eq(out('legalis', 'intl', { court: 'EuGH', date: '2015-11-12', number: 'C-572/13' }, 'Fussnote'), 'EuGH vom 12. November 2015, C-572/13.');
eq(out('legalis', 'botschaft', { bblYear: '1989', bblVol: 'III', bblPage: '477' }, 'Fussnote'), 'BBl 1989 III 477.');
eq(out('legalis', 'botschaft', { bblYear: '1999', bblPage: '1187' }, 'Fussnote'), 'BBl 1999, 1187.');
eq(out('legalis', 'law', { art: '1', abs: '1', abbr: 'PatG' }, 'Im Text'), 'Art. 1 Abs. 1 PatG');
eq(out('legalis', 'law', { art: '39', title: 'Vertrags zur Gründung der Europäischen Gemeinschaft', date: '1957-03-25', fundstelle: 'ABl. C 340 vom 10. November 1997 S. 173' }, 'Vollzitat'),
  'Art. 39 des Vertrags zur Gründung der Europäischen Gemeinschaft vom 25. März 1957, ABl. C 340 vom 10. November 1997 S. 173.');
eq(out('legalis', 'bulletin', { council: 'N', year: '1995', page: '2364' }, 'Fussnote'), 'Amtl. Bull. NR 1995 2364.');

// ---- Bundeskanzlei ----
eq(out('bk', 'botschaft', { bblYear: '2021', bblPage: '3', pinType: 'S.', pin: '27' }, 'Fussnote'), 'BBl 2021 3 S. 27.');
eq(out('bk', 'botschaft', { bblYear: '1995', bblVol: 'V', bblPage: '1234' }, 'Im Fliesstext'), '(BBl 1995 V 1234)');
eq(out('bk', 'bge', { vol: '123', part: 'III', page: '129' }, 'Im Fliesstext'), '(BGE 123 III 129)');
n++; assert(C.format('bk', 'bge', { vol: '123', part: 'III', page: '129' }).out[0].html.includes('<b>123 III 129</b>'));

// ---- Sicherheit: Eingaben werden escaped ----
n++; assert(!C.format('fhnw-wr', 'web', { title: '<img src=x onerror=alert(1)>', url: 'x' }).out[0].html.includes('<img'));

// ---- Import (Bookmarklet) ----
const imp = p => C.parseImport(p);
n++; assert.deepStrictEqual(imp({ u: 'https://search.bger.ch/ext/eurospider/live/de/php/clir/http/index.php?highlight_docid=atf%3A%2F%2F147-II-13%3Ade&lang=de', t: '', s: '' }),
  { type: 'bge', data: { vol: '147', part: 'II', page: '13', erw: '' } });
n++; assert.deepStrictEqual(imp({ u: 'https://search.bger.ch/ext/eurospider/live/de/php/aza/http/index.php?highlight_docid=aza%3A%2F%2F25-11-2010-5A_270-2010&lang=de' }).data,
  { court: 'Bundesgericht', courtAbbr: 'BGer', date: '2010-11-25', docket: '5A_270/2010' });
n++; assert.deepStrictEqual(imp({ u: 'https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de', t: 'SR 220 - Bundesgesetz vom 30. März 1911 betreffend die Ergänzung des Schweizerischen Zivilgesetzbuches (Fünfter Teil: Obligationenrecht) | Fedlex', s: 'Art. 336 Abs. 1 lit. d' }).data,
  { title: 'Bundesgesetz betreffend die Ergänzung des Schweizerischen Zivilgesetzbuches (Fünfter Teil: Obligationenrecht)', sr: '220', date: '1911-03-30', abbr: 'OR', collection: 'SR', para: false, art: '336', abs: '1', ziff: '', lit: 'd', satz: '' });
n++; assert.strictEqual(imp({ u: 'https://x.ch', t: 'X', s: 'vgl. BGE 129 III 426 E. 3.1.1 S. 433' }).data.pinPage, '433');
n++; assert.strictEqual(imp({ u: 'https://x.ch', t: 'X', s: 'Urteil 4A_109/2010 vom 27. Mai 2010' }).data.date, '2010-05-27');
n++; assert.strictEqual(imp({ u: 'https://j.ch/a', t: 'T', m: JSON.stringify({ citation_title: ['Titel'], citation_author: ['Hans Muster'], citation_journal_title: ['AJP'], citation_publication_date: ['2020/05/01'], citation_firstpage: ['10'] }) }).data.authors, 'Muster, Hans');
n++; assert.strictEqual(imp({ u: 'https://nzz.ch/x', t: 'Seite', m: 'kaputt' }).type, 'web');
n++; assert(C.bookmarklet('https://example.org/').startsWith('javascript:'));

// Jeder Stil liefert für jeden Typ ein Ergebnis ohne «undefined»
for (const s in C.STYLES) for (const t in C.TYPES) {
  const r = C.format(s, t, { authors: 'A, B', editors: 'C, D', title: 'T' });
  n++; assert(r.out.length || r.note, `${s}/${t} ohne Ausgabe`);
  r.out.forEach(o => assert(!/undefined/.test(o.html), `${s}/${t}: undefined in ${o.html}`));
  r.out.forEach(o => assert(!/,(<\/[a-z]+>)*\.?$/.test(o.html), `${s}/${t}: Komma am Ende in ${o.html}`));
}
console.log(`ok – ${n} Prüfungen bestanden`);
