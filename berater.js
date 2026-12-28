// Regierungsberater: beantwortet „Was sollte ich in dieser Runde tun?“, ordnet Meldungen, beschreibt jeden Bereich gleich und führt durch die ersten Runden.
// Alles hier liest nur den Spielstand. Stufe und Einführung ändern Anzeige und Hilfe, nie die Spielregeln.
// Zustand: S.stufe (einsteiger, fortgeschritten, experte), S.tut (Einführung: s Schritt, m Merker, weg übersprungen)
const LEVEL = {
  einsteiger: { n: "Einsteiger", t: "Empfehlungen Schritt für Schritt, einfache Übersichten und Erklärungen. Minister kümmern sich um Verkehr, Forschung und Gesellschaft.", verw: "teil", rat: 3 },
  fortgeschritten: { n: "Fortgeschritten", t: "Alle wichtigen Bereiche mit genauen Angaben. Du entscheidest selbst, was du an Minister abgibst.", rat: 4 },
  experte: { n: "Experte", t: "Alle Werte, alle Seiten, keine Erklärungen. Du steuerst alles von Hand.", verw: "hand", rat: 5 },
};
const stufeVon = S => LEVEL[S?.stufe] ? S.stufe : "fortgeschritten";
function stufeSetzen(S, k, verw = true) { if (!LEVEL[k]) return ""; S.stufe = k; if (verw && LEVEL[k].verw) { verwSetzen(S, LEVEL[k].verw); if (k === "einsteiger") for (const x of ["trupp", "handel"]) autoSetz(S, x, "an", 0); } return `Stufe ${LEVEL[k].n}${verw && LEVEL[k].verw ? `, ${VERW[LEVEL[k].verw].n.toLowerCase()}` : ""}`; }

