// Regierung, zweiter Teil: Gesundheit, Nachrichtendienst, Generalstab und Wissenschaftsrat, sichtbare Wirkung jedes Amts, Nachfolge (S.nachf[amt], S.nachfchef).
Object.assign(AMT, { gesundheit: "Gesundheit", dienst: "Nachrichtendienst", general: "Generalstab", wissen: "Wissenschaftsrat" });
const NEUAMT = ["gesundheit", "dienst", "general", "wissen"], LEITUNG = { dienst: "des Nachrichtendienstes", general: "des Generalstabs", wissen: "des Wissenschaftsrats", kanzlei: "der Staatskanzlei" };
const amtDas = a => LEITUNG[a] ? "die Leitung " + LEITUNG[a] : "das Ministerium für " + AMT[a];
const amtTitel = a => ({ finanz: "Finanzen", wirtschaft: "Wirtschaft, Industrie", aussen: "Äußeres", innen: "Inneres", verteidigung: "Verteidi­gung", forschung: "Forschung", landwirtschaft: "Landwirtschaft", infra: "Verkehr und Bau", bildung: "Bildung", kanzlei: "Staatskanzlei", gesundheit: "Gesundheit", dienst: "Nachrichtendienst", general: "Generalstab", wissen: "Wissenschaftsrat" })[a];
Object.assign(BERUF, { gesundheit: ["Chirurg", "Amtsarzt", "Seuchenforscher"], dienst: ["Kriminalbeamter", "Funkoffizier", "Sprachwissenschaftler"], general: ["Generalstabsoffizier", "Festungskommandant", "Truppenführer"], wissen: ["Physiker", "Mathematiker", "Ingenieur"] });
Object.assign(NEBEN, { gesundheit: "krise", dienst: "krise", general: "fuehr", wissen: "innov" });
const generalFaktor = (S, c) => c === S.ich && S.kab ? 1 + (minister(S, "general") - 1) * .3 : 1;
const proz = x => `${x < -.0005 ? "−" : "+"}${(Math.round(Math.abs(x) * 1000) / 10).toString().replace(".", ",")} %`;
// Was die Person im Amt gerade bewirkt. Dieselben Formeln, mit denen das Spiel rechnet
const AMTWIRK = {
  finanz: (S, m) => [["Steuereinnahmen", proz((m - 1) * .3)]],
  wirtschaft: (S, m) => [["Wirkung von Industrie und Förderung", proz(m - 1)], ["Gewinne der Staatsbetriebe", proz(m - 1)], ["Produktivität im Jahr", proz((m - 1) * .024)]],
  aussen: (S, m) => [["Aussicht bei Verhandlungen", `${m < 1 ? "−" : "+"}${Math.abs(Math.round((m - 1) * 30))} Punkte`], ["Politischer Einfluss", proz(m - 1)]],
  innen: (S, m) => [["Wirkung von Reformen", proz(m - 1)], ["Stabilität durch Beliebtheit", `${S.kab.innen?.bel < 50 ? "−" : "+"}${zahl1(Math.abs(((S.kab.innen?.bel ?? 40) - 50) * .012))} im Monat`]],
  verteidigung: (S, m) => [["Tempo von Ausbildung und Umrüstung", proz((m - 1) * .4)], ["Wirkung von Rüstungsbefehlen", proz(m - 1)]],
  forschung: (S, m) => [["Forschungstempo", proz(m - 1)]], landwirtschaft: (S, m) => [["Ernteertrag im Jahr", proz((m - 1) * .024)]], infra: (S, m) => [["Tempo großer Baustellen", proz((m - 1) * .5)]], bildung: (S, m) => [["Ausbildung neuer Fachkräfte", proz(m * m - 1)]],
  kanzlei: (S, m) => [["Wirkung von Konferenzen", proz(m - 1)], ["Streit im Kabinett", (S.kab.kanzlei?.verh || 30) > 65 ? "wird geschlichtet" : "kostet Moral"]],
  gesundheit: (S, m) => [["Zufriedenheit", `${m < 1 ? "−" : "+"}${zahl1(Math.abs((m - 1) * 1.2))} im Monat`], ["Bevölkerung im Jahr", `${m < 1 ? "−" : "+"}${(Math.abs(m - 1) * 1.2).toFixed(2).replace(".", ",")} %`]],
  dienst: (S, m) => [["Wissen über andere Länder", `${m < 1 ? "−" : "+"}${Math.abs(Math.round((m - 1) * 30))} Punkte`], ["Spionageabwehr", `${m < 1 ? "−" : "+"}${zahl1(Math.abs((m - 1) * 2))} Stufen`]],
  general: (S, m) => [["Kampfkraft aller Verbände", proz((m - 1) * .3)], ["Erfahrung der Truppe", `${m < 1 ? "−" : "+"}${zahl1(Math.abs((m - 1) * 2))} im Monat`]], wissen: (S, m) => [["Tempo der Forschungsprojekte", proz((m - 1) * .5)]],
};
const amtWirkung = (S, a) => AMTWIRK[a](S, minister(S, a));
// Alte Spielstände: neue Ämter sind von Anfang an besetzt
function regierungStart(S) { if (!S.kab || S.regv) return; S.regv = 1; S.nachf ??= {}; for (const a of NEUAMT) if (!S.kab[a]) { const k = person(S, a); k.komp = Math.round(klemm(k.komp, 42, 78)); k.loy = Math.round(klemm(k.loy, 50, 85)); S.kab[a] = k; } }
function regierungMonat(S, L, dt) {
  regierungStart(S); const p = S.pol[S.ich], g = minister(S, "gesundheit") - 1, X = S.tr?.[S.ich]; p.zufr = +klemm(p.zufr + g * 1.2 * dt, 0, 100).toFixed(3); for (let i = 0; i < REG.length; i++) if (S.b[i] === S.ich) S.pop[i] = +(S.pop[i] * (1 + g * .001 * dt)).toFixed(6);
  if (S.kab.innen) p.stab = +klemm(p.stab + (S.kab.innen.bel - 50) * .012 * dt, 3, 98).toFixed(3); if (X) for (const k of TK) if (X[k]?.n) X[k].e = +klemm(X[k].e + (minister(S, "general") - 1) * 2 * dt, 0, 100).toFixed(2);
  for (const a in S.nachf) { const k = S.nachf[a]; k.erf = r1(Math.min(100, k.erf + .6 * dt)); if (k.komp < 90) k.komp = r1(k.komp + .12 * dt); if (alterP(S, k) > 74) { delete S.nachf[a]; melde(S, L, `${k.name} steht aus Altersgründen nicht mehr für die Nachfolge bereit (${amtTitel(a)}).`, 1, "reg", S.ich); } }
  for (const a of Object.keys(AMT)) if (!S.kab[a] && S.nachf[a]) { nachfolgeAn(S, a); melde(S, L, `${S.kab[a].name} war auf die Aufgabe vorbereitet und übernimmt sofort ${amtDas(a)}.`, 2, "reg", S.ich); } if (S.nachfchef && !S.kab[S.nachfchef]) delete S.nachfchef;
}
function nachfolgeAn(S, a) { const k = S.nachf[a]; delete S.nachf[a]; S.kab[a] = { ...k, gehalt: +(k.gehalt / .3).toFixed(1), seit: mon(S) }; if (S.einarb) delete S.einarb[a]; if (S.vakanz) delete S.vakanz[a]; ratMerk.clear(); chronik(S, `${k.name} übernimmt wie geplant ${amtDas(a)}.`, "reg", S.ich); }
const nachfolgeKosten = S => Object.values(S.nachf || {}).reduce((s, k) => s + k.gehalt, 0) / 12000;
function nachfolgeSetzen(S, a, k) { (S.nachf ??= {})[a] = { ...k, gehalt: +(k.gehalt * .3).toFixed(1) }; delete S.kand[a]; }
// Unter den Bewerbungen ist immer eine Fachkraft aus dem Ausland: fähig, teurer, weniger verwurzelt
function kandidatFremd(S, amt) {
  const C = Object.keys(LAND).filter(c => c !== S.ich && S.n[c].lebt && !krieg(S, S.ich, c) && (S.bez[c] || 0) > -30), c = C.length ? aus(C) : null, k = kandidat(S, amt); if (!c) return k; k.name = erfundenerName(c); k.c = c; k.komp = Math.round(klemm(Math.max(k.komp, 58) + 14, 60, 95)); k.bel = Math.round(k.bel * .75); k.loy = Math.round(klemm(k.loy, 35, 65)); k.gehalt = +(k.gehalt * 1.8).toFixed(1); return k;
}
