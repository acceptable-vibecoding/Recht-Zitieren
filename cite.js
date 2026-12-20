// Recht-Zitieren: Formatierung juristischer Zitate nach Schweizer Zitierrichtlinien.
// Läuft im Browser (window.Cite) und in Node (module.exports) – ohne Abhängigkeiten.
(function (root) {
  'use strict';

  // ---------- Hilfsfunktionen ----------
  const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const it = s => s ? `<i>${s}</i>` : '';
  const sc = s => s ? `<span class="sc">${s}</span>` : '';
  const b = s => `<b>${s}</b>`;
  const j = (...p) => p.filter(Boolean).join(', ');
  const pre = (p, s) => s ? p + s : '';
  const post = (s, p) => s ? s + p : '';

  function ymd(d) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? [+m[1], +m[2], +m[3]] : null; }
  const dLong = d => { const x = ymd(d); return x ? `${x[2]}. ${MONATE[x[1] - 1]} ${x[0]}` : (d || ''); };   // 20. Dezember 1968
  const dNum = d => { const x = ymd(d); return x ? `${x[2]}.${x[1]}.${x[0]}` : (d || ''); };                  // 9.1.2002
  const dPad = d => { const x = ymd(d); return x ? `${String(x[2]).padStart(2, '0')}.${String(x[1]).padStart(2, '0')}.${x[0]}` : (d || ''); }; // 27.04.1911
  const dMonth = d => { const x = ymd(d); return x ? `${MONATE[x[1] - 1]} ${x[0]}` : (d || ''); };           // Mai 2008
  const dApa = d => { const x = ymd(d); return x ? `${x[0]}, ${x[2]}. ${MONATE[x[1] - 1]}` : 'o.\u00a0J.'; }; // 2024, 6. Mai
  const yearOf = d => { const x = ymd(d); return x ? String(x[0]) : ''; };

  // "Nachname, Vorname; Nachname2, Vorname2" -> [{last, first}]; ohne Komma = Organisation
  function people(s) {
    return String(s || '').split(/;|\n/).map(x => x.trim()).filter(Boolean).map(x => {
      const i = x.indexOf(',');
      return i < 0 ? { last: x, first: '' } : { last: x.slice(0, i).trim(), first: x.slice(i + 1).trim() };
    });
  }
  // "Hans-Ueli Peter" -> "H.-U.P." (sep '') bzw. "H.-U. P." (sep ' ')
  const initials = (first, sep) => first.split(/\s+/).filter(Boolean)
    .map(w => /^[A-ZÄÖÜ]\.$/.test(w) ? w : w.split('-').map(p => p[0] + '.').join('-')).join(sep);
  const lastFirst = p => p.first ? `${p.last} ${p.first}` : p.last;          // Schweizer Art: kein Komma
  const firstLast = p => p.first ? `${p.first} ${p.last}` : p.last;
  const initLast = (p, sep) => p.first ? `${initials(p.first, sep)} ${p.last}` : p.last;
  const apaName = (p, sep) => p.first ? `${p.last}, ${initials(p.first, sep)}` : p.last;
  const cap = (list, max, more) => list.length > max ? [list[0] + ' ' + more] : list;
  const surnames = ps => ps.map(p => p.last).join('/');
  const firstPlace = s => String(s || '').split('/')[0].trim();
  const romanVol = v => v ? ' ' + v : '';
  const edNum = e => String(e || '').trim().replace(/\.$/, '');
  const hasEd = e => !!edNum(e) && edNum(e) !== '1';
  // Auflage: "4" -> "4. Aufl."; Freitext wie "2. aktualisierte" bleibt erhalten (HSA)
  const ed = (e, word) => !hasEd(e) ? '' : /^\d+$/.test(edNum(e)) ? `${edNum(e)}. ${word}` : `${edNum(e).replace(/\s*Aufl(age|\.)?$/, '')} ${word}`;
  // Gericht im Genitiv: "Kantonsgericht Basel-Landschaft" -> "Kantonsgerichts Basel-Landschaft"
  const gen = c => String(c || '').replace(/(gericht|hof)\b/, '$1s');

  function pinText(d, noS) {
    if (!d.pin) return '';
    const t = d.pinType || 'S.';
    if (t === 'frei') return d.pin;
    if (t === 'S.') return noS ? d.pin : 'S. ' + d.pin;
    return t + ' ' + d.pin;
  }

  // Gesetzesstelle: Art. 336 Abs. 1 lit. d OR
  function lawAbbr(d) {
    const a = d.abbr || '';
    return d.canton && !a.endsWith(' ' + d.canton) ? `${a} ${d.canton}` : a;
  }
  function lawRef(d, o = {}) {
    if (!d.art) return lawAbbr(d);
    let s = (d.para ? '§ ' : 'Art. ') + d.art;
    if (d.abs) s += ' Abs. ' + d.abs;
    if (d.ziff) s += ' Ziff. ' + d.ziff;
    if (d.lit) s += ' lit. ' + d.lit;
    if (d.satz) s += ' Satz ' + d.satz;
    if (d.halbs) s += o.halbsLong ? `, ${d.halbs}. Halbsatz` : ' Halbs. ' + d.halbs;
    if (d.ff) s += ' ' + d.ff;
    return s + ' ' + lawAbbr(d);
  }
  const lawColl = d => d.fundstelle || `${d.collection || 'SR'} ${d.sr}`;
  // "Bundesgesetz über X" + Datum -> "Bundesgesetz vom 18.12.1998 über X" (Bundes-/Berner Form)
  function kindDate(title, date) {
    const m = /^(\S+)\s+(über|betreffend|zur|zum|zu|gegen|für)\s/.exec(title);
    return m ? `${m[1]} vom ${date} ${title.slice(m[1].length + 1)}` : `${title} vom ${date}`;
  }

  function bblRef(d, comma) {
    if (+d.bblYear && +d.bblYear < 1998) return `BBl ${d.bblYear}${romanVol(d.bblVol)} ${d.bblPage}`;
    return `BBl ${d.bblYear}${comma ? ',' : ''} ${d.bblPage}`;
  }
  const bgeRef = d => `BGE ${d.vol} ${d.part} ${d.page}`;
  const erw = (d, sep = ' ') => d.erw ? `${sep}E. ${d.erw}` : '';

  // ---------- Quellentypen und Felder ----------
  const F = (key, label, kind = 'text', extra = {}) => Object.assign({ key, label, kind }, extra);
  const PIN = [F('pinType', 'Fundstelle-Art', 'select', { options: ['S.', 'N', 'Rz.', 'frei'] }), F('pin', 'Fundstelle', 'text', { ph: 'z.B. 102 oder 88 f.' })];
  const AUTH = F('authors', 'Autor:innen', 'textarea', { ph: 'Nachname, Vorname; Nachname, Vorname' });
  const ZIT = F('zit', 'Zitierwort (zit. …)', 'text', { ph: 'bei mehreren Werken derselben Person' });
  const FN = F('fn', 'Fussnote des Erstzitats', 'text', { ph: 'für «(Fn. 3)» im Kurzzitat' });

  const TYPES = {
    law: { label: 'Erlass / Gesetzesartikel', fields: [
      F('title', 'Titel des Erlasses', 'text', { ph: 'Bundesgesetz über das Verwaltungsverfahren' }),
      F('shortTitle', 'Kurztitel', 'text', { ph: 'Verwaltungsverfahrensgesetz' }),
      F('abbr', 'Abkürzung', 'text', { ph: 'VwVG (frühere Fassung: aOR)' }),
      F('date', 'Erlassdatum', 'date'),
      F('sr', 'SR-Nr. / Systematische Nr.', 'text', { ph: '172.021' }),
      F('collection', 'Sammlung', 'text', { ph: 'SR (kantonal: SG BS, LS, BSG …)' }),
      F('canton', 'Kanton (Kürzel)', 'text', { ph: 'nur kantonale Erlasse' }),
      F('fundstelle', 'Andere Fundstelle', 'text', { ph: 'z.B. ABl. C 340 vom 10. November 1997 S. 173' }),
      F('art', 'Art. / §', 'text', { ph: '336 oder 321a' }), F('para', '§ statt Art.', 'check'),
      F('abs', 'Abs.', 'text', { ph: '1 oder 1bis' }), F('ziff', 'Ziff.'), F('lit', 'lit.'),
      F('satz', 'Satz'), F('halbs', 'Halbsatz'), F('ff', 'f./ff.', 'select', { options: ['', 'f.', 'ff.'] })] },
    bge: { label: 'BGE (amtlich publiziert)', fields: [
      F('vol', 'Band', 'text', { ph: '147' }), F('part', 'Teil', 'select', { options: ['I', 'Ia', 'Ib', 'II', 'III', 'IV', 'V'] }),
      F('page', 'Erste Seite', 'text', { ph: '13' }), F('erw', 'Erwägung', 'text', { ph: '5c oder 3.1.1' }),
      F('pinPage', 'Seite der Erwägung', 'text', { ph: '433' }), F('name', 'Kennwort', 'text', { ph: 'optional' })] },
    decision: { label: 'Anderes Urteil (BGer unpubliziert, BVGer, kantonal)', fields: [
      F('court', 'Gericht', 'text', { ph: 'Bundesgericht', list: ['Bundesgericht', 'Bundesverwaltungsgericht', 'Bundesstrafgericht', 'Bundespatentgericht', 'Obergericht des Kantons Zürich', 'Kantonsgericht Basel-Landschaft', 'Handelsgericht des Kantons Zürich'] }),
      F('courtAbbr', 'Gerichtskürzel', 'text', { ph: 'BGer, BVGer, OGer LU', list: ['BGer', 'BVGer', 'BStGer', 'BPatGer', 'OGer', 'HGer', 'KGer', 'VGer'] }),
      F('division', 'Abteilung', 'text', { ph: 'Abteilung Zivilrecht' }),
      F('docket', 'Verfahrensnummer', 'text', { ph: '4A_109/2010' }), F('date', 'Urteilsdatum', 'date'),
      F('erw', 'Erwägung'), F('name', 'Kennwort'),
      F('journal', 'Publiziert in', 'text', { ph: 'Pra, ZBJV, sic!, BVGE', list: ['BVGE', 'Pra', 'ZBJV', 'sic!', 'ARV', 'AJP', 'SJZ', 'ZR', 'BJM'] }),
      F('jYear', 'Jahr'), F('jVol', 'Band / Jg.'), F('jNr', 'Nr.'), F('jPage', 'Seite')] },
    intl: { label: 'EGMR / EuGH', fields: [
      F('court', 'Gericht', 'select', { options: ['EGMR', 'EuGH'] }),
      F('parties', 'Parteien / Name', 'text', { ph: 'Wa Baile gegen Schweiz' }), F('number', 'Nr. / Rechtssache', 'text', { ph: '43868/18 oder C-572/13' }),
      F('date', 'Urteilsdatum', 'date'), F('grand', 'Grosse Kammer', 'check'),
      F('report', 'Fundstelle in den Reports', 'text', { ph: '1997-IV, 1346' }), F('para', '§ / Rz.')] },
    botschaft: { label: 'Botschaft / Bundesblatt', fields: [
      F('title', 'Titel', 'textarea', { ph: 'Botschaft zur Genehmigung des …' }), F('date', 'Datum', 'date'),
      F('bblYear', 'BBl Jahr', 'text', { ph: '2004' }), F('bblVol', 'BBl Band (bis 1997)', 'text', { ph: 'II' }),
      F('bblPage', 'Erste Seite / Ordnungsnr.', 'text', { ph: '5891' }),
      F('pinType', 'Fundstelle-Art', 'select', { options: ['S.', 'Ziff.'] }), F('pin', 'Fundstelle', 'text', { ph: '5892 oder 4.5' }), ZIT] },
    bulletin: { label: 'Amtliches Bulletin', fields: [
      F('council', 'Rat', 'select', { options: ['N', 'S'] }), F('year', 'Jahr'), F('page', 'Seite')] },
    book: { label: 'Buch / Lehrbuch / Dissertation', fields: [
      AUTH, F('editors', 'Herausgeber:innen (nur ohne Autor:innen)', 'textarea'),
      F('title', 'Titel'), F('subtitle', 'Untertitel'), F('volume', 'Band'),
      F('edition', 'Auflage', 'text', { ph: '4' }), F('places', 'Erscheinungsort(e)', 'text', { ph: 'Zürich/Basel/Genf' }),
      F('year', 'Jahr'), F('publisher', 'Verlag', 'text', { ph: 'für APA, Soziale Arbeit, Uni Bern' }),
      F('diss', 'Dissertation: Universitätsort', 'text', { ph: 'Zürich' }), F('url', 'DOI / URL'), ZIT, FN, ...PIN] },
    commentary: { label: 'Kommentar', fields: [
      F('authors', 'Bearbeiter:innen', 'textarea', { ph: 'Portmann, Wolfgang; Rudolph, Roger' }),
      F('editors', 'Herausgeber:innen', 'textarea', { ph: 'Widmer Lüchinger, Corinne; Oser, David' }),
      F('title', 'Titel des Kommentars', 'text', { ph: 'Basler Kommentar, Obligationenrecht I' }),
      F('abbr', 'Kommentarkürzel', 'text', { ph: 'BSK OR I' }), F('volume', 'Band', 'text', { ph: 'VI/2/2/1' }),
      F('articles', 'Kommentierte Artikel', 'text', { ph: 'Art. 319–362 OR' }),
      F('edition', 'Auflage'), F('places', 'Erscheinungsort(e)'), F('year', 'Jahr'), F('publisher', 'Verlag'), ZIT, FN,
      F('pinLaw', 'Gesetz der Fundstelle', 'text', { ph: 'OR' }), F('pinArt', 'Artikel der Fundstelle', 'text', { ph: '319' }),
      F('pinType', 'Randnoten-Art', 'select', { options: ['N', 'Rz.'] }), F('pin', 'Note', 'text', { ph: '7 oder 316 ff.' })] },
    chapter: { label: 'Beitrag in Sammelband / Festschrift', fields: [
      AUTH, F('title', 'Titel des Beitrags'), F('editors', 'Herausgeber:innen', 'textarea'),
      F('bookTitle', 'Titel des Sammelbands'), F('fs', 'Festschrift für (Vorname Name)', 'text', { ph: 'Jean-Louis Duc' }),
      F('edition', 'Auflage'), F('places', 'Erscheinungsort(e)'), F('year', 'Jahr'), F('publisher', 'Verlag'),
      F('pageFrom', 'Erste Seite'), F('pageTo', 'Letzte Seite'), F('url', 'DOI / URL'), ZIT, FN, ...PIN] },
    article: { label: 'Zeitschriftenaufsatz', fields: [
      AUTH, F('title', 'Titel des Aufsatzes'), F('journal', 'Zeitschrift', 'text', { ph: 'AJP, SJZ, ZBJV, sic!', list: ['AJP', 'SJZ', 'ZBJV', 'ZSR', 'sic!', 'ARV', 'recht', 'Jusletter', 'SZW', 'ZStrR', 'plädoyer', 'BJM', 'ZBl'] }),
      F('year', 'Jahr'), F('vol', 'Band / Jahrgang'), F('issue', 'Heft'),
      F('pageFrom', 'Erste Seite'), F('pageTo', 'Letzte Seite'), F('url', 'DOI / URL'), ZIT, FN, ...PIN] },
    web: { label: 'Internetquelle', fields: [
      F('authors', 'Autor:in / Organisation', 'textarea', { ph: 'Seco  oder  Nachname, Vorname' }), F('title', 'Titel'),
      F('site', 'Website / Publikation', 'text', { ph: 'Jusletter' }), F('date', 'Publikationsdatum', 'date'),
      F('url', 'URL'), F('accessed', 'Abgerufen am', 'date'), ZIT, F('pin', 'Fundstelle (Rz.)')] },
    newspaper: { label: 'Zeitungsartikel', fields: [
      AUTH, F('title', 'Titel'), F('paper', 'Zeitung', 'text', { ph: 'NZZ' }), F('date', 'Erscheinungsdatum', 'date'),
      F('page', 'Seite'), F('url', 'URL'), F('accessed', 'Abgerufen am', 'date')] }
  };

  // ---------- Ausgabe-Bausteine ----------
  // kind: 'list' = Verzeichniseintrag, 'fn' = Fussnote (gross beginnen, mit Punkt enden), 'text' = im Fliesstext
  const L = (label, html) => ({ kind: 'list', label, html });
  const FNt = (label, html) => ({ kind: 'fn', label, html });
  const TX = (label, html) => ({ kind: 'text', label, html });

  // ---------- Stile ----------
  // render(type, d, opt) -> { out: [...], note? }; note erklärt, wenn die Vorgabe den Typ nicht regelt (analog gebildet).
  const STYLES = {};

  // 1) FHNW Bachelor of Law (Wirtschaftsrecht), Wegleitung Bachelorarbeit 2026
  STYLES['fhnw-wr'] = {
    label: 'FHNW Wirtschaftsrecht (Bachelor of Law)',
    source: 'Wegleitung Bachelorarbeit Wirtschaftsrecht, FHNW, 31.3.2026',
    url: 'https://www.fhnw.ch/plattformen/wirtschaft-studierendenprojekte/wp-content/uploads/sites/153/2026/04/wirtschaftsrecht_wegleitung-gestaltung-bachelorarbeit_2026-03-31.pdf',
    render(type, d, o) {
      const nm = o.smallCaps ? sc : it;
      const A = people(d.authors), E = people(d.editors);
      const plain = ps => cap(ps.map(lastFirst), 4, 'et al.').join('/');
      const names = ps => nm(plain(ps));
      const zit = d.zit ? ` (zit. ${d.zit})` : '';
      const shortRef = (ps, pin) => nm(surnames(ps)) + (d.zit ? `, ${d.zit}, ` : ' ') + pin;
      const aufl = hasEd(d.edition) && ed(d.edition, 'Aufl.');
      const ortJahr = `${d.diss ? `Diss. ${d.diss}, ` : ''}${d.places} ${d.year}`;
      switch (type) {
        case 'law': return { out: [
          TX('Im Haupttext (nicht in der Fussnote)', lawRef(d)),
          L('Abkürzungsverzeichnis', `${lawAbbr(d)}\u2003${d.title} vom ${dLong(d.date)} (${lawColl(d)})`)] };
        case 'bge': return { out: [FNt('Fussnote', bgeRef(d) + erw(d))] };
        case 'decision': return { out: [FNt('Fussnote', d.journal
          ? j(d.courtAbbr, `${d.journal} ${d.jYear || d.jVol}`, `S. ${d.jPage} ff.`, d.erw && 'E. ' + d.erw)
          : j(`Urteil des ${gen(d.court || 'Bundesgericht')} vom ${dNum(d.date)}`, d.docket, d.erw && 'E. ' + d.erw))] };
        case 'intl': return { note: 'In der Wegleitung nicht geregelt – analog zu den Bundesgerichtsurteilen gebildet.', out: [
          FNt('Fussnote', j(`Urteil des ${d.court} vom ${dNum(d.date)}`, d.parties + (d.grand ? ' [Grosse Kammer]' : ''), `Nr. ${d.number}`, pre('§ ', d.para)))] };
        case 'botschaft': {
          const vol = +d.bblYear < 1998 ? romanVol(d.bblVol) : '';
          const at = !d.pin ? bblRef(d) : d.pinType === 'Ziff.' ? `${bblRef(d)}, Ziff. ${d.pin}` : `BBl ${d.bblYear}${vol} ${d.pin}`;
          return { out: [
            FNt('Fussnote', `${d.zit ? 'Botschaft ' + d.zit : d.title}, ${at}`),
            L('Literaturverzeichnis (Materialien)', `${d.title} vom ${dLong(d.date)}, ${bblRef(d)} ff.${d.zit ? ` (zit. Botschaft ${d.zit})` : ''}`)] };
        }
        case 'bulletin': return { out: [FNt('Fussnote', `AB ${d.year} ${d.council} ${d.page}`)] };
        case 'book': {
          const who = A.length ? names(A) : nm(plain(E)) + ' (Hrsg.)';
          return { out: [
            FNt('Fussnote', shortRef(A.length ? A : E, pinText(d))),
            L('Literaturverzeichnis', j(who, d.title + pre('. ', d.subtitle), d.volume && 'Bd. ' + d.volume, aufl, ortJahr) + zit)] };
        }
        case 'commentary': {
          const list = E.length
            ? j(names(A), d.articles, `in: ${plain(E)} (Hrsg.)`, d.title, aufl, `${d.places} ${d.year}`)
            : j(names(A), d.title, d.volume && 'Bd. ' + d.volume, d.articles, aufl, `${d.places} ${d.year}`);
          return { out: [FNt('Fussnote', shortRef(A, `Art. ${d.pinArt} ${d.pinType || 'N'} ${d.pin}`)), L('Literaturverzeichnis', list + zit)] };
        }
        case 'chapter': return { out: [
          FNt('Fussnote', shortRef(A, pinText(d))),
          L('Literaturverzeichnis', j(names(A), d.title, d.fs ? `FS ${d.fs}` : `in: ${plain(E)} (Hrsg.)`, !d.fs && d.bookTitle, aufl, `${d.places} ${d.year}`, `S. ${d.pageFrom} ff.`) + zit)] };
        case 'article': return { out: [
          FNt('Fussnote', shortRef(A, pinText(d))),
          L('Literaturverzeichnis', j(names(A), d.title, `${d.journal} ${d.issue ? d.issue + '/' : ''}${d.year || d.vol}`, `S. ${d.pageFrom} ff.`) + zit)] };
        case 'web': {
          const stand = `${d.url} (Stand: ${dLong(d.accessed)})`;
          if (!A.length) return { out: [FNt('Fussnote (ohne Autor: nur hier, nicht im Verzeichnis)', j(d.title, stand))] };
          return { out: [FNt('Fussnote', j(nm(surnames(A)), d.zit, d.pin)), L('Literaturverzeichnis', j(names(A), d.title, stand) + zit)] };
        }
        case 'newspaper': return { note: 'In der Wegleitung nicht geregelt – analog zu Zeitschriften gebildet.', out: [
          FNt('Fussnote', j(nm(surnames(A)), d.page && 'S. ' + d.page)),
          L('Literaturverzeichnis', j(names(A), d.title, `${d.paper} vom ${dNum(d.date)}`, d.page && 'S. ' + d.page, d.url && `${d.url} (Stand: ${dLong(d.accessed)})`))] };
      }
    }
  };

  // 2) FHNW DAS Paralegal (Hochschule für Wirtschaft), Merkblatt zur Zitierweise 21.2.2023
  STYLES['fhnw-paralegal'] = {
    label: 'FHNW Paralegal (Merkblatt HSW)',
    source: 'Merkblatt zur Zitierweise in der Diplomarbeit DAS Paralegal FHNW, 21.2.2023',
    url: 'https://www.fhnw.ch/de/weiterbildung/wirtschaft/das-paralegal-fhnw/media/merkblatt-zitieren-das-paralegal.pdf/@@display-file/file',
    render(type, d) {
      const A = people(d.authors), E = people(d.editors);
      const names = ps => ps.map(lastFirst).join('/');
      const auf = `(${post(hasEd(d.edition) && ed(d.edition, 'Auflage'), ', ')}${d.places} ${d.year})`;
      const zit = d.zit ? ` (zit. ${d.zit})` : '';
      const short = (ps, p) => j(surnames(ps), d.zit, p);
      const analog = 'Im Merkblatt nicht geregelt – analog gebildet.';
      switch (type) {
        case 'law': {
          const list = d.canton
            ? `${lawAbbr(d)} ${d.title} vom ${dPad(d.date)} (${lawColl(d)})`
            : `${d.title} vom ${dLong(d.date)} (${post(d.shortTitle, ', ')}${lawAbbr(d)}; ${lawColl(d)})`;
          return { out: [TX('Fliesstext / Fussnote', lawRef(d)), L('Erlassverzeichnis', list),
            L('Abkürzungsverzeichnis', `${d.title} (${lawAbbr(d)}) vom ${dLong(d.date)} (${lawColl(d)})`)] };
        }
        case 'bge': return { out: [FNt('Fussnote', bgeRef(d) + erw(d) + pre(' S. ', d.pinPage))] };
        case 'decision': {
          let s;
          if (d.courtAbbr === 'BGer' || d.court === 'Bundesgericht') s = `BGer ${d.docket} vom ${dLong(d.date)}${erw(d)}`;
          else if (d.journal === 'BVGE') s = `BVGE ${d.jVol}, ${d.jPage}, Urteil des ${gen(d.court || 'Bundesverwaltungsgericht')} ${d.docket} vom ${dLong(d.date)}${erw(d, ', ')}`;
          else s = `Entscheid des ${gen(d.court)}${pre(', ', d.division)}, vom ${dLong(d.date)} (${d.docket})${erw(d, ', ')}`;
          return { out: [FNt('Fussnote', s)] };
        }
        case 'intl': return { note: analog, out: [FNt('Fussnote', `Urteil des ${d.court} ${d.parties}${d.grand ? ' [Grosse Kammer]' : ''}, Nr. ${d.number}, vom ${dLong(d.date)}${pre(', § ', d.para)}`)] };
        case 'botschaft': return { note: analog, out: [
          FNt('Fussnote', `${d.zit ? 'Botschaft ' + d.zit : d.title}, ${bblRef(d)}${d.pin ? `, ${d.pinType} ${d.pin}` : ''}`),
          L('Materialienverzeichnis', `${d.title} vom ${dLong(d.date)}, ${bblRef(d)}${zit}`)] };
        case 'bulletin': return { note: analog, out: [FNt('Fussnote', `AB ${d.year} ${d.council} ${d.page}`)] };
        case 'book': {
          const who = A.length ? names(A) : names(E) + ' (Hrsg.)';
          return { out: [FNt('Text / Fussnote', short(A.length ? A : E, pinText(d, true))),
            L('Literaturverzeichnis', `${who}: ${d.title}${pre(', ', d.subtitle)}${pre(', ', d.volume)} ${auf}${zit}`)] };
        }
        case 'commentary': return { out: [
          FNt('Text / Fussnote', `${d.abbr}-${surnames(A)}, Art. ${d.pinArt} ${d.pinType || 'N'} ${d.pin}`),
          L('Literaturverzeichnis', `${names(E)} (Hrsg.): ${d.title}${pre(' ', d.volume)}${pre(', ', d.articles)} ${auf} (zit. ${d.abbr}-BearbeiterIn)`)] };
        case 'chapter': return { note: analog, out: [
          FNt('Text / Fussnote', short(A, pinText(d, true))),
          L('Literaturverzeichnis', `${names(A)}: ${d.title}, in: ${d.fs ? 'FS ' + d.fs : names(E) + ' (Hrsg.): ' + d.bookTitle} ${auf}, S. ${d.pageFrom} ff.${zit}`)] };
        case 'article': return { out: [
          FNt('Text / Fussnote', short(A, pinText(d, true))),
          L('Literaturverzeichnis', j(names(A), d.title, `${d.journal} ${d.year || d.vol}${pre('/', d.issue)}`, `${d.pageFrom} ff.`) + zit)] };
        case 'web': return { out: [
          FNt('Text / Fussnote', j(surnames(A), d.zit || d.site, d.pin)),
          L('Literaturverzeichnis', j(names(A), d.title, d.site && `${d.site}, vom ${dPad(d.date)}`, d.url && `${d.url} (besucht am ${dPad(d.accessed)})`))] };
        case 'newspaper': return { out: [
          FNt('Text / Fussnote', j(surnames(A), d.page)),
          L('Literaturverzeichnis', j(names(A), d.title, `${d.paper} vom ${dPad(d.date)}`, d.page, d.url && `${d.url} (besucht am ${dPad(d.accessed)})`))] };
      }
    }
  };

  // 3) FHNW Hochschule für Soziale Arbeit: Autor-Jahr im Text; Recht nach Forstmoser/Ogorek/Schindler (Kap. 6)
  STYLES['fhnw-hsa'] = {
    label: 'FHNW Soziale Arbeit (Autor-Jahr)',
    source: 'Leitfaden zur Gestaltung wissenschaftlicher Arbeiten an der HSA FHNW, Kap. 4–6',
    url: 'https://www.fhnw.ch/de/die-fhnw/bibliothek-fhnw/lernen-und-arbeiten/wissenschaftliches-arbeiten/media/leitfaden-wiss-arbeiten_hsa_fhnw.pdf/@@display-file/file',
    render(type, d, o) {
      const A = people(d.authors), E = people(d.editors);
      const names = ps => ps.map(p => apaName(p, '')).join('/ ');
      const inText = (ps, year, pin) => `(${o.vgl ? 'vgl. ' : ''}${ps.length > 2 ? ps[0].last + ' et al.' : surnames(ps)} ${year}${pre(': ', pin)})`;
      const link = d.url ? ' ' + d.url : '';
      const aufl = hasEd(d.edition) ? ' ' + ed(d.edition, 'Aufl.') : '';
      switch (type) {
        case 'law': return { out: [TX('Im Text', lawRef(d, { halbsLong: true })),
          L('Rechtsquellenverzeichnis', `${d.title} (${post(d.shortTitle, ', ')}${lawAbbr(d)}) vom ${dLong(d.date)} (${lawColl(d)})`)] };
        case 'bge': return { out: [TX('Im Text', `(${bgeRef(d)}${erw(d)})`)] };
        case 'decision': {
          if (d.journal) return { out: [TX('Im Text', `(${d.courtAbbr} in ${d.journal} ${d.jVol ? `${d.jVol} (${d.jYear})` : d.jYear} ${d.jPage}${d.erw ? ' E. ' + d.erw : ' ff.'})`)] };
          return { out: [TX('Im Text', `(Urteil des ${gen(d.court || 'Bundesgericht')} ${d.docket} vom ${dLong(d.date)}${erw(d, ', ')})`)] };
        }
        case 'intl': return { out: [TX('Im Text', d.grand
          ? `(Urteil ${d.court} ${d.parties} vom ${dLong(d.date)} [grosse Kammer], Nr. ${d.number}${pre(', § ', d.para)})`
          : `(Urteil ${d.court} ${d.parties} (Nr. ${d.number}) vom ${dLong(d.date)}${pre(', § ', d.para)})`)] };
        case 'botschaft': return { out: [TX('Im Text', `(${bblRef(d)}${d.pin ? ` ${d.pinType} ${d.pin}` : ''})`), L('Materialienverzeichnis', `${bblRef(d)} (${d.title})`)] };
        case 'bulletin': return { note: 'Im Leitfaden nicht geregelt – analog gebildet.', out: [TX('Im Text', `(AB ${d.year} ${d.council} ${d.page})`)] };
        case 'book': {
          const who = A.length ? names(A) : names(E) + ' (Hg.).';
          return { out: [TX('Im Text', inText(A.length ? A : E, d.year, pinText(d, true))),
            L('Literaturverzeichnis', `${who} (${d.year}). ${d.title}.${pre(' ', d.subtitle && d.subtitle + '.')}${aufl}${pre(' ', d.publisher && d.publisher + '.')}${link}`)] };
        }
        case 'commentary': return { note: 'Im Leitfaden nicht geregelt – als Beitrag im Herausgeberwerk gebildet.', out: [TX('Im Text', inText(A, d.year, `Art. ${d.pinArt} ${d.pinType || 'N'} ${d.pin}`)),
          L('Literaturverzeichnis', `${names(A)} (${d.year}). ${d.articles}. In: ${names(E)} (Hg.). ${d.title}.${aufl}${pre(' ', d.publisher && d.publisher + '.')}`)] };
        case 'chapter': return { out: [TX('Im Text', inText(A, d.year, pinText(d, true))),
          L('Literaturverzeichnis', `${names(A)} (${d.year}). ${d.title}. In: ${d.fs ? 'FS ' + d.fs : names(E) + ' (Hg.). ' + d.bookTitle}.${pre(' ', d.publisher && d.publisher + '.')} S. ${d.pageFrom}–${d.pageTo}.${link}`)] };
        case 'article': return { out: [TX('Im Text', inText(A, d.year, pinText(d, true))),
          L('Literaturverzeichnis', `${names(A)} (${d.year}). ${d.title}. In: ${d.journal}.${pre(' ', d.vol && d.vol + '. Jg.')}${pre(' ', d.issue && '(' + d.issue + ').')} S. ${d.pageFrom}–${d.pageTo}.${link}`)] };
        case 'web': return { out: [TX('Im Text', inText(A, yearOf(d.date) || 'o.J.', d.pin)),
          L('Literaturverzeichnis', `${names(A)} (${yearOf(d.date) || 'o.J.'}). ${d.title}.${pre(' In: ', d.site && d.site + '.')}${pre(' ', d.date && dPad(d.date) + '.')} URL: ${d.url} [Zugriff: ${dPad(d.accessed)}].`)] };
        case 'newspaper': return { out: [TX('Im Text', inText(A, yearOf(d.date), d.page)),
          L('Literaturverzeichnis', `${names(A)} (${yearOf(d.date)}). ${d.title}. In: ${d.paper}. ${dNum(d.date)}.${d.url ? ` URL: ${d.url} [Zugriffsdatum: ${dLong(d.accessed)}].` : ''}`)] };
      }
    }
  };

  // 4) FHNW Hochschule für Wirtschaft – APA 7 (Academic Guide)
  STYLES['fhnw-apa'] = {
    label: 'FHNW Wirtschaft (APA 7)',
    source: 'Academic Guide der Hochschule für Wirtschaft FHNW, Literaturverzeichnis (Vollbeleg), APA 7',
    url: 'https://www.fhnw.ch/plattformen/academicguide/de/literaturverzeichnis-vollbeleg/',
    render(type, d, o) {
      const A = people(d.authors), E = people(d.editors);
      const amp = n => n.length < 3 ? n.join(' & ') : n.slice(0, -1).join(', ') + ', & ' + n[n.length - 1];
      const names = ps => amp(ps.map(p => apaName(p, ' ')));
      const edNames = ps => amp(ps.map(p => initLast(p, ' ')));
      const inText = (ps, year, pin) => `(${o.vgl ? 'vgl. ' : ''}${ps.length > 2 ? ps[0].last + ' et al.' : ps.map(p => p.last).join(' & ')}, ${year}${pre(', ', pin)})`;
      const link = d.url ? ' ' + d.url : '';
      const aufl = hasEd(d.edition) && ed(d.edition, 'Aufl.');
      const legal = 'APA regelt Schweizer Rechtsquellen nicht; hier nach Schweizer Konvention (Forstmoser/Ogorek/Schindler) gebildet.';
      switch (type) {
        case 'law': return { note: legal, out: [TX('Im Text', lawRef(d)), L('Rechtsquellenverzeichnis', `${d.title} (${post(d.shortTitle, ', ')}${lawAbbr(d)}) vom ${dLong(d.date)}, ${lawColl(d)}.`)] };
        case 'bge': return { note: legal, out: [TX('Im Text', `(${bgeRef(d)}${erw(d)})`)] };
        case 'decision': return { note: legal, out: [TX('Im Text', `(Urteil des ${gen(d.court || 'Bundesgericht')} ${d.docket} vom ${dLong(d.date)}${erw(d, ', ')})`)] };
        case 'intl': return { note: legal, out: [TX('Im Text', `(Urteil ${d.court} ${d.parties} (Nr. ${d.number}) vom ${dLong(d.date)}${pre(', § ', d.para)})`)] };
        case 'botschaft': return { note: legal, out: [TX('Im Text', `(Schweizerischer Bundesrat, ${yearOf(d.date)}${d.pin ? `, ${d.pinType} ${d.pin}` : ''})`),
          L('Literaturverzeichnis', `Schweizerischer Bundesrat. (${yearOf(d.date)}). <i>${d.title}</i> (${bblRef(d)}).`)] };
        case 'bulletin': return { note: legal, out: [TX('Im Text', `(AB ${d.year} ${d.council} ${d.page})`)] };
        case 'book': {
          const who = A.length ? names(A) : names(E) + ' (Hrsg.).';
          return { out: [TX('Im Text', inText(A.length ? A : E, d.year, pinText(d))),
            L('Literaturverzeichnis', `${who} (${d.year}). <i>${d.title}${pre(': ', d.subtitle)}</i>${aufl ? ` (${aufl})` : ''}.${pre(' ', d.publisher && d.publisher + '.')}${link}`)] };
        }
        case 'commentary': return { note: 'Kommentare sind in APA nicht geregelt – als Buchbeitrag gebildet.', out: [
          TX('Im Text', inText(A, d.year, `Art. ${d.pinArt} ${d.pinType || 'N'} ${d.pin}`)),
          L('Literaturverzeichnis', `${names(A)} (${d.year}). ${d.articles}. In ${edNames(E)} (Hrsg.), <i>${d.title}</i>${aufl ? ` (${aufl})` : ''}.${pre(' ', d.publisher && d.publisher + '.')}`)] };
        case 'chapter': return { out: [TX('Im Text', inText(A, d.year, pinText(d))),
          L('Literaturverzeichnis', `${names(A)} (${d.year}). ${d.title}. In ${edNames(E)} (Hrsg.), <i>${d.fs ? 'Festschrift für ' + d.fs : d.bookTitle}</i> (${post(aufl, ', ')}S. ${d.pageFrom}–${d.pageTo}).${pre(' ', d.publisher && d.publisher + '.')}${link}`)] };
        case 'article': return { out: [TX('Im Text', inText(A, d.year, pinText(d))),
          L('Literaturverzeichnis', `${names(A)} (${d.year}). ${d.title}. <i>${d.journal}</i>${pre(', ', d.vol && '<i>' + d.vol + '</i>')}${pre('', d.issue && '(' + d.issue + ')')}, ${d.pageFrom}–${d.pageTo}.${link}`)] };
        case 'web': return { out: [TX('Im Text', inText(A, yearOf(d.date) || 'o.\u00a0J.', d.pin)),
          L('Literaturverzeichnis', `${names(A)}${A.length && !A[A.length - 1].first ? '.' : ''} (${dApa(d.date)}). <i>${d.title}</i>.${pre(' ', d.site && d.site + '.')} ${d.url}`)] };
        case 'newspaper': return { out: [TX('Im Text', inText(A, yearOf(d.date), pre('S. ', d.page))),
          L('Literaturverzeichnis', `${names(A)} (${dApa(d.date)}). ${d.title}. <i>${d.paper}</i>${pre(', S. ', d.page)}.${link}`)] };
      }
    }
  };

  // 5) Universität Bern – Formalia-Kompendium (Tschentscher)
  STYLES['unibe'] = {
    label: 'Universität Bern (Formalia-Kompendium)',
    source: 'A. Tschentscher, Formalia-Kompendium, Universität Bern, Stand Mai 2015',
    url: 'https://www.servat.unibe.ch/jurisprudentia/lit/formalia2015.pdf',
    render(type, d) {
      const A = people(d.authors), E = people(d.editors);
      const listNames = ps => sc(cap(ps.map(p => lastFirst(p).toUpperCase()), 3, 'U.A.').join('/'));
      const fnNames = ps => sc(ps.map(p => (p.first ? initials(p.first, '') + ' ' : '') + p.last.toUpperCase()).join('/'));
      const shortNames = ps => sc(ps.map(p => p.last.toUpperCase()).join('/'));
      const eds = ps => cap(ps.map(firstLast), 2, 'u.a.').join('/') + ' (Hrsg.)';
      const places = s => { const p = String(s || '').split('/'); return p.length > 2 ? p[0] + ' u.a.' : p.join('/'); };
      const aufl = post(hasEd(d.edition) && ed(d.edition, 'Aufl.'), ', ');
      const kurz = d.zit || String(d.title || '').split(/\s+/).slice(0, 2).join(' ');
      const folge = ps => FNt('Weitere Zitate (Fussnote)', `${shortNames(ps)}, ${kurz} (Fn. ${d.fn || '…'}), ${pinText(d)}`);
      const analog = 'Im Formalia-Kompendium nicht geregelt – analog gebildet.';
      switch (type) {
        case 'law': return { out: [TX('Im Text, in Klammern', `(${lawRef(d)})`),
          FNt('Erstnennung ohne Abkürzungsverzeichnis (Fussnote)', `${kindDate(d.title, dNum(d.date))} (${post(d.shortTitle, ', ')}${lawAbbr(d)}, ${lawColl(d)})`)] };
        case 'bge': return { out: [FNt('Fussnote', bgeRef(d) + erw(d) + pre(' S. ', d.pinPage) + pre(' – ', d.name))] };
        case 'decision': return { out: [FNt('Fussnote', `Urteil des ${gen(d.court || 'Bundesgericht')} ${d.docket} vom ${dNum(d.date)}${erw(d, ', ')}`
          + (d.journal ? `, in: ${d.journal} ${d.jYear}${pre(', Nr. ', d.jNr)}, S. ${d.jPage}` : ''))] };
        case 'intl': return d.report
          ? { out: [FNt('Fussnote', `${d.court} ${d.report} – ${d.parties} (${dNum(d.date)})${pre(', Rn. ', d.para)}`)] }
          : { note: analog, out: [FNt('Fussnote', `${d.court}, ${d.parties}, Nr. ${d.number} vom ${dNum(d.date)}${pre(', Rn. ', d.para)}`)] };
        case 'botschaft': return { note: analog, out: [FNt('Fussnote', `${d.title} vom ${dNum(d.date)}, ${bblRef(d)}${d.pin ? ` (${d.pinType} ${d.pin})` : ''}`),
          L('Materialienverzeichnis', `${d.title} vom ${dNum(d.date)}, ${bblRef(d)}.`)] };
        case 'bulletin': return { note: analog, out: [FNt('Fussnote', `AB ${d.year} ${d.council} ${d.page}`)] };
        case 'book': {
          const ps = A.length ? A : E;
          return { out: [
            FNt('Erstzitat (Fussnote)', `${fnNames(ps)}, ${d.title}${pre('. ', d.subtitle)}, ${hasEd(d.edition) ? ed(d.edition, 'Aufl.') + ' ' : ''}${d.year}${pre(', ', pinText(d))}`),
            folge(ps),
            L('Literaturverzeichnis', `${A.length ? listNames(A) : listNames(E) + ' (Hrsg.)'}, ${d.title}${pre('. ', d.subtitle)}${pre(', Band ', d.volume)}, ${aufl}${places(d.places)}${pre(', ', d.publisher)} ${d.year}.${d.zit ? ` [zitiert: ${d.zit}]` : ''}`)] };
        }
        case 'commentary': return { note: 'Die Fussnote ist im Kompendium nicht geregelt – übliche Kommentar-Kurzform.', out: [
          FNt('Fussnote', `${post(d.abbr, '-')}${shortNames(A)}, Art. ${d.pinArt} ${d.pinType || 'N'} ${d.pin}`),
          L('Literaturverzeichnis', `${listNames(A)}, ${d.articles}, in: ${eds(E)}, ${d.title}${pre(', Band ', d.volume)}, ${aufl}${places(d.places)} ${d.year}.`)] };
        case 'chapter': return { out: [
          FNt('Erstzitat (Fussnote)', `${fnNames(A)}, ${d.title}, in: ${d.fs ? 'FS ' + d.fs.split(/\s+/).pop() : d.bookTitle}, ${d.year}, S. ${d.pageFrom}${d.pin ? ` (${pinText(d, true)})` : ''}`),
          folge(A),
          L('Literaturverzeichnis', `${listNames(A)}, ${d.title}, in: ${eds(E)}, ${d.fs ? 'FS ' + d.fs : d.bookTitle}, ${aufl}${places(d.places)} ${d.year}, S. ${d.pageFrom}-${d.pageTo}.`)] };
        case 'article': {
          const src = d.vol ? `${d.journal} ${d.vol} (${d.year})` : `${d.journal} ${d.year}`;
          return { out: [
            FNt('Erstzitat (Fussnote)', `${fnNames(A)}, ${d.title}, in: ${src}, S. ${d.pageFrom}${d.pin ? ` (${pinText(d, true)})` : ''}`),
            folge(A),
            L('Literaturverzeichnis', `${listNames(A)}, ${d.title}, in: ${src}, S. ${d.pageFrom}-${d.pageTo}.`)] };
        }
        case 'web': return { note: 'Internetquellen nur, wenn kein gedrucktes Werk verfügbar ist (Kompendium V.2).', out: [
          FNt('Fussnote', j(A.length && fnNames(A), d.title, `&lt;${d.url}&gt;`) + (d.accessed ? ` (besucht am ${dNum(d.accessed)})` : ''))] };
        case 'newspaper': return { note: analog, out: [FNt('Fussnote', j(fnNames(A), d.title, `${d.paper} vom ${dNum(d.date)}`, d.page && 'S. ' + d.page))] };
      }
    }
  };

  // 6) Zeitschriftenstil nach Forstmoser/Ogorek/Schindler (Richtlinien sic!, legalis.ch 2025)
  STYLES['legalis'] = {
    label: 'Forstmoser/Ogorek/Schindler (Zeitschrift sic!)',
    source: 'Richtlinien für die formelle Gestaltung von Beiträgen, sic!/legalis.ch, 2025 – gestützt auf Forstmoser/Ogorek/Schindler, Juristisches Arbeiten',
    url: 'https://www.legalis.ch/wp-content/uploads/RL_Beitraege_2025-angepasst-DE-1.pdf',
    render(type, d) {
      const A = people(d.authors), E = people(d.editors);
      const full = ps => ps.map(p => p.first ? `${initials(p.first, ' ')} ${sc(p.last.toUpperCase())}` : sc(p.last.toUpperCase())).join('/');
      const kurz = (ps, p) => `${sc(surnames(ps).toUpperCase())} (Fn. ${d.fn || '…'}), ${p}`;
      const eds = ps => ps.map(p => initLast(p, ' ')).join('/') + ' (Hg.)';
      const at = d.pin ? pinText(d, true) : d.pageFrom + ' ff.';      // Fundstelle ohne «S.»
      switch (type) {
        case 'law': return { out: [TX('Im Text oder in der Fussnote', lawRef(d)),
          ...(d.fundstelle ? [FNt('Vollzitat (EU-/ausländische Erlasse)', `${d.art ? `Art. ${d.art} des ` : ''}${d.title} vom ${dLong(d.date)}, ${d.fundstelle}`)] : [])] };
        case 'bge': return { out: [FNt('Fussnote', `${bgeRef(d)} ff.${erw(d)}`)] };
        case 'decision': {
          const kw = d.name ? `, «${d.name}»` : '';
          if (d.journal) return { out: [FNt('Fussnote', `${d.journal === 'Pra' ? '' : d.courtAbbr + ', '}${d.journal} ${d.jYear}, ${d.jPage} ff.${erw(d)}${kw}`)] };
          return { out: [FNt('Fussnote', `${d.courtAbbr || 'BGer'} vom ${dLong(d.date)}, ${d.docket}${erw(d, ', ')}${kw}`)] };
        }
        case 'intl': return { out: [FNt('Fussnote', `${d.court} vom ${dLong(d.date)}, ${d.number}${d.parties ? `, «${d.parties}»` : ''}${pre(', Rz. ', d.para)}`)] };
        case 'botschaft': {
          const page = d.pin && d.pinType === 'S.' ? d.pin : d.bblPage;
          const ref = +d.bblYear < 1998 ? `BBl ${d.bblYear}${romanVol(d.bblVol)} ${page}` : `BBl ${d.bblYear}, ${page}`;
          return { out: [FNt('Fussnote', ref + (d.pin && d.pinType === 'Ziff.' ? ', Ziff. ' + d.pin : ''))] };
        }
        case 'bulletin': return { out: [FNt('Fussnote', `Amtl. Bull. ${d.council === 'N' ? 'NR' : 'SR'} ${d.year} ${d.page}`)] };
        case 'book': return { out: [
          FNt('Vollzitat (erste Fussnote)', j(full(A.length ? A : E), d.title + pre('. ', d.subtitle), hasEd(d.edition) && ed(d.edition, 'Aufl.'), `${firstPlace(d.places)} ${d.year}`, pinText(d, true))),
          FNt('Kurzzitat (weitere Fussnoten)', kurz(A.length ? A : E, pinText(d, true)))] };
        case 'commentary': {
          const fund = `${post(d.pinLaw, ' ')}${d.pinArt} ${d.pinType || 'N'} ${d.pin}`;
          return { out: [
            FNt('Vollzitat (erste Fussnote)', j(full(A), `in: ${eds(E)}`, d.title + pre(' ', d.volume), `${firstPlace(d.places)} ${d.year}`, fund)),
            FNt('Kurzzitat (weitere Fussnoten)', kurz(A, fund))] };
        }
        case 'chapter': return { out: [
          FNt('Vollzitat (erste Fussnote)', j(full(A), d.title, d.fs ? 'in: FS ' + d.fs : `in: ${eds(E)}`, !d.fs && d.bookTitle, `${firstPlace(d.places)} ${d.year}`, at)),
          FNt('Kurzzitat (weitere Fussnoten)', kurz(A, at))] };
        case 'article': return { out: [
          FNt('Vollzitat (erste Fussnote)', j(full(A), d.title, `${d.journal} ${d.issue && +d.year === new Date().getFullYear() ? d.issue + '/' : ''}${d.year}`, at)),
          FNt('Kurzzitat (weitere Fussnoten)', kurz(A, at))] };
        case 'web': return { out: [FNt('Fussnote', j(A.length && full(A), d.title, `&lt;${d.url}&gt;`) + (d.accessed ? ` (${dMonth(d.accessed)})` : ''))] };
        case 'newspaper': return { note: 'In den Richtlinien nicht geregelt – analog zu Zeitschriften gebildet.', out: [
          FNt('Fussnote', j(full(A), d.title, `${d.paper} vom ${dLong(d.date)}`, d.page))] };
      }
    }
  };

  // 7) Bundeskanzlei – Schreibweisungen (amtliche Veröffentlichungen AS/BBl/SR/BGE)
  STYLES['bk'] = {
    label: 'Bundeskanzlei (AS, BBl, SR, BGE)',
    source: 'Schreibweisungen der Bundeskanzlei, Ziff. 7.2 (Version vom 22.2.2024)',
    url: 'https://www.bk.admin.ch/dam/de/sd-web/iC-Kk2ViyoHH/20211105_SW_neue%20Zitierregeln%20f%C3%BCr%20AS%20und%20BBl.pdf',
    render(type, d) {
      switch (type) {
        case 'law': return { note: 'Die Titelform «Bundesgesetz vom … über …» folgt der Praxis des Bundes; die Schreibweisungen regeln hier nur die SR-Angabe.', out: [
          FNt('Fussnote', `${kindDate(d.title, dLong(d.date))} (${post(d.shortTitle, ', ')}${lawAbbr(d)}; SR ${b(d.sr)})`),
          TX('Im Fliesstext (Klammerverweis)', `<i>(SR ${d.sr})</i>`)] };
        case 'bge': return { out: [FNt('Fussnote', `BGE ${b(`${d.vol} ${d.part} ${d.page}`)}${erw(d)}`), TX('Im Fliesstext (Klammerverweis)', `<i>(${bgeRef(d)})</i>`)] };
        case 'botschaft': {
          const y = +d.bblYear < 1998 ? `${b(d.bblYear)}${romanVol(d.bblVol)}` : b(d.bblYear);
          const pin = d.pin ? ` ${d.pinType} ${d.pin}` : '';
          return { out: [FNt('Fussnote', `BBl ${y} ${d.bblPage}${pin}`), TX('Im Fliesstext (Klammerverweis)', `<i>(${bblRef(d)}${pin})</i>`)] };
        }
        default: return { note: 'Die Schreibweisungen der Bundeskanzlei regeln nur amtliche Veröffentlichungen (AS, BBl, SR, BGE).', out: [] };
      }
    }
  };

  // ---------- Öffentliche API ----------
  function format(styleKey, type, data, opt = {}) {
    const d = {};
    for (const t in TYPES) for (const f of TYPES[t].fields) d[f.key] = f.kind === 'check' ? false : '';   // leere Felder statt «undefined»
    for (const k in data) d[k] = typeof data[k] === 'string' ? esc(data[k].trim()) : data[k];  // alle Eingaben escapen (Bookmarklet-Import!)
    const r = STYLES[styleKey].render(type, d, opt) || { out: [] };
    r.out = r.out.map(x => {
      let h = x.html.replace(/\s+,/g, ',').replace(/ {2,}/g, ' ').trim().replace(/,((?:<\/[a-z]+>)*)$/, '$1');   // leere Fundstelle: kein «,.» am Ende
      if (x.kind === 'fn') {
        if (opt.vgl) h = 'Vgl. ' + h;
        h = h.replace(/^((?:<[^>]+>)*)([a-zäöü])/, (m, t, c) => t + c.toUpperCase());   // Fussnote beginnt gross …
        if (!/\.(<\/[a-z]+>)*$/.test(h)) h += '.';                                       // … und endet mit einem Punkt
      }
      if (x.kind === 'text' && opt.vgl && h[0] === '(' && !h.startsWith('(vgl.')) h = '(vgl. ' + h.slice(1);
      return Object.assign({}, x, { html: h });
    });
    return r;
  }
  const toText = html => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&');

  // ---------- Import (Bookmarklet / markierter Text) ----------
  // Abkürzungen häufiger Bundeserlasse nach SR-Nr. (Fedlex nennt die Abkürzung nicht im Seitentitel)
  const SR_ABBR = { '101': 'BV', '210': 'ZGB', '220': 'OR', '311.0': 'StGB', '312.0': 'StPO', '272': 'ZPO', '281.1': 'SchKG',
    '173.110': 'BGG', '172.021': 'VwVG', '173.32': 'VGG', '235.1': 'DSG', '642.11': 'DBG', '822.11': 'ArG', '151.1': 'GlG',
    '0.101': 'EMRK', '231.1': 'URG', '232.11': 'MSchG', '232.14': 'PatG', '241': 'UWG', '251': 'KG', '291': 'IPRG',
    '830.1': 'ATSG', '831.10': 'AHVG', '832.10': 'KVG', '221.229.1': 'VVG', '221.301': 'FusG', '952.0': 'BankG',
    '950.1': 'FIDLEG', '954.1': 'FINIG', '958.1': 'FinfraG', '142.20': 'AIG', '142.31': 'AsylG', '837.0': 'AVIG',
    '831.40': 'BVG', '832.20': 'UVG', '211.412.11': 'BGBB', '221.213.2': 'LPG', '944.2': 'PrHG', '814.01': 'USG', '700': 'RPG' };

  function parseDateDe(s) {
    const m = /(\d{1,2})\.\s*([A-Za-zäöüÄÖÜ]+)\s+(\d{4})/.exec(s || '');
    if (m && MONATE.includes(m[2])) return `${m[3]}-${String(MONATE.indexOf(m[2]) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    const n = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(s || '');
    return n ? `${n[3]}-${n[2].padStart(2, '0')}-${n[1].padStart(2, '0')}` : '';
  }
  const today = () => new Date().toISOString().slice(0, 10);

  // Erkennt BGE, Verfahrensnummern und Gesetzesartikel in markiertem Text
  function parseText(s) {
    s = String(s || '');
    let m = /BGE\s+(\d{1,3})\s+(Ia|Ib|I|II|III|IV|V)\s+(\d+)(?:\s+ff\.)?(?:\s+E\.\s*([\d.]+[a-z]?))?(?:\s+S\.\s*(\d+))?/.exec(s);
    if (m) return { type: 'bge', data: { vol: m[1], part: m[2], page: m[3], erw: m[4] || '', pinPage: m[5] || '' } };
    m = /\b(\d{1,2}[A-Z]{1,2}[_.]\d{1,4}\/\d{4})\b/.exec(s);
    if (m) return { type: 'decision', data: { court: 'Bundesgericht', courtAbbr: 'BGer', docket: m[1], date: parseDateDe(s) } };
    m = /\b([A-F]-\d{1,5}\/\d{4})\b/.exec(s);
    if (m) return { type: 'decision', data: { court: 'Bundesverwaltungsgericht', courtAbbr: 'BVGer', docket: m[1], date: parseDateDe(s) } };
    m = /(Art\.|§)\s*(\d+[a-z]*)(?:\s+Abs\.\s*(\d+\w*))?(?:\s+Ziff\.\s*(\d+))?(?:\s+(?:lit\.|Bst\.)\s*([a-z]+))?(?:\s+Satz\s+(\d+))?(?:\s+([a-zA-ZÄÖÜäöü]*[A-ZÄÖÜ][\w-]*))?/.exec(s);
    if (m) return { type: 'law', data: { para: m[1] === '§', art: m[2], abs: m[3] || '', ziff: m[4] || '', lit: m[5] || '', satz: m[6] || '', abbr: m[7] || '' } };
    return null;
  }

  // p: { u: Seiten-URL, t: document.title, s: markierter Text, m: JSON der citation_*/og:-Metadaten }
  function parseImport(p) {
    const u = String(p.u || ''), t = String(p.t || '').replace(/\s*\|\s*Fedlex\s*$/, ''), s = String(p.s || '');
    let meta = {};
    try { meta = JSON.parse(p.m || '{}'); } catch (e) { meta = {}; }   // fehlerhafte Metadaten: ohne weiter
    const m1 = k => (meta[k] || [])[0] || '';
    const sel = parseText(s);
    // Bundesgericht (search.bger.ch / bger.ch): Dokument-ID steht in der URL
    const dec = /(?:highlight_docid|docid)=([^&#]+)/.exec(u);
    if (dec) {
      const id = decodeURIComponent(dec[1]);
      let m = /atf:\/\/(\d+)-([IV]+[ab]?)-(\d+)/.exec(id);
      if (m) return { type: 'bge', data: { vol: m[1], part: m[2], page: m[3], erw: sel && sel.type === 'bge' ? sel.data.erw : '' } };
      m = /aza:\/\/(\d{2})-(\d{2})-(\d{4})-(\d{1,2}[A-Z]{1,2})[_.-](\d+)-(\d{4})/.exec(id);
      if (m) return { type: 'decision', data: { court: 'Bundesgericht', courtAbbr: 'BGer', date: `${m[3]}-${m[2]}-${m[1]}`, docket: `${m[4]}_${m[5]}/${m[6]}` } };
    }
    // Fedlex: «SR 220 - Bundesgesetz vom 30. März 1911 betreffend … | Fedlex»
    let m = /^SR\s+([\d.]+)\s+-\s+(.+)$/.exec(t);
    if (m) {
      const sr = m[1], full = m[2], dm = /\s+vom\s+(\d{1,2}\.\s*\S+\s+\d{4})/.exec(full);
      const data = { title: dm ? full.replace(dm[0], '') : full, sr, date: dm ? parseDateDe(dm[1]) : '', abbr: SR_ABBR[sr] || '', collection: 'SR' };
      if (sel && sel.type === 'law') Object.assign(data, sel.data, { abbr: sel.data.abbr || data.abbr });
      return { type: 'law', data };
    }
    m = /^BBl\s+(\d{4})\s+(\d+)\s+-\s+(.+)$/.exec(t);
    if (m) return { type: 'botschaft', data: { bblYear: m[1], bblPage: m[2], title: m[3] } };
    if (sel) return sel;
    // Wissenschaftliche Verlage (Google-Scholar-Metadaten) und übrige Webseiten
    const authors = (meta.citation_author || []).map(a => a.includes(',') ? a : a.replace(/^(.*)\s+(\S+)$/, '$2, $1')).join('; ');
    const year = (m1('citation_publication_date') || m1('citation_date')).slice(0, 4);
    if (m1('citation_journal_title')) return { type: 'article', data: { authors, title: m1('citation_title'), journal: m1('citation_journal_abbrev') || m1('citation_journal_title'), year, vol: m1('citation_volume'), issue: m1('citation_issue'), pageFrom: m1('citation_firstpage'), pageTo: m1('citation_lastpage'), url: m1('citation_doi') ? 'https://doi.org/' + m1('citation_doi') : u } };
    if (m1('citation_title') && m1('citation_publisher')) return { type: 'book', data: { authors, title: m1('citation_title'), year, publisher: m1('citation_publisher'), url: u } };
    return { type: 'web', data: { authors: authors || m1('author'), title: m1('citation_title') || m1('og:title') || t, site: m1('og:site_name'), date: (m1('article:published_time') || '').slice(0, 10), url: u, accessed: today() } };
  }

  // Bookmarklet: sammelt nur URL, Titel, Markierung und Metadaten; ausgewertet wird auf dieser Seite.
  function bookmarklet(base) {
    const src = `(function(){var m={};document.querySelectorAll('meta[name^="citation_"],meta[property^="og:"],meta[property^="article:"],meta[name="author"]').forEach(function(e){var k=e.getAttribute('name')||e.getAttribute('property');(m[k]=m[k]||[]).push(e.content)});var p=new URLSearchParams({u:location.href,t:document.title,s:String(getSelection()).slice(0,2000),m:JSON.stringify(m).slice(0,6000)});window.open(${JSON.stringify(base)}+'#'+p.toString(),'_blank')})()`;
    return 'javascript:' + encodeURIComponent(src);
  }

  const api = { STYLES, TYPES, format, toText, parseImport, parseText, bookmarklet, people, initials };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Cite = api;
})(this);