// --- Wie lange dauert eine Maßnahme? ---
function dauerText(S, a) {
  if (a.art === "projekt" && PROJEKT[a.typ]) return rundenText(S, bauDauer(S, a.typ));
  if (provArt(a)) { const G = provGeld(S, a); return G.d ? rundenText(S, G.d * (G.n || 1) / Math.max(.2, provTempo(S, a))) : "1 Runde"; }
  if (a.art === "strat" && a.name?.startsWith("tech:")) { const M = techM(a.name.slice(5)); return M ? techRund(S, S.ich, M) : "1 Runde"; }
  if (a.art === "vorhaben") return "Ab nächster Runde, auf Dauer"; return "1 Runde";
}
// Warum eine Meldung wichtig ist und was die Lösung bringt. Schlüssel ist der Anfang der Meldungsnummer
const WARUM = {
  front: "Ohne Truppen kann der Gegner diese Provinz fast kampflos nehmen.",
  veraltet: "Altes Gerät kämpft schwächer. Beim Umrüsten bekommen vorhandene Einheiten die neue Stufe.",
  bfall: "Wer Verbündete im Stich lässt, verliert Vertrauen bei allen anderen.",
  ws: "Ohne Material dauern Aufträge länger und blockieren den Platz.",
  vers: "Truppen ohne Nachschub verlieren Kampfkraft und kommen langsamer voran.",
  stau: "Zu viele Truppen an einem Ort hungern. Verteilt bekommen alle genug und bleiben trotzdem an der Front.",
  stur: "Jeder gescheiterte Angriff kostet Einheiten und Kraft. Lass die Verbände erst ausruhen, oder such ein schwächeres Ziel.",
  zust: "Müde Verbände kämpfen schlechter. Mit Nachschub und Ruhe erholen sie sich.",
  hf: "Bestehst du, gewinnt deine Regierung Ansehen und Einflusspunkte. Verfehlst du sie, verliert sie etwas Ansehen.", roh: "Ohne Nachschub arbeiten Fabriken langsamer und Truppen verlieren Kampfkraft.", vertrag: "Läuft er aus, fehlt dir die Ware oder die Einnahme.", proj: "Solange der Grund bleibt, zahlst du länger und wartest auf die Wirkung.", bau: "Alte Bauten leisten weniger und kosten trotzdem Unterhalt.",
  exil: "Befreist du oder ein Verbündeter deine Hauptstadt, kehrt die Regierung zurück. In deinen übrigen Provinzen kannst du weiter bauen und Truppen ausbilden.",
  amt: "Ohne Leitung bleiben die Aufgaben des Ministeriums liegen.", bel: "Unbeliebte Minister drücken die Zustimmung zur ganzen Regierung.", fziel: "Deine Forscher warten auf ein Ziel. Das erste Projekt bezahlt das Forschungsbudget.", fplatz: "Freie Forscher bringen nichts. Ein weiteres Projekt läuft nebenher.",
  ep: "Einfluss macht Verträge und Bündnisse leichter.", ruestlast: "Zu viel Rüstung treibt die Preise und bremst die Betriebe.", inv: "Ohne private Investitionen wächst die Wirtschaft kaum.", kmoral: "Bei schlechter Stimmung treten Minister zurück.", streik: "Jeder Streiktag kostet Produktion.",
  zufr: "Unzufriedene Menschen streiken und wählen die Regierung ab.", stab: "Fällt die Stabilität weiter, droht ein Umsturz.", wahl: "Vor der Wahl zählt die Stimmung im Land.", schuld: "Zinsen fressen den Haushalt, und Geldgeber verlieren das Vertrauen.", infl: "Steigende Preise machen die Menschen ärmer.",
  ang: "Ohne Antwort verfällt das Angebot, und die Beziehung leidet.", anf: "Neue Partner machen dein Bündnis stärker.", deal: "Ein Angebot kostet nichts, wenn du es ablehnst.", krieg: "Allein kannst du diese Grenze kaum halten.", gefahr: "Reden ist billiger als ein Krieg.", reg: "Wächst der Wunsch weiter, kann sich die Provinz abspalten.",
  antr: "Deine Stimme entscheidet mit.", orgein: "Mitglieder profitieren voneinander, zahlen aber Beiträge.", jahr: "Du siehst, welche Entscheidungen sich gelohnt haben.", ex: "Gute Fachleute beschleunigen Forschung und Projekte.", exv: "Ohne neuen Vertrag geht das Wissen verloren.", auf: "Der Minister schafft die Vorgabe nicht.", weg: "Bis zum Sieg fehlt nur noch Zeit.",
};
const bessereLaune = S => ["Startet ein Programm: Familienhilfe", "Startet ein Programm: Gesundheitswesen", "Startet ein Programm: Wohnungsbau", "Hebt die Moral mit einer Rundfunkrede"];
const LOESUNG = {   // Meldung → Befehle, der erste mögliche wird vorgeschlagen
  roh: (S, x) => x.zu.k ? [`Deckt den Fehlbedarf an ${rohDat(x.zu.k)}`, "Deckt alle Fehlmengen", ...(RATION[x.zu.k] ? [staatText("rat", x.zu.k + "_an")] : [])] : ["Deckt alle Fehlmengen", "Rationiert Lebensmittel", "Rationiert Treibstoff"], amt: () => ["Besetzt alle freien Ministerien"], bel: (S, x) => [`Besetzt das Ministerium für ${AMT[x.id.slice(4)]} neu`],
  zufr: bessereLaune, streik: bessereLaune, wahl: bessereLaune, stab: S => ["Hebt die Moral mit einer Rundfunkrede", ...bessereLaune(S)], schuld: S => [...(S.w[S.ich].gold > kennzahlen(S, S.ich).bip * .06 ? ["Tilgt Schulden in Höhe von 2 %"] : []), "Erhöht die Einkommensteuer um 2 Punkte"],
  ruestlast: () => ["Gebt dem zivilen Aufbau Vorrang vor der Rüstung"], inv: () => ["Fördert private Betriebe mit Zuschüssen von 1 %"], fziel: S => forschTexte(S), fplatz: S => forschTexte(S), krieg: () => ["Befestigt die Grenzen und schanzt euch ein"],
};
const forschTexte = S => techRat(S).slice(0, 4).map(M => `Erforscht gezielt ${M[4]}`);
// Ein Vorschlag mit Wirkung, Kosten und Dauer, oder null, wenn er gerade nicht geht
function ratZeile(S, t) {
  const D = deute(S, t); if (D.unklar || !D.aktionen.length || D.aktionen.every(a => erledigt(S, a))) return null; const P = pruefeListe(S, D.aktionen); if (!P.some(q => q.ok)) return null;
  const a = P.find(q => q.ok).a, K = satzKosten(S, D); return { plan: t, a, wirkung: wirkung(S, a) || "Wirkt mit dem Rundenabschluss", kosten: K.kurz || "kostenlos", mehr: K.lang, runden: (m => m ? rundenText(S, +m[1]) : dauerText(S, a))(/fertig in (\d+) Monat/.exec(wirkung(S, a) || "")) };
}
const gruppeVon = g => g >= 60 ? "krit" : g >= 30 ? "handlung" : "chance";
const CHANCE = new Set(["ep", "deal", "ex", "fplatz", "orgein", "weg", "anf"]), INFO = new Set(["jahr"]);
const sorteVon = x => { const k = x.id.split(":")[0]; return INFO.has(k) ? "info" : CHANCE.has(k) ? "chance" : gruppeVon(x.g) === "chance" ? "handlung" : gruppeVon(x.g); };
// Drei bis fünf Empfehlungen, das Dringendste zuerst
function beraterRat(S, n = LEVEL[stufeVon(S)].rat) {
  const ich = S.ich, o = []; if (!S.n[ich].lebt) return o; const da = new Set(), nimm = (g, id, titel, warum, T, zu, knopf, sorte) => {
    for (const t of T || []) { if (da.has(t)) continue; const z = ratZeile(S, t); if (z) { da.add(t); o.push({ g, id, sorte, titel, warum, ...z }); return true; } }
    if (zu) { o.push({ g, id, sorte, titel, warum, zu, knopf, wirkung: "", kosten: "", runden: "" }); return true; } return false;
  };
  for (const x of warnungen(S, 30)) { const k = x.id.split(":")[0]; if (k === "jahr" || k === "ep") continue; nimm(x.g, x.id, x.t, WARUM[k] || "", LOESUNG[k]?.(S, x), x.zu.plan ? null : x.zu, x.knopf, sorteVon(x)); }
  if (S.n[ich].exil) return o.slice(0, n);
  const K = kopfzahlen(S), frei = wsLinien(S, ich).geb - [...wsLaeuft(S)].filter(q => wsBahn(q) === "geb").length;
  if (K.saldo < 0 && K.gold < -K.saldo * 48 && !o.some(x => x.id === "schuld")) nimm(K.gold < -K.saldo * 12 ? 59 : 35, "defizit", `Der Staat gibt ${fmtGeld(-K.saldo)} im Monat mehr aus, als er einnimmt.`, `Dein Vermögen reicht so noch etwa ${monZahl(Math.max(0, K.gold / -K.saldo))}.`, ["Erhöht die Einkommensteuer um 2 Punkte", "Erhöht die Verbrauchssteuer um 2 Punkte"], null, "", "handlung");
  const schwach = Object.keys(S.kab || {}).filter(a => S.kab[a] && koennen(S.kab[a], a) < 45).sort((a, b) => koennen(S.kab[a], a) - koennen(S.kab[b], b))[0];
  if (schwach && !o.some(x => x.id === "bel:" + schwach)) nimm(33, "schwach:" + schwach, `${S.kab[schwach].name} ist für ${AMT[schwach]} wenig geeignet.`, `Können ${Math.round(koennen(S.kab[schwach], schwach))} von 100. Der ganze Bereich arbeitet dadurch schlechter.`, [`Besetzt das Ministerium für ${AMT[schwach]} neu`], null, "", "handlung");
  if (frei > 0) nimm(27, "bauplatz", frei > 1 ? `${frei} Bautrupps haben nichts zu tun.` : "Ein Bautrupp hat nichts zu tun.", "Gebäude stärken eine Provinz auf Dauer. Dieser Ort bringt gerade am meisten für sein Geld.", bauVorschlaege(S, 4).map(b => bautText(b.k, b.i)), null, "", "chance");
  for (const r of rat(S)) if (r.b && r.amt !== "verteidigung" && !/^Senkt/.test(r.b)) nimm(12 + ({ aussen: 8, bildung: 5, wirtschaft: 4 }[r.amt] || 0) - (r.sicher === "unsicher" ? 6 : 0), "rat:" + r.amt, r.t, `Rat von ${S.kab[r.amt]?.name || "deinem Kabinett"}, ${AMT[r.amt]}, ${r.sicher || ""}.`.replace(", .", "."), [r.b], null, "", "chance");
  if (S.n[ich].heer < heerGrenze(S, ich) * .8 && kapazitaet(S, ich).kas) nimm(8, "ausbildung", "In den Kasernen ist Platz für neue Truppen.", "Infanterie ist günstig und schützt deine Grenzen.", ["Stellt 1 Infanterie auf"], null, "", "chance");
  return o.sort((a, b) => b.g - a.g).slice(0, n);
}

// Ein Ziel statt eines Befehls, etwa „Bekämpft die Inflation“: Der Stab nennt die Ursachen und Maßnahmen, die gerade gehen
const ZIELWORT = [
  ["infl", / (inflation|teuerung|preisanstieg|preissteigerung\w*|(steigende\w*|hohe\w*) preise|preise) /], ["alo", / (arbeitslos\w*|arbeitsplaetze|jobs|beschaeftigung) /], ["schuld", / (staats)?(schulden|verschuldung|schuldenlast) | (defizit|haushaltsloch|staatsdefizit) /],
  ["wachs", / (wirtschafts)?wachstum | wirtschaft (ankurbeln|staerken|in schwung)|^ (staerkt|kurbelt|belebt) (die |unsere )?wirtschaft /], ["stab", / (politische )?stabilitaet | (unruhen|putschgefahr) /], ["zufr", / (stimmung|zufriedenheit|lebensstandard|lebensqualitaet|armut|beliebtheit) /], ["ene", / (energiemangel|strommangel|stromversorgung|energieversorgung) /],
];
const ZIELTAT = /^ (bekaempft|senkt|verringert|reduziert|stoppt|daempft|bremst|drueckt|schafft|verbessert|erhoeht|steigert|hebt|baut|beseitigt|sichert|staerkt|kurbelt|belebt|foerdert|kuemmert euch um|tut etwas|macht etwas|unternehmt etwas|wir (brauchen|wollen)|mehr|weniger|loest das problem) /;
function zielRat(S, text) {
  if (!S || /[.;!\n]\s*\S/.test(text)) return null; const s = alltag(S, text), t = platt(s); if (!ZIELTAT.test(t) || / (nicht|kein\w*) /.test(t) || !deute(S, text).unklar) return null; const z = ZIELWORT.find(([, re]) => re.test(t))?.[0]; if (!z) return null;
  const c = S.ich, w = S.w[c], K = kennzahlen(S, c), p = S.pol[c], H = haushaltsPlan(S), minus = H.monat < 0, knapp = RK.filter(k => w.deck[k] < .97), ruest = (w.mq ?? milAnteil(S, c)) > milGrenze(S, c), bau = arten => bauVorschlaege(S, 12).filter(b => arten.includes(b.k)).slice(0, 2).map(b => bautText(b.k, b.i)), pc = x => zahl1(x) + " %", Q = [], T = [];
  const q = (wenn, warum, ...taten) => { if (wenn) { if (warum) Q.push(warum); T.push(...taten); } };
  if (z === "infl") { q(ruest, "Die Rüstung bindet zu viel Arbeit und Material", "Gebt dem zivilen Aufbau Vorrang vor der Rüstung"); q(knapp.length, `Es fehlt an ${aufz(knapp.slice(0, 3).map(k => ROH[k][0]))}`, "Deckt alle Fehlmengen"); q(minus, `Der Staat gibt ${fmtGeld(-H.monat)} im Monat mehr aus, als er einnimmt`, "Erhöht die Einkommensteuer um 2 Punkte", "Erhöht die Gewinnsteuer um 2 Punkte"); q(w.zoll > 10, `Zölle von ${w.zoll} % verteuern die Einfuhr`, "Senkt die Zölle um 5 Punkte"); q((S.preis.nahrung || 1) > 1.05, "Lebensmittel sind auf dem Weltmarkt teuer", ...bau(["hof"])); }
  if (z === "alo") { q(knapp.length, `Fabriken stehen still, weil ${aufz(knapp.slice(0, 3).map(k => ROH[k][0]))} ${knapp.length > 1 ? "fehlen" : "fehlt"}`, "Deckt alle Fehlmengen"); q(steuerlast(w) > .2, "Hohe Steuern bremsen neue Stellen", "Senkt die Gewinnsteuer um 2 Punkte"); q(1, "", "Baut ein Industriegebiet", "Wirbt ausländische Unternehmen zur Ansiedlung an", "Baut ein großes Stahlwerk", "Stellt 1 Infanterie auf"); }
  if (z === "schuld") { q(minus, `Der Staat macht ${fmtGeld(-H.monat)} Minus im Monat`, "Erhöht die Einkommensteuer um 2 Punkte", "Erhöht die Gewinnsteuer um 2 Punkte"); q(1, `Allein die Zinsen kosten ${pc(K.zins)} im Jahr`, "Tilgt Schulden in Höhe von 2 %"); q(ruest, "Die Rüstung ist teuer", "Gebt dem zivilen Aufbau Vorrang vor der Rüstung"); }
  if (z === "wachs") { q(knapp.length, "Den Betrieben fehlen Rohstoffe", "Deckt alle Fehlmengen"); q((w.inv ?? 50) < 50, "Private Betriebe investieren wenig", "Fördert private Betriebe mit Zuschüssen von 1 %"); q(1, "", "Baut ein Industriegebiet", "Baut das Eisenbahnnetz aus", "Wirbt ausländische Unternehmen zur Ansiedlung an"); }
  if (z === "stab" || z === "zufr") { const G = GK.map(k => [k, p.g?.[k]]).filter(x => x[1] < 45).sort((a, b) => a[1] - b[1]).slice(0, 2); q(G.length, `Unzufrieden sind vor allem: ${aufz(G.map(x => GRUPPE[x[0]]))}`); q(w.alo > 9, `Die Arbeitslosigkeit liegt bei ${pc(w.alo)}`, "Baut ein Industriegebiet"); q(w.infl > 6, `Die Preise steigen um ${pc(w.infl)} im Jahr`); q(1, "", ...bessereLaune(S)); }
  if (z === "ene") q(1, "", "Baut ein Kraftwerk", ...bau(["kraft", "kw", "strom"]));
  const stand = { infl: `Die Preise steigen um ${pc(w.infl)} im Jahr${w.infl < 4 ? ", das ist wenig" : w.infl > 8 ? ", das schadet der Wirtschaft" : ""}.`, alo: `Die Arbeitslosigkeit liegt bei ${pc(w.alo)}.`, schuld: `Die Schulden betragen ${fmtGeld(w.schuld)}.`, wachs: `Die Betriebe sind zu ${pc(w.last * 100)} ausgelastet.`, stab: `Die Stabilität liegt bei ${Math.round(p.stab)} von 100.`, zufr: `Die Zufriedenheit liegt bei ${Math.round(p.zufr)} von 100.`, ene: "Mehr Strom braucht neue Kraftwerke." }[z];
  const R = []; for (const x of [...new Set(T)]) { if (R.length > 3) break; const r = ratZeile(S, x); if (r) R.push(r); }
  return { z, bericht: `${stand}${Q.length ? ` ${Q.join(". ")}.` : ""}${R.length ? ["wachs", "zufr", "stab", "ene"].includes(z) ? " Das hilft:" : " Dagegen hilft:" : z === "infl" && w.infl < 4 ? " Hier musst du gerade nichts tun." : " Dagegen lässt sich gerade nichts Neues beschließen."}`, T: R.map(r => r.plan), R };
}

// --- Meldungen, nach Dringlichkeit sortiert. Gleichartiges steht zusammen, damit nichts überflutet ---
const SORTE = { krit: "Kritische Probleme", handlung: "Handlungsbedarf", chance: "Chancen", fertig: "Abgeschlossen", info: "Informationen" };
function meldungen(S, bericht) {
  const M = { krit: [], handlung: [], chance: [], fertig: [], info: [] }; for (const x of warnungen(S, 40)) M[sorteVon(x)].push(x);
  for (const m of bericht?.w || []) { const zu = m.k === "proj" ? { seite: "projekte" } : m.k === "dipl" ? { dipl: 1 } : m.k === "reg" ? { seite: "regierungen" } : { seite: "chronik" }; (/fertig|abgeschlossen|einsatzbereit|vollendet|erforscht/i.test(m.t) && (m.k === "proj" || m.c === S.ich || /^(Dein|Unser|Fertig|Neu)/.test(m.t)) ? M.fertig : m.w > 1 ? M.info : []).push({ t: m.t, zu }); }
  for (const t of bericht?.s?.proj || []) if (/fertig|abgeschlossen|einsatzbereit|erforscht/i.test(t) && !M.fertig.some(x => x.t === t)) M.fertig.push({ t, zu: { seite: "ws" } });
  M.fertig = M.fertig.slice(0, 8); M.info = M.info.slice(0, 8); return M;
}
const meldeZahl = S => { const W = warnungen(S, 40).map(sorteVon); return { krit: W.filter(x => x === "krit").length, alle: W.filter(x => x === "krit" || x === "handlung").length }; };

// --- Jeder Bereich im selben Aufbau: Zustand, laufende Aufträge, Aktionen, Probleme ---
// z: [Name, Wert, schlecht?, Seite], l: { n, p Fortschritt 0 bis 1, t }, a: Befehle, w: Anfang der Meldungsnummern
const BEREICHE = {
  militaer: { n: "Militär", e: "Hier führst du Heer, Flotte und Luftwaffe. Neue Einheiten brauchen Geld, Personal und mehrere Runden.", gruppen: ["Truppen", "Verteidigung"], w: "krieg gefahr mil arm ruestlast versorgung heer flotte vers stau stur zust front veraltet bfall" },
  produktion: { n: "Produktion", e: "Hier entstehen Gebäude, Einheiten, Güter und Großprojekte. Bezahlt wird mit dem Fortschritt.", gruppen: ["Gebäude in den Provinzen", "Industriegüter", "Großprojekte"], w: "proj bau ws" },
  forschung: { n: "Forschung", e: "Neue Technik stärkt Wirtschaft und Truppen. Wähl ein Projekt, deine Forscher arbeiten dann Runde für Runde daran.", gruppen: ["Strategie", "Forschung"], w: "fziel fplatz ex exv" },
  wirtschaft: { n: "Wirtschaft", e: "Steuern und Zölle bringen Geld. Verwaltung, Truppen, Programme und Zinsen kosten Geld.", gruppen: ["Finanzen", "Handel", "Wirtschaft und Industrie"], w: "roh vertrag schuld infl inv ruestlast" },
  dipl: { n: "Diplomatie", e: "Verträge bringen Waren, Freunde und Sicherheit. Gute Beziehungen erhöhen die Aussicht.", gruppen: ["Außenpolitik", "Internationale Organisationen"], w: "ang anf deal gefahr krieg antr orgein ep" },
  regierung: { n: "Regierung", e: "Minister machen ihren Bereich besser oder schlechter. Die Stimmung im Land entscheidet über deine Stabilität.", gruppen: ["Innenpolitik", "Bildung und Gesellschaft"], w: "amt bel kmoral streik zufr stab wahl auf" },
  regionen: { n: "Provinzen", e: "Jede Provinz hat eigene Werte und Bauplätze. Gute Straßen, Strom und Schulen machen sie stärker.", gruppen: ["Provinzen", "Gebäude in den Provinzen"], w: "reg" },
  statistiken: { n: "Statistiken", e: "Hier siehst du, wie dein Land dasteht und wie es sich entwickelt.", gruppen: [], w: "jahr weg" },
};
const alsAuftrag_ = (S, q, E) => { const e = E.get(q), z = q.pause ? "Pausiert" : e == null ? "Wartet" : e > mon(S) + 90 ? "Wartet auf einen freien Platz" : `Fertig im ${monatName(e)}`; return { n: wsName(q), p: q.f, t: `${z}${q.grund ? `. ${q.grund.replace(/\.$/, "")}` : ""}`, eng: !!q.grund, zu: "ws" }; };
// --- Vorschläge eines Bereichs passen zur Lage: zuerst der Rat des Stabs, dann Schnellaktionen, die gerade Sinn haben ---
const bereichVon = a => a.art === "strat" ? /^tech:/.test(a.name) ? "forschung" : /^(schutz|bitte|hilfe|einfl)/.test(a.name) ? "dipl" : "" : a.art === "lenk" ? /^staat:fz/.test(a.name) ? "forschung" : a.name === "decke" ? "wirtschaft" : "" : { truppe: "militaer", ruestung: "militaer", verteidigung: "militaer", angriff: "militaer", flotte: "militaer", schwerpunkt: "forschung", forschung: "forschung", forschungsbudget: "forschung", steuern: "wirtschaft", industrie: "wirtschaft", foerderung: "wirtschaft", kauf: "wirtschaft", handel: "dipl", buendnis: "dipl", frieden: "dipl", beziehung: "dipl", vorhaben: "regierung", moral: "regierung", reform: "regierung" }[a.art] || "";
const bedrohtIch = S => merk("bedrohtich", () => { const F = feinde(S, S.ich).filter(f => !S.n[f].exil); return F.length > 0 || Object.keys(LAND).some(c => c !== S.ich && S.n[c].lebt && !S.n[c].exil && S.bez[c] < -25 && grenzt(S, S.ich, c)); });
function unpassend(S, t) {                                            // Warum dieser Schritt gerade keinen Sinn hat, sonst leer
  const D = deute(S, t), a = D.aktionen[0], w = S.w[S.ich]; if (!a) return "unklar"; const H = haushaltsPlan(S);
  if (a.art === "steuern" && a.wert > 0 && H.monat >= 0 && kennzahlen(S, S.ich).quote < 110) return "Der Haushalt trägt sich";
  if (a.art === "lenk" && a.name === "decke" || a.art === "kauf" && !a.vk) { const eng = k => { const B = warenBilanz(S, k); return w.deck[k] < .97 || B.netto < 0 && B.reicht < 6; }; if (!(a.art === "kauf" ? eng(a.name) : gehandelt(S).some(eng))) return "Die Vorräte reichen"; }
  if ((a.art === "truppe" && !String(a.name).startsWith("mod") || a.art === "ruestung" || a.art === "flotte") && (w.mq ?? 0) > milGrenze(S, S.ich)) return "Die Rüstung bindet schon zu viel";
  if (a.art === "verteidigung" && !bedrohtIch(S)) return "Keine Gefahr an der Grenze";
  if (a.art === "strat" && /^tech:/.test(a.name)) { const M = techM(a.name.slice(5)); if (M && techFern(S, S.ich, M)) return "Nützt ohne Schiffe nichts"; if (techZiele(S, S.ich).length >= forschPlaetze(S, S.ich)) return "Kein freier Forschungsplatz"; }
  if (a.art === "vorhaben" && a.name === "Staatsanleihen" && H.monat >= 0) return "Der Staat braucht kein geliehenes Geld";
  if (a.art === "moral" && S.n[S.ich].moral > 75) return "Die Stimmung ist gut";
  if (DAUERLAST.has(a.art) && geldKnapp(S)) return "Das Geld ist gerade knapp"; return "";
}
function bereichRat(S, k) {                                           // Befehle, die in diesem Bereich jetzt am meisten bringen
  const H = haushaltsPlan(S), p = S.pol[S.ich], o = []; if (k === "wirtschaft" && H.monat < 0) o.push(...sparTipps(S).slice(0, 2).map(x => x.t));
  if (k === "regierung" && p.zufr < 60) o.push(...bessereLaune(S).slice(0, 3)); if (k === "wirtschaft" && H.monat > H.ein * .3 && p.zufr < 75 && !kasseEng(S) && S.w[S.ich].steuer.verbrauch > 4) o.push("Senkt die Verbrauchssteuer um 2 Punkte");
  for (const t of vorschlaege(S)) { const a = deute(S, t).aktionen[0]; if (a && bereichVon(a) === k) o.push(t); }
  if (k === "militaer") o.push("Modernisiert alle Einheiten"); return o;
}
function bereichDaten(S, k, nurLauf = false) {
  const ich = S.ich, w = S.w[ich], p = S.pol[ich], K = kopfzahlen(S), B = BEREICHE[k], E = wsEnde(S), W = wsVon(S), art = b => W.filter(q => wsBahn(q) === b).map(q => alsAuftrag_(S, q, E)), pr = projekte(S).map(q => ({ n: q.name, p: q.f, t: q.pause ? "Pausiert" : q.grund ? `Verzögert. ${q.grund.replace(/\.$/, "")}` : "Läuft nach Plan", eng: !!q.grund && !q.pause, zu: "projekte" })), r = Math.round, k1_ = x => x.toFixed(1).replace(".", ",");
  const o = { z: [], l: [], a: [], w: nurLauf ? [] : warnungen(S, 40).filter(x => B.w.split(" ").includes(x.id.split(":")[0]) || B.w.split(" ").some(y => x.id.startsWith(y))) };
  if (k === "militaer") { armStart(S); const A = armVon(S, ich), eh = A.flatMap(a => a.eh), g = (S.gef || []).filter(x => x.c === ich || x.v === ich).length, zu = A.length ? A.reduce((s, a) => s + a.zu, 0) / A.length : 0, z = t => A.filter(a => artVon(a) === t).reduce((s, a) => s + a.eh.length, 0);
    o.z = [["Heer", ehWort(z(0)), 0, "verbaende"], ["Flotte", ehWort(z(1)), 0, "marine"], ["Luftwaffe", ehWort(z(2)), 0, "luftwaffe"], ["Zustand", A.length ? `${r(zu)} von 100` : "keine Truppen", A.length && zu < 50, "truppen"], ["Gefechte", g || "keine", g > 0, "gefechte"], ["Beschädigt", eh.filter(u => u.p < .9).length || "keine", 0, "verbaende"]];
    o.l = [...art("ein"), ...A.filter(a => a.weg).map(a => ({ n: armName(a), p: null, t: `Unterwegs nach ${ortName(a.z ?? a.weg[a.weg.length - 1])}`, zu: "verbaende" }))]; }
  if (k === "produktion") { const L = wsLinien(S, ich), l = wsLaeuft(S), n = b => [...l].filter(q => wsBahn(q) === b).length; o.z = [["Bautrupps frei", `${Math.max(0, L.geb - n("geb"))} von ${L.geb}`, 0, "ws"], ["Güterlinien frei", `${Math.max(0, L.gut - n("gut"))} von ${L.gut}`, 0, "ws"], ["Aufträge", W.length || "keine", 0, "ws"], ["Großprojekte", pr.length || "keine", 0, "projekte"], ["Verzögert", pr.concat(W.map(q => alsAuftrag_(S, q, E))).filter(x => x.eng).length || "nichts", pr.some(x => x.eng), "projekte"], ["Kosten im Monat", fmtGeld(wsKosten(S) + haushaltsPlan(S).bau), 0, "profil"]]; o.l = [...art("geb"), ...art("ein"), ...art("gut"), ...pr]; }
  if (k === "forschung") { const Z = alleZiele(S, ich), P = forschPlaetze(S, ich); o.z = [["Plätze belegt", `${techZiele(S, ich).length} von ${P}`, !techZiele(S, ich).length, "baum"], ["Techniken", w.ms.length, 0, "baum"], ["Verfügbar", techOffen(S, ich).length, 0, "baum"], ["Budget", `${k1_(w.fb)} % der Wirtschaft`, 0, "forschung"], ["Fachleute", S.ex?.mein?.length || "keine", 0, "experten"]]; o.l = Z.map(id => { const M = techM(id); return { n: M[4], p: techP(S, ich, id), t: techVorr(S, ich, id) === "pause" ? "Pausiert" : `Noch ${techRund(S, ich, M)}. ${M[5]}`, zu: "baum" }; }); }
  if (k === "wirtschaft") { const z = kennzahlen(S, ich); o.z = [["Vermögen", fmtGeld(K.gold), K.gold <= 0, "profil"], ["Haushalt im Monat", `${K.saldo > 0 ? "+" : ""}${fmtGeld(K.saldo)}`, K.saldo < 0, "profil"], ["Wachstum im Monat", `${K.wachs.toFixed(2).replace(".", ",").replace("-", "−")} %`, K.wachs < -.05, "statistik"], ["Schulden", `${r(z.quote)} %`, z.quote > 120, "profil"], ["Preise im Jahr", `${k1_(w.infl).replace("-", "−")} %`, w.infl > 10, "profil"], ["Knappe Rohstoffe", K.knapp.length || "keine", K.knapp.length > 0, "markt"]]; o.l = S.liefer.filter(l => !l.einmal && (l.an === ich || l.von === ich)).slice(0, 12).map(l => ({ n: `${ROH[l.k][0]} ${l.an === ich ? "aus" : "für"} ${l.an === ich ? dativ(l.von) : akk(l.an)}`, p: null, t: `Vertrag bis ${monatName(l.bis)}`, zu: "markt" })); }
  if (k === "dipl") { const F = feinde(S, ich), V = Object.keys(S.handel).filter(c => S.handel[c]).length; o.z = [["Partner im Bündnis", mitglieder(S).filter(c => c !== ich).length || "keine", 0, "dipl"], ["Kriege", F.length || "keine", F.length > 0, "dipl"], ["Handelsabkommen", V || "keine", 0, "dipl"], ["Einflusspunkte", Math.floor(S.ep?.[ich] || 0), 0, "einfluss"], ["Organisationen", orgsVon(S, ich).length || "keine", 0, "orgs"], ["Offene Anfragen", S.angebote.length + S.anfragen.length || "keine", S.angebote.length + S.anfragen.length > 0, "dipl"]]; o.l = [...orgsVon(S, ich).flatMap(x => x.antr.map(a => ({ n: x.name, p: null, t: `Antrag: ${antragName(x, a)}`, zu: "orgs" }))), ...S.vorhaben.slice(0, 0)]; }
  if (k === "regierung") { const L = Object.keys(AMT).filter(a => !S.kab[a]).length, besetzt = Object.keys(S.kab).filter(a => S.kab[a]), m = besetzt.length ? besetzt.reduce((s, a) => s + koennen(S.kab[a], a), 0) / besetzt.length : 0; o.z = [["Zufriedenheit", `${r(K.zufr)} von 100`, K.zufr < 40, "innen"], ["Stabilität", `${r(K.stab)} von 100`, K.stab < 40, "innen"], ["Moral im Kabinett", `${r(K.kmoral)} von 100`, K.kmoral < 40, "kabinett"], ["Können der Minister", `${r(m)} von 100`, m < 45, "kabinett"], ["Freie Ämter", L || "keine", L > 0, "kabinett"], ["Nächste Wahl", p.wahl != null ? monatName(p.wahl) : "keine", 0, "innen"]]; o.l = [...S.vorhaben.map(v => ({ n: v.name, p: null, t: "Programm, wirkt jeden Monat", zu: "innen" })), ...(S.auf || []).map(x => ({ n: AUFTRAG[x.typ].s(x), p: null, t: x.st || "Dauerauftrag", eng: x.gut === 0, zu: "auftraege" }))]; }
  if (k === "regionen") { const R = besitz(S, ich).map(i => regWerte(S, i)), n = R.length || 1, au = R.filter(x => x.au >= 45); o.z = [["Provinzen", R.length, 0, "regionen"], ["Lebensstandard", `${r(R.reduce((s, x) => s + x.leben, 0) / n)} von 100`, 0, "regionen"], ["Infrastruktur", `${r(R.reduce((s, x) => s + x.infra, 0) / n)} von 100`, 0, "regionen"], ["Freie Bauplätze", besitz(S, ich).reduce((s, i) => s + Math.max(0, bauPlaetze(S, i).frei), 0), 0, "regionen"], ["Unruhig", au.length || "keine", au.length > 0, "regionen"]]; o.l = [...(S.rproj || []).map(q => ({ n: `${GEB[q.typ].n} ${inReg(q.i)}`, p: q.f, t: "Im Bau", zu: "regionen" })), ...art("geb")]; }
  if (k === "statistiken") { const f = x => { const n = platzIn(S, x, ich); return n ? `Platz ${n}` : "ohne Rang"; }; o.z = [["Gesamteinfluss", f("ges"), 0, "weltrang"], ["Wirtschaftsleistung", fmtGeld(kennzahlen(S, ich).bip), 0, "statistik"], ["Bevölkerung", `${k1_(K.pop)} Mio.`, 0, "statistik"], ["Runde", K.runde, 0, "chronik"]]; }
  if (B.gruppen.length && !nurLauf) { const G = schnellListe(S, partnerFuer(S)), da = new Set(), doppelt = z => { const s = schluessel(S, z.a); return o.a.some(x => schluessel(S, x.a) === s); }, nimm = t => { if (o.a.length < 6 && !da.has(t) && !/^Senkt|Embargo|Sanktionen|Krieg|Unabhängigkeit|Verlasst|Neuwahlen/.test(t)) { da.add(t); if (unpassend(S, t)) return; const z = ratZeile(S, t); if (z && !doppelt(z)) o.a.push(z); } }; for (const t of bereichRat(S, k)) if (!da.has(t) && o.a.length < 3 && !unpassend(S, t)) { da.add(t); const z = ratZeile(S, t); if (z && !doppelt(z)) o.a.push(z); } const L = B.gruppen.map(n => (G.find(g => g.n === n)?.L || []).map(q => q.t)); if (k === "regionen") L[0] = L[0].filter(t => /^(Fördert die Wirtschaft|Baut Straßen)/.test(t)); for (let i = 0; i < 8 && o.a.length < 6; i++) for (const X of L) if (X[i]) nimm(X[i]); }
  return o;
}
// Mit wem reden? Der größte Nachbar oder Handelspartner, mit dem noch etwas offen ist
const partnerFuer = S => Object.keys(LAND).filter(c => c !== S.ich && S.n[c].lebt && !S.n[c].exil && !krieg(S, S.ich, c) && !verb(S, S.ich, c)).sort((a, b) => (handelP(S, b) + (S.handel[b] ? -1 : 0)) * Math.sqrt(macht(S, b)) - (handelP(S, a) + (S.handel[a] ? -1 : 0)) * Math.sqrt(macht(S, a)))[0];

// --- Regionskarte: alles Wichtige zu einer Region und was man dort sofort tun kann ---
function regionKarte(S, i) {
  const c = S.b[i], ich = c === S.ich, x = regWerte(S, i), voll = ich || S.regeln.info === "voll" || verb(S, S.ich, c) || kenntVon(S, c) >= 58, E = ich ? wsEnde(S) : null, bz = bauPlaetze(S, i), rund_ = v => voll ? v : Math.round(v / 10) * 10;
  const o = { voll, werte: [["Bevölkerung", x.pop < 1 ? `${Math.round(x.pop * 1000)} Tsd.` : `${x.pop.toFixed(1).replace(".", ",")} Mio.`], ["Wirtschaft im Jahr", (voll ? "" : "etwa ") + fmtGeld(+x.bip.toPrecision(voll ? 3 : 1))], ["Infrastruktur", `${Math.round(rund_(x.infra))} von 100`], ["Lebensstandard", `${Math.round(rund_(x.leben))} von 100`]], roh: x.roh.map(([k, q]) => voll ? mengeText(k, q) : ROH[k][0]), geb: BK.filter(k => gebStufe(S, i, k)).map(k => [k, BAUT[k].n, gebStufe(S, i, k)]), frei: bz.frei, laeuft: [], bau: [], ein: [] };
  if (!ich) return o; o.laeuft = [...wsVon(S).filter(q => q.i === i).map(q => alsAuftrag_(S, q, E)), ...(S.rproj || []).filter(q => q.i === i).map(q => ({ n: GEB[q.typ].n, p: q.f, t: "Im Bau" }))];
  o.bau = BK.filter(k => !bautSperre(S, i, k)).map(k => [bautWert(S, i, k), k]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, k]) => ({ k, n: BAUT[k].n, ...ratZeile(S, bautText(k, i)) })).filter(z => z.plan);
  o.ein = LK.filter(k => TYP[k].ort === "kas" || gebStufe(S, i, ORT[TYP[k].ort][1])).filter(k => !truppeSperre(S, { name: k, wert: 1, ziel: i })).slice(0, 2).map(k => ({ k, n: TYP[k].n, ...ratZeile(S, `Stellt 1 ${TYP[k].n} in ${REG[i].n} auf`) })).filter(z => z.plan); return o;
}

// --- Einführung in sieben Schritten. da() erkennt Erledigtes selbst, licht nennt die Knöpfe, die leuchten sollen, der letzte sichtbare Schritt zuerst ---
const planHat = (S, plan, f) => plan.some(t => { const D = deute(S, t); return !D.unklar && D.aktionen.some(f); });
const TUT = [
  { n: "Tipp eine deiner Provinzen an", t: "Fast alles geschieht auf der Karte.", zu: "prov", licht: [], da: S => !!S.tut.m.provinz || !!S.tut.m.land },
  { n: "Bau ein Gebäude aus", t: "Tipp auf „Bauen“, auf ein Gebäude und dann auf „Ausbauen“.", zu: "geb", licht: ['#dAkt [data-ak="k0"]', ".gebk .emp [data-gb]", ".gebk [data-gb]", '.pvier [data-pt="geb"]:not([aria-current])', '#tutor [data-tut="los"]'], da: (S, P) => !!S.tut.m.bau || wsVon(S, S.ich, "geb").some(q => !q.am) || projekte(S).length > S.tut.p0 || planHat(S, P, a => a.art === "bau" || a.art === "projekt") },
  { n: "Bilde Infanterie aus", t: "Tipp auf „Ausbilden“ und auf das Plus. Das geht überall, wo eine Kaserne steht.", zu: "prod", licht: ['#dAkt [data-ak="k0"]', '.gebk [data-sofort="inf"]', '.gebk [data-ein="inf"]', '.pvier [data-pt="prod"]:not([aria-current])', '#tutor [data-tut="los"]'], da: (S, P) => !!S.tut.m.ein || !!S.tut.m.ausb || planHat(S, P, a => a.art === "truppe") },
  { n: "Starte eine Forschung", t: "Tipp bei einem Vorschlag auf „Planen“.", zu: "b_forschung", licht: ["#seite .tk2 [data-bp]", "#seite [data-bp]", '[data-nav="forschung"]'], da: (S, P) => !!S.tut.m.fz || planHat(S, P, a => a.art === "strat" && /^tech:/.test(a.name) || a.art === "lenk" && /^staat:fz/.test(a.name)) },
  { n: "Wähl eine Finanzstrategie", t: "Sie verteilt dein Geld. „Ausgeglichen“ ist ein guter Anfang.", zu: "finanz", licht: ['[data-fin="ausgleich"]', '[data-nav="wirtschaft"]'], da: S => !!S.fin || !!S.tut.m.finanz },
  { n: "Beweg einen Verband", t: "Tipp auf sein Zeichen, dann auf eine blaue Provinz und auf „Marschieren“.", zu: "armee", licht: ['#blatt [data-v="los"]', 'body:has(#blatt[hidden]) #tutor [data-tut="los"]'], da: S => !!S.tut.m.zug || armVon(S, S.ich).some(a => a.weg && a.man) || !armVon(S, S.ich).length || besitz(S, S.ich).length < 2 },
  { n: "Beende die Runde", t: "Erst jetzt wird gebaut, geforscht und marschiert.", zu: "runde", licht: ["#ruLos", "#abLos"], da: S => S.rn > S.tut.rn },
];
const TUTV = 2;
function tutStart(S) { steuerungStart(S); S.tut = { v: TUTV, s: 0, m: {}, rn: S.rn, sn: S.rn, p0: projekte(S).length }; }
// Rückt vor, sobald Schritte erledigt sind. Wer einen Schritt zwei Runden liegen lässt, spielt ohne ihn weiter, nach acht Runden endet die Einführung von selbst
function tutStand(S, plan = []) {
  const T = S.tut; if (!T || T.weg || T.fertig) return null; if (T.v !== TUTV) { if (S.rn - (T.rn || 0) > 3) { T.weg = 1; return null; } T.v = TUTV; T.s = 0; } T.sn ??= S.rn;
  if (S.rn - T.rn > 8) { T.fertig = 1; return null; } const vor = T.s; while (T.s < TUT.length && (TUT[T.s].da(S, plan) || S.rn - T.sn >= 2)) { T.s++; T.sn = S.rn; } if (T.s !== vor) T.sn = S.rn;
  if (T.s >= TUT.length) { T.fertig = 1; return null; } return { ...TUT[T.s], nr: T.s + 1, von: TUT.length };
}
// Nur das Laufende eines Bereichs, für die Hauptansicht
const bereichLauf = (S, k) => bereichDaten(S, k, true).l;
// Ein Satz zur Lage
function lageSatz(S) {
  const F = feinde(S, S.ich), K = kopfzahlen(S), W = warnungen(S, 40).map(sorteVon), k = W.filter(x => x === "krit").length, h = W.filter(x => x === "handlung").length;
  return `${S.n[S.ich].exil ? "Deine Regierung ist im Exil." : F.length ? `Du bist im Krieg mit ${F.length > 3 ? `${F.length} Ländern` : aufz(F.map(dativ))}.` : "Dein Land lebt im Frieden."} ${K.saldo < 0 ? `Der Staat gibt ${fmtGeld(-K.saldo)} im Monat mehr aus, als er einnimmt.${K.gold > 0 ? (m => m > 36 ? " Dein Vermögen reicht dafür noch viele Jahre." : ` Dein Vermögen reicht noch ${m > 1 ? `${m} Monate` : "einen Monat"}.`)(Math.max(1, Math.floor(K.gold / -K.saldo))) : ""}` : `Der Haushalt bringt ${fmtGeld(K.saldo)} im Monat.`} ${k ? `${k > 1 ? `${k} Probleme sind` : "Ein Problem ist"} dringend.` : h ? `${h > 1 ? `${h} Dinge brauchen` : "Eine Sache braucht"} deine Aufmerksamkeit.` : "Nichts ist dringend."}`;
}
// Was in dieser Runde ungenutzt bliebe. Nur ein Hinweis, der Abschluss geht immer
function ungenutzt(S, P) {
  const o = [], hat = f => P.some(f), frei = wsLinien(S, S.ich).geb - [...wsLaeuft(S)].filter(q => wsBahn(q) === "geb").length - P.filter(a => a.art === "bau").length;
  if (frei > 0) o.push([frei > 1 ? `${frei} Bautrupps haben nichts zu tun` : "Ein Bautrupp hat nichts zu tun", "b_produktion"]);
  if (S.mk && !techZiele(S, S.ich).length && techRat(S).length && !hat(a => a.art === "strat" && /^tech:/.test(a.name))) o.push(["Kein Forschungsprojekt läuft", "baum"]);
  return o;
}
// „Verhandelt mit Ägypten“ öffnet das Gespräch, statt etwas anderes auszulösen
function redeMit(S, text) { const t = platt(text).trim(); if (!/^(verhandelt?|sprecht?|sprich|redet?|nehmt kontakt|oeffnet? (die )?verhandlung(en)?)\b/.test(t) || !/ (mit|zu) /.test(" " + t + " ") || t.split(" ").length > 7) return ""; const c = genannt(text).l[0] || Object.keys(LAND).find(k => t.split(" ").includes(platt(LAND[k].name).trim())); if (!c || c === S.ich) return ""; const h = S.n[c]?.lebt ? c : S.b[LAND[c].haupt]; return h !== S.ich && S.n[h]?.lebt ? h : ""; }
